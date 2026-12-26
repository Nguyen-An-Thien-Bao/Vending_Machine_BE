import { Injectable } from '@nestjs/common';
import { config } from 'src/config/env';
import { TbHttpService } from '../http/tb-http.service';

@Injectable()
export class TbUsersService {
  private readonly apiUrl = config.thirdParty.thingsboard.apiUrl;

  constructor(private readonly http: TbHttpService) {}

  // Get users info
  async getUsersInfo(token?: string): Promise<any> {
    return this.http.get(`${this.apiUrl}/api/tenant/users`, token);
  }
}


