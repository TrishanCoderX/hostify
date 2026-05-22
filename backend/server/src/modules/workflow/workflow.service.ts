import { Injectable } from '@nestjs/common';
import type { WorkflowStep } from '@hostify/types';

@Injectable()
export class WorkflowService {
  generateWorkflow(params: {
    occasion: string;
    timeAvailable: number;
    courses: string[];
    appliances: string[];
  }): WorkflowStep[] {
    // Generates an intelligent cooking timeline
    const baseSteps: Omit<WorkflowStep, 'id'>[] = [
      {
        order: 1, title: 'Mise en place', description: 'Prepare all ingredients before cooking begins',
        duration: Math.min(params.timeAvailable * 60 * 0.15, 600),
        category: 'prep', status: 'pending', aiTip: 'Cold proteins need to reach room temperature before searing.',
      },
      {
        order: 2, title: 'Ambiance setup', description: 'Dim lights, set table, start playlist, light candles',
        duration: 300, category: 'ambiance', status: 'pending',
        aiTip: 'Ambiance set before guests arrive creates a memorable first impression.',
      },
      {
        order: 3, title: 'Start main course', description: 'Begin the longest-cooking component first',
        duration: Math.min(params.timeAvailable * 60 * 0.4, 2400),
        category: 'cook', status: 'pending', aiTip: 'Multi-dish synchronization is the key to stress-free hosting.',
      },
      {
        order: 4, title: 'Prepare appetizer', description: 'Quick prep appetizer while main cooks',
        duration: 600, category: 'cook', status: 'pending',
        aiTip: 'Keep appetizers simple and cold — saves oven/stovetop for the main course.',
      },
      {
        order: 5, title: 'Plate & present', description: 'Warm plates, careful plating, final garnish',
        duration: 300, category: 'plate', status: 'pending',
        aiTip: 'Warm your plates. This single step separates restaurant food from home cooking.',
      },
      {
        order: 6, title: 'Serve & enjoy', description: 'Bring courses to table, introduce each dish',
        duration: 120, category: 'serve', status: 'pending',
        aiTip: 'Briefly describe each dish to guests — it elevates the experience dramatically.',
      },
    ];

    return baseSteps.map((step, i) => ({ ...step, id: `step-${i + 1}` }));
  }

  optimizeForEarlyGuests(steps: WorkflowStep[], minutesEarly: number): WorkflowStep[] {
    return steps.map((step) => {
      if (step.category === 'cook' && step.status === 'pending') {
        return {
          ...step,
          duration: Math.round(step.duration * 0.85),
          aiTip: `[ADAPTED] ${step.aiTip} — Guests arrived early, timeline compressed.`,
        };
      }
      return step;
    });
  }
}
