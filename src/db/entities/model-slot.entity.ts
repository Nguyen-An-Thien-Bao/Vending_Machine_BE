import { Column, Entity, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { Model } from "./model.entity";
import { ModelSlotProduct } from "./model-slot-product.entity";

@Entity("model_slots")
export class ModelSlot extends BaseEntity {
  @Column({ type: 'uuid' })
  model_id: string;

  @ManyToOne(() => Model, (model) => model.modelSlots, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'model_id' })
  model: Model;

  @Column({ type: 'int' })
  row_pos: number;

  @Column({ type: 'int' })
  col_pos: number;

  @Column({ type: 'boolean', default: true, comment: 'true=active, false=inactive' })
  is_active: boolean;

  @Column({ type: 'smallint', default: 2, comment: '1=HOT, 0=COLD, 2=NORMAL' })
  temperature: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  product_type?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  capacity?: string;

  @OneToMany(() => ModelSlotProduct, (modelSlotProduct) => modelSlotProduct.modelSlot)
  modelSlotProducts: ModelSlotProduct[];
}

