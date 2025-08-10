import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkflowService } from '../workflow.service';
import { MovementType } from '../entities/asset-movement.entity';
import { PickingDto } from './picking.dto';
import { MovingOutDto } from './moving-out.dto';
import { CheckoutDto } from './checkout.dto';
import { MoveInDto } from './move-in.dto';
import { CheckinDto } from './checkin.dto';
import { RfidScanDto } from './rfid-scan.dto';
import { RfidGatewayService } from './rfid-gateway.service';
import { Asset } from '../../asset/entities/asset.entity';
import { Location } from '../../location/entities/location.entity';
import { AssetStatus } from '../../asset/entities/asset-status.enum';
import { PickingListService } from '../services/picking-list.service';

@Injectable()
export class ActionService {
  constructor(
    private readonly workflowService: WorkflowService,
    private readonly rfidGatewayService: RfidGatewayService,
    private readonly pickingListService: PickingListService,
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>
  ) {}

  private async findAssetByCodeOrRfid(assetCode?: string, rfidTag?: string): Promise<Asset> {
    if (!assetCode && !rfidTag) {
      throw new BadRequestException('Either assetCode or rfidTag must be provided');
    }

    let asset: Asset | null = null;

    if (assetCode) {
      asset = await this.assetRepository.findOne({ 
        where: { assetCode },
        relations: ['currentLocation', 'pickingItems', 'pickingItems.pickingList']
      });
    }

    if (!asset && rfidTag) {
      asset = await this.assetRepository.findOne({ 
        where: { rfidTag },
        relations: ['currentLocation', 'pickingItems', 'pickingItems.pickingList']
      });
    }

    if (!asset) {
      const identifier = assetCode || rfidTag;
      throw new NotFoundException(`Asset with ${assetCode ? 'code' : 'RFID tag'} '${identifier}' not found`);
    }

    return asset;
  }

  async picking(dto: PickingDto) {
    // Find asset by assetCode or rfidTag
    const asset = await this.findAssetByCodeOrRfid(dto.assetCode, dto.rfidTag);
    
    // Xác minh location đích tồn tại
    const toLocation = await this.locationRepository.findOne({ 
      where: { id: dto.toLocationId } 
    });
    if (!toLocation) {
      throw new NotFoundException(`Location with id ${dto.toLocationId} not found`);
    }

    return this.workflowService.create({
      assetId: asset.id,
      type: MovementType.PICKING,
      toLocationId: dto.toLocationId,
      performedBy: dto.performedBy,
      notes: dto.notes,
    });
  }

  async movingOut(dto: MovingOutDto) {
    // Find asset by assetCode or rfidTag
    const asset = await this.findAssetByCodeOrRfid(dto.assetCode, dto.rfidTag);
    
    // If this asset is part of a picking list, update all assets in that list
    if (asset.pickingItems && asset.pickingItems.length > 0) {
      const pickingList = asset.pickingItems[0].pickingList;
      
      // Update all assets in the picking list to have room = null
      await this.pickingListService.moveOutPickingList(pickingList.id, dto.performedBy || 'System');
      
      return this.workflowService.create({
        assetId: asset.id,
        type: MovementType.MOVING_OUT,
        fromLocationId: dto.fromLocationId,
        toLocationId: dto.toLocationId,
        performedBy: dto.performedBy,
        notes: `${dto.notes || 'Move-out'} - All items in picking list moved out (room set to null)`,
      });
    } else {
      // Regular move-out for a single asset
      return this.workflowService.create({
        assetId: asset.id,
        type: MovementType.MOVING_OUT,
        fromLocationId: dto.fromLocationId,
        toLocationId: dto.toLocationId,
        performedBy: dto.performedBy,
        notes: dto.notes,
      });
    }
  }

  async checkout(dto: CheckoutDto) {
    // Find asset by assetCode or rfidTag
    const asset = await this.findAssetByCodeOrRfid(dto.assetCode, dto.rfidTag);
    
    // Xác minh tài sản đang ở đúng phòng
    if (asset.currentLocation?.id !== dto.fromLocationId) {
      throw new BadRequestException(`Asset is not currently in the specified room (Location ID: ${dto.fromLocationId})`);
    }
    
    // Nếu checkout tới line và yêu cầu xác minh vị trí người dùng
    if (dto.locationType === 'LINE' && dto.validateRoomLocation && dto.userId) {
      // Xác minh người dùng đang ở trong phòng
      const userInRoom = await this.pickingListService.validateUserInRoom(
        dto.userId,
        dto.fromLocationId
      );
      
      if (!userInRoom) {
        throw new ForbiddenException('User must be in the same room as the asset to check out to a line');
      }
    }

    return this.workflowService.create({
      assetId: asset.id,
      type: MovementType.CHECKOUT,
      fromLocationId: dto.fromLocationId,
      toLocationId: dto.toLocationId, // Optional destination
      performedBy: dto.performedBy,
      notes: dto.notes,
    });
  }

