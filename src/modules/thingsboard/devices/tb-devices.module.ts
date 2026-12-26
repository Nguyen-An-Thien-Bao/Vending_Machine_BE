import { Module } from '@nestjs/common';
import { TbDevicesService } from './tb-devices.service';
import { TbDevicesController } from './tb-devices.controller';
import { TbSharedModule } from '../shared/tb-shared.module';

@Module({
  imports: [TbSharedModule],
  providers: [TbDevicesService],
  controllers: [TbDevicesController],
  exports: [TbDevicesService],
})
export class TbDevicesModule {}

