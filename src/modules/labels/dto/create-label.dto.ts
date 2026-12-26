import { IsNotEmpty, IsString, IsDefined } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLabelDto {
  @IsDefined({ message: 'name is required' })
  @IsNotEmpty({ message: 'name should not be empty' })
  @IsString({ message: 'name must be a string' })
  @ApiProperty({ description: 'Label name', example: 'Coca Cola' })
  name: string;

  @IsDefined({ message: 'thumbnail is required' })
  @IsNotEmpty({ message: 'thumbnail should not be empty' })
  @IsString({ message: 'thumbnail must be a string' })
  @ApiProperty({ description: 'Label thumbnail URL', example: 'https://www.coca-cola.com/content/dam/onexp/vn/vi/brands/coca-cola/vn-coca-cola.png/width1960.png' })
  thumbnail: string;
}
