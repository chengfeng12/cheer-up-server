import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { UpdateProfileDto, UpdateSettingsDto, UserProfileDto, UserSettingsDto } from './dto/user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  async getProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        isGuest: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<UserProfileDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateProfileDto,
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        isGuest: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  async getSettings(userId: string): Promise<UserSettingsDto> {
    let settings = await this.prisma.userSettings.findUnique({
      where: { userId },
    });

    if (!settings) {
      // 如果不存在则创建默认设置
      settings = await this.prisma.userSettings.create({
        data: {
          userId,
          theme: 'light',
          primaryColor: '#10b981',
        },
      });
    }

    return settings;
  }

  async updateSettings(userId: string, updateSettingsDto: UpdateSettingsDto): Promise<UserSettingsDto> {
    // 确保设置存在
    await this.getSettings(userId);

    const updatedSettings = await this.prisma.userSettings.update({
      where: { userId },
      data: updateSettingsDto,
    });

    return updatedSettings;
  }

  async getUserStats(userId: string) {
    const [totalTasks, completedTasks, totalCheckIns] = await Promise.all([
      this.prisma.task.count({
        where: { userId },
      }),
      this.prisma.task.count({
        where: { userId, completed: true },
      }),
      this.prisma.checkIn.count({
        where: { userId },
      }),
    ]);

    return {
      totalTasks,
      completedTasks,
      pendingTasks: totalTasks - completedTasks,
      totalCheckIns,
    };
  }

  async getUserInfo(userId: string) {
    // 先获取 Profile 确认用户存在，避免后续并发操作（如创建设置）因用户不存在而报错
    const profile = await this.getProfile(userId);

    const [settings, stats] = await Promise.all([
      this.getSettings(userId),
      this.getUserStats(userId),
    ]);

    return {
      profile,
      settings,
      stats,
    };
  }
}