import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from '../../asset/entities/asset.entity';
import { AssetStatus } from '../../asset/entities/asset-status.enum';

@Injectable()
export class AssetStatusService {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>
  ) {}

  async getAvailableAssets() {
    return this.assetRepository.find({
      where: { status: AssetStatus.AVAILABLE },
      relations: ['currentLocation']
    });
  }

  async getPickedAssets() {
    return this.assetRepository.find({
      where: { status: AssetStatus.PICKED },
      relations: ['currentLocation']
    });
  }

  async getInTransitAssets() {
    return this.assetRepository.find({
      where: { status: AssetStatus.IN_TRANSIT },
      relations: ['currentLocation']
    });
  }

  async getCheckedOutAssets() {
    return this.assetRepository.find({
      where: { status: AssetStatus.CHECKED_OUT },
      relations: ['currentLocation']
    });
  }

  async getAssetsByLocation(locationId: number) {
    return this.assetRepository.find({
      where: { currentLocation: { id: locationId } },
      relations: ['currentLocation']
    });
  }

  async getAssetsByStatus(status: AssetStatus) {
    return this.assetRepository.find({
      where: { status },
      relations: ['currentLocation']
    });
  }
}
