import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';
import { GetModelsQueryDto } from './dto/get-models-query.dto';
import { GetActiveModelsQueryDto } from './dto/get-active-models-query.dto';
import { Model } from 'src/db/entities/model.entity';
import { ModelStatus } from 'src/db/entities/model.entity';
import { ModelSlot } from 'src/db/entities/model-slot.entity';
import { validateModelSlots } from 'src/common/helpers/validate-model-slots.helper';
import { PaginatedResponse } from 'src/common/types/paginated-response.type';

@Injectable()
export class ModelsService {
  constructor(
    @InjectRepository(Model)
    private readonly modelRepository: Repository<Model>,

    private readonly dataSource: DataSource,
  ) {}

  async create(createModelDto: CreateModelDto, createdBy: string): Promise<Model> {
    // Check if model with same name and created_by already exists
    const existingModel = await this.modelRepository.findOne({
      where: {
        name: createModelDto.name,
        created_by: createdBy,
      },
      withDeleted: false,
    });

    if (existingModel) {
      throw new BadRequestException(
        `Model with name "${createModelDto.name}" already exists`
      );
    }

    // Validate model slots structure (position, count)
    validateModelSlots(createModelDto.modelSlots, createModelDto.row, createModelDto.col);

    // Determine final status
    const finalStatus = createModelDto.status || ModelStatus.DRAFT;

    // If status is READY, validate all model slots have complete settings
    if (finalStatus === ModelStatus.READY) {
      this.validateModelSlotsForReady(createModelDto.modelSlots);
    }

    // Execute transaction - automatically handles commit/rollback/release
    return await this.dataSource.transaction(async (manager) => {
      // Create model slots with model relationship (for cascade insert)
      // For DRAFT status, allow empty product_type and capacity
      const modelSlots = createModelDto.modelSlots.map((slotDto) => {
        const slotData: Partial<ModelSlot> = {
          row_pos: slotDto.row_pos,
          col_pos: slotDto.col_pos,

          ...(slotDto.is_active !== undefined && { is_active: slotDto.is_active }),
          ...(slotDto.temperature !== undefined && { temperature: slotDto.temperature }),
          ...(slotDto.product_type !== undefined && { product_type: slotDto.product_type }),
          ...(slotDto.capacity !== undefined && { capacity: slotDto.capacity }),
        };
        return manager.create(ModelSlot, slotData);
      });

      // Create model with modelSlots assigned (cascade will auto-insert slots)
      const model = manager.create(Model, {
        code: createModelDto.code,
        name: createModelDto.name,
        status: finalStatus,
        description: createModelDto.description,
        row: createModelDto.row,
        col: createModelDto.col,
        created_by: createdBy,
        modelSlots, // Assign slots - cascade insert will handle saving
      });

      // Save model - cascade insert will automatically save modelSlots
      const savedModel = await manager.save(Model, model);

      // Return model with slots (already loaded from cascade)
      return savedModel;
    });
  }

