import { IsNotEmpty, IsOptional, IsString, IsBoolean } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  date?: string; // YYYY-MM-DD 格式
}

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsString()
  date?: string; // YYYY-MM-DD 格式
}

export class TaskResponseDto {
  id: string;
  title: string;
  completed: boolean;
  date: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}