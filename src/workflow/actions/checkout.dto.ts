import { IsNotEmpty, IsNumber, IsOptional, IsString, IsBoolean, ValidateIf } from 'class-validator';

export class CheckoutDto {
  @ValidateIf(o => !o.rfidTag)
  @IsNotEmpty({ message: 'Either assetCode or rfidTag must be provided' })
  @IsString()
  assetCode?: string;

  @ValidateIf(o => !o.assetCode)
  @IsNotEmpty({ message: 'Either assetCode or rfidTag must be provided' })
  @IsString()
  rfidTag?: string;

  @IsNotEmpty()
  @IsNumber()
  fromLocationId: number;
  
  @IsNumber()
  @IsOptional()
  toLocationId?: number;
  
  @IsString()
  @IsOptional()
  locationType?: string;
  
  @IsBoolean()
  @IsOptional()
  validateRoomLocation?: boolean;

  @IsString()
  @IsOptional()
  performedBy?: string;
  
  @IsNumber()
  @IsOptional()
  userId?: number;

  @IsString()
  @IsOptional()
  notes?: string;
}
