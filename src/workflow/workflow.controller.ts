import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { CreateAssetMovementDto } from './dto/create-asset-movement.dto';
import { UpdateAssetMovementDto } from './dto/update-asset-movement.dto';

@Controller('workflow')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Post('movements')
  createMovement(@Body() createMovementDto: CreateAssetMovementDto) {
    return this.workflowService.create(createMovementDto);
  }

  @Get('movements')
  findAllMovements(@Query('assetId') assetId?: number) {
    if (assetId) {
      return this.workflowService.findByAsset(assetId);
    }
    return this.workflowService.findAll();
  }

  @Get('movements/:id')
  findOneMovement(@Param('id') id: number) {
    return this.workflowService.findOne(id);
  }

  @Patch('movements/:id')
  updateMovement(@Param('id') id: number, @Body() updateMovementDto: UpdateAssetMovementDto) {
    return this.workflowService.update(id, updateMovementDto);
  }

  @Delete('movements/:id')
  removeMovement(@Param('id') id: number) {
    return this.workflowService.remove(id);
  }
}
