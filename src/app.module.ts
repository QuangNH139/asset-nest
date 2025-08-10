import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AssetModule } from './asset/asset.module';
import { LocationModule } from './location/location.module';
import { WorkflowModule } from './workflow/workflow.module';
import { CategoryModule } from './category/category.module';
import { ApiAdapterModule } from './api-adapters/api-adapter.module';
import { Asset } from './asset/entities/asset.entity';
import { Location } from './location/entities/location.entity';
import { AssetMovement } from './workflow/entities/asset-movement.entity';
import { RfidGateway } from './workflow/entities/rfid-gateway.entity';
import { PickingList } from './workflow/entities/picking-list.entity';
import { PickingItem } from './workflow/entities/picking-item.entity';
import { User } from './user/entities/user.entity';
import { Category } from './category/category.entity';
import * as crypto from 'crypto';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'asset_management',
      entities: [Asset, Location, AssetMovement, RfidGateway, PickingList, PickingItem, User, Category],
      synchronize: process.env.NODE_ENV !== 'production', // Only in development
      charset: 'utf8mb4',
    }),
    AssetModule,
    LocationModule,
    WorkflowModule,
    CategoryModule,
    ApiAdapterModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
