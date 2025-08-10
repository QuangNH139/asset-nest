import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { LocationService } from '../location/location.service';
import { CreateLocationDto } from '../location/dto/create-location.dto';
import { UpdateLocationDto } from '../location/dto/update-location.dto';

@Controller('locations')
export class LocationAdapterController {
  constructor(private readonly locationService: LocationService) {}

  @Post()
  create(@Body() createLocationDto: CreateLocationDto) {
    return this.locationService.create(createLocationDto);
  }

  @Get()
  findAll(@Query('type') type?: string) {
    if (type) {
      return this.locationService.findByType(type);
    }
    return this.locationService.findAll();
  }

  @Get('room/:roomId/lines')
  findLinesByRoom(@Param('roomId') roomId: number) {
    return this.locationService.findLinesByRoom(roomId);
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.locationService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() updateLocationDto: UpdateLocationDto) {
    return this.locationService.update(id, updateLocationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.locationService.remove(id);
  }
}
