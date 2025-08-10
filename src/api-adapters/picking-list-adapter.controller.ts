import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { PickingListService } from '../workflow/services/picking-list.service';
import { CreatePickingListDto, PickingListStatus } from '../workflow/dto/create-picking-list.dto';
import { UpdatePickingListDto } from '../workflow/dto/update-picking-list.dto';

@Controller('picking-lists')
export class PickingListAdapterController {
  constructor(private readonly pickingListService: PickingListService) {}

  @Post()
  async create(
    @Body() createPickingListDto: CreatePickingListDto,
    @Req() req: any
  ) {
    // In a real implementation, get the user ID from the authenticated request
    const userId = req.user?.id || 1; // Fallback to 1 for development
    return this.pickingListService.create(createPickingListDto, userId);
  }

  @Get()
  async findAll(@Query('status') status?: PickingListStatus) {
    return this.pickingListService.findAll(status);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.pickingListService.findOne(+id);
  }

  @Get(':id/assets')
  async getAssetsForPickingList(@Param('id') id: string) {
    const pickingList = await this.pickingListService.findOne(+id);
    return pickingList.items.map(item => item.asset);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePickingListDto: UpdatePickingListDto
  ) {
    return this.pickingListService.update(+id, updatePickingListDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.pickingListService.remove(+id);
  }

  @Get('rooms/:roomId/assets')
  async getAssetsInRoom(@Param('roomId') roomId: string) {
    return this.pickingListService.getAssetsInRoom(+roomId);
  }

  @Post('validate-user-location')
  async validateUserLocation(
    @Body() data: { userId: number, roomId: number }
  ) {
    const isValid = await this.pickingListService.validateUserInRoom(data.userId, data.roomId);
    return { valid: isValid };
  }
}
