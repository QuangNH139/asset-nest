import { IsNotEmpty, IsNumber, IsOptional, IsString, IsBoolean, ValidateIf, IsPositive } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class CheckinDto {
  @ValidateIf(o => !o.rfidTag)
  @IsNotEmpty({ message: 'Either assetCode or rfidTag must be provided' })
  @IsString()
  assetCode?: string;

  @ValidateIf(o => !o.assetCode)
  @IsNotEmpty({ message: 'Either assetCode or rfidTag must be provided' })
  @IsString()
  rfidTag?: string;

  @IsOptional()
  @Type(() => Number)
  @Transform(({ value }) => value === '' || value === null || value === undefined || isNaN(Number(value)) ? undefined : Number(value))
  @IsNumber({}, { message: 'fromLocationId must be a valid number' })
  @IsPositive({ message: 'fromLocationId must be a positive number' })
  fromLocationId?: number;

  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber({}, { message: 'toLocationId must be a valid number' })
  @IsPositive({ message: 'toLocationId must be a positive number' })
  toLocationId: number;
  
  @IsBoolean()
  @IsOptional()
  validateRoomLocation?: boolean;

  @IsString()
  @IsOptional()
  performedBy?: string;
  
  @IsOptional()
  @Type(() => Number)
  @Transform(({ value }) => value === '' || value === null || value === undefined || isNaN(Number(value)) ? undefined : Number(value))
  @IsNumber({}, { message: 'userId must be a valid number' })
  @IsPositive({ message: 'userId must be a positive number' })
  userId?: number;

  @IsString()
  @IsOptional()
  notes?: string;
}
