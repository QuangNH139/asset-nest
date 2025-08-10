import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Asset } from '../../asset/entities/asset.entity';
import { Location } from '../../location/entities/location.entity';

export enum MovementType {
  PICKING = 'picking',
  MOVING_OUT = 'moving_out',
  CHECKOUT = 'checkout',
  MOVE_IN = 'move_in',
  CHECKIN = 'checkin',
}

@Entity()
export class AssetMovement {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Asset, asset => asset.movements)
  asset: Asset;

  @Column({
    type: 'enum',
    enum: MovementType,
  })
  type: MovementType;

  @CreateDateColumn()
  date: Date;

  @ManyToOne(() => Location)
  fromLocation: Location;

  @ManyToOne(() => Location)
  toLocation: Location;

  @Column({ nullable: true })
  performedBy: string;

  @Column({ nullable: true })
  notes: string;
  
  @Column({ nullable: true })
  scheduledDate: Date;
  
  @Column({ nullable: true })
  completedDate: Date;
  
  @Column({ default: 'completed' })
  status: string;
  
  @Column({ nullable: true })
  reason: string;
  
  @Column({ nullable: true })
  authorizedBy: string;
  
  @Column({ nullable: true })
  transportMethod: string;
  
  @Column({ nullable: true })
  trackingNumber: string;
  
  @Column({ nullable: true })
  rfidReadingId: string;
  
  @UpdateDateColumn()
  updatedAt: Date;
}