  async moveIn(dto: MoveInDto) {
    // Find asset by assetCode or rfidTag
    const asset = await this.findAssetByCodeOrRfid(dto.assetCode, dto.rfidTag);
    
    // If this asset is part of a picking list, update all assets in that list
    if (asset.pickingItems && asset.pickingItems.length > 0) {
      const pickingList = asset.pickingItems[0].pickingList;
      
      // Get the gate's room information
      const gate = await this.locationRepository.findOne({
        where: { id: dto.toLocationId },
        relations: ['room']
      });
      
      if (!gate || !gate.room) {
        throw new BadRequestException('The gate must be associated with a room');
      }
      
      // Update all assets in the picking list to move to the same room
      await this.pickingListService.moveInPickingListToRoom(pickingList.id, gate.room.id, dto.performedBy || 'System');
      
      return this.workflowService.create({
        assetId: asset.id,
        type: MovementType.MOVE_IN,
        toLocationId: dto.toLocationId,
        performedBy: dto.performedBy,
        notes: `${dto.notes || 'Move-in via gate'} - All items in picking list moved to room ${gate.room.name}`,
      });
    } else {
      // Regular move-in for a single asset
      return this.workflowService.create({
        assetId: asset.id,
        type: MovementType.MOVE_IN,
        toLocationId: dto.toLocationId,
        performedBy: dto.performedBy,
        notes: dto.notes,
      });
    }
  }

  async checkin(dto: CheckinDto) {
    // Validate input data
    if (dto.fromLocationId !== undefined && (isNaN(dto.fromLocationId) || dto.fromLocationId <= 0)) {
      throw new BadRequestException('fromLocationId must be a valid positive number');
    }
    
    if (isNaN(dto.toLocationId) || dto.toLocationId <= 0) {
      throw new BadRequestException('toLocationId must be a valid positive number');
    }

    // Find asset by assetCode or rfidTag
    const asset = await this.findAssetByCodeOrRfid(dto.assetCode, dto.rfidTag);
    
    // Xác minh vị trí hiện tại - only if fromLocationId is provided and > 0
    if (dto.fromLocationId && dto.fromLocationId > 0) {
      const currentLocationId = asset.currentLocation?.id || null;
      if (currentLocationId !== dto.fromLocationId) {
        throw new BadRequestException(
          `Asset is not currently in the specified location. ` +
          `Current location ID: ${currentLocationId}, Expected: ${dto.fromLocationId}`
        );
      }
    }
    
    // Xác minh vị trí đích tồn tại
    const toLocation = await this.locationRepository.findOne({ 
      where: { id: dto.toLocationId } 
    });
    
    if (!toLocation) {
      throw new NotFoundException(`Destination location with id ${dto.toLocationId} not found`);
    }
    
    // Nếu yêu cầu xác minh vị trí người dùng
    if (dto.validateRoomLocation && dto.userId && dto.fromLocationId && dto.fromLocationId > 0) {
      const userInRoom = await this.pickingListService.validateUserInRoom(
        dto.userId,
        dto.fromLocationId
      );
      
      if (!userInRoom) {
        throw new ForbiddenException('User must be in the same room as the asset for check-in');
      }
    }

    return this.workflowService.create({
      assetId: asset.id,
      type: MovementType.CHECKIN,
      fromLocationId: dto.fromLocationId && dto.fromLocationId > 0 ? dto.fromLocationId : asset.currentLocation?.id,
      toLocationId: dto.toLocationId,
      performedBy: dto.performedBy,
      notes: dto.notes,
    });
  }
  
  /**
   * Xử lý quét RFID khi tài sản đi qua cổng
   * Tự động xác định tài sản đang MOVE_IN hoặc MOVE_OUT dựa vào thông tin cổng và hướng di chuyển
   */
  async rfidScan(dto: RfidScanDto) {
    // Tìm tài sản
    const asset = await this.assetRepository.findOne({ 
      where: { id: dto.assetId },
      relations: ['currentLocation']
    });
    
    if (!asset) {
      throw new NotFoundException(`Asset with id ${dto.assetId} not found`);
    }
    
    // Tìm cổng RFID
    const gateway = await this.rfidGatewayService.findOne(dto.gatewayId);
    
    if (!gateway) {
      throw new NotFoundException(`RFID Gateway with id ${dto.gatewayId} not found`);
    }
    
    // Dựa vào hướng di chuyển để xác định là MOVE_IN hay MOVE_OUT
    if (dto.direction === 'in') {
      // Asset đang được đưa vào location
      return this.workflowService.create({
        assetId: dto.assetId,
        type: MovementType.MOVE_IN,
        toLocationId: gateway.location.id,
        performedBy: dto.performedBy || 'RFID System',
        notes: dto.notes || `Asset scanned entering via RFID gateway ${gateway.name}`,
      });
    } else {
      // Asset đang được đưa ra khỏi location
      return this.workflowService.create({
        assetId: dto.assetId,
        type: MovementType.MOVING_OUT,
        fromLocationId: asset.currentLocation?.id,
        performedBy: dto.performedBy || 'RFID System',
        notes: dto.notes || `Asset scanned exiting via RFID gateway ${gateway.name}`,
      });
    }
  }
}
