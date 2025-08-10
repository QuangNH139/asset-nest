import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PickingList } from '../entities/picking-list.entity';
import { PickingItem } from '../entities/picking-item.entity';
import { CreatePickingListDto, PickingListStatus } from '../dto/create-picking-list.dto';
import { UpdatePickingListDto } from '../dto/update-picking-list.dto';
import { Asset } from '../../asset/entities/asset.entity';
import { Location } from '../../location/entities/location.entity';

@Injectable()
export class PickingListService {
  constructor(
    @InjectRepository(PickingList)
    private pickingListRepository: Repository<PickingList>,
    @InjectRepository(PickingItem)
    private pickingItemRepository: Repository<PickingItem>,
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
  ) {}

  async create(createPickingListDto: CreatePickingListDto, userId: number): Promise<PickingList> {
    // Verify destination room exists
    const room = await this.locationRepository.findOne({
      where: { id: createPickingListDto.destinationRoomId },
    });

    if (!room) {
      throw new NotFoundException(`Room with ID ${createPickingListDto.destinationRoomId} not found`);
    }

    // Create picking list
    const pickingList = this.pickingListRepository.create({
      name: createPickingListDto.name,
      description: createPickingListDto.description,
      destinationRoomId: createPickingListDto.destinationRoomId,
      status: PickingListStatus.PENDING,
      createdById: userId,
    });

    // Save picking list to get the ID
    const savedPickingList = await this.pickingListRepository.save(pickingList);

    // Create and save picking items
    if (createPickingListDto.items && createPickingListDto.items.length > 0) {
      const assetIds = createPickingListDto.items.map(item => item.assetId);
      
      // Verify all assets exist
      const assets = await this.assetRepository.findByIds(assetIds);
      if (assets.length !== assetIds.length) {
        throw new BadRequestException('One or more assets not found');
      }
      
      // Create picking items
      const pickingItems = createPickingListDto.items.map(item => 
        this.pickingItemRepository.create({
          pickingListId: savedPickingList.id,
          assetId: item.assetId,
          status: 'PENDING',
        })
      );
      
      await this.pickingItemRepository.save(pickingItems);
    }

    // Return the complete picking list with items
    return this.findOne(savedPickingList.id);
  }

  async findAll(status?: PickingListStatus): Promise<PickingList[]> {
    const query = this.pickingListRepository.createQueryBuilder('pickingList')
      .leftJoinAndSelect('pickingList.items', 'items')
      .leftJoinAndSelect('items.asset', 'asset')
      .leftJoinAndSelect('pickingList.destinationRoom', 'destinationRoom')
      .leftJoinAndSelect('pickingList.createdBy', 'createdBy');
      
    if (status) {
      query.where('pickingList.status = :status', { status });
    }
      
    return query.getMany();
  }

  async findOne(id: number): Promise<PickingList> {
    const pickingList = await this.pickingListRepository.findOne({
      where: { id },
      relations: ['items', 'items.asset', 'destinationRoom', 'createdBy'],
    });

    if (!pickingList) {
      throw new NotFoundException(`Picking list with ID ${id} not found`);
    }

    return pickingList;
  }

