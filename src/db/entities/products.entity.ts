import { Column, Entity, OneToMany } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { ModelSlotProduct } from "./model-slot-product.entity";

export enum ProductState {
  ACTIVE = 'ACTIVE',
  NEW = 'NEW',
  CHANGED = 'CHANGED',
  ARCHIVED = 'ARCHIVED',
}

@Entity("products")
export class Product extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 500 })
  thumbnail: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  shape?: string;

  @Column({ type: 'varchar', length: 100 })
  product_type: string;

  @Column({ type: 'smallint', default: 2, comment: '1=HOT, 0=COLD, 2=NORMAL' })
  temperature: number;

  @Column({ type: 'date', nullable: true })
  start_date?: Date;

  @Column({ type: 'varchar', length: 500, nullable: true })
  adv_url?: string;

  @Column({
    type: 'enum',
    enum: ProductState,
    default: ProductState.ACTIVE,
  })
  state: ProductState;

  // One product can be associated with multiple model slot products
  @OneToMany(() => ModelSlotProduct, (modelSlotProduct) => modelSlotProduct.product)
  modelSlotProducts: ModelSlotProduct[];
}

