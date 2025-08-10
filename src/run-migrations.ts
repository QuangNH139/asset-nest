import { join } from 'path';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { Asset } from './asset/entities/asset.entity';
import { Location } from './location/entities/location.entity';
import { AssetMovement } from './workflow/entities/asset-movement.entity';
import { RfidGateway } from './workflow/entities/rfid-gateway.entity';

// Load environment variables from .env file
config();

// Create a data source for TypeORM
const dataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'asset_management',
  entities: [Asset, Location, AssetMovement, RfidGateway],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  synchronize: false,
});

// Initialize and run migrations
async function runMigrations() {
  try {
    await dataSource.initialize();
    console.log('Data Source has been initialized!');

    await dataSource.runMigrations();
    console.log('Migrations have been run successfully!');

    await dataSource.destroy();
  } catch (error) {
    console.error('Error during Data Source initialization or running migrations', error);
    process.exit(1);
  }
}

runMigrations();
