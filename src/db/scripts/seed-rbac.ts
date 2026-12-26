import { DataSource } from 'typeorm';
import { db_config } from '../config';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { RolePermission } from '../entities/role-permission.entity';
import { PERMISSIONS, ROLES } from 'src/constants';



/**
 * Permissions definition
 * Format: { code, name, description }
 */
const PERMISSIONS_DEFINITIONS = [
  // Products permissions
  { code: PERMISSIONS.PRODUCT_CREATE, name: 'Create Product', description: 'Permission to create new products' },
  { code: PERMISSIONS.PRODUCT_READ, name: 'Read Product', description: 'Permission to view products' },
  { code: PERMISSIONS.PRODUCT_UPDATE, name: 'Update Product', description: 'Permission to update products' },
  { code: PERMISSIONS.PRODUCT_DELETE, name: 'Delete Product', description: 'Permission to delete products' },

  // Devices permissions
  { code: PERMISSIONS.DEVICE_CREATE, name: 'Create Device', description: 'Permission to create new devices' },
  { code: PERMISSIONS.DEVICE_READ, name: 'Read Device', description: 'Permission to view devices' },
  { code: PERMISSIONS.DEVICE_UPDATE, name: 'Update Device', description: 'Permission to update devices' },
  { code: PERMISSIONS.DEVICE_DELETE, name: 'Delete Device', description: 'Permission to delete devices' },

    // Models permissions
  { code: PERMISSIONS.MODEL_CREATE, name: 'Create Model', description: 'Permission to create new models' },
  { code: PERMISSIONS.MODEL_READ, name: 'Read Model', description: 'Permission to view models' },
  { code: PERMISSIONS.MODEL_UPDATE, name: 'Update Model', description: 'Permission to update models' },
  { code: PERMISSIONS.MODEL_DELETE, name: 'Delete Model', description: 'Permission to delete models' },

  // Model Slots permissions
  { code: PERMISSIONS.MODEL_SLOT_CREATE, name: 'Create Model Slot', description: 'Permission to create new model slots' },
  { code: PERMISSIONS.MODEL_SLOT_READ, name: 'Read Model Slot', description: 'Permission to view model slots' },
  { code: PERMISSIONS.MODEL_SLOT_UPDATE, name: 'Update Model Slot', description: 'Permission to update model slots' },
  { code: PERMISSIONS.MODEL_SLOT_DELETE, name: 'Delete Model Slot', description: 'Permission to delete model slots' },
  
  // Layouts permissions
  { code: PERMISSIONS.LAYOUT_CREATE, name: 'Create Layout', description: 'Permission to create new layouts' },
  { code: PERMISSIONS.LAYOUT_READ, name: 'Read Layout', description: 'Permission to view layouts' },
  { code: PERMISSIONS.LAYOUT_UPDATE, name: 'Update Layout', description: 'Permission to update layouts' },
  { code: PERMISSIONS.LAYOUT_DELETE, name: 'Delete Layout', description: 'Permission to delete layouts' },

  // Layout Slots permissions
  { code: PERMISSIONS.LAYOUT_SLOT_CREATE, name: 'Create Layout Slot', description: 'Permission to create new layout slots' },
  { code: PERMISSIONS.LAYOUT_SLOT_READ, name: 'Read Layout Slot', description: 'Permission to view layout slots' },
  { code: PERMISSIONS.LAYOUT_SLOT_UPDATE, name: 'Update Layout Slot', description: 'Permission to update layout slots' },
  { code: PERMISSIONS.LAYOUT_SLOT_DELETE, name: 'Delete Layout Slot', description: 'Permission to delete layout slots' },

  // Layout Slot Mappings permissions
  { code: PERMISSIONS.LAYOUT_SLOT_MAPPING_CREATE, name: 'Create Layout Slot Mapping', description: 'Permission to create new layout slot mappings' },
  { code: PERMISSIONS.LAYOUT_SLOT_MAPPING_READ, name: 'Read Layout Slot Mapping', description: 'Permission to view layout slot mappings' },
  { code: PERMISSIONS.LAYOUT_SLOT_MAPPING_UPDATE, name: 'Update Layout Slot Mapping', description: 'Permission to update layout slot mappings' },
  { code: PERMISSIONS.LAYOUT_SLOT_MAPPING_DELETE, name: 'Delete Layout Slot Mapping', description: 'Permission to delete layout slot mappings' },

  //Labels permissions
  { code: PERMISSIONS.LABEL_CREATE, name: 'Create Label', description: 'Permission to create new labels' },
  { code: PERMISSIONS.LABEL_READ, name: 'Read Label', description: 'Permission to view labels' },
  { code: PERMISSIONS.LABEL_UPDATE, name: 'Update Label', description: 'Permission to update labels' },
  { code: PERMISSIONS.LABEL_DELETE, name: 'Delete Label', description: 'Permission to delete labels' },

  // Logs permissions
  { code: PERMISSIONS.LOG_CREATE, name: 'Create Log', description: 'Permission to create new logs' },
  { code: PERMISSIONS.LOG_READ, name: 'Read Log', description: 'Permission to view logs' },
  { code: PERMISSIONS.LOG_UPDATE, name: 'Update Log', description: 'Permission to update logs' },
  { code: PERMISSIONS.LOG_DELETE, name: 'Delete Log', description: 'Permission to delete logs' },

  // Roles permissions
  { code: PERMISSIONS.ROLE_CREATE, name: 'Create Role', description: 'Permission to create new roles' },
  { code: PERMISSIONS.ROLE_READ, name: 'Read Role', description: 'Permission to view roles' },
  { code: PERMISSIONS.ROLE_UPDATE, name: 'Update Role', description: 'Permission to update roles' },
  { code: PERMISSIONS.ROLE_DELETE, name: 'Delete Role', description: 'Permission to delete roles' },

  // Permissions permissions
  { code: PERMISSIONS.PERMISSION_CREATE, name: 'Create Permission', description: 'Permission to create new permissions' },
  { code: PERMISSIONS.PERMISSION_READ, name: 'Read Permission', description: 'Permission to view permissions' },
  { code: PERMISSIONS.PERMISSION_UPDATE, name: 'Update Permission', description: 'Permission to update permissions' },
  { code: PERMISSIONS.PERMISSION_DELETE, name: 'Delete Permission', description: 'Permission to delete permissions' },

  // Role-Permission mappings permissions
  { code: PERMISSIONS.ROLE_PERMISSION_CREATE, name: 'Create Role Permission', description: 'Permission to create new role permissions' },
  { code: PERMISSIONS.ROLE_PERMISSION_READ, name: 'Read Role Permission', description: 'Permission to view role permissions' },
  { code: PERMISSIONS.ROLE_PERMISSION_UPDATE, name: 'Update Role Permission', description: 'Permission to update role permissions' },
  { code: PERMISSIONS.ROLE_PERMISSION_DELETE, name: 'Delete Role Permission', description: 'Permission to delete role permissions' },


];

