import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository, In } from 'typeorm';
import { CreateLayoutDto } from './dto/create-layout.dto';
import { UpdateLayoutDto } from './dto/update-layout.dto';
import { Layout } from 'src/db/entities/layout.entity';
import { LayoutStatus } from 'src/db/entities/layout.entity';
import { LayoutSlot } from 'src/db/entities/layout-slot.entity';
import { LayoutSlotMapping } from 'src/db/entities/layout-slot-mapping.entity';
import { ModelSlotProduct } from 'src/db/entities/model-slot-product.entity';
import { Model, ModelStatus } from 'src/db/entities/model.entity';
import { ModelSlot } from 'src/db/entities/model-slot.entity';
import { Label } from 'src/db/entities/label.entity';
import { Product } from 'src/db/entities/products.entity';
import { validateLayoutSlots } from 'src/common/helpers/validate-layout-slots.helper';
import { GetLayoutsQueryDto } from './dto/get-layouts-query.dto';
import { PaginatedResponse } from 'src/common/types/paginated-response.type';

@Injectable()
export class LayoutsService {
  constructor(
    @InjectRepository(Layout)
    private readonly layoutRepository: Repository<Layout>,
    @InjectRepository(Model)
    private readonly modelRepository: Repository<Model>,
    @InjectRepository(ModelSlot)
    private readonly modelSlotRepository: Repository<ModelSlot>,
    @InjectRepository(Label)
    private readonly labelRepository: Repository<Label>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    private readonly dataSource: DataSource,
  ) {}

  async create(createLayoutDto: CreateLayoutDto, createdBy: string): Promise<Layout> {
    // Check if layout with same name and created_by already exists
    const existingLayout = await this.layoutRepository.findOne({
      where: {
        name: createLayoutDto.name,
        created_by: createdBy,
      },
      withDeleted: false,
    });

    if (existingLayout) {
      throw new BadRequestException(
        `Layout with name "${createLayoutDto.name}" already exists`
      );
    }

    // Validate layout slots
    validateLayoutSlots(createLayoutDto.layoutSlots, createLayoutDto.rows, createLayoutDto.cols);

    // Validate foreign keys
    await this.validateForeignKeys(createLayoutDto);

    // Execute transaction - automatically handles commit/rollback/release
    return await this.dataSource.transaction(async (manager) => {
      // Create layout slots with their mappings
      const layoutSlots = await Promise.all(
        createLayoutDto.layoutSlots.map(async (slotDto) => {
          let modelSlotProductId: string | undefined;

          // Create ModelSlotProduct only if both model_slot_id and product_id are provided
          if (slotDto.mapping.model_slot_id && slotDto.mapping.product_id) {
            const modelSlotProduct = manager.create(ModelSlotProduct, {
              model_slot_id: slotDto.mapping.model_slot_id,
              product_id: slotDto.mapping.product_id,
            });

            // Save ModelSlotProduct to get its ID
            const savedModelSlotProduct = await manager.save(
              ModelSlotProduct,
              modelSlotProduct,
            );

            modelSlotProductId = savedModelSlotProduct.id;
          }

          // Create LayoutSlotMapping (model_slot_product_id can be null)
          const mapping = manager.create(LayoutSlotMapping, {
            model_slot_product_id: modelSlotProductId,
            label_id: slotDto.mapping.label_id,
          });

          // Create layout slot with mapping assigned (cascade will auto-insert mapping)
          return manager.create(LayoutSlot, {
            row_pos: slotDto.row_pos,
            col_pos: slotDto.col_pos,
            is_active: slotDto.is_active ?? true,
            layoutSlotMapping: mapping, // Assign mapping - cascade insert will handle saving
          });
        }),
      );

      // Create layout with layoutSlots assigned (cascade will auto-insert slots)
      const layout = manager.create(Layout, {
        name: createLayoutDto.name,
        status: createLayoutDto.status || LayoutStatus.DRAFT,
        model_used: createLayoutDto.model_used,
        apply_date: new Date(createLayoutDto.apply_date),
        rows: createLayoutDto.rows,
        cols: createLayoutDto.cols,
        created_by: createdBy,
        layoutSlots, // Assign slots - cascade insert will handle saving
      });

      // Save layout - cascade insert will automatically save layoutSlots and their mappings
      const savedLayout = await manager.save(Layout, layout);

      // If status is READY, validate layout has all required information
      if (savedLayout.status === LayoutStatus.READY) {
        // Reload layout with all relations for validation
        const layoutWithRelations = await manager.findOne(Layout, {
          where: { id: savedLayout.id },
          relations: ['layoutSlots', 'layoutSlots.layoutSlotMapping', 'layoutSlots.layoutSlotMapping.modelSlotProduct'],
        });

        if (layoutWithRelations) {
          this.validateLayoutForPublish(layoutWithRelations);
        }
      }

      // Return layout with slots and mappings (already loaded from cascade)
      return savedLayout;
    });
  }

