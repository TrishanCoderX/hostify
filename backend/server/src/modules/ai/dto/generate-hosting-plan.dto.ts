import { IsString, IsNumber, IsArray, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerateHostingPlanDto {
  @ApiProperty({ example: 'romantic-dinner' })
  @IsString()
  occasion: string;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @Min(1)
  @Max(50)
  guestCount: number;

  @ApiProperty({ example: 45, description: 'Available time in minutes' })
  @IsNumber()
  @Min(15)
  @Max(480)
  timeAvailable: number;

  @ApiProperty({ example: 3000, description: 'Budget in INR' })
  @IsNumber()
  @Min(100)
  budget: number;

  @ApiProperty({ example: 'italian' })
  @IsString()
  cuisineType: string;

  @ApiProperty({ example: ['vegetarian'] })
  @IsArray()
  @IsString({ each: true })
  dietaryRestrictions: string[];

  @ApiProperty({ example: ['oven', 'stovetop'] })
  @IsArray()
  @IsString({ each: true })
  appliances: string[];

  @ApiProperty({ example: 'romantic' })
  @IsString()
  ambianceStyle: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  specialRequests?: string;
}
