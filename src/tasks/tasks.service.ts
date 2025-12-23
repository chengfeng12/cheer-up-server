import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto } from './dto/task.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createTaskDto: CreateTaskDto): Promise<TaskResponseDto> {
    const { title, date = new Date().toISOString().split('T')[0] } = createTaskDto;

    const task = await this.prisma.task.create({
      data: {
        title,
        date,
        userId,
      },
    });

    return task;
  }

  async findAll(userId: string, date?: string): Promise<TaskResponseDto[]> {
    return this.prisma.task.findMany({
      where: {
        userId,
        ...(date && { date }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(userId: string, id: string): Promise<TaskResponseDto> {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return task;
  }

  async update(userId: string, id: string, updateTaskDto: UpdateTaskDto): Promise<TaskResponseDto> {
    const task = await this.findOne(userId, id);

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: updateTaskDto,
    });

    return updatedTask;
  }

  async remove(userId: string, id: string): Promise<void> {
    const task = await this.findOne(userId, id);

    await this.prisma.task.delete({
      where: { id },
    });
  }

  async toggle(userId: string, id: string): Promise<TaskResponseDto> {
    const task = await this.findOne(userId, id);

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: {
        completed: !task.completed,
      },
    });

    return updatedTask;
  }
}