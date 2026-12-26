import { IsNotEmpty, IsString, IsEnum, IsOptional, IsInt, Min, IsDefined, IsArray, ValidateNested, ArrayMinSize, IsUUID, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LayoutStatus } from 'src/db/entities/layout.entity';
import { CreateLayoutSlotDto } from './create-layout-slot.dto';

export class CreateLayoutDto {
  @IsDefined({ message: 'name is required' })
  @IsNotEmpty({ message: 'name should not be empty' })
  @IsString({ message: 'name must be a string' })
  @ApiProperty({ description: 'Layout name', example: 'Main Layout 001' })
  name: string;

  @IsOptional()
  @IsEnum(LayoutStatus, { message: 'status must be one of: draft, ready, publish, inuse' })
  @ApiPropertyOptional({ 
    description: 'Layout status', 
    enum: LayoutStatus, 
    default: LayoutStatus.DRAFT 
  })
  status?: LayoutStatus;

  @IsOptional()
  @IsUUID('4', { message: 'model_used must be a valid UUID' })
  @ApiPropertyOptional({ 
    description: 'ID of the model used for this layout', 
    example: '123e4567-e89b-12d3-a456-426614174000' 
  })
  model_used?: string;

  @IsDefined({ message: 'apply_date is required' })
  @IsNotEmpty({ message: 'apply_date should not be empty' })
  @IsDateString({}, { message: 'apply_date must be a valid date string' })
  @ApiProperty({ description: 'Date when the layout will be applied', example: '2024-01-01' })
  apply_date: string;

  @IsDefined({ message: 'rows is required' })
  @IsNotEmpty({ message: 'rows should not be empty' })
  @IsInt({ message: 'rows must be an integer' })
  @Min(1, { message: 'rows must be at least 1' })
  @ApiProperty({ description: 'Number of rows', example: 5 })
  rows: number;

  @IsDefined({ message: 'cols is required' })
  @IsNotEmpty({ message: 'cols should not be empty' })
  @IsInt({ message: 'cols must be an integer' })
  @Min(1, { message: 'cols must be at least 1' })
  @ApiProperty({ description: 'Number of columns', example: 4 })
  cols: number;

  @IsDefined({ message: 'layoutSlots is required' })
  @IsArray({ message: 'layoutSlots must be an array' })
  @ArrayMinSize(1, { message: 'layoutSlots must have at least 1 item' })
  @ValidateNested({ each: true })
  @Type(() => CreateLayoutSlotDto)
  @ApiProperty({ 
    description: 'Array of layout slots. Must have exactly rows * cols slots. Each slot must have exactly one mapping (1:1 relationship). All mapping fields (model_slot_id, product_id, label_id) are optional.', 
    type: [CreateLayoutSlotDto],
    example: [
      { 
        row_pos: 0, 
        col_pos: 0, 
        is_active: true, 
        mapping: {
          model_slot_id: '123e4567-e89b-12d3-a456-426614174000',
          product_id: '123e4567-e89b-12d3-a456-426614174000',
          label_id: '123e4567-e89b-12d3-a456-426614174000'
        }
      },
      { 
        row_pos: 0, 
        col_pos: 1, 
        is_active: true,
        mapping: {
          model_slot_id: '123e4567-e89b-12d3-a456-426614174000',
          product_id: '123e4567-e89b-12d3-a456-426614174000'
        }
      },
      { 
        row_pos: 1, 
        col_pos: 0, 
        is_active: true, 
        mapping: {}
      }
    ]
  })
  layoutSlots: CreateLayoutSlotDto[];
}