  async findAll(queryDto: GetLayoutsQueryDto): Promise<PaginatedResponse<Layout>> {
    const { page, itemPerPage, textSearch, status, model_used, orderBy = 'DESC', orderAt = 'created_at' } = queryDto;

    // Build query
    const queryBuilder = this.layoutRepository.createQueryBuilder('layout');

    // Filter by textSearch (name)
    if (textSearch) {
      queryBuilder.andWhere('layout.name ILIKE :textSearch', {
        textSearch: `%${textSearch}%`,
      });
    }

    // Filter by status
    if (status) {
      queryBuilder.andWhere('layout.status = :status', { status });
    }

    // Filter by model_used
    if (model_used) {
      queryBuilder.andWhere('layout.model_used = :model_used', { model_used });
    }

    // Order by orderAt field with orderBy direction (default: created_at DESC)
    queryBuilder.orderBy(`layout.${orderAt}`, orderBy);

    // Calculate skip
    const skip = (page - 1) * itemPerPage;

    // Get total count
    const totalItems = await queryBuilder.getCount();

    // Get paginated data
    const data = await queryBuilder.skip(skip).take(itemPerPage).getMany();

    // Calculate total pages
    const totalPages = Math.ceil(totalItems / itemPerPage);

    return {
      data,
      meta: {
        page,
        itemPerPage,
        totalItems,
        totalPages,
      },
    };
  }

  async publish(id: string): Promise<Layout> {
    const layout = await this.layoutRepository.findOne({
      where: { id },
      relations: ['layoutSlots', 'layoutSlots.layoutSlotMapping', 'layoutSlots.layoutSlotMapping.modelSlotProduct'],
      withDeleted: false,
    });

    if (!layout) {
      throw new NotFoundException(`Layout with ID "${id}" not found`);
    }

    // Validate layout has all required information for publishing
    this.validateLayoutForPublish(layout);

    // Update status to PUBLISH
    layout.status = LayoutStatus.PUBLISH;
    return await this.layoutRepository.save(layout);
  }

  async unpublish(id: string): Promise<Layout> {
    const layout = await this.layoutRepository.findOne({
      where: { id },
      withDeleted: false,
    });

    if (!layout) {
      throw new NotFoundException(`Layout with ID "${id}" not found`);
    }

    // Check if layout is INUSE - cannot unpublish
    if (layout.status === LayoutStatus.INUSE) {
      throw new BadRequestException(
        `Cannot unpublish layout with status "${layout.status}". Layouts in use cannot be unpublished.`
      );
    }

    // Check if layout is already not published
    if (layout.status !== LayoutStatus.PUBLISH) {
      throw new BadRequestException(
        `Layout with status "${layout.status}" cannot be unpublished. Only layouts with status "publish" can be unpublished.`
      );
    }

    // Update status to DRAFT
    layout.status = LayoutStatus.DRAFT;
    return await this.layoutRepository.save(layout);
  }

