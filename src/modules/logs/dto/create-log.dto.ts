import { IsNotEmpty, IsString, IsOptional, IsDefined } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLogDto {
  @IsDefined({ message: 'created_by is required' }) 
  @IsNotEmpty({ message: 'created_by should not be empty' })
  @IsString({ message: 'created_by must be a string' })
  @ApiProperty({ description: 'User who created the log', example: 'admin@example.com' })
  created_by: string;

  @IsDefined({ message: 'module is required' })
  @IsNotEmpty({ message: 'module should not be empty' })
  @IsString({ message: 'module must be a string' })
  @ApiProperty({ description: 'Module where the activity occurred', example: 'models' })
  module: string;

  @IsDefined({ message: 'activity is required' })
  @IsNotEmpty({ message: 'activity should not be empty' })
  @IsString({ message: 'activity must be a string' })
  @ApiProperty({ description: 'Activity or action performed', example: 'CREATE_MODEL' })
  activity: string;

  @IsOptional()
  @IsString({ message: 'description must be a string' })
  @ApiPropertyOptional({ description: 'Additional details about the activity' })
  description?: string;
}
