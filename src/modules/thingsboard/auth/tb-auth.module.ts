import { Module } from '@nestjs/common';
import { TbAuthService } from './tb-auth.service';
import { TbAuthController } from './tb-auth.controller';
import { TbSharedModule } from '../shared/tb-shared.module';

@Module({
  imports: [TbSharedModule],
  providers: [TbAuthService],
  controllers: [TbAuthController],
  exports: [TbAuthService],
})
export class TbAuthModule {}