  async duplicate(id: string, createdBy: string): Promise<Layout> {
    // Load original layout with all relations
    const originalLayout = await this.layoutRepository.findOne({
      where: { id },
      relations: ['layoutSlots', 'layoutSlots.layoutSlotMapping', 'layoutSlots.layoutSlotMapping.modelSlotProduct'],
      withDeleted: false,
    });

    if (!originalLayout) {
      throw new NotFoundException(`Layout with ID "${id}" not found`);
    }

    // Check if duplicated layout name already exists
    const duplicateName = `${originalLayout.name} (Copy)`;
    const existingLayout = await this.layoutRepository.findOne({
      where: {
        name: duplicateName,
        created_by: createdBy,
      },
      withDeleted: false,
    });

    if (existingLayout) {
      // If name exists, append timestamp
      const timestamp = new Date().getTime();
      const uniqueName = `${duplicateName} - copy ${timestamp}`;
      
      // Execute transaction to duplicate layout
      return await this.dataSource.transaction(async (manager) => {
        return await this.duplicateLayoutWithName(manager, originalLayout, uniqueName, createdBy);
      });
    }

    // Execute transaction to duplicate layout
    return await this.dataSource.transaction(async (manager) => {
      return await this.duplicateLayoutWithName(manager, originalLayout, duplicateName, createdBy);
    });
  }

  /**
   * Helper method to duplicate layout with given name
   */
  private async duplicateLayoutWithName(
    manager: any,
    originalLayout: Layout,
    newName: string,
    createdBy: string,
  ): Promise<Layout> {
    // Duplicate layout slots with their mappings
    const duplicatedSlots = await Promise.all(
      (originalLayout.layoutSlots || []).map(async (originalSlot) => {
        let modelSlotProductId: string | undefined;

        // Duplicate ModelSlotProduct if exists
        if (originalSlot.layoutSlotMapping?.modelSlotProduct) {
          const originalModelSlotProduct = originalSlot.layoutSlotMapping.modelSlotProduct;
          
          const duplicatedModelSlotProduct = manager.create(ModelSlotProduct, {
            model_slot_id: originalModelSlotProduct.model_slot_id,
            product_id: originalModelSlotProduct.product_id,
          });

          const savedModelSlotProduct = await manager.save(
            ModelSlotProduct,
            duplicatedModelSlotProduct,
          );

          modelSlotProductId = savedModelSlotProduct.id;
        } else if (originalSlot.layoutSlotMapping?.model_slot_product_id) {
          // If mapping has model_slot_product_id but relation not loaded, load it from database
          const originalModelSlotProduct = await manager.findOne(ModelSlotProduct, {
            where: { id: originalSlot.layoutSlotMapping.model_slot_product_id },
            withDeleted: false,
          });

          if (originalModelSlotProduct) {
            const duplicatedModelSlotProduct = manager.create(ModelSlotProduct, {
              model_slot_id: originalModelSlotProduct.model_slot_id,
              product_id: originalModelSlotProduct.product_id,
            });

            const savedModelSlotProduct = await manager.save(
              ModelSlotProduct,
              duplicatedModelSlotProduct,
            );

            modelSlotProductId = savedModelSlotProduct.id;
          }
        }

        // Duplicate LayoutSlotMapping
        const duplicatedMapping = manager.create(LayoutSlotMapping, {
          model_slot_product_id: modelSlotProductId,
          label_id: originalSlot.layoutSlotMapping?.label_id,
        });

        // Duplicate LayoutSlot
        return manager.create(LayoutSlot, {
          row_pos: originalSlot.row_pos,
          col_pos: originalSlot.col_pos,
          is_active: originalSlot.is_active,
          layoutSlotMapping: duplicatedMapping,
        });
      }),
    );

    // Create duplicated layout
    const duplicatedLayout = manager.create(Layout, {
      name: newName,
      status: LayoutStatus.DRAFT,
      model_used: originalLayout.model_used,
      apply_date: originalLayout.apply_date,
      rows: originalLayout.rows,
      cols: originalLayout.cols,
      created_by: createdBy,
      layoutSlots: duplicatedSlots,
    });

    // Save duplicated layout - cascade will save slots and mappings
    return await manager.save(Layout, duplicatedLayout);
  }

  async findOne(id: string): Promise<Layout> {
    const layout = await this.layoutRepository.findOne({
      where: { id },
      relations: ['layoutSlots', 'layoutSlots.layoutSlotMapping', 'layoutSlots.layoutSlotMapping.modelSlotProduct', 'modelUsed'],
    });

    if (!layout) {
      throw new NotFoundException(`Layout with ID "${id}" not found`);
    }

    return layout;
  }

