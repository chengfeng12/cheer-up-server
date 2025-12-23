import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateProfileDto, UpdateSettingsDto, UserProfileDto, UserSettingsDto } from './dto/user.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('用户')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: '获取用户资料' })
  @ApiResponse({ status: 200, description: '资料获取成功', type: UserProfileDto })
  async getProfile(
    @CurrentUser('id') userId: string,
  ): Promise<UserProfileDto> {
    return this.usersService.getProfile(userId);
  }

  @Patch('profile')
  @ApiOperation({ summary: '更新用户资料' })
  @ApiResponse({ status: 200, description: '资料更新成功', type: UserProfileDto })
  async updateProfile(
    @CurrentUser('id') userId: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<UserProfileDto> {
    return this.usersService.updateProfile(userId, updateProfileDto);
  }

  @Get('settings')
  @ApiOperation({ summary: '获取用户设置' })
  @ApiResponse({ status: 200, description: '设置获取成功', type: UserSettingsDto })
  async getSettings(
    @CurrentUser('id') userId: string,
  ): Promise<UserSettingsDto> {
    return this.usersService.getSettings(userId);
  }

  @Patch('settings')
  @ApiOperation({ summary: '更新用户设置' })
  @ApiResponse({ status: 200, description: '设置更新成功', type: UserSettingsDto })
  async updateSettings(
    @CurrentUser('id') userId: string,
    @Body() updateSettingsDto: UpdateSettingsDto,
  ): Promise<UserSettingsDto> {
    return this.usersService.updateSettings(userId, updateSettingsDto);
  }

  @Get('stats')
  @ApiOperation({ summary: '获取用户统计' })
  @ApiResponse({ status: 200, description: '统计获取成功' })
  async getStats(
    @CurrentUser('id') userId: string,
  ) {
    return this.usersService.getUserStats(userId);
  }

  @Get('info')
  @ApiOperation({ summary: '获取用户完整信息' })
  @ApiResponse({ status: 200, description: '用户信息获取成功' })
  async getUserInfo(
    @CurrentUser('id') userId: string,
  ) {
    return this.usersService.getUserInfo(userId);
  }
}