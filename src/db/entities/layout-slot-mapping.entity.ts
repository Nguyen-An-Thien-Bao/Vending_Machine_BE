import { Column, Entity, ManyToOne, OneToOne, JoinColumn } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { ModelSlotProduct } from "./model-slot-product.entity";
import { LayoutSlot } from "./layout-slot.entity";
import { Label } from "./label.entity";

@Entity("layout_slot_mapping")
export class LayoutSlotMapping extends BaseEntity {
  @Column({ type: 'uuid', nullable: true })
  model_slot_product_id?: string;

  @OneToOne(() => ModelSlotProduct, (modelSlotProduct) => modelSlotProduct.layoutSlotMapping, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'model_slot_product_id' })
  modelSlotProduct?: ModelSlotProduct;

  @Column({ type: 'uuid' })
  layout_slot_id: string;

  @OneToOne(() => LayoutSlot, (layoutSlot) => layoutSlot.layoutSlotMapping, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'layout_slot_id' })
  layoutSlot: LayoutSlot;

  @Column({ type: 'uuid', nullable: true })
  label_id?: string;

  @ManyToOne(() => Label, { nullable: true })
  @JoinColumn({ name: 'label_id' })
  label?: Label;
}

