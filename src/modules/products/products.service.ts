import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { GetProductsQueryDto } from './dto/get-products-query.dto';
import { Product } from 'src/db/entities/products.entity';
import { PaginatedResponse } from '../../common/types/paginated-response.type';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const product = this.productRepository.create({
      ...createProductDto,
      start_date: createProductDto.start_date ? new Date(createProductDto.start_date) : undefined,
    });
    return await this.productRepository.save(product);
  }

  async findAll(queryDto: GetProductsQueryDto): Promise<PaginatedResponse<Product>> {
    const { page, itemPerPage, textSearch, temperature, product_type } = queryDto;

    // Build query
    const queryBuilder = this.productRepository.createQueryBuilder('product');

    // Filter by textSearch (name)
    if (textSearch) {
      queryBuilder.andWhere('product.name ILIKE :textSearch', {
        textSearch: `%${textSearch}%`,
      });
    }

    // Filter by temperature
    if (temperature) {
      queryBuilder.andWhere('product.temperature = :temperature', { temperature });
    }

    // Filter by product_type
    if (product_type) {
      queryBuilder.andWhere('product.product_type = :product_type', { product_type });
    }

    // Order by createdAt DESC
    queryBuilder.orderBy('product.created_at', 'DESC');

    // Calculate skip
    const skip = (page - 1) * itemPerPage;

    // Get total count
    const totalItems = await queryBuilder.getCount();

    // Get paginated data
    const products = await queryBuilder.skip(skip).take(itemPerPage).getMany();

    // Get product IDs
    const productIds = products.map((p) => p.id);

    // Count layouts using each product
    const layoutCounts = await this.getLayoutCountsByProductIds(productIds);

    // Map products with used_by count
    const data = products.map((product) => ({
      ...product,
      used_by: layoutCounts.get(product.id) || 0,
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

  /**
   * Get count of layouts using each product
   * @param productIds Array of product IDs
   * @returns Map of productId -> layout count
   */
  private async getLayoutCountsByProductIds(productIds: string[]): Promise<Map<string, number>> {
    if (productIds.length === 0) {
      return new Map();
    }

    const result = await this.dataSource
      .createQueryBuilder()
      .select('msp.product_id', 'product_id')
      .addSelect('COUNT(DISTINCT l.id)', 'layout_count')
      .from('model_slot_products', 'msp')
      .innerJoin('layout_slot_mapping', 'lsm', 'lsm.model_slot_product_id = msp.id')
      .innerJoin('layout_slots', 'ls', 'ls.id = lsm.layout_slot_id')
      .innerJoin('layouts', 'l', 'l.id = ls.layout_id')
      .where('msp.product_id IN (:...productIds)', { productIds })
      .andWhere('msp.deleted_at IS NULL')
      .andWhere('lsm.deleted_at IS NULL')
      .andWhere('ls.deleted_at IS NULL')
      .andWhere('l.deleted_at IS NULL')
      .groupBy('msp.product_id')
      .getRawMany();

    const countsMap = new Map<string, number>();
    result.forEach((row) => {
      countsMap.set(row.product_id, parseInt(row.layout_count, 10));
    });

    return countsMap;
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['modelSlotProducts'],
    });

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    
    // Handle date conversion if start_date is provided
    const updateData: Partial<Product> = { 
      ...updateProductDto, start_date: updateProductDto.start_date ? new Date(updateProductDto.start_date) : undefined 
    };

    Object.assign(product, updateData);
    
    return await this.productRepository.save(product);
  }

  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);
    await this.productRepository.softRemove(product);
  }

  /**
   * Get list of layouts using a specific product
   * @param productId Product ID
   * @returns Array of layouts with id and name only
   */
  async getLayoutsByProductId(productId: string): Promise<Array<{ id: string; name: string }>> {
    // First, verify product exists
    const product = await this.productRepository.findOne({
      where: { id: productId },
      withDeleted: false,
    });

    if (!product) {
      throw new NotFoundException(`Product with ID "${productId}" not found`);
    }

    // Query layouts using the product via ModelSlotProduct
    const layouts = await this.dataSource
      .createQueryBuilder()
      .select('l.id', 'id')
      .addSelect('l.name', 'name')
      .from('model_slot_products', 'msp')
      .innerJoin('layout_slot_mapping', 'lsm', 'lsm.model_slot_product_id = msp.id')
      .innerJoin('layout_slots', 'ls', 'ls.id = lsm.layout_slot_id')
      .innerJoin('layouts', 'l', 'l.id = ls.layout_id')
      .where('msp.product_id = :productId', { productId })
      .andWhere('msp.deleted_at IS NULL')
      .andWhere('lsm.deleted_at IS NULL')
      .andWhere('ls.deleted_at IS NULL')
      .andWhere('l.deleted_at IS NULL')
      .groupBy('l.id')
      .addGroupBy('l.name')
      .orderBy('l.name', 'ASC')
      .getRawMany();

    return layouts.map((layout) => ({
      id: layout.id,
      name: layout.name,
    }));
  }
}