  async update(id: string, updateLayoutDto: UpdateLayoutDto, currentUser: string): Promise<Layout> {
    const layout = await this.findOne(id);

    // Check if user owns this layout
    if (layout.created_by !== currentUser) {
      throw new BadRequestException('You can only update your own layouts');
    }

    // Check if layout status allows update
    if (layout.status === LayoutStatus.PUBLISH || layout.status === LayoutStatus.INUSE) {
      throw new BadRequestException(
        `Cannot update layout with status "${layout.status}". Only layouts with status "draft" or "ready" can be updated.`
      );
    }

    // Check if name is being updated and if it violates unique constraint
    const nameChanged = updateLayoutDto.name && updateLayoutDto.name !== layout.name;

    if (nameChanged) {
      const newName = updateLayoutDto.name;

      const existingLayout = await this.layoutRepository.findOne({
        where: {
          name: newName,
          created_by: currentUser,
        },
      });

      // If found and it's a different layout (not the one being updated)
      if (existingLayout && existingLayout.id !== id) {
        throw new BadRequestException(
          `Layout with name "${newName}" already exists`
        );
      }
    }

    // Remove created_by from updateDto if present (should not be updatable)
    const { created_by, layoutSlots, ...updateData } = updateLayoutDto as any;
    
    // Convert apply_date string to Date if provided
    if (updateData.apply_date) {
      updateData.apply_date = new Date(updateData.apply_date);
    }
    
    // Check if status is being updated to READY
    const statusUpdatedToReady = updateData.status === LayoutStatus.READY && layout.status !== LayoutStatus.READY;

    // Execute transaction to update layout and related entities
    return await this.dataSource.transaction(async (manager) => {
      // Update layout basic information
      Object.assign(layout, updateData);
      const updatedLayout = await manager.save(Layout, layout);

      // Validate model_used if it's being updated or already exists
      if (updatedLayout.model_used) {
        const model = await manager.findOne(Model, {
          where: { id: updatedLayout.model_used },
          withDeleted: false,
        });

        if (!model) {
          throw new NotFoundException(
            `Model with ID "${updatedLayout.model_used}" not found`
          );
        }

        // Check if model is in PUBLISH or INUSE status
        if (model.status !== ModelStatus.PUBLISH && model.status !== ModelStatus.INUSE) {
          throw new BadRequestException(
            `Model with ID "${updatedLayout.model_used}" must be in PUBLISH or INUSE status to be used in a layout. Current status: "${model.status}"`
          );
        }
      }

      // If layoutSlots are being updated, handle them
      if (layoutSlots) {
        // Validate layout slots if provided
        validateLayoutSlots(layoutSlots, updatedLayout.rows, updatedLayout.cols);

        // Validate foreign keys for updated slots
        await this.validateForeignKeysForSlots(manager, layoutSlots, updatedLayout.model_used);

        // Load existing layout with slots for comparison
        const existingLayout = await manager.findOne(Layout, {
          where: { id: updatedLayout.id },
          relations: ['layoutSlots', 'layoutSlots.layoutSlotMapping', 'layoutSlots.layoutSlotMapping.modelSlotProduct'],
        });

        if (existingLayout) {
          // Collect model_slot_product_ids that need to be hard deleted
          const modelSlotProductIdsToDelete: string[] = [];
          
          for (const slot of existingLayout.layoutSlots || []) {
            if (slot.layoutSlotMapping?.model_slot_product_id) {
              modelSlotProductIdsToDelete.push(slot.layoutSlotMapping.model_slot_product_id);
            }
          }

          // Hard delete existing layout slot mappings
          const existingMappings = existingLayout.layoutSlots
            ?.map(slot => slot.layoutSlotMapping)
            .filter(mapping => mapping !== null && mapping !== undefined) || [];
          
          if (existingMappings.length > 0) {
            await manager.remove(LayoutSlotMapping, existingMappings);
          }

          // Hard delete existing slots
          if (existingLayout.layoutSlots && existingLayout.layoutSlots.length > 0) {
            await manager.remove(LayoutSlot, existingLayout.layoutSlots);
          }

          // Hard delete model slot products that were created for this layout
          if (modelSlotProductIdsToDelete.length > 0) {
            const modelSlotProducts = await manager.find(ModelSlotProduct, {
              where: { id: In(modelSlotProductIdsToDelete) },
              withDeleted: false,
            });
            
            if (modelSlotProducts.length > 0) {
              await manager.remove(ModelSlotProduct, modelSlotProducts);
            }
          }

          // Create new layout slots with mappings
          const newLayoutSlots = await Promise.all(
            layoutSlots.map(async (slotDto: any) => {
              let modelSlotProductId: string | undefined;

              // Create ModelSlotProduct only if both model_slot_id and product_id are provided
              if (slotDto.mapping?.model_slot_id && slotDto.mapping?.product_id) {
                const modelSlotProduct = manager.create(ModelSlotProduct, {
                  model_slot_id: slotDto.mapping.model_slot_id,
                  product_id: slotDto.mapping.product_id,
                });

                const savedModelSlotProduct = await manager.save(
                  ModelSlotProduct,
                  modelSlotProduct,
                );

                modelSlotProductId = savedModelSlotProduct.id;
              }

              // Create LayoutSlotMapping
              const mapping = manager.create(LayoutSlotMapping, {
                model_slot_product_id: modelSlotProductId,
                label_id: slotDto.mapping?.label_id,
              });

              // Create layout slot with mapping
              return manager.create(LayoutSlot, {
                row_pos: slotDto.row_pos,
                col_pos: slotDto.col_pos,
                is_active: slotDto.is_active ?? true,
                layoutSlotMapping: mapping,
              });
            }),
          );

          // Update layout with new slots
          updatedLayout.layoutSlots = newLayoutSlots;
          await manager.save(Layout, updatedLayout);
        }
      }

      // If status is updated to READY, validate layout has all required information
      if (statusUpdatedToReady || updatedLayout.status === LayoutStatus.READY) {
        // Reload layout with all relations for validation
        const layoutWithRelations = await manager.findOne(Layout, {
          where: { id: updatedLayout.id },
          relations: ['layoutSlots', 'layoutSlots.layoutSlotMapping', 'layoutSlots.layoutSlotMapping.modelSlotProduct'],
        });

        if (layoutWithRelations) {
          this.validateLayoutForPublish(layoutWithRelations);
        }
      }

      return updatedLayout;
    });
  }

