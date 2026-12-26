import { IsNotEmpty, IsInt, Min, IsOptional, IsBoolean, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateModelSlotDto {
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

  @IsOptional()
  @IsInt({ message: 'temperature must be an integer' })
  @ApiPropertyOptional({ description: 'Temperature: 1=HOT, 0=COLD, 2=NORMAL', default: 2 })
  temperature?: number;

  @IsOptional()
  @IsString({ message: 'product_type must be a string' })
  @ApiPropertyOptional({ description: 'Product type of the slot', example: 'cans' })
  product_type?: string;

  @IsOptional()
  @IsString({ message: 'capacity must be a string' })
  @ApiPropertyOptional({ description: 'Capacity of the slot', example: '500ML' })
  capacity?: string;
}

