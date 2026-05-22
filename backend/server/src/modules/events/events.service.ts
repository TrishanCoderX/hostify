import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEntity } from './event.entity';
import { AiService } from '../ai/ai.service';
import { UsersService } from '../users/users.service';
import { GenerateHostingPlanDto } from '../ai/dto/generate-hosting-plan.dto';
import type { AIHostingPlan } from '@hostify/types';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(EventEntity)
    private repo: Repository<EventEntity>,
    private aiService: AiService,
    private usersService: UsersService,
  ) {}

  async createWithAIPlan(dto: GenerateHostingPlanDto, userId: string): Promise<EventEntity> {
    const aiPlan = await this.aiService.generateHostingPlan(dto, userId);

    const event = this.repo.create({
      userId,
      occasion: dto.occasion,
      guestCount: dto.guestCount,
      budget: dto.budget,
      duration: dto.timeAvailable,
      status: 'planning',
      aiPlan,
      mealPlan: (aiPlan as any).mealPlan,
      ambiance: (aiPlan as any).ambiance,
      workflow: (aiPlan as any).workflow || [],
    });

    const saved = await this.repo.save(event);
    await this.usersService.incrementEventsHosted(userId);
    return saved;
  }

  async saveExistingPlan(dto: GenerateHostingPlanDto, aiPlan: AIHostingPlan, userId: string): Promise<EventEntity> {
    const event = this.repo.create({
      userId,
      occasion: dto.occasion,
      guestCount: dto.guestCount,
      budget: dto.budget,
      duration: dto.timeAvailable,
      status: 'planning',
      aiPlan: aiPlan as any,
      mealPlan: (aiPlan as any).mealPlan,
      ambiance: (aiPlan as any).ambiance,
      workflow: (aiPlan as any).workflow || [],
    });
    const saved = await this.repo.save(event);
    await this.usersService.incrementEventsHosted(userId);
    return saved;
  }

  async findByUser(userId: string): Promise<EventEntity[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 20,
    });
  }

  async findById(id: string, userId: string): Promise<EventEntity> {
    const event = await this.repo.findOne({ where: { id, userId } });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async updateStatus(id: string, userId: string, status: string): Promise<EventEntity> {
    const event = await this.findById(id, userId);
    event.status = status;

    if (status === 'completed') {
      await this.usersService.updateHostingScore(userId, event.score ?? 80);
    }
    return this.repo.save(event);
  }

  async submitFeedback(id: string, feedback: object): Promise<EventEntity> {
    const event = await this.repo.findOne({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');
    event.feedback = [...(event.feedback as object[]), feedback];
    return this.repo.save(event);
  }

  async delete(id: string, userId: string): Promise<void> {
    const event = await this.findById(id, userId);
    await this.repo.remove(event);
  }
}
