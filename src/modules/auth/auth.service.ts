import { Injectable } from '@nestjs/common';
import { TbAuthService } from '../thingsboard/auth/tb-auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { TbAuthResponse } from '../thingsboard/auth/types/tb-response.type';

@Injectable()
export class AuthService {
    constructor(
        private readonly tbAuthService: TbAuthService,
    ) {}

    async login(loginDto: LoginDto): Promise<TbAuthResponse> {
        return this.tbAuthService.login(loginDto);
    }

    async refreshToken(refreshTokenDto: RefreshTokenDto): Promise<TbAuthResponse> {
        return this.tbAuthService.refreshToken(refreshTokenDto);
    }

    async logout(token: string): Promise<void> {
        return this.tbAuthService.logout(token);
    }
}
