import { Controller, Get, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TbUsersService } from './tb-users.service';

@ApiTags('Thingsboard Users')
@ApiBearerAuth('access_token')
@Controller('thingsboard/users')
export class TbUsersController {
  constructor(private readonly tbUsersService: TbUsersService) {}

  @Get()
  @ApiOperation({ summary: 'Get users info' })
  async getUsersInfo(@Req() request: Request): Promise<any> {
    const authHeader = request.headers.authorization || request.headers.Authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Authorization header is required');
    }

    return this.tbUsersService.getUsersInfo(authHeader as string);
  }
}

