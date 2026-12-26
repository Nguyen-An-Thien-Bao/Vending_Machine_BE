import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModelsService } from './models.service';
import { ModelsController } from './models.controller';
import { Model } from 'src/db/entities/model.entity';
import { ModelSlot } from 'src/db/entities/model-slot.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Model, ModelSlot])],
  controllers: [ModelsController],
  providers: [ModelsService],
  exports: [ModelsService],
})
export class ModelsModule {}
