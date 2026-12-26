import { Controller, Get, Query, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { TbDevicesService } from './tb-devices.service';

@ApiTags('Thingsboard Devices')
@ApiBearerAuth('access_token')
@Controller('thingsboard/devices')
export class TbDevicesController {
  constructor(private readonly tbDevicesService: TbDevicesService) {}

  @Get('deviceinfos')
  @ApiOperation({ summary: 'Get customer\'s devices info' })
  @ApiQuery({ name: 'customerId', required: true, description: 'Customer ID' })
  @ApiQuery({ name: 'page', required: true, description: 'Page number' })
  @ApiQuery({ name: 'pageSize', required: true, description: 'Page size' })
  @ApiQuery({ name: 'type', required: false, description: 'Device type as the name of the device profile' })
  @ApiQuery({ name: 'textSearch', required: false, description: 'The case insensitive "substring" filter based on the device name.' })
  @ApiQuery({ name: 'sortProperty', required: false, description: 'Property of entity to sort by \n Available values : createdTime, name, deviceProfileName, label, customerTitle' })
  @ApiQuery({ name: 'sortOrder', required: false, description: 'Sort order \n Available values : ASC, DESC' })
  async getDevicesInfo(
    @Req() request: Request,
    @Query('customerId') customerId: string,
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('type') type: string,
    @Query('textSearch') textSearch: string,
    @Query('sortProperty') sortProperty: string,
    @Query('sortOrder') sortOrder: string
  ): Promise<any> {
    const authHeader = request.headers.authorization || request.headers.Authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Authorization header is required');
    }

    return this.tbDevicesService.getDevicesInfo(authHeader as string, customerId, {
      page,
      pageSize,
      type,
      textSearch,
      sortProperty,
      sortOrder,
    });
  }
}

