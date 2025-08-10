import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe, BadRequestException } from '@nestjs/common';
import { AssetService } from './asset.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { AssetStatus } from './entities/asset-status.enum';

@Controller('assets')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @Post()
  create(@Body() createAssetDto: CreateAssetDto) {
    return this.assetService.create(createAssetDto);
  }

  @Get()
  findAll(@Query('status') status?: AssetStatus, @Query('locationId') locationId?: number) {
    return this.assetService.findAll(status, locationId);
  }

  @Get('search')
  search(@Query('q') query: string) {
    return this.assetService.search(query);
  }

  @Get('find-by-scan')
  findByScan(@Query('assetCode') assetCode?: string, @Query('rfidTag') rfidTag?: string) {
    return this.assetService.findByCodeOrRfid(assetCode, rfidTag);
  }
  
  @Get('status/:status')
  findByStatus(@Param('status') status: AssetStatus) {
    return this.assetService.findByStatus(status);
  }
  
  @Get('location/:locationId')
  findByLocation(@Param('locationId', ParseIntPipe) locationId: number) {
    return this.assetService.findByLocation(locationId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.assetService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateAssetDto: UpdateAssetDto) {
    return this.assetService.update(id, updateAssetDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.assetService.remove(id);
  }
}
