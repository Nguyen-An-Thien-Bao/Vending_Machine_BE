import { Column, Entity, ManyToOne, OneToMany, JoinColumn, Unique } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";
import { Model } from "./model.entity";
import { LayoutSlot } from "./layout-slot.entity";

export enum LayoutStatus {
  DRAFT = 'draft',
  READY = 'ready',
  PUBLISH = 'publish',
  INUSE = 'inuse',
}

@Entity("layouts")
@Unique(['name', 'created_by'])
export class Layout extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 255 })
  created_by: string;

  @Column({
    type: 'enum',
    enum: LayoutStatus,
    default: LayoutStatus.DRAFT,
  })
  status: LayoutStatus;

  @Column({ type: 'uuid', nullable: true })
  model_used: string;

  @ManyToOne(() => Model, (model) => model.layouts, { nullable: true })
  @JoinColumn({ name: 'model_used' })
  modelUsed: Model;

  @Column({ type: 'date' })
  apply_date: Date;

  @Column({ type: 'int' })
  rows: number;

  @Column({ type: 'int' })
  cols: number;

  @OneToMany(() => LayoutSlot, (layoutSlot) => layoutSlot.layout, { cascade: ['insert'] })
  layoutSlots: LayoutSlot[];
}

