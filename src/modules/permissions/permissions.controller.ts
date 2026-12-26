import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiExcludeEndpoint } from '@nestjs/swagger';
import { JwtAuthGuard, RolesPermissionsGuard, Roles, Permissions } from 'src/common';
import { RequestUser } from 'src/common/types/request-user.type';
import { ROLES, PERMISSIONS } from 'src/constants';
import { Permission } from 'src/db/entities/permission.entity';

@ApiTags('Permissions')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard, RolesPermissionsGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: 'Create a new permission' })
  @Roles(ROLES.HHGADMIN)
  @Permissions(PERMISSIONS.PERMISSION_CREATE)
  async create(@Body() createPermissionDto: CreatePermissionDto): Promise<Permission> {
    return this.permissionsService.create(createPermissionDto);
  }

  @Get()
  @Roles(ROLES.HHGADMIN)
  @Permissions(PERMISSIONS.PERMISSION_READ)
  async findAll(): Promise<Permission[]> {
    return this.permissionsService.findAll();
  }

  @Get('my-permissions')
  @ApiOperation({ summary: 'Get permission codes for current user based on roles from token' })
  async getMyPermissions(@Req() request: Request): Promise<string[]> {
    const user = request.user as RequestUser;
    
    if (!user || !user.payload) {
      throw new UnauthorizedException('User information not found');
    }

    // Get roles from token scopes
    const roleCodes = user.payload.scopes || [];
    
    return this.permissionsService.findSummaryByRoleCodes(roleCodes);
  }

  @Patch(':id')
  @ApiExcludeEndpoint()
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN)
  @Permissions(PERMISSIONS.PERMISSION_UPDATE)
  async update(@Param('id') id: string, @Body() updatePermissionDto: UpdatePermissionDto): Promise<Permission> {
    return this.permissionsService.update(id, updatePermissionDto);
  }

  @Delete(':id')
  @ApiExcludeEndpoint()
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN)
  @Permissions(PERMISSIONS.PERMISSION_DELETE)
  async remove(@Param('id') id: string): Promise<void> {
    return this.permissionsService.remove(id);
  }
}
