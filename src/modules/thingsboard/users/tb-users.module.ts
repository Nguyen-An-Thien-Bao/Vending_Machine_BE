import { Module } from '@nestjs/common';
import { TbUsersService } from './tb-users.service';
import { TbUsersController } from './tb-users.controller';
import { TbSharedModule } from '../shared/tb-shared.module';

@Module({
  imports: [TbSharedModule],
  providers: [TbUsersService],
  controllers: [TbUsersController],
  exports: [TbUsersService],
})
export class TbUsersModule {}

