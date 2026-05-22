import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EventsService } from './events.service';
import { GenerateHostingPlanDto } from '../ai/dto/generate-hosting-plan.dto';
import type { AIHostingPlan } from '@hostify/types';

@ApiTags('Events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('events')
export class EventsController {
  constructor(private eventsService: EventsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new hosting event with AI plan' })
  create(@Body() dto: GenerateHostingPlanDto, @Request() req: any) {
    return this.eventsService.createWithAIPlan(dto, req.user.id);
  }

  @Post('save-plan')
  @ApiOperation({ summary: 'Save a pre-generated AI plan as an event (no re-generation)' })
  savePlan(
    @Body() body: { params: GenerateHostingPlanDto; plan: AIHostingPlan },
    @Request() req: any,
  ) {
    return this.eventsService.saveExistingPlan(body.params, body.plan, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all events for current user' })
  findAll(@Request() req: any) {
    return this.eventsService.findByUser(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific event' })
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.eventsService.findById(id, req.user.id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update event status' })
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
    @Request() req: any,
  ) {
    return this.eventsService.updateStatus(id, req.user.id, body.status);
  }

  @Post(':id/feedback')
  @ApiOperation({ summary: 'Submit guest feedback via QR code' })
  submitFeedback(@Param('id') id: string, @Body() feedback: object) {
    return this.eventsService.submitFeedback(id, feedback);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an event' })
  delete(@Param('id') id: string, @Request() req: any) {
    return this.eventsService.delete(id, req.user.id);
  }
}
