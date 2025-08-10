import { Controller, Get, Post, Body, Param, Delete, Query, Patch, UseGuards, Req } from '@nestjs/common';
import { PickingListService } from '../services/picking-list.service';
import { CreatePickingListDto, PickingListStatus } from '../dto/create-picking-list.dto';
import { UpdatePickingListDto } from '../dto/update-picking-list.dto';
import { PickingList } from '../entities/picking-list.entity';
import { Asset } from '../../asset/entities/asset.entity';

@Controller('picking-lists')
export class PickingListController {
  constructor(private readonly pickingListService: PickingListService) {}

  @Post()
  async create(
    @Body() createPickingListDto: CreatePickingListDto,
    @Req() req: any
  ): Promise<PickingList> {
    // In a real implementation, get the user ID from the authenticated request
    const userId = req.user?.id || 1; // Fallback to 1 for development
    return this.pickingListService.create(createPickingListDto, userId);
  }

  @Get()
  async findAll(@Query('status') status?: PickingListStatus): Promise<PickingList[]> {
    return this.pickingListService.findAll(status);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<PickingList> {
    return this.pickingListService.findOne(+id);
  }
  
  @Get(':id/assets')
  async getAssetsForPickingList(@Param('id') id: string): Promise<Asset[]> {
    const pickingList = await this.pickingListService.findOne(+id);
    return pickingList.items.map(item => item.asset);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePickingListDto: UpdatePickingListDto
  ): Promise<PickingList> {
    return this.pickingListService.update(+id, updatePickingListDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return this.pickingListService.remove(+id);
  }
  
  @Get('rooms/:roomId/assets')
  async getAssetsInRoom(@Param('roomId') roomId: string): Promise<Asset[]> {
    return this.pickingListService.getAssetsInRoom(+roomId);
  }
  
  @Post('validate-user-location')
  async validateUserLocation(
    @Body() data: { userId: number, roomId: number }
  ): Promise<{ valid: boolean }> {
    const isValid = await this.pickingListService.validateUserInRoom(data.userId, data.roomId);
    return { valid: isValid };
  }
}
