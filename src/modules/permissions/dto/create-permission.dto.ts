import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePermissionDto {
  @IsNotEmpty({ message: 'permission_code is required' })
  @IsString({ message: 'permission_code must be a string' })
  @ApiProperty({ 
    description: 'Unique permission code', 
    example: 'MODEL_CREATE' 
  })
  permission_code: string;

  @IsNotEmpty({ message: 'permission_name is required' })
  @IsString({ message: 'permission_name must be a string' })
  @ApiProperty({ 
    description: 'Permission name', 
    example: 'Create Model' 
  })
  permission_name: string;

  @IsOptional()
  @IsString({ message: 'description must be a string' })
  @ApiPropertyOptional({ 
    description: 'Permission description' 
  })
  description?: string;
}
