import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  avatar?: string;
}

export class UpdateSettingsDto {
  @IsOptional()
  @IsString()
  theme?: 'light' | 'dark' | 'system';

  @IsOptional()
  @IsString()
  primaryColor?: string;
}

export class UserProfileDto {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  isGuest: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class UserSettingsDto {
  id: string;
  theme: string;
  primaryColor: string;
  userId: string;
}