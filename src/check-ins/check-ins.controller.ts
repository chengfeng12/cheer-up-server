import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CheckInsService } from './check-ins.service';
import { CreateCheckInDto, UpdateCheckInDto, CheckInResponseDto } from './dto/check-in.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('打卡')
@Controller('check-ins')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CheckInsController {
  constructor(private readonly checkInsService: CheckInsService) {}

  @Post()
  @ApiOperation({ summary: '创建新打卡' })
  @ApiResponse({ status: 201, description: '打卡创建成功', type: CheckInResponseDto })
  async create(
    @CurrentUser() user: any,
    @Body() createCheckInDto: CreateCheckInDto,
  ): Promise<CheckInResponseDto> {
    const userId = user?.id;
    return this.checkInsService.create(userId, createCheckInDto);
  }

  @Get()
  @ApiOperation({ summary: '获取所有打卡' })
  @ApiResponse({ status: 200, description: '打卡获取成功', type: [CheckInResponseDto] })
  async findAll(
    @CurrentUser() user: any,
    @Query('date') date?: string,
  ): Promise<CheckInResponseDto[]> {
    const userId = user?.id;
    return this.checkInsService.findAll(userId, date);
  }

  @Get('date/:date')
  @ApiOperation({ summary: '根据日期获取打卡' })
  @ApiResponse({ status: 200, description: '打卡获取成功', type: CheckInResponseDto })
  async findByDate(
    @CurrentUser() user: any,
    @Param('date') date: string,
  ): Promise<CheckInResponseDto | null> {
    const userId = user?.id;
    return this.checkInsService.findByDate(userId, date);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取打卡' })
  @ApiResponse({ status: 200, description: '打卡获取成功', type: CheckInResponseDto })
  async findOne(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ): Promise<CheckInResponseDto> {
    const userId = user?.id;
    return this.checkInsService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新打卡' })
  @ApiResponse({ status: 200, description: '打卡更新成功', type: CheckInResponseDto })
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() updateCheckInDto: UpdateCheckInDto,
  ): Promise<CheckInResponseDto> {
    const userId = user?.id;
    return this.checkInsService.update(userId, id, updateCheckInDto);
  }

  @Post('upsert')
  @ApiOperation({ summary: '根据日期创建或更新打卡' })
  @ApiResponse({ status: 200, description: '打卡创建或更新成功', type: CheckInResponseDto })
  async upsertByDate(
    @CurrentUser() user: any,
    @Body() createCheckInDto: CreateCheckInDto,
  ): Promise<CheckInResponseDto> {
    const userId = user?.id;
    const { date } = createCheckInDto;
    if (!date) {
      throw new Error('日期是upsert操作的必需字段');
    }
    return this.checkInsService.upsertByDate(userId, date, createCheckInDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除打卡' })
  @ApiResponse({ status: 200, description: '打卡删除成功' })
  async remove(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ): Promise<void> {
    const userId = user?.id;
    return this.checkInsService.remove(userId, id);
  }
}