  async remove(id: string): Promise<void> {
    const layout = await this.layoutRepository.findOne({
      where: { id },
      relations: ['layoutSlots', 'layoutSlots.layoutSlotMapping', 'layoutSlots.layoutSlotMapping.modelSlotProduct'],
      withDeleted: false,
    });

    if (!layout) {
      throw new NotFoundException(`Layout with ID "${id}" not found`);
    }

    // Check if layout status allows deletion
    if (layout.status === LayoutStatus.PUBLISH || layout.status === LayoutStatus.INUSE) {
      throw new BadRequestException(
        `Cannot delete layout with status "${layout.status}". Only layouts with status "draft" or "ready" can be deleted.`
      );
    }

    // Execute transaction to soft delete all related entities
    await this.dataSource.transaction(async (manager) => {
      // Collect all layout slot mappings and model_slot_product_ids that need to be deleted
      const layoutSlotMappings: LayoutSlotMapping[] = [];
      const modelSlotProductIds: string[] = [];
      
      for (const layoutSlot of layout.layoutSlots || []) {
        if (layoutSlot.layoutSlotMapping) {
          layoutSlotMappings.push(layoutSlot.layoutSlotMapping);
          
          if (layoutSlot.layoutSlotMapping.model_slot_product_id) {
            modelSlotProductIds.push(layoutSlot.layoutSlotMapping.model_slot_product_id);
          }
        }
      }

      // Soft delete layout slot mappings first
      if (layoutSlotMappings.length > 0) {
        await manager.softRemove(LayoutSlotMapping, layoutSlotMappings);
      }

      // Soft delete layout slots
      if (layout.layoutSlots && layout.layoutSlots.length > 0) {
        await manager.softRemove(LayoutSlot, layout.layoutSlots);
      }

      // Soft delete model slot products that were created for this layout
      if (modelSlotProductIds.length > 0) {
        const modelSlotProducts = await manager.find(ModelSlotProduct, {
          where: { id: In(modelSlotProductIds) },
          withDeleted: false,
        });
        
        if (modelSlotProducts.length > 0) {
          await manager.softRemove(ModelSlotProduct, modelSlotProducts);
        }
      }

      // Finally, soft delete the layout itself
      await manager.softRemove(Layout, layout);
    });
  }


