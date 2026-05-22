import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Request,
  Optional,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiService } from './ai.service';
import { GenerateHostingPlanDto } from './dto/generate-hosting-plan.dto';
import { ScanIngredientsDto } from './dto/scan-ingredients.dto';

@ApiTags('AI')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('hosting-plan')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Generate a complete AI hosting plan' })
  generateHostingPlan(@Body() dto: GenerateHostingPlanDto, @Request() req: any) {
    return this.aiService.generateHostingPlan(dto, req.user.id);
  }

  @Post('plating-analysis')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Analyze plated dish image using AI vision' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  analyzePlating(@UploadedFile() image: Express.Multer.File, @Request() req: any) {
    return this.aiService.analyzePlating(image, req.user.id);
  }

  @Post('ingredient-scan')
  @ApiOperation({ summary: 'Scan fridge/pantry image for ingredients (no auth required)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  scanIngredients(@UploadedFile() image: Express.Multer.File, @Body() dto: ScanIngredientsDto) {
    return this.aiService.scanIngredients(image, dto);
  }

  @Post('meal-suggestions')
  @ApiOperation({ summary: 'Get gourmet meal suggestions from ingredient list' })
  getMealSuggestions(@Body() dto: { ingredients: string[]; guestCount: number; timeAvailable: number }) {
    return this.aiService.getMealSuggestions(dto);
  }

  @Post('ambiance')
  @ApiOperation({ summary: 'Generate ambiance recommendations for an occasion' })
  generateAmbiance(@Body() dto: { occasionType: string; guestCount: number; style: string }) {
    return this.aiService.generateAmbiance(dto);
  }
}
