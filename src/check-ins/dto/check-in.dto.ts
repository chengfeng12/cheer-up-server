import { IsEnum, IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class CreateCheckInDto {
  @IsString()
  @IsNotEmpty()
  date: string; // YYYY-MM-DD 格式

  @IsOptional()
  @IsEnum(['happy', 'neutral', 'sad'])
  mood?: 'happy' | 'neutral' | 'sad';

  @IsOptional()
  @IsString()
  note?: string;
}

export class UpdateCheckInDto {
  @IsOptional()
  @IsEnum(['happy', 'neutral', 'sad'])
  mood?: 'happy' | 'neutral' | 'sad';

  @IsOptional()
  @IsString()
  note?: string;
}

export class CheckInResponseDto {
  id: string;
  date: string;
  mood?: string;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}