  async update(id: number, updatePickingListDto: UpdatePickingListDto): Promise<PickingList> {
    const pickingList = await this.findOne(id);

    // Check if picking list can be updated
    if (pickingList.status === PickingListStatus.COMPLETED || 
        pickingList.status === PickingListStatus.CANCELLED) {
      throw new BadRequestException(`Cannot update a ${pickingList.status} picking list`);
    }

    // Update basic fields
    if (updatePickingListDto.name) pickingList.name = updatePickingListDto.name;
    if (updatePickingListDto.description !== undefined) pickingList.description = updatePickingListDto.description;
    if (updatePickingListDto.status) pickingList.status = updatePickingListDto.status;
    
    // Update destination room if provided
    if (updatePickingListDto.destinationRoomId) {
      const room = await this.locationRepository.findOne({
        where: { id: updatePickingListDto.destinationRoomId },
      });

      if (!room) {
        throw new NotFoundException(`Room with ID ${updatePickingListDto.destinationRoomId} not found`);
      }

      pickingList.destinationRoomId = updatePickingListDto.destinationRoomId;
    }

    // Save changes
    await this.pickingListRepository.save(pickingList);
    
    // Update items if provided
    if (updatePickingListDto.items && updatePickingListDto.items.length > 0) {
      for (let i = 0; i < Math.min(pickingList.items.length, updatePickingListDto.items.length); i++) {
        const itemUpdate = updatePickingListDto.items[i];
        if (itemUpdate.status) {
          pickingList.items[i].status = itemUpdate.status;
          await this.pickingItemRepository.save(pickingList.items[i]);
        }
      }
    }

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const pickingList = await this.findOne(id);
    
    // Only allow deletion if the picking list is in PENDING or CANCELLED status
    if (pickingList.status !== PickingListStatus.PENDING && 
        pickingList.status !== PickingListStatus.CANCELLED) {
      throw new BadRequestException(`Cannot delete a ${pickingList.status} picking list`);
    }
    
    await this.pickingListRepository.remove(pickingList);
  }
  
  // Get all assets in a room for checkin/checkout
  async getAssetsInRoom(roomId: number): Promise<Asset[]> {
    const room = await this.locationRepository.findOne({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundException(`Room with ID ${roomId} not found`);
    }
    
    return this.assetRepository.find({
      where: { currentLocation: { id: roomId } },
    });
  }
  
  // Validate if user is in the same room as the asset (for checkout to line)
  async validateUserInRoom(userId: number, roomId: number): Promise<boolean> {
    // In a real implementation, this would check the user's current location
    // For now, we'll just return true as a placeholder
    return true;
  }
  
  /**
   * Move all assets in a picking list to a specific room
   * Used when scanning an item at a gate to update the entire picking list
   */
  async moveInPickingListToRoom(pickingListId: number, roomId: number, performedBy: string): Promise<void> {
    const pickingList = await this.findOne(pickingListId);
    
    if (!pickingList) {
      throw new NotFoundException(`Picking list with ID ${pickingListId} not found`);
    }
    
    // Get destination room
    const room = await this.locationRepository.findOne({
      where: { id: roomId },
    });
    
    if (!room) {
      throw new NotFoundException(`Room with ID ${roomId} not found`);
    }
    
    // Update all assets in the picking list to the new room
    for (const item of pickingList.items) {
      const asset = await this.assetRepository.findOne({
        where: { id: item.assetId },
        relations: ['currentLocation']
      });
      
      if (asset) {
        // Update asset's location to the new room
        asset.currentLocation = room;
        await this.assetRepository.save(asset);
        
        // Update item status
        item.status = 'PICKED';
        await this.pickingItemRepository.save(item);
      }
    }
    
    // Update picking list status
    pickingList.status = PickingListStatus.IN_PROGRESS;
    await this.pickingListRepository.save(pickingList);
  }
  
  /**
   * Set room to null for all assets in a picking list
   * Used when scanning an item at an exit gate
   */
  async moveOutPickingList(pickingListId: number, performedBy: string): Promise<void> {
    const pickingList = await this.findOne(pickingListId);
    
    if (!pickingList) {
      throw new NotFoundException(`Picking list with ID ${pickingListId} not found`);
    }
    
    // Update all assets in the picking list to have room = null
    for (const item of pickingList.items) {
      const asset = await this.assetRepository.findOne({
        where: { id: item.assetId },
        relations: ['currentLocation']
      });
      
      if (asset) {
        // Set room to null using query builder to bypass TypeORM type checks
        await this.assetRepository.createQueryBuilder()
          .update(Asset)
          .set({ currentLocation: () => 'NULL' })
          .where("id = :id", { id: asset.id })
          .execute();
          
        asset.currentLocation = null as any;
        
        // Update item status
        item.status = 'COMPLETED';
        await this.pickingItemRepository.save(item);
      }
    }
    
    // Update picking list status
    pickingList.status = PickingListStatus.COMPLETED;
    pickingList.completedAt = new Date();
    await this.pickingListRepository.save(pickingList);
  }
}
