import { Controller, Get, UseGuards } from '@nestjs/common';
import { RolesService } from './roles.service';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard, RolesPermissionsGuard, Roles } from 'src/common';
import { ROLES } from 'src/constants';
import { Role } from 'src/db/entities/role.entity';

@ApiTags('Roles')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard, RolesPermissionsGuard)
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all roles' })
  @Roles(ROLES.HHGADMIN)
  // @Permissions(PERMISSIONS.ROLE_READ)
  async findAll(): Promise<Role[]> {
    return this.rolesService.findAll();
  }
}

