import { Column, Entity } from "typeorm";
import { BaseEntity } from "src/common/entities/base-entity";

@Entity("logs")
export class Log extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  created_by: string;

  @Column({ type: 'varchar', length: 100 })
  module: string;

  @Column({ type: 'varchar', length: 100 })
  activity: string;

  @Column({ type: 'text', nullable: true })
  description?: string;
}