  async findAll(queryDto: GetModelsQueryDto): Promise<PaginatedResponse<Model & { layout_using: number }>> {
    const { page, itemPerPage, textSearch, status, created_by, orderBy = 'DESC', orderAt = 'created_at' } = queryDto;

    // Build query
    const queryBuilder = this.modelRepository.createQueryBuilder('model');

    // Filter by textSearch (name or code)
    if (textSearch) {
      queryBuilder.andWhere(
        '(model.name ILIKE :textSearch OR model.code ILIKE :textSearch)',
        {
          textSearch: `%${textSearch}%`,
        },
      );
    }

    // Filter by status
    if (status) {
      queryBuilder.andWhere('model.status = :status', { status });
    }

    // Filter by created_by
    if (created_by) {
      queryBuilder.andWhere('model.created_by = :created_by', { created_by });
    }

    // Order by orderAt field with orderBy direction (default: created_at DESC)
    queryBuilder.orderBy(`model.${orderAt}`, orderBy);

    // Calculate skip
    const skip = (page - 1) * itemPerPage;

    // Get total count
    const totalItems = await queryBuilder.getCount();

    // Get paginated data
    const models = await queryBuilder.skip(skip).take(itemPerPage).getMany();

    // Get model IDs
    const modelIds = models.map((m) => m.id);

    // Count layouts using each model
    const layoutCounts = await this.getLayoutCountsByModelIds(modelIds);

    // Map models with layout_using count
    const data = models.map((model) => ({
      ...model,
      layout_using: layoutCounts.get(model.id) || 0,
    }));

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

  async findOne(id: string): Promise<Model> {
    const model = await this.modelRepository.findOne({
      where: { id },
      relations: ['modelSlots', 'layouts'],
    });

    if (!model) {
      throw new NotFoundException(`Model with ID "${id}" not found`);
    }

    return model;
  }

  async findActive(queryDto: GetActiveModelsQueryDto): Promise<{
    data: (Model & { layout_using: number })[];
    hasNext: boolean;
    nextCursor?: string;
  }> {
    const { cursor, limit = 20 } = queryDto;

    // Build query
    const queryBuilder = this.modelRepository.createQueryBuilder('model');

    // Filter by status: only PUBLISH and INUSE
    queryBuilder.andWhere('model.status IN (:...statuses)', {
      statuses: [ModelStatus.PUBLISH, ModelStatus.INUSE],
    });

    // Decode cursor if provided
    let cursorData: { updated_at: string; id: string } | null = null;
    if (cursor) {
      try {
        const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
        cursorData = JSON.parse(decoded);
      } catch (error) {
        throw new BadRequestException('Invalid cursor format');
      }
    }

    // Apply cursor filter if exists
    if (cursorData) {
      // Convert cursor updated_at string to Date for proper comparison
      const cursorUpdatedAt = new Date(cursorData.updated_at);
      queryBuilder.andWhere(
        '(model.updated_at < :cursorUpdatedAt OR (model.updated_at = :cursorUpdatedAt AND model.id < :cursorId))',
        {
          cursorUpdatedAt,
          cursorId: cursorData.id,
        },
      );
    }

    // Order by updated_at DESC, id DESC
    queryBuilder.orderBy('model.updated_at', 'DESC');
    queryBuilder.addOrderBy('model.id', 'DESC');

    // Query limit + 1 to determine hasNext
    const models = await queryBuilder.take(limit + 1).getMany();

    // Determine hasNext
    const hasNext = models.length > limit;
    const data = hasNext ? models.slice(0, limit) : models;

    // Get model IDs for layout count
    const modelIds = data.map((m) => m.id);
    const layoutCounts = await this.getLayoutCountsByModelIds(modelIds);

    // Map models with layout_using count
    const dataWithLayoutUsing = data.map((model) => ({
      ...model,
      layout_using: layoutCounts.get(model.id) || 0,
    }));

    // Generate nextCursor if hasNext
    let nextCursor: string | undefined;
    if (hasNext && data.length > 0) {
      const lastModel = data[data.length - 1];
      // Use updatedAt if available, otherwise fallback to createdAt
      // Since we order by updated_at DESC, updatedAt should exist, but handle edge case
      const timestamp = lastModel.updatedAt ?? lastModel.createdAt;
      const cursorPayload = {
        updated_at: timestamp.toISOString(),
        id: lastModel.id,
      };
      nextCursor = Buffer.from(JSON.stringify(cursorPayload)).toString('base64');
    }

    return {
      data: dataWithLayoutUsing,
      hasNext,
      ...(nextCursor && { nextCursor }),
    };
  }

  async update(id: string, updateModelDto: UpdateModelDto, currentUser: string): Promise<Model> {
    const model = await this.findOne(id);

    // Check if user owns this model
    if (model.created_by !== currentUser) {
      throw new BadRequestException('You can only update your own models');
    }

    // Check if model status allows update
    if (model.status === ModelStatus.PUBLISH || model.status === ModelStatus.INUSE) {
      throw new BadRequestException(
        `Cannot update model with status "${model.status}". Only models with status "draft" or "ready" can be updated.`
      );
    }

    // Check if name is being updated and if it violates unique constraint
    const nameChanged = updateModelDto.name && updateModelDto.name !== model.name;

    if (nameChanged) {
      const newName = updateModelDto.name;

      const existingModel = await this.modelRepository.findOne({
        where: {
          name: newName,
          created_by: currentUser,
        },
      });

      // If found and it's a different model (not the one being updated)
      if (existingModel && existingModel.id !== id) {
        throw new BadRequestException(
          `Model with name "${newName}" already exists`
        );
      }
    }

    // Remove created_by and modelSlots from updateDto if present
    const { created_by, modelSlots, ...updateData } = updateModelDto as any;

    // Determine final row and col values (use updated values if provided, otherwise use existing)
    const finalRow = updateData.row ?? model.row;
    const finalCol = updateData.col ?? model.col;

    // Validate model slots if provided
    if (modelSlots) {
      validateModelSlots(modelSlots, finalRow, finalCol);
    }

    // Execute transaction to update model and related entities
    return await this.dataSource.transaction(async (manager) => {
      // Update model basic information
      Object.assign(model, updateData);
      const updatedModel = await manager.save(Model, model);

      // If modelSlots are being updated, handle them
      if (modelSlots) {
        // Load existing model with slots
        const existingModel = await manager.findOne(Model, {
          where: { id: updatedModel.id },
          relations: ['modelSlots'],
        });

        if (existingModel) {
          // Hard delete existing slots (cascade will handle ModelSlotProduct deletion)
          if (existingModel.modelSlots && existingModel.modelSlots.length > 0) {
            await manager.remove(ModelSlot, existingModel.modelSlots);
          }

          // Create new model slots
          const newModelSlots = modelSlots.map((slotDto) =>
            manager.create(ModelSlot, {
              model_id: updatedModel.id,
              row_pos: slotDto.row_pos,
              col_pos: slotDto.col_pos,
              is_active: slotDto.is_active ?? true,
              temperature: slotDto.temperature ?? 2,
              product_type: slotDto.product_type,
              capacity: slotDto.capacity,
            })
          );

          // Save new slots
          await manager.save(ModelSlot, newModelSlots);
        }
      }

      // Reload model with slots to return complete data
      const modelWithSlots = await manager.findOne(Model, {
        where: { id: updatedModel.id },
        relations: ['modelSlots'],
      });

      return modelWithSlots || updatedModel;
    });
  }

  async remove(id: string): Promise<void> {
    const model = await this.findOne(id);
    await this.modelRepository.softRemove(model);
  }

  async publish(id: string): Promise<Model> {
    const model = await this.modelRepository.findOne({
      where: { id },
      relations: ['modelSlots'],
      withDeleted: false,
    });

    if (!model) {
      throw new NotFoundException(`Model with ID "${id}" not found`);
    }

    // Validate model has all required information for publishing
    this.validateModelForPublish(model);

    // Update status to PUBLISH
    model.status = ModelStatus.PUBLISH;
    return await this.modelRepository.save(model);
  }

  async unpublish(id: string): Promise<Model> {
    const model = await this.modelRepository.findOne({
      where: { id },
      withDeleted: false,
    });

    if (!model) {
      throw new NotFoundException(`Model with ID "${id}" not found`);
    }

    // Check if model is INUSE - cannot unpublish
    if (model.status === ModelStatus.INUSE) {
      throw new BadRequestException(
        `Cannot unpublish model with status "${model.status}". Models in use cannot be unpublished.`
      );
    }

    // Check if model is already not published
    if (model.status !== ModelStatus.PUBLISH) {
      throw new BadRequestException(
        `Model with status "${model.status}" cannot be unpublished. Only models with status "publish" can be unpublished.`
      );
    }

    // Update status to DRAFT
    model.status = ModelStatus.DRAFT;
    return await this.modelRepository.save(model);
  }

  async duplicate(id: string, createdBy: string): Promise<Model> {
    // Load original model with all relations
    const originalModel = await this.modelRepository.findOne({
      where: { id },
      relations: ['modelSlots'],
      withDeleted: false,
    });

    if (!originalModel) {
      throw new NotFoundException(`Model with ID "${id}" not found`);
    }

    // Check if duplicated model name already exists
    const duplicateName = `${originalModel.name} (Copy)`;
    const existingModel = await this.modelRepository.findOne({
      where: {
        name: duplicateName,
        created_by: createdBy,
      },
      withDeleted: false,
    });

    let newName: string;
    if (existingModel) {
      // If name exists, append timestamp
      const timestamp = new Date().getTime();
      newName = `${duplicateName} - copy ${timestamp}`;
    } else {
      newName = duplicateName;
    }

    // Execute transaction to duplicate model
    // Keep original code as it's not unique
    return await this.dataSource.transaction(async (manager) => {
      return await this.duplicateModelWithName(manager, originalModel, newName, createdBy);
    });
  }

  /**
   * Helper method to duplicate model with given name
   */
  private async duplicateModelWithName(
    manager: any,
    originalModel: Model,
    newName: string,
    createdBy: string,
  ): Promise<Model> {
    // Duplicate model slots
    const duplicatedSlots = (originalModel.modelSlots || []).map((originalSlot) =>
      manager.create(ModelSlot, {
        row_pos: originalSlot.row_pos,
        col_pos: originalSlot.col_pos,
        is_active: originalSlot.is_active,
        temperature: originalSlot.temperature,
        product_type: originalSlot.product_type,
        capacity: originalSlot.capacity,
      }),
    );

    // Create duplicated model
    // Keep original code as it's not unique
    const duplicatedModel = manager.create(Model, {
      code: originalModel.code,
      name: newName,
      status: ModelStatus.DRAFT,
      description: originalModel.description,
      row: originalModel.row,
      col: originalModel.col,
      created_by: createdBy,
      modelSlots: duplicatedSlots,
    });

    // Save duplicated model - cascade will save slots
    return await manager.save(Model, duplicatedModel);
  }

  /**
   * Validate model slots have all required settings for READY status
   */
  private validateModelSlotsForReady(modelSlots: any[]): void {
    for (const slot of modelSlots) {
      if (!slot.product_type || slot.product_type.trim() === '') {
        throw new BadRequestException(
          `Model slot at position (row: ${slot.row_pos}, col: ${slot.col_pos}) is missing required field: product_type`
        );
      }

      if (!slot.capacity || slot.capacity.trim() === '') {
        throw new BadRequestException(
          `Model slot at position (row: ${slot.row_pos}, col: ${slot.col_pos}) is missing required field: capacity`
        );
      }
    }
  }

  /**
   * Get count of layouts using each model
   * @param modelIds Array of model IDs
   * @returns Map of modelId -> layout count
   */
  private async getLayoutCountsByModelIds(modelIds: string[]): Promise<Map<string, number>> {
    if (modelIds.length === 0) {
      return new Map();
    }

    const result = await this.dataSource
      .createQueryBuilder()
      .select('layout.model_used', 'model_id')
      .addSelect('COUNT(DISTINCT layout.id)', 'layout_count')
      .from('layouts', 'layout')
      .where('layout.model_used IN (:...modelIds)', { modelIds })
      .andWhere('layout.deleted_at IS NULL')
      .groupBy('layout.model_used')
      .getRawMany();

    const countsMap = new Map<string, number>();
    result.forEach((row) => {
      countsMap.set(row.model_id, parseInt(row.layout_count, 10));
    });

    return countsMap;
  }

  /**
   * Validate model has all required information for publishing
   */
  private validateModelForPublish(model: Model): void {
    const expectedSlotsCount = model.row * model.col;
    
    // Check if model has all slots
    if (!model.modelSlots || model.modelSlots.length !== expectedSlotsCount) {
      throw new BadRequestException(
        `Model must have exactly ${expectedSlotsCount} model slots (rows * cols = ${model.row} * ${model.col}), but got ${model.modelSlots?.length || 0}`
      );
    }

    // Check all slots have required fields
    for (const slot of model.modelSlots) {
      if (!slot.product_type || slot.product_type.trim() === '') {
        throw new BadRequestException(
          `Model slot at position (row: ${slot.row_pos}, col: ${slot.col_pos}) is missing required field: product_type`
        );
      }

      if (!slot.capacity || slot.capacity.trim() === '') {
        throw new BadRequestException(
          `Model slot at position (row: ${slot.row_pos}, col: ${slot.col_pos}) is missing required field: capacity`
        );
      }
    }
  }
}
