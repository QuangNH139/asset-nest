import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Asset } from '../../asset/entities/asset.entity';
import { PickingList } from './picking-list.entity';

@Entity()
export class PickingItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => PickingList, pickingList => pickingList.items)
  @JoinColumn({ name: 'pickingListId' })
  pickingList: PickingList;

  @Column()
  pickingListId: number;

  @ManyToOne(() => Asset, asset => asset.pickingItems)
  @JoinColumn({ name: 'assetId' })
  asset: Asset;

  @Column()
  assetId: number;

  @Column({ default: 'PENDING' })
  status: string; // PENDING, PICKED, CANCELLED

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
