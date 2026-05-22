import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { WorkflowService } from './workflow.service';

@ApiTags('Workflow')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workflow')
export class WorkflowController {
  constructor(private service: WorkflowService) {}

  @Post('generate')
  @ApiOperation({ summary: 'Generate a cooking workflow for an event' })
  generate(@Body() body: { occasion: string; timeAvailable: number; courses: string[]; appliances: string[] }) {
    return this.service.generateWorkflow(body);
  }

  @Post('optimize')
  @ApiOperation({ summary: 'Adapt workflow for early guest arrival' })
  optimize(@Body() body: { steps: any[]; minutesEarly: number }) {
    return this.service.optimizeForEarlyGuests(body.steps, body.minutesEarly);
  }
}
