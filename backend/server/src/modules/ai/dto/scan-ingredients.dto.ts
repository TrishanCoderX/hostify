import { IsOptional, IsNumber, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ScanIngredientsDto {
  @ApiProperty({ required: false, example: 4 })
  @IsOptional()
  @IsNumber()
  guestCount?: number;

  @ApiProperty({ required: false, example: 'italian' })
  @IsOptional()
  @IsString()
  preferredCuisine?: string;
}
