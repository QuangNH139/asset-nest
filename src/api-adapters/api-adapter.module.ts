import { Module } from '@nestjs/common';
import { AssetModule } from '../asset/asset.module';
import { LocationModule } from '../location/location.module';
import { WorkflowModule } from '../workflow/workflow.module';
import { AssetAdapterController } from './asset-adapter.controller';
import { LocationAdapterController } from './location-adapter.controller';
import { MovementAdapterController } from './movement-adapter.controller';
import { RfidGatewayAdapterController } from './rfid-gateway-adapter.controller';
import { PickingListAdapterController } from './picking-list-adapter.controller';

@Module({
  imports: [
    AssetModule,
    LocationModule,
    WorkflowModule
  ],
  controllers: [
    AssetAdapterController,
    LocationAdapterController,
    MovementAdapterController,
    RfidGatewayAdapterController,
    PickingListAdapterController
  ]
})
export class ApiAdapterModule {}
