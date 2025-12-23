import { Injectable } from '@nestjs/common';
import { UnauthorizedException } from '../common/exceptions/auth.exceptions';
import { PrismaService } from '../common/prisma/prisma.service';

export interface SyncData {
  tasks: Array<{
    id: string;
    title: string;
    completed: boolean;
    date: string;
    createdAt?: string;
    updatedAt?: string;
  }>;
  checkIns: Array<{
    id: string;
    date: string;
    mood?: string;
    note?: string;
    createdAt?: string;
    updatedAt?: string;
  }>;
  lastSyncAt?: string;
}

@Injectable()
export class SyncService {
  constructor(private prisma: PrismaService) {}

  private formatSyncDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  async uploadData(userId: string, data: SyncData): Promise<void> {
    if (!userId) {
      throw new UnauthorizedException('用户ID是必需的');
    }
    
    // 处理任务
    if (data.tasks && data.tasks.length > 0) {
      for (const task of data.tasks) {
        await this.prisma.task.upsert({
          where: { id: task.id },
          update: {
            title: task.title,
            completed: task.completed,
            date: task.date,
            updatedAt: task.updatedAt ? new Date(task.updatedAt) : new Date(),
          },
          create: {
            id: task.id,
            title: task.title,
            completed: task.completed,
            date: task.date,
            userId,
            createdAt: task.createdAt ? new Date(task.createdAt) : new Date(),
            updatedAt: task.updatedAt ? new Date(task.updatedAt) : new Date(),
          },
        });
      }
    }

    // 处理打卡
    if (data.checkIns && data.checkIns.length > 0) {
      for (const checkIn of data.checkIns) {
        await this.prisma.checkIn.upsert({
          where: { id: checkIn.id },
          update: {
            date: checkIn.date,
            mood: checkIn.mood,
            note: checkIn.note,
            updatedAt: checkIn.updatedAt ? new Date(checkIn.updatedAt) : new Date(),
          },
          create: {
            id: checkIn.id,
            date: checkIn.date,
            mood: checkIn.mood,
            note: checkIn.note,
            userId,
            createdAt: checkIn.createdAt ? new Date(checkIn.createdAt) : new Date(),
            updatedAt: checkIn.updatedAt ? new Date(checkIn.updatedAt) : new Date(),
          },
        });
      }
    }
  }

  async downloadData(userId: string, lastSyncAt?: string): Promise<SyncData> {
    let syncDate;
    if (lastSyncAt) {
      // Try to parse the date - could be ISO format or YYYY-MM-DD HH:mm:ss format
      try {
        // First try to parse as ISO
        syncDate = new Date(lastSyncAt);
        if (isNaN(syncDate.getTime())) {
          // If ISO parsing fails, try YYYY-MM-DD HH:mm:ss format
          const [datePart, timePart] = lastSyncAt.split(' ');
          const [year, month, day] = datePart.split('-').map(Number);
          const [hour, minute, second] = timePart.split(':').map(Number);
          syncDate = new Date(year, month - 1, day, hour, minute, second || 0);
        }
      } catch (error) {
        console.error('Failed to parse lastSyncAt:', lastSyncAt);
        syncDate = new Date(0); // Fallback to epoch
      }
    }

    const whereClause = lastSyncAt
      ? {
          userId,
          updatedAt: {
            gte: syncDate,
          },
        }
      : { userId };

    const [tasks, checkIns] = await Promise.all([
      this.prisma.task.findMany({
        where: whereClause,
        orderBy: { updatedAt: 'asc' },
      }),
      this.prisma.checkIn.findMany({
        where: whereClause,
        orderBy: { updatedAt: 'asc' },
      }),
    ]);

    return {
      tasks: tasks.map(task => ({
        id: task.id,
        title: task.title,
        completed: task.completed,
        date: task.date,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
      })),
      checkIns: checkIns.map(checkIn => ({
        id: checkIn.id,
        date: checkIn.date,
        mood: checkIn.mood,
        note: checkIn.note,
        createdAt: checkIn.createdAt.toISOString(),
        updatedAt: checkIn.updatedAt.toISOString(),
      })),
      lastSyncAt: this.formatSyncDate(new Date()),
    };
  }
}