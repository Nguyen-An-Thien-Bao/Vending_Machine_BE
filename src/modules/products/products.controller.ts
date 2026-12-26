import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { GetProductsQueryDto } from './dto/get-products-query.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { Product } from 'src/db/entities/products.entity';
import { PaginatedResponse } from 'src/common/types/paginated-response.type';

@ApiTags('Products')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  async create(@Body() createProductDto: CreateProductDto): Promise<Product> {
    return this.productsService.create(createProductDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all products with pagination and filters' })
  @ApiQuery({ name: 'page', required: true, description: 'Page number', example: 1 })
  @ApiQuery({ name: 'itemPerPage', required: true, description: 'Number of items per page', example: 10 })
  @ApiQuery({ name: 'textSearch', required: false, description: 'Search text in name field' })
  @ApiQuery({ name: 'temperature', required: false, description: 'Filter by temperature (0=COLD, 1=HOT, 2=NORMAL)' })
  @ApiQuery({ name: 'product_type', required: false, description: 'Filter by product type' })
  async findAll(@Query() queryDto: GetProductsQueryDto): Promise<PaginatedResponse<Product>> {
    return this.productsService.findAll(queryDto);
  }

  @Get(':id/layouts-used')
  @ApiOperation({ summary: 'Get list of layouts using a specific product' })
  async getLayoutsByProductId(@Param('id') id: string): Promise<Array<{ id: string; name: string }>> {
    return this.productsService.getLayoutsByProductId(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by ID' })
  async findOne(@Param('id') id: string): Promise<Product> {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a product' })
  async update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto): Promise<Product> {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.productsService.remove(id);
  }
}
