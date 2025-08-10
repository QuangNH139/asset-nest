import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { LocationService } from '../src/location/location.service';
import { AssetService } from '../src/asset/asset.service';
import { WorkflowService } from '../src/workflow/workflow.service';
import { LocationType } from '../src/location/entities/location.entity';
import { MovementType } from '../src/workflow/entities/asset-movement.entity';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const locationService = app.get(LocationService);
  const assetService = app.get(AssetService);
  const workflowService = app.get(WorkflowService);
  const logger = new Logger('SeedScript');

  try {
    logger.log('Seeding data...');

    // Create locations
    const ncvh = await locationService.create({
      name: 'NCVH',
      type: LocationType.NCVH,
      code: 'NCVH-01',
      description: 'Main location',
    });

    const factory1 = await locationService.create({
      name: 'Factory 1',
      type: LocationType.FACTORY,
      parentId: ncvh.id,
      code: 'F1',
    });

    const factory2 = await locationService.create({
      name: 'Factory 2',
      type: LocationType.FACTORY,
      parentId: ncvh.id,
      code: 'F2',
    });

    const floor1F1 = await locationService.create({
      name: 'Floor 1',
      type: LocationType.FLOOR,
      parentId: factory1.id,
      code: 'F1-FL1',
    });

    const floor2F1 = await locationService.create({
      name: 'Floor 2',
      type: LocationType.FLOOR,
      parentId: factory1.id,
      code: 'F1-FL2',
    });

    const deptDCM = await locationService.create({
      name: 'Department DCM',
      type: LocationType.DEPARTMENT,
      parentId: floor1F1.id,
      code: 'DCM',
    });

    const deptFAN = await locationService.create({
      name: 'Department FAN',
      type: LocationType.DEPARTMENT,
      parentId: floor2F1.id,
      code: 'FAN',
    });

    const line1DCM = await locationService.create({
      name: 'Line 1',
      type: LocationType.LINE,
      parentId: deptDCM.id,
      code: 'DCM-L1',
    });

    const line2DCM = await locationService.create({
      name: 'Line 2',
      type: LocationType.LINE,
      parentId: deptDCM.id,
      code: 'DCM-L2',
    });

    logger.log('Locations created successfully');

    // Create assets
    const asset1 = await assetService.create({
      name: 'Laptop Dell XPS',
      assetCode: 'LT-001',
      serialNumber: 'SN12345',
      description: 'Dell XPS 15 laptop',
      price: 1500,
      currentLocationId: line1DCM.id,
    });

    const asset2 = await assetService.create({
      name: 'HP Printer',
      assetCode: 'PR-001',
      serialNumber: 'PR98765',
      description: 'HP LaserJet Pro printer',
      price: 400,
      currentLocationId: line2DCM.id,
    });

    logger.log('Assets created successfully');

    // Create workflow movements
    await workflowService.create({
      assetId: asset1.id,
      type: MovementType.PICKING,
      toLocationId: line1DCM.id,
      performedBy: 'Admin User',
      notes: 'Initial picking of asset',
    });

    logger.log('Workflow movements created successfully');
    logger.log('Seed completed successfully!');
  } catch (error) {
    logger.error('Error during seeding:', error);
  } finally {
    await app.close();
  }
}

bootstrap();
