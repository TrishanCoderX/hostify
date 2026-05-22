import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private repo: Repository<UserEntity>,
  ) {}

  async create(data: Partial<UserEntity>): Promise<UserEntity> {
    const user = this.repo.create(data);
    return this.repo.save(user);
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.repo.findOne({
      where: { email },
      select: ['id', 'email', 'name', 'password', 'subscription', 'hostingScore'],
    });
  }

  async updateSubscription(userId: string, tier: string): Promise<UserEntity> {
    await this.repo.update(userId, { subscription: tier });
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async incrementEventsHosted(userId: string): Promise<void> {
    await this.repo.increment({ id: userId }, 'eventsHosted', 1);
  }

  async updateHostingScore(userId: string, score: number): Promise<void> {
    const user = await this.findById(userId);
    if (!user) return;
    const newScore = Math.round((user.hostingScore * user.eventsHosted + score) / (user.eventsHosted + 1));
    await this.repo.update(userId, { hostingScore: newScore });
  }
}
