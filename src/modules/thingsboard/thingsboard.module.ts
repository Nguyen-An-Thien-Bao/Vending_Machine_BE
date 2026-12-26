import { Module } from '@nestjs/common';
import { TbAuthModule } from './auth/tb-auth.module';
import { TbDevicesModule } from './devices/tb-devices.module';
import { TbUsersModule } from './users/tb-users.module';

@Module({
  imports: [TbAuthModule, TbDevicesModule, TbUsersModule],
  exports: [TbAuthModule, TbDevicesModule, TbUsersModule],
})
export class ThingsboardModule {}
