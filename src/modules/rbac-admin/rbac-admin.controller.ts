import { Controller, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard, RolesPermissionsGuard, Roles } from 'src/common';
import { RolePermissionService } from './rbac-admin.service';
import { ROLES } from 'src/constants';

@ApiTags('RBAC Admin')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard, RolesPermissionsGuard)
@Controller('rbac')
export class RbacAdminController {
  constructor(private readonly rolePermissionService: RolePermissionService) {}

  @Post('cache/refresh')
  @ApiOperation({ summary: 'Refresh role-permission cache' })
  @Roles(ROLES.HHGADMIN, ROLES.OPERATOR_ADMIN, ROLES.CUSTOMER_ADMIN)
  async refreshCache() {
    await this.rolePermissionService.refreshCache();
    return {
      message: 'Role-permission cache refreshed successfully',
    };
  }

  @Post('cache/clear')
  @ApiOperation({ summary: 'Clear role-permission cache' })
  @Roles(ROLES.HHGADMIN, ROLES.OPERATOR_ADMIN, ROLES.CUSTOMER_ADMIN)
  async clearCache() {
    this.rolePermissionService.clearCache();
    return {
      message: 'Role-permission cache cleared successfully',
    };
  }
}

