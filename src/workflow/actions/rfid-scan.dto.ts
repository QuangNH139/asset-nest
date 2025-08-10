import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class RfidScanDto {
  @IsNotEmpty()
  @IsNumber()
  assetId: number;

  @IsNotEmpty()
  @IsNumber()
  gatewayId: number;  // ID của cổng RFID

  @IsNotEmpty()
  @IsString()
  direction: 'in' | 'out';  // Hướng: vào hoặc ra

  @IsString()
  @IsOptional()
  performedBy?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
