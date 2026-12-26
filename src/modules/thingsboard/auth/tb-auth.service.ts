import { BadRequestException, Injectable } from '@nestjs/common';
import { config } from 'src/config/env';
import { TbHttpService } from '../http/tb-http.service';
import { TbAuthResponse } from './types/tb-response.type';
import { TbLoginDto } from './dto/tb-login.dto';
import { TbRefreshTokenDto } from './dto/tb-refresh-token.dto';

@Injectable()
export class TbAuthService {
  private readonly apiUrl = config.thirdParty.thingsboard.apiUrl;

  constructor(private readonly http: TbHttpService) {}

  async login(loginDto: TbLoginDto): Promise<TbAuthResponse> {
    try {
      const tokens = await this.http.post<TbAuthResponse>(
        `${this.apiUrl}/api/auth/login`,
        loginDto,
      );

      return tokens;
    } catch {
      throw new BadRequestException('Login failed!');
    }
  }

  async refreshToken(
    refreshTokenDto: TbRefreshTokenDto,
  ): Promise<TbAuthResponse> {
    try {
      const tokens = await this.http.post<TbAuthResponse>(
        `${this.apiUrl}/api/auth/token`,
        refreshTokenDto,
      );

      return tokens;
    } catch {
      throw new BadRequestException('Refresh token failed!');
    }
  }

  async logout(token: string): Promise<void> {
    try {
      await this.http.post(
        `${this.apiUrl}/api/auth/logout`,
        {},
        token,
      );
    } catch {
      throw new BadRequestException('Logout failed!');
    }
  }
}


