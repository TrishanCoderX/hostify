import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne,
  CreateDateColumn, UpdateDateColumn, JoinColumn,
} from 'typeorm';
import { UserEntity } from '../users/user.entity';

@Entity('hosting_events')
export class EventEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({ length: 100 })
  occasion: string;

  @Column()
  guestCount: number;

  @Column({ nullable: true })
  scheduledAt?: Date;

  @Column({ default: 0 })
  duration: number;

  @Column({ default: 0 })
  budget: number;

  @Column({ default: 'planning' })
  status: string;

  @Column({ type: 'simple-json', nullable: true })
  mealPlan: object;

  @Column({ type: 'simple-json', nullable: true })
  ambiance: object;

  @Column({ type: 'simple-json', nullable: true })
  workflow: object[];

  @Column({ type: 'simple-json', nullable: true })
  feedback: object[];

  @Column({ nullable: true })
  score?: number;

  @Column({ type: 'simple-json', nullable: true })
  aiPlan: object;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
