import { Column, Entity, OneToMany, Unique } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { ModelSlot } from "./model-slot.entity";
import { Layout } from "./layout.entity";

export enum ModelStatus {
  DRAFT = 'draft',
  READY = 'ready',
  PUBLISH = 'publish',
  INUSE = 'inuse',
}

@Entity("models")
@Unique("UQ_models_name_created_by",['name', 'created_by'])
export class Model extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  code: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({
    type: 'enum',
    enum: ModelStatus,
    default: ModelStatus.DRAFT,
  })
  status: ModelStatus;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'int' })
  row: number;

  @Column({ type: 'int' })
  col: number;

  @Column({ type: 'varchar', length: 255 })
  created_by: string;

  @OneToMany(() => ModelSlot, (modelSlot) => modelSlot.model, { cascade: ['insert'] })
  modelSlots: ModelSlot[];

  @OneToMany(() => Layout, (layout) => layout.modelUsed)
  layouts: Layout[];
}