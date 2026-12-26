import { Column, Entity, ManyToOne, OneToOne, JoinColumn } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { ModelSlot } from "./model-slot.entity";
import { LayoutSlotMapping } from "./layout-slot-mapping.entity";
import { Product } from "./products.entity";

@Entity("model_slot_products")
export class ModelSlotProduct extends BaseEntity {
  @Column({ type: 'uuid' })
  model_slot_id: string;

  @ManyToOne(() => ModelSlot, (modelSlot) => modelSlot.modelSlotProducts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'model_slot_id' })
  modelSlot: ModelSlot;

  @Column({ type: 'uuid' })
  product_id: string;

  @ManyToOne(() => Product, (product) => product.modelSlotProducts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @OneToOne(() => LayoutSlotMapping, (mapping) => mapping.modelSlotProduct)
  layoutSlotMapping: LayoutSlotMapping;
}

