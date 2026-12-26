import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TbAuthModule } from '../thingsboard/auth/tb-auth.module';

@Module({
  imports: [TbAuthModule],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
