import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { db_config } from './db/config';
import { LoggerModule } from 'nestjs-pino';
import { loggerOptions } from './config';
import { ThingsboardModule } from './modules/thingsboard/thingsboard.module';
import { AuthModule } from './modules/auth/auth.module';
import { ModelsModule } from './modules/models/models.module';
import { LogsModule } from './modules/logs/logs.module';
import { LabelsModule } from './modules/labels/labels.module';
import { RbacAdminModule } from './modules/rbac-admin/rbac-admin.module';
import { JwtModule } from './modules/jwt/jwt.module';
import { LayoutsModule } from './modules/layouts/layouts.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { RolesModule } from './modules/roles/roles.module';
import { ProductsModule } from './modules/products/products.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot(db_config),
    LoggerModule.forRoot(loggerOptions),
    JwtModule,
    AuthModule,
    RbacAdminModule,
    ThingsboardModule,
    ModelsModule,
    LogsModule,
    LabelsModule,
    LayoutsModule,
    PermissionsModule,
    RolesModule,
    ProductsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
