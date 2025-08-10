import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseInterceptors } from '@nestjs/common';
import { RfidGatewayService } from '../workflow/actions/rfid-gateway.service';
import { CreateRfidGatewayDto } from '../workflow/dto/create-rfid-gateway.dto';
import { UpdateRfidGatewayDto } from '../workflow/dto/update-rfid-gateway.dto';

@Controller('rfid/gateways')
export class RfidGatewayAdapterController {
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
