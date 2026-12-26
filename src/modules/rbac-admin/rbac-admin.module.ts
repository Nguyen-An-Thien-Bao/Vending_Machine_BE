import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RbacAdminController } from './rbac-admin.controller';
import { RolePermissionService } from './rbac-admin.service';
import { RolesPermissionsGuard } from 'src/common/guards/roles-permissions.guard';
import { Role } from 'src/db/entities/role.entity';
import { Permission } from 'src/db/entities/permission.entity';
import { RolePermission } from 'src/db/entities/role-permission.entity';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([Role, Permission, RolePermission]),
  ],
  providers: [RolePermissionService, RolesPermissionsGuard],
  controllers: [RbacAdminController],
  exports: [RolePermissionService, RolesPermissionsGuard],
})
export class RbacAdminModule {}

