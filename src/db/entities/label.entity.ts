import { Column, Entity, OneToMany } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { LayoutSlotMapping } from "./layout-slot-mapping.entity";

@Entity("labels")
export class Label extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255 })
  created_by: string;

  @Column({ type: 'varchar', length: 255 })
  thumbnail: string;

  // One label can be used in multiple layout slot mappings
  @OneToMany(() => LayoutSlotMapping, (layoutSlotMapping) => layoutSlotMapping.label)
  layoutSlotMappings: LayoutSlotMapping[];
}
