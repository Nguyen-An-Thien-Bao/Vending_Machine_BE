import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { Permission } from 'src/db/entities/permission.entity';
import { RolePermissionService } from 'src/modules/rbac-admin/rbac-admin.service';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    private readonly rolePermissionService: RolePermissionService,
  ) {}

  async create(createPermissionDto: CreatePermissionDto): Promise<Permission> {
    // Check if permission_code already exists
    const existing = await this.permissionRepository.findOne({
      where: { permission_code: createPermissionDto.permission_code },
    });

    if (existing) {
      throw new ConflictException(
        `Permission with code '${createPermissionDto.permission_code}' already exists`,
      );
    }

    const permission = this.permissionRepository.create(createPermissionDto);
    const savedPermission = await this.permissionRepository.save(permission);

    // Invalidate cache when new permission is created
    // Cache will be refreshed on next access or via refresh endpoint
    this.rolePermissionService.clearCache();

    return savedPermission;
  }

  async findAll(): Promise<Permission[]> {
    return this.permissionRepository.find({
      order: { permission_code: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException(`Permission with ID '${id}' not found`);
    }

    return permission;
  }

  async update(id: string, updatePermissionDto: UpdatePermissionDto): Promise<Permission> {
    const permission = await this.findOne(id);
    const oldPermissionCode = permission.permission_code;

    // If updating permission_code, check for conflicts
    if (updatePermissionDto.permission_code && updatePermissionDto.permission_code !== permission.permission_code) {
      const existing = await this.permissionRepository.findOne({
        where: { permission_code: updatePermissionDto.permission_code },
      });

      if (existing) {
        throw new ConflictException(
          `Permission with code '${updatePermissionDto.permission_code}' already exists`,
        );
      }
    }

    Object.assign(permission, updatePermissionDto);
    const updatedPermission = await this.permissionRepository.save(permission);

    // Invalidate cache when permission is updated (especially if permission_code changed)
    // This ensures cache reflects the latest permission codes
    if (updatePermissionDto.permission_code && updatePermissionDto.permission_code !== oldPermissionCode) {
      this.rolePermissionService.clearCache();
    }

    return updatedPermission;
  }

  async remove(id: string): Promise<void> {
    const permission = await this.findOne(id);
    await this.permissionRepository.softDelete(id);

    // Invalidate cache when permission is deleted
    // Cache will be refreshed on next access or via refresh endpoint
    this.rolePermissionService.clearCache();
  }

  /**
   * Get permissions by permission codes
   * Reusable method for querying Permission entities by codes
   */
  async findByCodes(permissionCodes: string[]): Promise<Permission[]> {
    if (!permissionCodes || permissionCodes.length === 0) {
      return [];
    }

    return this.permissionRepository.find({
      where: { permission_code: In(permissionCodes) },
      order: { permission_code: 'ASC' },
    });
  }

  /**
   * Get permission codes by role codes (from token scopes)
   * Returns array of permission_code strings
   */
  async findSummaryByRoleCodes(roleCodes: string[]): Promise<string[]> {
    if (!roleCodes || roleCodes.length === 0) {
      return [];
    }

    // Get permission codes from RolePermissionService (with caching)
    const permissionCodes = await this.rolePermissionService.getPermissionsByRoleCodes(roleCodes);

    // Sort and return permission codes
    return permissionCodes.sort();
  }

}
