import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Asset } from '../../asset/entities/asset.entity';

export enum LocationType {
  NCVH = 'ncvh',
  FACTORY = 'factory',
  FLOOR = 'floor',
  DEPARTMENT = 'department',
  LINE = 'line',
  ROOM = 'room',
}

@Entity()
export class Location {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: LocationType,
    default: LocationType.NCVH
  })
  type: LocationType;

  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => Location, location => location.children, { nullable: true })
  parent: Location;

  @OneToMany(() => Location, location => location.parent)
  children: Location[];
  
  // For gates in rooms, the room is the parent location
  @ManyToOne(() => Location, { nullable: true })
  room: Location;

  @OneToMany(() => Asset, asset => asset.currentLocation)
  assets: Asset[];
  
  @Column({ nullable: true })
  address: string;
  
  @Column({ nullable: true })
  contactPerson: string;
  
  @Column({ nullable: true })
  contactPhone: string;
  
  @Column({ nullable: true })
  contactEmail: string;
  
  @Column({ nullable: true })
  capacity: number;
  
  @Column({ default: true })
  isActive: boolean;
  
  @CreateDateColumn()
  createdAt: Date;
  
  @UpdateDateColumn()
  updatedAt: Date;
  
  @Column({ nullable: true, length: 100 })
  createdBy: string;
  
  @Column({ nullable: true, length: 100 })
  updatedBy: string;
}
