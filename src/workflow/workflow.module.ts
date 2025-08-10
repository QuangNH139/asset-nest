import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowService } from './workflow.service';
import { WorkflowController } from './workflow.controller';
import { AssetMovement } from './entities/asset-movement.entity';
import { Asset } from '../asset/entities/asset.entity';
import { Location } from '../location/entities/location.entity';
import { ActionService } from './actions/action.service';
import { ActionController } from './actions/action.controller';
import { StatusController } from './actions/status.controller';
import { AssetStatusService } from './actions/asset-status.service';
import { AssetStatusController } from './actions/asset-status.controller';
import { RfidGateway } from './entities/rfid-gateway.entity';
import { RfidGatewayService } from './actions/rfid-gateway.service';
import { RfidGatewayController } from './actions/rfid-gateway.controller';
import { PickingList } from './entities/picking-list.entity';
import { PickingItem } from './entities/picking-item.entity';
import { PickingListService } from './services/picking-list.service';
import { PickingListController } from './controllers/picking-list.controller';

@Module({
  imports: [TypeOrmModule.forFeature([
    AssetMovement, 
    Asset, 
    Location, 
    RfidGateway,
    PickingList,
    PickingItem
  ])],
  providers: [
    WorkflowService, 
    ActionService, 
    AssetStatusService, 
    RfidGatewayService,
    PickingListService
  ],
  controllers: [
    WorkflowController, 
    ActionController, 
    StatusController, 
    AssetStatusController,
    RfidGatewayController,
    PickingListController
  ],
  exports: [
    WorkflowService, 
    ActionService, 
    AssetStatusService, 
    RfidGatewayService,
    PickingListService
  ]
})
export class WorkflowModule {}
