import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LayoutsService } from './layouts.service';
import { LayoutsController } from './layouts.controller';
import { Layout } from 'src/db/entities/layout.entity';
import { LayoutSlot } from 'src/db/entities/layout-slot.entity';
import { LayoutSlotMapping } from 'src/db/entities/layout-slot-mapping.entity';
import { ModelSlotProduct } from 'src/db/entities/model-slot-product.entity';
import { Model } from 'src/db/entities/model.entity';
import { ModelSlot } from 'src/db/entities/model-slot.entity';
import { Label } from 'src/db/entities/label.entity';
import { Product } from 'src/db/entities/products.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Layout,
      LayoutSlot,
      LayoutSlotMapping,
      ModelSlotProduct,
      Model,
      ModelSlot,
      Label,
      Product,
    ]),
  ],
  controllers: [LayoutsController],
  providers: [LayoutsService],
  exports: [LayoutsService],
})
export class LayoutsModule {}
