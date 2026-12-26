import { IsNotEmpty, IsInt, Min, IsOptional, IsBoolean, ValidateNested, IsDefined } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateLayoutSlotMappingDto } from './create-layout-slot-mapping.dto';

export class CreateLayoutSlotDto {
  @IsNotEmpty({ message: 'row_pos should not be empty' })
  @IsInt({ message: 'row_pos must be an integer' })
  @Min(0, { message: 'row_pos must be at least 0' })
  @ApiProperty({ description: 'Row position (0-indexed)', example: 0 })
  row_pos: number;

  @IsNotEmpty({ message: 'col_pos should not be empty' })
  @IsInt({ message: 'col_pos must be an integer' })
  @Min(0, { message: 'col_pos must be at least 0' })
  @ApiProperty({ description: 'Column position (0-indexed)', example: 0 })
  col_pos: number;

  @IsOptional()
  @IsBoolean({ message: 'is_active must be a boolean' })
  @ApiPropertyOptional({ description: 'Whether the slot is active', default: true })
  is_active?: boolean;

  @IsDefined({ message: 'mapping is required' })
  @ValidateNested()
  @Type(() => CreateLayoutSlotMappingDto)
  @ApiProperty({ 
    description: 'Layout slot mapping. Each layout slot must have exactly one mapping (1:1 relationship). All fields (model_slot_id, product_id, label_id) are optional. If model_slot_id and product_id are provided, a ModelSlotProduct will be created and linked.', 
    type: CreateLayoutSlotMappingDto,
    example: {
      model_slot_id: '123e4567-e89b-12d3-a456-426614174000',
      product_id: '123e4567-e89b-12d3-a456-426614174000',
      label_id: '123e4567-e89b-12d3-a456-426614174000'
    }
  })
  mapping: CreateLayoutSlotMappingDto;
}
