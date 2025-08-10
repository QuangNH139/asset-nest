import { IsString, IsNotEmpty, IsOptional, IsUUID, IsBoolean, IsDate, IsNumber, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateAssetDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  assetCode: string;

  @IsString()
  @IsOptional()
  serialNumber?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsDate()
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  purchaseDate?: Date;

  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;

  @IsOptional()
  currentLocationId?: number;
  
  @IsString()
  @IsOptional()
  manufacturer?: string;
  
  @IsString()
  @IsOptional()
  model?: string;
  
  @IsString()
  @IsOptional()
  category?: string;
  
  @IsDate()
  @IsOptional()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  warrantyExpiryDate?: Date;
  
  @IsString()
  @IsOptional()
  rfidTag?: string;
  
  @IsString()
  @IsOptional()
  createdBy?: string;
}
