import { IsString, IsNotEmpty, IsOptional, IsUUID, IsEnum, IsDate } from 'class-validator';
import { Transform } from 'class-transformer';
import { MovementType } from '../entities/asset-movement.entity';

export class CreateAssetMovementDto {
  @IsNotEmpty()
  assetId: number;

  @IsEnum(MovementType)
  @IsNotEmpty()
  type: MovementType;

  @IsOptional()
  fromLocationId?: number;

  @IsOptional()
  toLocationId?: number;

  @IsString()
  @IsOptional()
  performedBy?: string;

  @IsString()
  @IsOptional()
  notes?: string;
  
  @IsDate()
  @IsOptional()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  scheduledDate?: Date;
  
  @IsString()
  @IsOptional()
  status?: string;
  
  @IsString()
  @IsOptional()
  reason?: string;
  
  @IsString()
  @IsOptional()
  authorizedBy?: string;
  
  @IsString()
  @IsOptional()
  transportMethod?: string;
  
  @IsString()
  @IsOptional()
  trackingNumber?: string;
  
  @IsString()
  @IsOptional()
  rfidReadingId?: string;
}
