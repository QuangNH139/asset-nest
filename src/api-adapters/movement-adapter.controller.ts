import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ActionService } from '../workflow/actions/action.service';
import { PickingDto } from '../workflow/actions/picking.dto';
import { CheckoutDto } from '../workflow/actions/checkout.dto';
import { CheckinDto } from '../workflow/actions/checkin.dto';
import { RfidScanDto } from '../workflow/actions/rfid-scan.dto';
import { MovingOutDto } from '../workflow/actions/moving-out.dto';
import { MoveInDto } from '../workflow/actions/move-in.dto';
import { WorkflowService } from '../workflow/workflow.service';

@Controller('movements')
export class MovementAdapterController {
  constructor(
    private readonly actionService: ActionService,
    private readonly workflowService: WorkflowService,
  ) {}

  @Post('pick')
  pickAssets(@Body() dto: PickingDto) {
    return this.actionService.picking(dto);
  }

  @Post('checkin')
  checkInAsset(@Body() dto: CheckinDto) {
    return this.actionService.checkin(dto);
  }

  @Post('checkout')
  checkOutAsset(@Body() dto: CheckoutDto) {
    return this.actionService.checkout(dto);
  }

  @Post('movein')
  moveInAsset(@Body() dto: MoveInDto) {
    return this.actionService.moveIn(dto);
  }

  @Post('moveout')
  moveOutAsset(@Body() dto: MovingOutDto) {
    return this.actionService.movingOut(dto);
  }

  @Post('rfid')
  processRfidScan(@Body() dto: RfidScanDto) {
    return this.actionService.rfidScan(dto);
  }

  @Get('asset/:assetId')
  getAssetMovementHistory(@Param('assetId') assetId: number) {
    return this.workflowService.findByAsset(assetId);
  }

  @Get()
  getAllAssetMovements() {
    return this.workflowService.findAll();
  }
}
