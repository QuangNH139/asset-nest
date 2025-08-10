import { IsNotEmpty, IsNumber, IsOptional, IsString, ValidateIf } from 'class-validator';

export class MovingOutDto {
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

  @IsNotEmpty()
  @IsNumber()
  toLocationId: number;

  @IsString()
  @IsOptional()
  performedBy?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
