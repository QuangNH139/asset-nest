import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssetMovement, MovementType } from './entities/asset-movement.entity';
import { CreateAssetMovementDto } from './dto/create-asset-movement.dto';
import { UpdateAssetMovementDto } from './dto/update-asset-movement.dto';
import { Asset } from '../asset/entities/asset.entity';
import { Location } from '../location/entities/location.entity';
import { AssetStatus } from '../asset/entities/asset-status.enum';

@Injectable()
export class WorkflowService {
  constructor(
    @InjectRepository(AssetMovement)
    private readonly movementRepository: Repository<AssetMovement>,
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>,
  ) {}

  private async validateWorkflowStep(
    assetId: number,
    movementType: MovementType
  ): Promise<void> {
    // Get the most recent movement for this asset
    const lastMovement = await this.movementRepository.find({
      where: { asset: { id: assetId } },
      order: { date: 'DESC' },
      take: 1,
    });

    // For new assets or first movement, allow only PICKING
    if (lastMovement.length === 0 && movementType !== MovementType.PICKING) {
      throw new BadRequestException('New assets must start with PICKING workflow step');
    }

    if (lastMovement.length > 0) {
      const lastStep = lastMovement[0].type;
      
      // Define valid transitions
      const validTransitions = {
        [MovementType.PICKING]: [MovementType.MOVING_OUT],
        [MovementType.MOVING_OUT]: [MovementType.CHECKOUT, MovementType.MOVE_IN],
        [MovementType.CHECKOUT]: [MovementType.PICKING],
        [MovementType.MOVE_IN]: [MovementType.CHECKIN],
        [MovementType.CHECKIN]: [MovementType.PICKING, MovementType.MOVING_OUT],
      };

      if (!validTransitions[lastStep].includes(movementType)) {
        throw new BadRequestException(
          `Invalid workflow transition from ${lastStep} to ${movementType}. Valid next steps are: ${validTransitions[lastStep].join(', ')}`
        );
      }
    }
  }

  async create(createMovementDto: CreateAssetMovementDto): Promise<AssetMovement> {
    const { assetId, fromLocationId, toLocationId, ...movementData } = createMovementDto;
    
    // Find the asset
    const asset = await this.assetRepository.findOne({ where: { id: assetId } });
    if (!asset) {
      throw new NotFoundException(`Asset with id ${assetId} not found`);
    }

    // Validate workflow step
    await this.validateWorkflowStep(assetId, movementData.type);

    // Create new movement
    const movement = new AssetMovement();
    Object.assign(movement, movementData);
    movement.asset = asset;

    // Update asset status based on movement type
    switch(movementData.type) {
      case MovementType.PICKING:
        asset.status = AssetStatus.PICKED;
        break;
      case MovementType.MOVING_OUT:
        asset.status = AssetStatus.IN_TRANSIT;
        // Khi move-out, location sẽ bị xóa (set thành null trong phần sau)
        break;
      case MovementType.CHECKOUT:
        asset.status = AssetStatus.CHECKED_OUT;
        // Khi checkout, location cũng sẽ bị xóa (set thành null trong phần sau)
        break;
      case MovementType.MOVE_IN:
        asset.status = AssetStatus.IN_TRANSIT;
        break;
      case MovementType.CHECKIN:
        asset.status = AssetStatus.CHECKED_IN;
        break;
    }

    // Set from location (current location of asset or specified location)
    if (fromLocationId) {
      const fromLocation = await this.locationRepository.findOne({ where: { id: fromLocationId } });
      if (!fromLocation) {
        throw new NotFoundException(`From Location with id ${fromLocationId} not found`);
      }
      movement.fromLocation = fromLocation;
    } else if (asset.currentLocation) {
      movement.fromLocation = asset.currentLocation;
    }

    // Set to location if provided
    if (toLocationId) {
      const toLocation = await this.locationRepository.findOne({ where: { id: toLocationId } });
      if (!toLocation) {
        throw new NotFoundException(`To Location with id ${toLocationId} not found`);
      }
      movement.toLocation = toLocation;
      
      // Update asset's current location
      asset.currentLocation = toLocation;
    } 
    // Handle location when asset is moving out or checked out
    else if (movementData.type === MovementType.MOVING_OUT || movementData.type === MovementType.CHECKOUT) {
      // We can't directly set to null, but we can update in the database
      // The entity will be saved below, and TypeORM will handle the null value
      asset.currentLocation = null as any;
    }

    // Save the asset with updated status and location
    await this.assetRepository.save(asset);
    
    // Save and return the movement record
    return this.movementRepository.save(movement);
  }

  async findAll(): Promise<AssetMovement[]> {
    return this.movementRepository.find({
      relations: ['asset', 'fromLocation', 'toLocation'],
      order: { date: 'DESC' },
    });
  }

  async findOne(id: number): Promise<AssetMovement> {
    const movement = await this.movementRepository.findOne({
      where: { id },
      relations: ['asset', 'fromLocation', 'toLocation'],
    });
    
    if (!movement) {
      throw new NotFoundException(`Movement with id ${id} not found`);
    }
    
    return movement;
  }

  async findByAsset(assetId: number): Promise<AssetMovement[]> {
    return this.movementRepository.find({
      where: { asset: { id: assetId } },
      relations: ['asset', 'fromLocation', 'toLocation'],
      order: { date: 'DESC' },
    });
  }

  async update(id: number, updateMovementDto: UpdateAssetMovementDto): Promise<AssetMovement> {
    const movement = await this.findOne(id);
    
    // Don't allow changing the core workflow properties after creation
    if (updateMovementDto.type && updateMovementDto.type !== movement.type) {
      throw new BadRequestException('Cannot change movement type after creation');
    }
    
    if (updateMovementDto.assetId && updateMovementDto.assetId !== movement.asset.id) {
      throw new BadRequestException('Cannot change asset after creation');
    }
    
    // Allow updating notes and performedBy fields
    if (updateMovementDto.notes) {
      movement.notes = updateMovementDto.notes;
    }
    
    if (updateMovementDto.performedBy) {
      movement.performedBy = updateMovementDto.performedBy;
    }
    
    return this.movementRepository.save(movement);
  }

  async remove(id: number): Promise<void> {
    const result = await this.movementRepository.delete(id);
    
    if (result.affected === 0) {
      throw new NotFoundException(`Movement with id ${id} not found`);
    }
  }
  
  async findCurrentAssetsByLocation(locationId: number) {
    // Find all assets currently at this location by checking the asset.currentLocation
    const assets = await this.assetRepository.find({
      where: { currentLocation: { id: locationId } },
      relations: ['currentLocation'],
    });
    
    return assets;
  }
}
