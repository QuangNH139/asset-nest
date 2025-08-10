import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { AssetService } from '../asset/asset.service';
import { CreateAssetDto } from '../asset/dto/create-asset.dto';
import { UpdateAssetDto } from '../asset/dto/update-asset.dto';
import { AssetStatus } from '../asset/entities/asset-status.enum';

@Controller('assets')
export class AssetAdapterController {
  constructor(private readonly assetService: AssetService) {}

  @Post()
  create(@Body() createAssetDto: CreateAssetDto) {
    return this.assetService.create(createAssetDto);
  }

  @Get()
  findAll(@Query('status') status?: AssetStatus, @Query('locationId') locationId?: number) {
    return this.assetService.findAll(status, locationId);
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
