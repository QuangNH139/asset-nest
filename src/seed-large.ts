import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { LocationService } from '../src/location/location.service';
import { AssetService } from '../src/asset/asset.service';
import { WorkflowService } from '../src/workflow/workflow.service';
import { Location, LocationType } from '../src/location/entities/location.entity';
import { MovementType } from '../src/workflow/entities/asset-movement.entity';
import { Asset } from '../src/asset/entities/asset.entity';
import { faker } from '@faker-js/faker';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const locationService = app.get(LocationService);
  const assetService = app.get(AssetService);
  const workflowService = app.get(WorkflowService);
  const logger = new Logger('SeedScript');

  try {
    logger.log('Seeding data...');
    
    // Create root NCVH location
    logger.log('Creating NCVH headquarters location...');
    const ncvh = await locationService.create({
      name: 'NCVH Headquarters',
      type: LocationType.NCVH,
      code: 'NCVH-HQ',
      description: 'Main headquarters'
    });

    // Create factories (10 factories)
    logger.log('Creating factories...');
    const factories: Location[] = [];
    for (let i = 1; i <= 10; i++) {
      const factory = await locationService.create({
        name: `Factory ${i}`,
        type: LocationType.FACTORY,
        code: `F${i}`,
        description: `Factory ${i} Description`,
        parentId: ncvh.id
      });
      factories.push(factory);
    }

    // Create floors (3 floors per factory = 30 floors)
    logger.log('Creating floors...');
    const floors: Location[] = [];
    for (const factory of factories) {
      for (let i = 1; i <= 3; i++) {
        const floor = await locationService.create({
          name: `Floor ${i}`,
          type: LocationType.FLOOR,
          code: `${factory.code}-FL${i}`,
          description: `Floor ${i} of ${factory.name}`,
          parentId: factory.id
        });
        floors.push(floor);
      }
    }

    // Create departments (2 departments per floor = 60 departments)
    logger.log('Creating departments...');
    const departments: Location[] = [];
    const deptTypes = ['DCM', 'FAN', 'PCB', 'QA', 'RND', 'MKTG'];
    let deptCounter = 0;
    
    for (const floor of floors) {
      for (let i = 1; i <= 2; i++) {
        const deptType = deptTypes[deptCounter % deptTypes.length];
        deptCounter++;
        
        const dept = await locationService.create({
          name: `${deptType} Department`,
          type: LocationType.DEPARTMENT,
          code: `${floor.code}-${deptType}${i}`,
          description: `${deptType} Department on ${floor.name}`,
          parentId: floor.id
        });
        departments.push(dept);
      }
    }

    // Create lines (2 lines per department = 120 lines)
    logger.log('Creating lines...');
    const lines: Location[] = [];
    for (const dept of departments) {
      for (let i = 1; i <= 2; i++) {
        const line = await locationService.create({
          name: `Line ${i}`,
          type: LocationType.LINE,
          code: `${dept.code}-L${i}`,
          description: `Line ${i} in ${dept.name}`,
          parentId: dept.id
        });
        lines.push(line);
      }
    }

    logger.log(`Successfully created ${1 + factories.length + floors.length + departments.length + lines.length} locations.`);

    // Create 1000 assets
    logger.log('Creating 1000 assets...');
    
    // Define asset types for variety
    const assetTypes = [
      { prefix: 'LT', name: 'Laptop', description: 'Portable computer' },
      { prefix: 'PC', name: 'Desktop Computer', description: 'Desktop workstation' },
      { prefix: 'MON', name: 'Monitor', description: 'Computer display' },
      { prefix: 'PRN', name: 'Printer', description: 'Document printer' },
      { prefix: 'SCN', name: 'Scanner', description: 'Document scanner' },
      { prefix: 'NTW', name: 'Network Equipment', description: 'Network infrastructure' },
      { prefix: 'SRV', name: 'Server', description: 'Computing server' },
      { prefix: 'MOB', name: 'Mobile Device', description: 'Smartphone or tablet' },
      { prefix: 'AUD', name: 'Audio Equipment', description: 'Audio device' },
      { prefix: 'VID', name: 'Video Equipment', description: 'Video equipment' },
    ];
    
    // Generate assets
    const assets: Asset[] = [];
    for (let i = 1; i <= 1000; i++) {
      const assetType = assetTypes[Math.floor(Math.random() * assetTypes.length)];
      const location = lines[Math.floor(Math.random() * lines.length)];
      const price = Math.floor(Math.random() * 5000) + 100;
      const purchaseDate = faker.date.past({ years: 3 }); // Random date within last 3 years
      
      const asset = await assetService.create({
        name: `${assetType.name} ${faker.company.name().split(' ')[0]} ${faker.string.alphanumeric(4)}`,
        assetCode: `${assetType.prefix}-${String(i).padStart(4, '0')}`,
        serialNumber: faker.string.alphanumeric(12).toUpperCase(),
        description: `${assetType.description} - ${faker.lorem.sentence()}`,
        price,
        purchaseDate,
        currentLocationId: location.id
      });
      
      assets.push(asset);
      
      if (i % 100 === 0) {
        logger.log(`Created ${i} assets...`);
      }
    }
    
    logger.log('Successfully created 1000 assets!');
    
    // Create some movement records (1 movement per 5 assets = 200 movements)
    logger.log('Creating asset movement records...');
    let movementCount = 0;
    
    for (let i = 0; i < assets.length; i += 5) {
      const asset = assets[i];
      const originLocation = lines[Math.floor(Math.random() * lines.length)];
      const destinationLocation = lines[Math.floor(Math.random() * lines.length)];
      
      await workflowService.create({
        assetId: asset.id,
        type: MovementType.PICKING,
        toLocationId: originLocation.id,
        performedBy: faker.person.fullName(),
        notes: `Initial picking of ${asset.name}`
      });
      
      await workflowService.create({
        assetId: asset.id,
        type: MovementType.MOVING_OUT,
        fromLocationId: originLocation.id,
        toLocationId: destinationLocation.id,
        performedBy: faker.person.fullName(),
        notes: `Moving ${asset.name} from ${originLocation.name} to ${destinationLocation.name}`
      });
      
      movementCount += 2;
      
      if (i % 50 === 0) {
        logger.log(`Created ${movementCount} movements...`);
      }
    }
    
    logger.log(`Successfully created ${movementCount} movement records!`);
    logger.log('Seeding completed successfully!');
    
  } catch (error) {
    logger.error('Error during seeding:', error);
    logger.error(error.stack);
  } finally {
    await app.close();
  }
}

bootstrap();
