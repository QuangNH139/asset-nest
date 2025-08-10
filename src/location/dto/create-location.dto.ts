import { IsString, IsNotEmpty, IsOptional, IsUUID, IsEnum, IsEmail, IsBoolean, IsNumber } from 'class-validator';
import { LocationType } from '../entities/location.entity';

export class CreateLocationDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(LocationType)
  @IsNotEmpty()
  type: LocationType;

  @IsString()
  @IsOptional()
  code?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsOptional()
  parentId?: number;
  
  @IsString()
  @IsOptional()
  address?: string;
  
  @IsString()
  @IsOptional()
  contactPerson?: string;
  
  @IsString()
  @IsOptional()
  contactPhone?: string;
  
  @IsEmail()
  @IsOptional()
  contactEmail?: string;
  
  @IsNumber()
  @IsOptional()
  capacity?: number;
  
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
  
  @IsString()
  @IsOptional()
  createdBy?: string;
}
