import { IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetActiveModelsQueryDto {
  @IsOptional()
  @IsString({ message: 'cursor must be a string' })
  @ApiPropertyOptional({ 
    description: 'Cursor for pagination (base64 encoded JSON with updated_at and id)', 
    example: 'eyJ1cGRhdGVkX2F0IjoiMjAyNC0wMS0wMVQwMDowMDowMC4wMDBaIiwiaWQiOiIxMjNlNDU2Ny1lODliLTEyZDMtYTQ1Ni00MjY2MTQxNzQwMDAifQ==' 
  })
  cursor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be an integer' })
  @Min(1, { message: 'limit must be at least 1' })
  @Max(200, { message: 'limit must be at most 200' })
  @ApiPropertyOptional({ 
    description: 'Number of records to fetch', 
    default: 20,
    minimum: 1,
    maximum: 200
  })
  limit?: number;
}
