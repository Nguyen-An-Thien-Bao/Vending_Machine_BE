import { Column, Entity, ManyToOne, OneToOne, JoinColumn } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { Layout } from "./layout.entity";
import { LayoutSlotMapping } from "./layout-slot-mapping.entity";

@Entity("layout_slots")
export class LayoutSlot extends BaseEntity {

  @Column({ type: 'uuid' })
  layout_id: string;

  @Column({ type: 'int' })
  row_pos: number;
  
  @Column({ type: 'int' })
  col_pos: number;
  
  @Column({ type: 'boolean', default: true, comment: 'true=active, false=inactive' })
  is_active: boolean;
  
  @OneToOne(() => LayoutSlotMapping, (mapping) => mapping.layoutSlot, { cascade: ['insert'] })
  layoutSlotMapping: LayoutSlotMapping;

  @ManyToOne(() => Layout, (layout) => layout.layoutSlots, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'layout_id' })
  layout: Layout;
}

