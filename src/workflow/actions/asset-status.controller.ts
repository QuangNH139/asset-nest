import { Controller, Get, Param, Query } from '@nestjs/common';
import { AssetStatusService } from './asset-status.service';
import { AssetStatus } from '../../asset/entities/asset-status.enum';

@Controller('assets/status')
export class AssetStatusController {
  constructor(private readonly assetStatusService: AssetStatusService) {}

  @Get('available')
  getAvailableAssets() {
    return this.assetStatusService.getAvailableAssets();
  }

  @Get('picked')
  getPickedAssets() {
    return this.assetStatusService.getPickedAssets();
  }

  @Get('in-transit')
  getInTransitAssets() {
    return this.assetStatusService.getInTransitAssets();
  }

  @Get('checked-out')
  getCheckedOutAssets() {
    return this.assetStatusService.getCheckedOutAssets();
  }

  @Get('location/:id')
  getAssetsByLocation(@Param('id') locationId: number) {
    return this.assetStatusService.getAssetsByLocation(locationId);
  }

  @Get()
  getAssetsByStatus(@Query('status') status: AssetStatus) {
    return this.assetStatusService.getAssetsByStatus(status);
  }
}
