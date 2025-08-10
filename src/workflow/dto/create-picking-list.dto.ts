import { IsString, IsNumber, IsOptional, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export enum PickingListStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export class CreatePickingItemDto {
  @IsNumber()
  assetId: number;
}

export class CreatePickingListDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  destinationRoomId: number;

  @IsOptional()
  @IsEnum(PickingListStatus)
  status?: PickingListStatus;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePickingItemDto)
  items: CreatePickingItemDto[];
}
