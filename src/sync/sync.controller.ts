import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SyncService, SyncData } from './sync.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('同步')
@Controller('sync')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post('upload')
  @ApiOperation({ summary: '上传本地数据到服务器' })
  @ApiResponse({ status: 200, description: '数据上传成功' })
  async upload(
    @CurrentUser() user: any,
    @Body() data: SyncData,
  ): Promise<{ message: string; lastSyncAt: string }> {
    const userId = user?.id;
    await this.syncService.uploadData(userId, data);
    
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    return {
      message: '数据上传成功',
      lastSyncAt: `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
    };
  }

  @Get('download')
  @ApiOperation({ summary: '下载服务器数据' })
  @ApiResponse({ status: 200, description: '数据下载成功' })
  async download(
    @CurrentUser() user: any,
    @Query('lastSyncAt') lastSyncAt?: string,
  ): Promise<SyncData> {
    const userId = user?.id;
    return this.syncService.downloadData(userId, lastSyncAt);
  }
}