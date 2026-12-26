import { IsNotEmpty, IsInt, Min, IsOptional, IsString, IsDateString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GetLogsQueryDto {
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
  @ApiPropertyOptional({ description: 'Search text in description field' })
  textSearch?: string;

  @IsOptional()
  @IsString({ message: 'created_by must be a string' })
  @ApiPropertyOptional({ description: 'Filter by user who created the log' })
  created_by?: string;

  @IsOptional()
  @IsDateString({}, { message: 'start must be a valid date string (ISO format)' })
  @ApiPropertyOptional({ description: 'Start date for filtering (ISO format)' })
  start?: string;

  @IsOptional()
  @IsDateString({}, { message: 'end must be a valid date string (ISO format)' })
  @ApiPropertyOptional({ description: 'End date for filtering (ISO format)' })
  end?: string;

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
  @IsIn(['created_at', 'updated_at', 'module', 'activity', 'description', 'created_by'], { 
    message: 'orderAt must be one of: created_at, updated_at, module, activity, description, created_by' 
  })
  @ApiPropertyOptional({ 
    description: 'Field to order by', 
    enum: ['created_at', 'updated_at', 'module', 'activity', 'description', 'created_by'],
    default: 'created_at'
  })
  orderAt?: 'created_at' | 'updated_at' | 'module' | 'activity' | 'description' | 'created_by';
}

