import { PartialType } from '@nestjs/mapped-types';
import { CreateRfidGatewayDto } from './create-rfid-gateway.dto';

export class UpdateRfidGatewayDto extends PartialType(CreateRfidGatewayDto) {}
