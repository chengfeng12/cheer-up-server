import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateCheckInDto, UpdateCheckInDto, CheckInResponseDto } from './dto/check-in.dto';

@Injectable()
export class CheckInsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createCheckInDto: CreateCheckInDto): Promise<CheckInResponseDto> {
    const { date, mood, note } = createCheckInDto;

    // 检查该日期是否已有打卡
    const existingCheckIn = await this.prisma.checkIn.findFirst({
      where: {
        userId,
        date,
      },
    });

    if (existingCheckIn) {
      throw new ConflictException('Check-in already exists for this date');
    }

    const checkIn = await this.prisma.checkIn.create({
      data: {
        date,
        mood,
        note,
        userId,
      },
    });

    return checkIn;
  }

  async findAll(userId: string, date?: string): Promise<CheckInResponseDto[]> {
    return this.prisma.checkIn.findMany({
      where: {
        userId,
        ...(date && { date }),
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  async findOne(userId: string, id: string): Promise<CheckInResponseDto> {
    const checkIn = await this.prisma.checkIn.findUnique({
      where: { id },
    });

    if (!checkIn) {
      throw new NotFoundException('Check-in not found');
    }

    if (checkIn.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return checkIn;
  }

  async findByDate(userId: string, date: string): Promise<CheckInResponseDto | null> {
    const checkIn = await this.prisma.checkIn.findFirst({
      where: {
        userId,
        date,
      },
    });

    return checkIn;
  }

  async update(userId: string, id: string, updateCheckInDto: UpdateCheckInDto): Promise<CheckInResponseDto> {
    const checkIn = await this.findOne(userId, id);

    const updatedCheckIn = await this.prisma.checkIn.update({
      where: { id },
      data: updateCheckInDto,
    });

    return updatedCheckIn;
  }

  async remove(userId: string, id: string): Promise<void> {
    const checkIn = await this.findOne(userId, id);

    await this.prisma.checkIn.delete({
      where: { id },
    });
  }

  async upsertByDate(userId: string, date: string, createCheckInDto: CreateCheckInDto): Promise<CheckInResponseDto> {
    const existingCheckIn = await this.findByDate(userId, date);

    if (existingCheckIn) {
      return this.update(userId, existingCheckIn.id, createCheckInDto);
    } else {
      return this.create(userId, { ...createCheckInDto, date });
    }
  }
}