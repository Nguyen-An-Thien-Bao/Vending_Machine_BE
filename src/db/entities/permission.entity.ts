import { Column, Entity, OneToMany } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { RolePermission } from "./role-permission.entity";

@Entity("permissions")
export class Permission extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  permission_code: string;

  @Column({ type: 'varchar', length: 100 })
  permission_name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.permission)
  rolePermissions: RolePermission[];
}

