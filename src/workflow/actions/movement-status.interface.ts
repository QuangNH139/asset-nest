import { MovementType } from '../entities/asset-movement.entity';

export interface MovementStatus {
  assetId: number;
  currentState: MovementType | 'NEW';
  lastMovement: {
    id: number;
    date: Date;
    type: MovementType;
    fromLocation?: {
      id: number;
      name: string;
    };
    toLocation?: {
      id: number;
      name: string;
    };
    performedBy?: string;
  } | null;
  allowedNextActions: string[];
}
