import { Controller, Get, Param, Query } from '@nestjs/common';
import { WorkflowService } from '../workflow.service';
import { MovementType } from '../entities/asset-movement.entity';

@Controller('workflow/status')
export class StatusController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Get('asset/:id')
  async getAssetStatus(@Param('id') assetId: number) {
    // Get the last movement
    const movements = await this.workflowService.findByAsset(assetId);
    
    if (movements.length === 0) {
      return {
        assetId,
        currentStatus: 'NEW',
        lastMovement: null,
        allowedActions: ['picking']
      };
    }
    
    const lastMovement = movements[0]; // Movements are ordered by date DESC
    
    let currentStatus = lastMovement.type;
    let allowedActions: string[] = [];
    
    // Define allowed next actions based on current status
    switch (lastMovement.type) {
      case MovementType.PICKING:
        allowedActions = ['moving-out'];
        break;
      case MovementType.MOVING_OUT:
        allowedActions = ['checkout', 'move-in'];
        break;
      case MovementType.CHECKOUT:
        allowedActions = ['picking'];
        break;
      case MovementType.MOVE_IN:
        allowedActions = ['checkin'];
        break;
      case MovementType.CHECKIN:
        allowedActions = ['picking', 'moving-out'];
        break;
    }
    
    return {
      assetId,
      currentStatus,
      lastMovement,
      allowedActions
    };
  }
  
  @Get('location/:id')
  async getLocationStatus(@Param('id') locationId: number, @Query('status') status?: string) {
    // Find all assets currently at this location
    const movements = await this.workflowService.findCurrentAssetsByLocation(locationId);
    return { locationId, assets: movements };
  }
}
