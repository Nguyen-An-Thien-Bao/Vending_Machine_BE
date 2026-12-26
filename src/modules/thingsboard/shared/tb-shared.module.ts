import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TbHttpService } from '../http/tb-http.service';
import { TbAxiosInterceptor } from '../http/tb-axios.interceptor';

@Module({
  imports: [HttpModule],
  providers: [TbHttpService, TbAxiosInterceptor],
  exports: [TbHttpService, TbAxiosInterceptor],
})
export class TbSharedModule {}

