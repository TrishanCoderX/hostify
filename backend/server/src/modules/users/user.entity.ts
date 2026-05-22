import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany,
} from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ select: false })
  password: string;

  @Column({ nullable: true })
  avatar?: string;

  @Column({ default: 'free' })
  subscription: string;

  @Column({ default: 0 })
  hostingScore: number;

  @Column({ default: 0 })
  eventsHosted: number;

  @Column({ type: 'simple-json', nullable: true })
  badges: object[];

  @Column({ type: 'simple-json', nullable: true })
  preferences: object;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
