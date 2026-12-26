import { IsNotEmpty, IsInt, Min, IsOptional, IsString, IsEnum, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LayoutStatus } from 'src/db/entities/layout.entity';

export class GetLayoutsQueryDto {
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
  @ApiPropertyOptional({ description: 'Search text in name field' })
  textSearch?: string;

  @IsOptional()
  @IsEnum(LayoutStatus, { message: 'status must be a valid LayoutStatus' })
  @ApiPropertyOptional({ 
    description: 'Filter by layout status', 
    enum: LayoutStatus,
  })
  status?: LayoutStatus;

  @IsOptional()
  @IsString({ message: 'model_used must be a string (UUID)' })
  @ApiPropertyOptional({ description: 'Filter by model ID being used' })
  model_used?: string;

  @IsOptional()
  @IsString({ message: 'orderBy must be a string' })
  @IsIn(['ASC', 'DESC'], { message: 'orderBy must be either ASC or DESC' })
  @ApiPropertyOptional({ 
    description: 'Order direction', 
    enum: ['ASC', 'DESC'],
    default: 'DESC'
  })
  orderBy?: 'ASC' | 'DESC';

  @IsOptional()
  @IsString({ message: 'orderAt must be a string' })
  @IsIn(['created_at', 'updated_at', 'name', 'status', 'apply_date'], { 
    message: 'orderAt must be one of: created_at, updated_at, name, status, apply_date' 
  })
  @ApiPropertyOptional({ 
    description: 'Field to order by', 
    enum: ['created_at', 'updated_at', 'name', 'status', 'apply_date'],
    default: 'created_at'
  })
  orderAt?: 'created_at' | 'updated_at' | 'name' | 'status' | 'apply_date';
}

