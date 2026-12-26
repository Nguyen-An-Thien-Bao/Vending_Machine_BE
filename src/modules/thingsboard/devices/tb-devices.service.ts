import { BadRequestException, Injectable } from '@nestjs/common';
import { config } from 'src/config/env';
import { TbHttpService } from '../http/tb-http.service';

@Injectable()
export class TbDevicesService {
  private readonly apiUrl = config.thirdParty.thingsboard.apiUrl;

  constructor(private readonly http: TbHttpService) {}

  // Get customer's devices info from Thingsboard
  async getDevicesInfo(
    token: string,
    customerId: string,
    params?: any,
  ): Promise<any> {
    if (!customerId) {
      throw new BadRequestException('Customer ID is required');
    }
    if (!params.page || !params.pageSize) {
      throw new BadRequestException('page, pageSize are required');
    }

    return this.http.get(
      `${this.apiUrl}/api/customer/${customerId}/deviceInfos`,
      token,
      params,
    );
  }
}


