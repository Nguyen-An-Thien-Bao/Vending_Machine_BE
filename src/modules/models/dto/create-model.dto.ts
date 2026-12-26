import { IsNotEmpty, IsString, IsEnum, IsOptional, IsInt, Min, IsDefined, IsArray, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ModelStatus } from 'src/db/entities/model.entity';
import { CreateModelSlotDto } from './create-model-slot.dto';

export class CreateModelDto {
  @IsDefined({ message: 'code is required' })
  @IsNotEmpty({ message: 'code should not be empty' })
  @IsString({ message: 'code must be a string' })
  @ApiProperty({ description: 'Unique code for the model', example: 'VM-001' })
  code: string;

  @IsDefined({ message: 'name is required' })
  @IsNotEmpty({ message: 'name should not be empty' })
  @IsString({ message: 'name must be a string' })
  @ApiProperty({ description: 'Model name', example: 'Vending Machine Model 001' })
  name: string;

  @IsOptional()
  @IsEnum(ModelStatus, { message: 'status must be one of: draft, ready, publish, inuse' })
  @ApiPropertyOptional({ 
    description: 'Model status', 
    enum: ModelStatus, 
    default: ModelStatus.DRAFT 
  })
  status?: ModelStatus;

  @IsOptional()
  @IsString({ message: 'description must be a string' })
  @ApiPropertyOptional({ description: 'Model description' })
  description?: string;

  @IsDefined({ message: 'row is required' })
  @IsNotEmpty({ message: 'row should not be empty' })
  @IsInt({ message: 'row must be an integer' })
  @Min(1, { message: 'row must be at least 1' })
  @ApiProperty({ description: 'Number of rows', example: 5 })
  row: number;

  @IsDefined({ message: 'column is required' })
  @IsNotEmpty({ message: 'column should not be empty' })
  @IsInt({ message: 'column must be an integer' })
  @Min(1, { message: 'column must be at least 1' })
  @ApiProperty({ description: 'Number of columns', example: 4 })
  col: number;

  @IsDefined({ message: 'modelSlots is required' })
  @IsArray({ message: 'modelSlots must be an array' })
  @ArrayMinSize(1, { message: 'modelSlots must have at least 1 item' })
  @ValidateNested({ each: true })
  @Type(() => CreateModelSlotDto)
  @ApiProperty({ 
    description: 'Array of model slots. Must have exactly row * col slots. For DRAFT status, product_type and capacity are optional. For READY status, all slots must have product_type and capacity.', 
    type: [CreateModelSlotDto],
    example: [
      { row_pos: 0, col_pos: 0, is_active: true, temperature: 2, product_type: 'PET bottle', capacity: '1500ML' },
      { row_pos: 0, col_pos: 1, is_active: true, temperature: 2 }
    ]
  })
  modelSlots: CreateModelSlotDto[];
}
