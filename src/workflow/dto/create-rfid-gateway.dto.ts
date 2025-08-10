import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class CreateRfidGatewayDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsNumber()
  @IsNotEmpty()
  locationId: number;
  
  @IsString()
  @IsOptional()
  ipAddress?: string;
  
  @IsString()
  @IsOptional()
  macAddress?: string;
  
  @IsNumber()
  @IsOptional()
  portNumber?: number;
  
  @IsString()
  @IsOptional()
  model?: string;
  
  @IsString()
  @IsOptional()
  firmware?: string;
  
  @IsString()
  @IsOptional()
  createdBy?: string;
}
