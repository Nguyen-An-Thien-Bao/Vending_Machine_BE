import { IsNotEmpty, IsString, IsNumber, IsOptional, IsEnum, IsDateString, Min, Max, IsDefined } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductState } from 'src/db/entities/products.entity';

export class CreateProductDto {
  @IsNotEmpty({ message: 'name should not be empty' })
  @IsString({ message: 'name must be a string' })
  @ApiProperty({ description: 'Product name', example: 'Coca Cola 330ml' })
  name: string;

  @IsDefined({ message: 'thumbnail is required' })
  @IsNotEmpty({ message: 'thumbnail should not be empty' })
  @IsString({ message: 'thumbnail must be a string' })
  @ApiProperty({ description: 'Product thumbnail URL', example: 'https://toppng.com/uploads/preview/pepsi-11528331449u5hyzmfwnd.png' })
  thumbnail: string;

  @IsDefined({ message: 'price is required' })
  @IsNotEmpty({ message: 'price should not be empty' })
  @IsNumber({}, { message: 'price must be a number' })
  @Min(0, { message: 'price must be at least 0' })
  @ApiProperty({ description: 'Product price', example: 15000 })
  price: number;

  @IsOptional()
  @IsString({ message: 'shape must be a string' })
  @ApiPropertyOptional({ description: 'Product shape', example: 'Cylindrical' })
  shape?: string;

  @IsNotEmpty({ message: 'product_type should not be empty' })
  @IsString({ message: 'product_type must be a string' })
  @ApiProperty({ description: 'Product type', example: 'Cans' })
  product_type: string;

  @IsDefined({ message: 'temperature is required' })
  @IsNotEmpty({ message: 'temperature should not be empty' })
  @IsNumber({}, { message: 'temperature must be a number' })
  @ApiPropertyOptional({ description: 'Product temperature', example: 2 })
  @Min(0, { message: 'temperature must be at least 0' })
  @Max(2, { message: 'temperature must be at most 2' })
  temperature: number;

  @IsOptional()
  @IsDateString({}, { message: 'start_date must be a valid date string' })
  @ApiPropertyOptional({ description: 'Product start date', example: '2024-01-01' })
  start_date?: string;

  @IsOptional()
  @IsString({ message: 'adv_url must be a string' })
  @ApiPropertyOptional({ description: 'Advertisement URL', example: 'https://example.com/ad' })
  adv_url?: string;

  @IsOptional()
  @IsEnum(ProductState, { message: 'state must be ACTIVE, NEW, CHANGED, or ARCHIVED' })
  @ApiPropertyOptional({ description: 'Product state', enum: ProductState, default: ProductState.ACTIVE })
  state?: ProductState;
}
