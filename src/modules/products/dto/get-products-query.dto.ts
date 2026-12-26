import { IsNotEmpty, IsInt, Min, IsOptional, IsString, IsNumber, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GetProductsQueryDto {
  @IsNotEmpty({ message: 'page should not be empty' })
  @Type(() => Number)
  @IsInt({ message: 'page must be an integer' })
  @Min(1, { message: 'page must be at least 1' })
  @ApiProperty({ description: 'Page number', example: 1, minimum: 1 })
  page: number;

  @IsNotEmpty({ message: 'itemPerPage should not be empty' })
  @Type(() => Number)
  @IsInt({ message: 'itemPerPage must be an integer' })
  @Min(1, { message: 'itemPerPage must be at least 1' })
  @ApiProperty({ description: 'Number of items per page', example: 10, minimum: 1 })
  itemPerPage: number;

  @IsOptional()
  @IsString({ message: 'textSearch must be a string' })
  @ApiPropertyOptional({ description: 'Search text in name field', example: 'cola' })
  textSearch?: string;

  @IsOptional()
  @IsNumber({}, { message: 'temperature must be a number' })
  @ApiPropertyOptional({ description: 'Filter by temperature', example: 2 })
  @Min(0, { message: 'temperature must be at least 0' })
  @Max(2, { message: 'temperature must be at most 2' })
  temperature?: number;

  @IsOptional()
  @IsString({ message: 'product_type must be a string' })
  @ApiPropertyOptional({ description: 'Filter by product type', example: 'cans' })
  product_type?: string;
}

