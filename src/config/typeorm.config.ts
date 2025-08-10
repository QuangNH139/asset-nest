import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { Asset } from '../asset/entities/asset.entity';
import { Location } from '../location/entities/location.entity';
import { AssetMovement } from '../workflow/entities/asset-movement.entity';
import { RfidGateway } from '../workflow/entities/rfid-gateway.entity';
import { PickingList } from '../workflow/entities/picking-list.entity';
import { PickingItem } from '../workflow/entities/picking-item.entity';
import { User } from '../user/entities/user.entity';

// Load environment variables from .env file
config();

const configService = new ConfigService();

export default new DataSource({
  type: 'mysql',
  host: configService.get('DB_HOST', 'localhost'),
  port: configService.get('DB_PORT', 3306),
  username: configService.get('DB_USERNAME', 'root'),
  password: configService.get('DB_PASSWORD', ''),
  database: configService.get('DB_DATABASE', 'asset_management'),
  entities: [Asset, Location, AssetMovement, RfidGateway, PickingList, PickingItem, User],
  migrations: [__dirname + '/../migrations/**/*{.ts,.js}'],
  synchronize: false,
  charset: 'utf8mb4',
});
