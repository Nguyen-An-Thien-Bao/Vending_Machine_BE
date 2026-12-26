import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @IsNotEmpty({ message: 'username should not be empty' })
  @IsString({ message: 'username must be a string' })
  @ApiProperty({ description: 'Username', example: 'sonnhoai.work@gmail.com' })
  username: string;

  @IsNotEmpty({ message: 'password should not be empty' })
  @IsString({ message: 'password must be a string' })
  @ApiProperty({ description: 'Password', example: 'son04022001' })
  password: string;
}