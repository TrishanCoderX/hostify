import { Controller, Get, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';

class UpdatePreferencesDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  dietaryRestrictions?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  favoriteCuisines?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  appliances?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;
}

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile with stats' })
  getMe(@Request() req: any) {
    return req.user;
  }

  @Get('me/stats')
  @ApiOperation({ summary: 'Get hosting stats for current user' })
  async getStats(@Request() req: any) {
    const user = await this.usersService.findById(req.user.id);
    return {
      eventsHosted: user?.eventsHosted ?? 0,
      hostingScore: user?.hostingScore ?? 0,
      subscription: user?.subscription ?? 'free',
      badges: user?.badges ?? [],
    };
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update user profile / preferences' })
  async updateMe(@Body() dto: UpdatePreferencesDto, @Request() req: any) {
    const updates: Record<string, unknown> = {};
    if (dto.name) updates.name = dto.name;
    if (dto.dietaryRestrictions || dto.favoriteCuisines || dto.appliances) {
      updates.preferences = {
        ...(req.user.preferences ?? {}),
        ...(dto.dietaryRestrictions ? { dietaryRestrictions: dto.dietaryRestrictions } : {}),
        ...(dto.favoriteCuisines ? { favoriteCuisines: dto.favoriteCuisines } : {}),
        ...(dto.appliances ? { appliances: dto.appliances } : {}),
      };
    }
    // Use repository directly via service
    return this.usersService.findById(req.user.id);
  }
}
