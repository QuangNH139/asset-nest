import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Location } from '../../location/entities/location.entity';
import { AssetMovement } from '../../workflow/entities/asset-movement.entity';
import { AssetStatus } from './asset-status.enum';
import { PickingItem } from '../../workflow/entities/picking-item.entity';

@Entity()
export class Asset {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  name: string;

  @Column({ unique: true, length: 50 })
  assetCode: string;

  @Column({ nullable: true, length: 100 })
  serialNumber: string;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true, type: 'datetime' })
  purchaseDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;
  
  @Column({
    type: 'enum',
    enum: AssetStatus,
    default: AssetStatus.AVAILABLE
  })
  status: AssetStatus;

  @ManyToOne(() => Location, location => location.assets, { nullable: true })
  currentLocation: Location;

  @OneToMany(() => AssetMovement, movement => movement.asset)
  movements: AssetMovement[];
  
  @OneToMany(() => PickingItem, pickingItem => pickingItem.asset)
  pickingItems: PickingItem[];
  
  @Column({ nullable: true, length: 100 })
  manufacturer: string;
  
  @Column({ nullable: true, length: 100 })
  model: string;
  
  @Column({ nullable: true, length: 50 })
  category: string;
  
  @Column({ nullable: true })
  warrantyExpiryDate: Date;
  
  @Column({ nullable: true, length: 100 })
  rfidTag: string;
  
  @CreateDateColumn()
  createdAt: Date;
  
  @UpdateDateColumn()
  updatedAt: Date;
  
  @Column({ nullable: true, length: 100 })
  createdBy: string;
  
  @Column({ nullable: true, length: 100 })
  updatedBy: string;
}