/**
 * Role-Permission mapping
 * Maps role codes to permission codes
 */
const ROLE_PERMISSION_MAPPING: Record<string, string[]> = {
  [ROLES.HHGADMIN]: [
    // HHGADMIN has all permissions
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.PRODUCT_CREATE,
    PERMISSIONS.PRODUCT_UPDATE,
    PERMISSIONS.PRODUCT_DELETE,
    PERMISSIONS.DEVICE_READ,
    PERMISSIONS.DEVICE_CREATE,
    PERMISSIONS.DEVICE_UPDATE,
    PERMISSIONS.DEVICE_DELETE,
    PERMISSIONS.MODEL_CREATE,
    PERMISSIONS.MODEL_READ,
    PERMISSIONS.MODEL_UPDATE,
    PERMISSIONS.MODEL_DELETE,
    PERMISSIONS.MODEL_SLOT_CREATE,
    PERMISSIONS.MODEL_SLOT_READ,
    PERMISSIONS.MODEL_SLOT_UPDATE,
    PERMISSIONS.MODEL_SLOT_DELETE,
    PERMISSIONS.LAYOUT_CREATE,
    PERMISSIONS.LAYOUT_READ,
    PERMISSIONS.LAYOUT_UPDATE,
    PERMISSIONS.LAYOUT_DELETE,
    PERMISSIONS.LAYOUT_SLOT_CREATE,
    PERMISSIONS.LAYOUT_SLOT_READ,
    PERMISSIONS.LAYOUT_SLOT_UPDATE,
    PERMISSIONS.LAYOUT_SLOT_DELETE,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_CREATE,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_READ,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_UPDATE,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_DELETE,
    PERMISSIONS.LABEL_CREATE,
    PERMISSIONS.LABEL_READ,
    PERMISSIONS.LABEL_UPDATE,
    PERMISSIONS.LABEL_DELETE,
    PERMISSIONS.LOG_CREATE,
    PERMISSIONS.LOG_READ,
    PERMISSIONS.LOG_UPDATE,
    PERMISSIONS.LOG_DELETE,
    PERMISSIONS.ROLE_CREATE,
    PERMISSIONS.ROLE_READ,
    PERMISSIONS.ROLE_UPDATE,
    PERMISSIONS.ROLE_DELETE,
    PERMISSIONS.PERMISSION_CREATE,
    PERMISSIONS.PERMISSION_READ,
    PERMISSIONS.PERMISSION_UPDATE,
    PERMISSIONS.PERMISSION_DELETE,
    PERMISSIONS.ROLE_PERMISSION_CREATE,
    PERMISSIONS.ROLE_PERMISSION_READ,
    PERMISSIONS.ROLE_PERMISSION_UPDATE,
    PERMISSIONS.ROLE_PERMISSION_DELETE,
  ],
  [ROLES.CUSTOMER_ADMIN]: [
    PERMISSIONS.DEVICE_READ,
    PERMISSIONS.DEVICE_CREATE,
    PERMISSIONS.DEVICE_UPDATE,
    PERMISSIONS.DEVICE_DELETE,
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.PRODUCT_CREATE,
    PERMISSIONS.PRODUCT_UPDATE,
    PERMISSIONS.PRODUCT_DELETE,
    PERMISSIONS.MODEL_CREATE,
    PERMISSIONS.MODEL_READ,
    PERMISSIONS.MODEL_UPDATE,
    PERMISSIONS.MODEL_DELETE,
    PERMISSIONS.MODEL_SLOT_CREATE,
    PERMISSIONS.MODEL_SLOT_READ,
    PERMISSIONS.MODEL_SLOT_UPDATE,
    PERMISSIONS.MODEL_SLOT_DELETE,
    PERMISSIONS.LAYOUT_CREATE,
    PERMISSIONS.LAYOUT_READ,
    PERMISSIONS.LAYOUT_UPDATE,
    PERMISSIONS.LAYOUT_DELETE,
    PERMISSIONS.LAYOUT_SLOT_CREATE,
    PERMISSIONS.LAYOUT_SLOT_READ,
    PERMISSIONS.LAYOUT_SLOT_UPDATE,
    PERMISSIONS.LAYOUT_SLOT_DELETE,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_CREATE,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_READ,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_UPDATE,
    PERMISSIONS.LABEL_CREATE,
    PERMISSIONS.LABEL_READ,
    PERMISSIONS.LABEL_UPDATE,
    PERMISSIONS.LABEL_DELETE,
    PERMISSIONS.LOG_CREATE,
    PERMISSIONS.LOG_READ,
  ],
  [ROLES.OPERATOR_ADMIN]: [
    //have all permissions with model, model slot, layout, layout slot, layout slot mapping, label, log, device, product
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.PRODUCT_CREATE,
    PERMISSIONS.PRODUCT_UPDATE,
    PERMISSIONS.PRODUCT_DELETE,
    PERMISSIONS.DEVICE_READ,
    PERMISSIONS.DEVICE_CREATE,
    PERMISSIONS.DEVICE_UPDATE,
    PERMISSIONS.DEVICE_DELETE,
    PERMISSIONS.MODEL_READ,
    PERMISSIONS.MODEL_CREATE,
    PERMISSIONS.MODEL_UPDATE,
    PERMISSIONS.MODEL_DELETE,
    PERMISSIONS.MODEL_SLOT_READ,
    PERMISSIONS.MODEL_SLOT_CREATE,
    PERMISSIONS.MODEL_SLOT_UPDATE,
    PERMISSIONS.MODEL_SLOT_DELETE,
    PERMISSIONS.LAYOUT_READ,
    PERMISSIONS.LAYOUT_CREATE,
    PERMISSIONS.LAYOUT_UPDATE,
    PERMISSIONS.LAYOUT_DELETE,
    PERMISSIONS.LAYOUT_SLOT_READ,
    PERMISSIONS.LAYOUT_SLOT_CREATE,
    PERMISSIONS.LAYOUT_SLOT_UPDATE,
    PERMISSIONS.LAYOUT_SLOT_DELETE,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_READ,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_CREATE,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_UPDATE,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_DELETE,
    PERMISSIONS.LABEL_READ,
    PERMISSIONS.LABEL_CREATE,
    PERMISSIONS.LABEL_UPDATE,
    PERMISSIONS.LABEL_DELETE,
    PERMISSIONS.LOG_READ,
    PERMISSIONS.LOG_CREATE,
  ],
  [ROLES.OPERATOR]: [
    // Read-only access
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.DEVICE_READ,
    PERMISSIONS.MODEL_READ,
    PERMISSIONS.MODEL_SLOT_READ,
    PERMISSIONS.LAYOUT_READ,
    PERMISSIONS.LAYOUT_SLOT_READ,
    PERMISSIONS.LAYOUT_SLOT_MAPPING_READ,
    PERMISSIONS.LABEL_READ,

  ],
};

