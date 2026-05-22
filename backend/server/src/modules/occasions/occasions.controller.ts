import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { OccasionsService } from './occasions.service';

@ApiTags('Occasions')
@Controller('occasions')
export class OccasionsController {
  constructor(private service: OccasionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all occasion templates' })
  @ApiQuery({ name: 'difficulty', required: false })
  @ApiQuery({ name: 'cuisine', required: false })
  findAll(@Query() filter: { difficulty?: string; cuisine?: string }) {
    return this.service.findAll(filter);
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get trending occasions' })
  trending() {
    return this.service.findTrending();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get occasion template by ID' })
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }
}
