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
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto } from './dto/task.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('任务')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: '创建新任务' })
  @ApiResponse({ status: 201, description: '任务创建成功', type: TaskResponseDto })
  async create(
    @CurrentUser() user: any,
    @Body() createTaskDto: CreateTaskDto,
  ): Promise<TaskResponseDto> {
    const userId = user?.id;
    return this.tasksService.create(userId, createTaskDto);
  }

  @Get()
  @ApiOperation({ summary: '获取所有任务' })
  @ApiResponse({ status: 200, description: '任务获取成功', type: [TaskResponseDto] })
  async findAll(
    @CurrentUser() user: any,
    @Query('date') date?: string,
  ): Promise<TaskResponseDto[]> {
    const userId = user?.id;
    return this.tasksService.findAll(userId, date);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取任务' })
  @ApiResponse({ status: 200, description: '任务获取成功', type: TaskResponseDto })
  async findOne(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ): Promise<TaskResponseDto> {
    const userId = user?.id;
    return this.tasksService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新任务' })
  @ApiResponse({ status: 200, description: '任务更新成功', type: TaskResponseDto })
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    const userId = user?.id;
    return this.tasksService.update(userId, id, updateTaskDto);
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: '切换任务完成状态' })
  @ApiResponse({ status: 200, description: '任务状态切换成功', type: TaskResponseDto })
  async toggle(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ): Promise<TaskResponseDto> {
    const userId = user?.id;
    return this.tasksService.toggle(userId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除任务' })
  @ApiResponse({ status: 200, description: '任务删除成功' })
  async remove(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ): Promise<void> {
    const userId = user?.id;
    return this.tasksService.remove(userId, id);
  }
}