/**
 * Role definitions
 */
const ROLE_DEFINITIONS = [
  {
    code: ROLES.HHGADMIN,
    name: 'HHG Admin',
    description: 'Highest level admin with full system access',
  },
  {
    code: ROLES.CUSTOMER_ADMIN,
    name: 'Customer Admin',
    description: 'Tenant level admin',
  },
  {
    code: ROLES.OPERATOR_ADMIN,
    name: 'Operator Admin',
    description: 'Customer level admin',
  },
  {
    code: ROLES.OPERATOR,
    name: 'Operator',
    description: 'Regular customer user',
  },
];

async function seedRBAC() {
  // Override entities path for script execution
  // Import entities directly instead of using path patterns
  const scriptDbConfig = {
    ...db_config,
    entities: [Role, Permission, RolePermission],
  };
  
  const dataSource = new DataSource(scriptDbConfig);
  
  try {
    await dataSource.initialize();
    console.log('✅ Database connection established');

    const roleRepository = dataSource.getRepository(Role);
    const permissionRepository = dataSource.getRepository(Permission);
    const rolePermissionRepository = dataSource.getRepository(RolePermission);

    // 1. Seed Roles
    console.log('\n📝 Seeding roles...');
    const roleMap = new Map<string, Role>();
    
    for (const roleDef of ROLE_DEFINITIONS) {
      let role = await roleRepository.findOne({ where: { role_code: roleDef.code } });
      
      if (role) {
        console.log(`  ⚠️  Role ${roleDef.code} already exists, updating...`);
        role.role_name = roleDef.name;
        role.description = roleDef.description;
        await roleRepository.save(role);
      } else {
        role = roleRepository.create({
          role_code: roleDef.code,
          role_name: roleDef.name,
          description: roleDef.description,
        });
        role = await roleRepository.save(role);
        console.log(`  ✅ Created role: ${roleDef.code}`);
      }
      
      roleMap.set(roleDef.code, role);
    }

    // 2. Seed Permissions
    console.log('\n📝 Seeding permissions...');
    const permissionMap = new Map<string, Permission>();
    
    for (const permDef of PERMISSIONS_DEFINITIONS) {
      let permission = await permissionRepository.findOne({ 
        where: { permission_code: permDef.code } 
      });
      
      if (permission) {
        console.log(`  ⚠️  Permission ${permDef.code} already exists, updating...`);
        permission.permission_name = permDef.name;
        permission.description = permDef.description;
        await permissionRepository.save(permission);
      } else {
        permission = permissionRepository.create({
          permission_code: permDef.code,
          permission_name: permDef.name,
          description: permDef.description,
        });
        permission = await permissionRepository.save(permission);
        console.log(`  ✅ Created permission: ${permDef.code}`);
      }
      
      permissionMap.set(permDef.code, permission);
    }

    // 3. Seed Role-Permission mappings
    console.log('\n📝 Seeding role-permission mappings...');
    
    for (const [roleCode, permissionCodes] of Object.entries(ROLE_PERMISSION_MAPPING)) {
      const role = roleMap.get(roleCode);
      if (!role) {
        console.log(`  ⚠️  Role ${roleCode} not found, skipping...`);
        continue;
      }

      // Get existing mappings for this role
      const existingMappings = await rolePermissionRepository.find({
        where: { role_id: role.id },
      });
      const existingPermissionIds = new Set(
        existingMappings.map(m => m.permission_id)
      );

      // Add new mappings
      for (const permCode of permissionCodes) {
        const permission = permissionMap.get(permCode);
        if (!permission) {
          console.log(`  ⚠️  Permission ${permCode} not found, skipping...`);
          continue;
        }

        // Check if mapping already exists
        if (existingPermissionIds.has(permission.id)) {
          console.log(`  ⚠️  Mapping ${roleCode} -> ${permCode} already exists`);
          continue;
        }

        const rolePermission = rolePermissionRepository.create({
          role_id: role.id,
          permission_id: permission.id,
          permission_code: permCode,
        });
        await rolePermissionRepository.save(rolePermission);
        console.log(`  ✅ Mapped ${roleCode} -> ${permCode}`);
      }

      // Remove mappings that are no longer in the definition
      for (const existingMapping of existingMappings) {
        const shouldExist = permissionCodes.some(
          code => permissionMap.get(code)?.id === existingMapping.permission_id
        );
        
        if (!shouldExist) {
          await rolePermissionRepository.remove(existingMapping);
          const perm = Array.from(permissionMap.values()).find(
            p => p.id === existingMapping.permission_id
          );
          console.log(`  🗑️  Removed mapping ${roleCode} -> ${perm?.permission_code || 'unknown'}`);
        }
      }
    }

    console.log('\n✅ RBAC seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`  - Roles: ${roleMap.size}`);
    console.log(`  - Permissions: ${permissionMap.size}`);
    console.log(`  - Role-Permission mappings: ${Object.values(ROLE_PERMISSION_MAPPING).flat().length}`);

  } catch (error) {
    console.error('❌ Error seeding RBAC:', error);
    throw error;
  } finally {
    await dataSource.destroy();
    console.log('\n✅ Database connection closed');
  }
}

// Run the seed script
if (require.main === module) {
  seedRBAC()
    .then(() => {
      console.log('\n🎉 Seed script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Seed script failed:', error);
      process.exit(1);
    });
}

export { seedRBAC };

