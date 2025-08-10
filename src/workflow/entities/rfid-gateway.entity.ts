import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Location } from '../../location/entities/location.entity';

@Entity()
export class RfidGateway {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 100, unique: true })
  code: string;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Location, { nullable: false })
  location: Location;
  
  @Column({ nullable: true, length: 100 })
  ipAddress: string;
  
  @Column({ nullable: true, length: 100 })
  macAddress: string;
  
  @Column({ nullable: true })
  portNumber: number;
  
  @Column({ nullable: true, length: 100 })
  model: string;
  
  @Column({ nullable: true, length: 100 })
  firmware: string;
  
  @Column({ nullable: true })
  lastPing: Date;
  
  @Column({ default: 'unknown' })
  connectionStatus: string;
  
  @CreateDateColumn()
  createdAt: Date;
  
  @UpdateDateColumn()
  updatedAt: Date;
  
  @Column({ nullable: true, length: 100 })
  createdBy: string;
  
  @Column({ nullable: true, length: 100 })
  updatedBy: string;
}
