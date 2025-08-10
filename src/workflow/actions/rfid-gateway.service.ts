import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RfidGateway } from '../entities/rfid-gateway.entity';
import { Location } from '../../location/entities/location.entity';
import { CreateRfidGatewayDto } from '../dto/create-rfid-gateway.dto';
import { UpdateRfidGatewayDto } from '../dto/update-rfid-gateway.dto';

@Injectable()
export class RfidGatewayService {
  constructor(
    @InjectRepository(RfidGateway)
    private readonly rfidGatewayRepository: Repository<RfidGateway>,
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>
  ) {}

  async create(createRfidGatewayDto: CreateRfidGatewayDto): Promise<RfidGateway> {
    const { locationId, ...gatewayData } = createRfidGatewayDto;
    
    // Find the location
    const location = await this.locationRepository.findOne({ where: { id: locationId } });
    if (!location) {
      throw new NotFoundException(`Location with id ${locationId} not found`);
    }

    // Create new gateway
    const gateway = new RfidGateway();
    Object.assign(gateway, gatewayData);
    gateway.location = location;

    return this.rfidGatewayRepository.save(gateway);
  }

  async findAll(): Promise<RfidGateway[]> {
    return this.rfidGatewayRepository.find({
      relations: ['location'],
    });
  }

  async findOne(id: number): Promise<RfidGateway> {
    const gateway = await this.rfidGatewayRepository.findOne({
      where: { id },
      relations: ['location'],
    });
    
    if (!gateway) {
      throw new NotFoundException(`RFID Gateway with id ${id} not found`);
    }
    
    return gateway;
  }

  async update(id: number, updateRfidGatewayDto: UpdateRfidGatewayDto): Promise<RfidGateway> {
    const gateway = await this.findOne(id);
    
    const { locationId, ...gatewayData } = updateRfidGatewayDto;
    
    // Update basic data
    Object.assign(gateway, gatewayData);
    
    // Update location if provided
    if (locationId) {
      const location = await this.locationRepository.findOne({ where: { id: locationId } });
      if (!location) {
        throw new NotFoundException(`Location with id ${locationId} not found`);
      }
      gateway.location = location;
    }
    
    return this.rfidGatewayRepository.save(gateway);
  }

  async remove(id: number): Promise<void> {
    const result = await this.rfidGatewayRepository.delete(id);
    
    if (result.affected === 0) {
      throw new NotFoundException(`RFID Gateway with id ${id} not found`);
    }
  }
}
