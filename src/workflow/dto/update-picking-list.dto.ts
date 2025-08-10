import { IsString, IsNumber, IsOptional, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { PickingListStatus } from './create-picking-list.dto';

export class UpdatePickingItemDto {
  @IsOptional()
  @IsString()
  status?: string;
}

export class UpdatePickingListDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  destinationRoomId?: number;

  @IsOptional()
  @IsEnum(PickingListStatus)
  status?: PickingListStatus;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdatePickingItemDto)
  items?: UpdatePickingItemDto[];
}
