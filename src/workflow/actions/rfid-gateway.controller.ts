import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { RfidGatewayService } from './rfid-gateway.service';
import { CreateRfidGatewayDto } from '../dto/create-rfid-gateway.dto';
import { UpdateRfidGatewayDto } from '../dto/update-rfid-gateway.dto';

@Controller('workflow/rfid-gateways')
export class RfidGatewayController {
  constructor(private readonly rfidGatewayService: RfidGatewayService) {}

  @Post()
  create(@Body() createRfidGatewayDto: CreateRfidGatewayDto) {
    return this.rfidGatewayService.create(createRfidGatewayDto);
  }

  @Get()
  findAll() {
    return this.rfidGatewayService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.rfidGatewayService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() updateRfidGatewayDto: UpdateRfidGatewayDto) {
    return this.rfidGatewayService.update(id, updateRfidGatewayDto);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.rfidGatewayService.remove(id);
  }
}