  /**
   * Private methods
   */
  
  /**
   * Validate layout has all required information for publishing
   */
  private validateLayoutForPublish(layout: Layout): void {
    const expectedSlotsCount = layout.rows * layout.cols;
    
    // Check if layout has all slots
    if (!layout.layoutSlots || layout.layoutSlots.length !== expectedSlotsCount) {
      throw new BadRequestException(
        `Layout must have exactly ${expectedSlotsCount} layout slots (rows * cols = ${layout.rows} * ${layout.cols}), but got ${layout.layoutSlots?.length || 0}`
      );
    }

    // Check enabled slots have complete information
    const enabledSlots = layout.layoutSlots.filter(slot => slot.is_active);
    
    for (const slot of enabledSlots) {
      // Check if slot has mapping
      if (!slot.layoutSlotMapping) {
        throw new BadRequestException(
          `Layout slot at position (row: ${slot.row_pos}, col: ${slot.col_pos}) is enabled but missing layout-slot-mapping`
        );
      }

      // Check if mapping has model-slot-product
      if (!slot.layoutSlotMapping.model_slot_product_id || !slot.layoutSlotMapping.modelSlotProduct) {
        throw new BadRequestException(
          `Layout slot at position (row: ${slot.row_pos}, col: ${slot.col_pos}) has mapping but missing model-slot-product`
        );
      }
    }
  }
  
  /**
   * Validate foreign keys for layout slots (used in update)
   */
  private async validateForeignKeysForSlots(
    manager: any,
    layoutSlots: any[],
    modelUsed?: string,
  ): Promise<void> {
    // Collect all unique foreign keys from mappings
    const modelSlotIds = new Set<string>();
    const labelIds = new Set<string>();
    const productIds = new Set<string>();

    for (const slot of layoutSlots) {
      if (slot.mapping?.model_slot_id) {
        modelSlotIds.add(slot.mapping.model_slot_id);
      }
      if (slot.mapping?.label_id) {
        labelIds.add(slot.mapping.label_id);
      }
      if (slot.mapping?.product_id) {
        productIds.add(slot.mapping.product_id);
      }
    }

    // Validate all model_slot_ids
    if (modelSlotIds.size > 0) {
      const modelSlotIdsArray = Array.from(modelSlotIds);
      const modelSlots = await manager.find(ModelSlot, {
        where: { id: In(modelSlotIdsArray) },
        withDeleted: false,
      });

      const foundModelSlotIds = new Set(modelSlots.map((slot) => slot.id));
      const missingModelSlotIds = modelSlotIdsArray.filter(
        (id) => !foundModelSlotIds.has(id),
      );

      if (missingModelSlotIds.length > 0) {
        throw new NotFoundException(
          `ModelSlot(s) with ID(s) "${missingModelSlotIds.join(', ')}" not found`
        );
      }

      // If model_used is provided, validate that all model_slot_ids belong to that model
      if (modelUsed) {
        const invalidModelSlotIds = modelSlots
          .filter((slot) => slot.model_id !== modelUsed)
          .map((slot) => slot.id);

        if (invalidModelSlotIds.length > 0) {
          throw new BadRequestException(
            `ModelSlot(s) with ID(s) "${invalidModelSlotIds.join(', ')}" do not belong to model "${modelUsed}"`
          );
        }
      }
    }

    // Validate all label_ids if provided
    if (labelIds.size > 0) {
      const labelIdsArray = Array.from(labelIds);
      const labels = await manager.find(Label, {
        where: { id: In(labelIdsArray) },
        withDeleted: false,
      });

      const foundLabelIds = new Set(labels.map((label) => label.id));
      const missingLabelIds = labelIdsArray.filter(
        (id) => !foundLabelIds.has(id),
      );

      if (missingLabelIds.length > 0) {
        throw new NotFoundException(
          `Label(s) with ID(s) "${missingLabelIds.join(', ')}" not found`
        );
      }
    }

    // Validate all product_ids if provided
    if (productIds.size > 0) {
      const productIdsArray = Array.from(productIds);
      const products = await manager.find(Product, {
        where: { id: In(productIdsArray) },
        withDeleted: false,
      });

      const foundProductIds = new Set(products.map((product) => product.id));
      const missingProductIds = productIdsArray.filter(
        (id) => !foundProductIds.has(id),
      );

      if (missingProductIds.length > 0) {
        throw new NotFoundException(
          `Product(s) with ID(s) "${missingProductIds.join(', ')}" not found`
        );
      }
    }
  }

