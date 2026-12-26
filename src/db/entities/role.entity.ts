import { Column, Entity, OneToMany } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { RolePermission } from "./role-permission.entity";

@Entity("roles")
export class Role extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  role_code: string;

  @Column({ type: 'varchar', length: 100 })
  role_name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role)
  rolePermissions: RolePermission[];
}

