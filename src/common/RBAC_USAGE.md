# RBAC + Permission System Usage Guide

## Tổng quan

Hệ thống RBAC (Role-Based Access Control) + Permission được tích hợp vào NestJS với các tính năng:
- Lấy roles từ ThingsBoard token (field `scopes`)
- Quản lý permissions trong database
- Mapping role → permissions
- Caching tự động với refresh mechanism
- Decorators `@Roles()` và `@Permissions()` để bảo vệ routes

## Cấu trúc

### Entities
- `Role`: Quản lý roles (role_code, role_name, description)
- `Permission`: Quản lý permissions (permission_code, permission_name, description)
- `RolePermission`: Mapping giữa Role và Permission (many-to-many)

### Services
- `RolePermissionService`: Service quản lý permissions với caching
  - Cache TTL: 1 giờ
  - Auto refresh: 30 phút
  - Methods: `getPermissionsByRoleCode()`, `hasPermission()`, `hasAnyPermission()`, `refreshCache()`

### Guards
- `JwtAuthGuard`: Xác thực JWT token (đã có sẵn)
- `RolesPermissionsGuard`: Kiểm tra roles và permissions

### Decorators
- `@Roles(...roles)`: Yêu cầu user có ít nhất 1 trong các roles
- `@Permissions(...permissions)`: Yêu cầu user có ít nhất 1 trong các permissions

## Roles Constants

Các roles được định nghĩa trong `src/constants/roles.constants.ts`:

- `ROLES.HHGADMIN`: "ADMIN" - Quyền cao nhất, toàn quyền hệ thống
- `ROLES.CUSTOMER_ADMIN`: "TENANT_ADMIN" - Admin cấp tenant
- `ROLES.OPERATOR_ADMIN`: "CUSTOMER_ADMIN" - Admin cấp customer
- `ROLES.OPERATOR`: "CUSTOMER" - User thường

**Lưu ý**: Luôn sử dụng constants thay vì hardcode strings.

## Cách sử dụng

### 1. Bảo vệ route với Roles

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, RolesPermissionsGuard, Roles } from 'src/common';
import { ROLES } from 'src/constants';

@Controller('example')
@UseGuards(JwtAuthGuard, RolesPermissionsGuard)
export class ExampleController {
  @Get('admin-only')
  @Roles(ROLES.HHGADMIN)
  adminOnly() {
    return { message: 'Only HHGADMIN can access' };
  }

  @Get('admin-or-customer-admin')
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN)
  adminOrCustomerAdmin() {
    return { message: 'HHGADMIN or CUSTOMER_ADMIN can access' };
  }
}
```

### 2. Bảo vệ route với Permissions

```typescript
@Get('create-resource')
@Permissions('resources:create')
createResource() {
  return { message: 'User with create permission can access' };
}
```

### 3. Kết hợp Roles và Permissions

```typescript
import { ROLES } from 'src/constants';

@Post('sensitive-action')
@Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN)
@Permissions('sensitive:action')
sensitiveAction() {
  // User phải có:
  // - Ít nhất 1 role trong [ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN]
  // - VÀ ít nhất 1 permission trong ['sensitive:action']
  return { message: 'Action completed' };
}
```

### 4. Không yêu cầu roles/permissions

```typescript
@Get('public')
// Không cần @Roles() hoặc @Permissions()
// Chỉ cần JwtAuthGuard để xác thực user
publicEndpoint() {
  return { message: 'Any authenticated user can access' };
}
```

## Quản lý Cache

### Refresh cache thủ công

```typescript
import { RolePermissionService } from 'src/common';

constructor(private readonly rolePermissionService: RolePermissionService) {}

async refreshCache() {
  await this.rolePermissionService.refreshCache();
}
```

### Clear cache

```typescript
this.rolePermissionService.clearCache();
```

### API Endpoints (nếu sử dụng RbacAdminController)

- `POST /admin/rbac/cache/refresh`: Refresh cache (chỉ HHGADMIN)
- `POST /admin/rbac/cache/clear`: Clear cache (chỉ HHGADMIN)

**Lưu ý**: Chỉ `ROLES.HHGADMIN` mới có quyền refresh/clear cache vì đây là thao tác quan trọng ảnh hưởng toàn hệ thống.

## Lưu ý

1. **Roles từ token**: Roles được lấy từ field `scopes` trong JWT payload từ ThingsBoard
2. **Permissions từ database**: Permissions được load từ database và cache
3. **Logic check**: 
   - `@Roles(ROLES.A, ROLES.B)`: User cần có ít nhất 1 role trong [ROLES.A, ROLES.B]
   - `@Permissions('X', 'Y')`: User cần có ít nhất 1 permission trong ['X', 'Y']
   - Nếu có cả Roles và Permissions: Phải thỏa mãn CẢ HAI
4. **Cache**: Tự động refresh mỗi 30 phút, cache TTL 1 giờ
5. **Performance**: Cache giúp giảm database queries, chỉ query khi cache miss hoặc expired
6. **Role Constants**: Luôn sử dụng `ROLES` constants từ `src/constants` thay vì hardcode strings
7. **HHGADMIN Privileges**: Chỉ `ROLES.HHGADMIN` mới có quyền refresh/clear cache và các thao tác quan trọng khác

## Database Setup

Đảm bảo đã có dữ liệu trong database:
- Roles với `role_code` tương ứng với scopes từ ThingsBoard token
- Permissions với `permission_code`
- RolePermission mapping giữa Role và Permission

## Example: Models Controller

Xem `src/modules/models/models.controller.ts` để xem ví dụ sử dụng thực tế.

