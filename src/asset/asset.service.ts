import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from './entities/asset.entity';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { AssetStatus } from './entities/asset-status.enum';
import { Location } from '../location/entities/location.entity';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
  ) {}

  async create(createAssetDto: CreateAssetDto): Promise<Asset> {
    const asset = new Asset();
    const { currentLocationId, ...assetData } = createAssetDto;
    
    Object.assign(asset, assetData);

    if (currentLocationId) {
      const location = await this.locationRepository.findOne({ 
        where: { id: currentLocationId } 
      });
      
      if (!location) {
        throw new NotFoundException(`Location with ID ${currentLocationId} not found`);
      }
      
      asset.currentLocation = location;
    }

    return this.assetRepository.save(asset);
  }

  async findAll(status?: AssetStatus, locationId?: number): Promise<Asset[]> {
    const queryBuilder = this.assetRepository.createQueryBuilder('asset')
      .leftJoinAndSelect('asset.currentLocation', 'location');
    
    if (status) {
      queryBuilder.andWhere('asset.status = :status', { status });
    }
    
    if (locationId) {
      queryBuilder.andWhere('location.id = :locationId', { locationId });
    }
    
    return queryBuilder.getMany();
  }

  async search(query: string): Promise<Asset[]> {
    console.log(`Searching assets with query: ${query}`);
    if (!query || query.trim().length === 0) {
      return [];
    }
    

    const searchTerm = `%${query.trim()}%`;
    
    return this.assetRepository.createQueryBuilder('asset')
      .leftJoinAndSelect('asset.currentLocation', 'location')
      .where('asset.assetCode LIKE :searchTerm', { searchTerm })
      .orWhere('asset.name LIKE :searchTerm', { searchTerm })
      .orWhere('asset.rfidTag LIKE :searchTerm', { searchTerm })
      .orWhere('asset.serialNumber LIKE :searchTerm', { searchTerm })
      .orderBy('asset.assetCode', 'ASC')
      .getMany();
  }

  async findByCodeOrRfid(assetCode?: string, rfidTag?: string): Promise<Asset | null> {
    if (!assetCode && !rfidTag) {
      return null;
    }

    let asset: Asset | null = null;

    if (assetCode) {
      asset = await this.assetRepository.findOne({ 
        where: { assetCode },
        relations: ['currentLocation']
      });
    }

    if (!asset && rfidTag) {
      asset = await this.assetRepository.findOne({ 
        where: { rfidTag },
        relations: ['currentLocation']
      });
    }

    return asset;
  }

  async findOne(id: number): Promise<Asset> {
    // Validate that id is a valid number
    if (!id || isNaN(id) || id <= 0) {
      throw new BadRequestException(`Invalid asset ID: ${id}`);
    }

    const asset = await this.assetRepository.findOne({
      where: { id },
      relations: ['currentLocation'],
    });
    
    if (!asset) {
      throw new NotFoundException(`Asset with ID ${id} not found`);
    }
    
    return asset;
  }

  async update(id: number, updateAssetDto: UpdateAssetDto): Promise<Asset> {
    const asset = await this.findOne(id);
    const { currentLocationId, ...updateData } = updateAssetDto;
    
    Object.assign(asset, updateData);

    if (currentLocationId) {
      const location = await this.locationRepository.findOne({ where: { id: currentLocationId } });
      if (!location) {
        throw new NotFoundException(`Location with ID ${currentLocationId} not found`);
      }
      asset.currentLocation = location;
    }
    
    return this.assetRepository.save(asset);
  }

  async remove(id: number): Promise<void> {
    await this.assetRepository.delete(id);
  }
  
  async findByStatus(status: AssetStatus): Promise<Asset[]> {
    return this.assetRepository.find({
      where: { status },
      relations: ['currentLocation'],
    });
  }
  
  async findByLocation(locationId: number): Promise<Asset[]> {
    const location = await this.locationRepository.findOne({ where: { id: locationId } });
    if (!location) {
      throw new NotFoundException(`Location with ID ${locationId} not found`);
    }
    
    return this.assetRepository.find({
      where: { currentLocation: { id: locationId } },
      relations: ['currentLocation'],
    });
  }
}
