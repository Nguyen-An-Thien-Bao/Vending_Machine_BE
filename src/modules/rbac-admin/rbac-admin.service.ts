import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from 'src/db/entities/role.entity';
import { Permission } from 'src/db/entities/permission.entity';
import { RolePermission } from 'src/db/entities/role-permission.entity';

interface RolePermissionCache {
  roleCode: string;
  permissionCodes: string[];
  timestamp: number;
}

@Injectable()
export class RolePermissionService implements OnModuleInit {
  private readonly logger = new Logger(RolePermissionService.name);
  private readonly cache = new Map<string, RolePermissionCache>();
  private readonly CACHE_TTL = 3600000; // 1 hour in milliseconds
  private readonly REFRESH_INTERVAL = 1800000; // 30 minutes

  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async onModuleInit() {
    // Load initial cache
    await this.refreshCache();
    
    // Set up periodic refresh
    setInterval(() => {
      this.refreshCache().catch((error) => {
        this.logger.error('Error refreshing role-permission cache', error);
      });
    }, this.REFRESH_INTERVAL);
  }

  /**
   * Get permissions for multiple role codes
   */
  async getPermissionsByRoleCodes(roleCodes: string[]): Promise<string[]> {
    if (!roleCodes || roleCodes.length === 0) {
      return [];
    }

    const allPermissions = new Set<string>();
    const rolesToFetch: string[] = [];

    // Check cache for each role
    const now = Date.now();
    for (const roleCode of roleCodes) {
      const cached = this.cache.get(roleCode);
      if (cached && (now - cached.timestamp) < this.CACHE_TTL) {
        cached.permissionCodes.forEach((perm) => allPermissions.add(perm));
      } else {
        rolesToFetch.push(roleCode);
      }
    }

    // Fetch missing roles from database
    if (rolesToFetch.length > 0) {
      const permissions = await Promise.all(
        rolesToFetch.map((roleCode) => this.fetchPermissionsFromDb(roleCode)),
      );
      permissions.forEach((perms) => {
        perms.forEach((perm) => allPermissions.add(perm));
      });
    }

    return Array.from(allPermissions);
  }

  /**
   * Check if any of the roles has any of the required permissions
   */
  async hasAnyPermission(roleCodes: string[], permissionCodes: string[]): Promise<boolean> {
    if (!roleCodes || roleCodes.length === 0 || !permissionCodes || permissionCodes.length === 0) {
      return false;
    }

    const userPermissions = await this.getPermissionsByRoleCodes(roleCodes);
    return permissionCodes.some((perm) => userPermissions.includes(perm));
  }

  /**
   * Refresh entire cache from database
   */
  async refreshCache(): Promise<void> {
    try {
      this.logger.log('Refreshing role-permission cache...');

      const roles = await this.roleRepository.find({
        relations: ['rolePermissions', 'rolePermissions.permission'],
      });

      const newCache = new Map<string, RolePermissionCache>();

      for (const role of roles) {
        const permissionCodes = role.rolePermissions
          .map((rp) => rp.permission?.permission_code)
          .filter((code): code is string => Boolean(code));

        newCache.set(role.role_code, {
          roleCode: role.role_code,
          permissionCodes,
          timestamp: Date.now(),
        });
      }

      // Replace old cache with new one
      this.cache.clear();
      newCache.forEach((value, key) => this.cache.set(key, value));

      this.logger.log(`Cache refreshed: ${this.cache.size} roles loaded`);
    } catch (error) {
      this.logger.error('Error refreshing cache', error);
      throw error;
    }
  }

  /**
   * Clear entire cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Fetch permissions from database and update cache
   */
  private async fetchPermissionsFromDb(roleCode: string): Promise<string[]> {
    try {
      const role = await this.roleRepository.findOne({
        where: { role_code: roleCode },
        relations: ['rolePermissions', 'rolePermissions.permission'],
      });

      if (!role) {
        this.logger.warn(`Role not found: ${roleCode}`);
        return [];
      }

      const permissionCodes = role.rolePermissions
        .map((rp) => rp.permission?.permission_code)
        .filter((code): code is string => Boolean(code));

      // Update cache
      this.cache.set(roleCode, {
        roleCode,
        permissionCodes,
        timestamp: Date.now(),
      });

      return permissionCodes;
    } catch (error) {
      this.logger.error(`Error fetching permissions for role ${roleCode}`, error);
      return [];
    }
  }
}

