import { Body, Controller, Post } from '@nestjs/common';
import { ActionService } from './action.service';
import { PickingDto } from './picking.dto';
import { MovingOutDto } from './moving-out.dto';
import { CheckoutDto } from './checkout.dto';
import { MoveInDto } from './move-in.dto';
import { CheckinDto } from './checkin.dto';
import { RfidScanDto } from './rfid-scan.dto';

@Controller('workflow/actions')
export class ActionController {
  constructor(private readonly actionService: ActionService) {}

  @Post('picking')
  picking(@Body() dto: PickingDto) {
    return this.actionService.picking(dto);
  }

  @Post('moving-out')
  movingOut(@Body() dto: MovingOutDto) {
    return this.actionService.movingOut(dto);
  }

  @Post('checkout')
  checkout(@Body() dto: CheckoutDto) {
    return this.actionService.checkout(dto);
  }

  @Post('move-in')
  moveIn(@Body() dto: MoveInDto) {
    return this.actionService.moveIn(dto);
  }

  @Post('checkin')
  checkin(@Body() dto: CheckinDto) {
    return this.actionService.checkin(dto);
  }
  
  @Post('rfid-scan')
  rfidScan(@Body() dto: RfidScanDto) {
    return this.actionService.rfidScan(dto);
  }
}
