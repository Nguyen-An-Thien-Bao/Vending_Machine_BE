import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TbAuthResponse } from '../thingsboard/auth/types/tb-response.type';
import { JwtAuthGuard, RequestUser } from 'src/common';

@Controller('auth')
@ApiTags('Auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login')
    @ApiOperation({ summary: 'Login' })
    async login(@Body() loginDto: LoginDto): Promise<TbAuthResponse> {
        return this.authService.login(loginDto);
    }

    @Post('refresh-token')
    @ApiOperation({ summary: 'Refresh Token' })
    async refreshToken(@Body() refreshTokenDto: RefreshTokenDto): Promise<TbAuthResponse> {
        return this.authService.refreshToken(refreshTokenDto);
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('access_token')
    @ApiOperation({ summary: 'Logout' })
    async logout(@Req() request: Request): Promise<{ message: string }> {
        const user = request.user as RequestUser;
        const token = user?.token || '';
        
        await this.authService.logout(token);
        return { message: 'Logout successful' };
    }
}