  /**
   * Validate all foreign keys before creating layout
   */
  private async validateForeignKeys(createLayoutDto: CreateLayoutDto): Promise<void> {
    // Validate model_used if provided
    if (createLayoutDto.model_used) {
      const model = await this.modelRepository.findOne({
        where: { id: createLayoutDto.model_used },
        withDeleted: false,
      });

      if (!model) {
        throw new NotFoundException(
          `Model with ID "${createLayoutDto.model_used}" not found`
        );
      }

      // Check if model is in PUBLISH or INUSE status
      if (model.status !== ModelStatus.PUBLISH && model.status !== ModelStatus.INUSE) {
        throw new BadRequestException(
          `Model with ID "${createLayoutDto.model_used}" must be in PUBLISH or INUSE status to be used in a layout. Current status: "${model.status}"`
        );
      }
    }

    // Collect all unique foreign keys from mappings
    const modelSlotIds = new Set<string>();
    const labelIds = new Set<string>();
    const productIds = new Set<string>();

    for (const slot of createLayoutDto.layoutSlots) {
      if (slot.mapping.model_slot_id) {
        modelSlotIds.add(slot.mapping.model_slot_id);
      }
      if (slot.mapping.label_id) {
        labelIds.add(slot.mapping.label_id);
      }
      if (slot.mapping.product_id) {
        productIds.add(slot.mapping.product_id);
      }
    }

    // Validate all model_slot_ids
    if (modelSlotIds.size > 0) {
      const modelSlotIdsArray = Array.from(modelSlotIds);
      const modelSlots = await this.modelSlotRepository.find({
        where: { id: In(modelSlotIdsArray) },
        withDeleted: false,
      });

      const foundModelSlotIds = new Set(modelSlots.map((slot) => slot.id));
      const missingModelSlotIds = modelSlotIdsArray.filter(
        (id) => !foundModelSlotIds.has(id),
      );

      if (missingModelSlotIds.length > 0) {
        throw new NotFoundException(
          `ModelSlot(s) with ID(s) "${missingModelSlotIds.join(', ')}" not found`
        );
      }

      // If model_used is provided, validate that all model_slot_ids belong to that model
      if (createLayoutDto.model_used) {
        const invalidModelSlotIds = modelSlots
          .filter((slot) => slot.model_id !== createLayoutDto.model_used)
          .map((slot) => slot.id);

        if (invalidModelSlotIds.length > 0) {
          throw new BadRequestException(
            `ModelSlot(s) with ID(s) "${invalidModelSlotIds.join(', ')}" do not belong to model "${createLayoutDto.model_used}"`
          );
        }
      }
    }

    // Validate all label_ids if provided
    if (labelIds.size > 0) {
      const labelIdsArray = Array.from(labelIds);
      const labels = await this.labelRepository.find({
        where: { id: In(labelIdsArray) },
        withDeleted: false,
      });

      const foundLabelIds = new Set(labels.map((label) => label.id));
      const missingLabelIds = labelIdsArray.filter(
        (id) => !foundLabelIds.has(id),
      );

      if (missingLabelIds.length > 0) {
        throw new NotFoundException(
          `Label(s) with ID(s) "${missingLabelIds.join(', ')}" not found`
        );
      }
    }

    // Validate all product_ids if provided
    if (productIds.size > 0) {
      const productIdsArray = Array.from(productIds);
      const products = await this.productRepository.find({
        where: { id: In(productIdsArray) },
        withDeleted: false,
      });

      const foundProductIds = new Set(products.map((product) => product.id));
      const missingProductIds = productIdsArray.filter(
        (id) => !foundProductIds.has(id),
      );

      if (missingProductIds.length > 0) {
        throw new NotFoundException(
          `Product(s) with ID(s) "${missingProductIds.join(', ')}" not found`
        );
      }
    }
  }
}
