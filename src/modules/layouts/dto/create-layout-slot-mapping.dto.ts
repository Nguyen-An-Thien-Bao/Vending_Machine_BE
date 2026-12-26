import { IsNotEmpty, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLayoutSlotMappingDto {
  @IsOptional()
  @IsUUID('4', { message: 'model_slot_id must be a valid UUID' })
  @ApiPropertyOptional({ 
    description: 'ID of the model slot', 
    example: '123e4567-e89b-12d3-a456-426614174000' 
  })
  model_slot_id?: string;

  @IsOptional()
  @IsUUID('4', { message: 'product_id must be a valid UUID' })
  @ApiPropertyOptional({ 
    description: 'ID of the product', 
    example: '123e4567-e89b-12d3-a456-426614174000' 
  })
  product_id?: string;

  @IsOptional()
  @IsUUID('4', { message: 'label_id must be a valid UUID' })
  @ApiPropertyOptional({ 
    description: 'Optional label ID for the mapping', 
    example: '123e4567-e89b-12d3-a456-426614174000' 
  })
  label_id?: string;
}
