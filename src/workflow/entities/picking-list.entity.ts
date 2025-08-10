import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Location } from '../../location/entities/location.entity';
import { Asset } from '../../asset/entities/asset.entity';
import { User } from '../../user/entities/user.entity';
import { PickingItem } from './picking-item.entity';

@Entity()
export class PickingList {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => Location)
  @JoinColumn({ name: 'destinationRoomId' })
  destinationRoom: Location;

  @Column()
  destinationRoomId: number;

  @Column({ default: 'PENDING' })
  status: string; // PENDING, IN_PROGRESS, COMPLETED, CANCELLED

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ nullable: true })
  createdById: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
  
  @Column({ type: 'datetime', nullable: true })
  completedAt: Date;

  @OneToMany(() => PickingItem, item => item.pickingList, { cascade: true })
  items: PickingItem[];
}
