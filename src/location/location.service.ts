import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Location } from './entities/location.entity';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
  ) {}

  async create(createLocationDto: CreateLocationDto): Promise<Location> {
    const { parentId, ...locationData } = createLocationDto;
    const newLocation = this.locationRepository.create(locationData);
    
    if (parentId) {
      const parent = await this.locationRepository.findOne({ where: { id: parentId } });
      if (!parent) {
        throw new NotFoundException(`Parent location with id ${parentId} not found`);
      }
      newLocation.parent = parent;
    }
    
    return this.locationRepository.save(newLocation);
  }

  async findAll(): Promise<Location[]> {
    return this.locationRepository.find({
      relations: ['parent', 'children'],
    });
  }

  async findOne(id: number): Promise<Location> {
    const location = await this.locationRepository.findOne({
      where: { id },
      relations: ['parent', 'children', 'assets'],
    });
    
    if (!location) {
      throw new NotFoundException(`Location with id ${id} not found`);
    }
    
    return location;
  }

  async findByType(type: string): Promise<Location[]> {
    return this.locationRepository.find({
      where: { type: type as any },
      relations: ['parent', 'children'],
    });
  }

  async findLinesByRoom(roomId: number): Promise<Location[]> {
    const room = await this.findOne(roomId);
    if (room.type !== 'room') {
      throw new NotFoundException(`Location with id ${roomId} is not a room`);
    }
    
    return this.locationRepository.find({
      where: { 
        type: 'line' as any,
        parent: { id: roomId }
      },
      relations: ['parent'],
    });
  }

  async update(id: number, updateLocationDto: UpdateLocationDto): Promise<Location> {
    const { parentId, ...locationData } = updateLocationDto;
    
    if (parentId) {
      const parent = await this.locationRepository.findOne({ where: { id: parentId } });
      if (!parent) {
        throw new NotFoundException(`Parent location with id ${parentId} not found`);
      }
      await this.locationRepository.update(id, { 
        ...locationData,
        parent
      });
    } else {
      await this.locationRepository.update(id, locationData);
    }
    
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.locationRepository.delete(id);
    
    if (result.affected === 0) {
      throw new NotFoundException(`Location with id ${id} not found`);
    }
  }
}
