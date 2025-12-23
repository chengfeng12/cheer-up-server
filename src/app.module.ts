import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './common/prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TasksModule } from './tasks/tasks.module';
import { CheckInsModule } from './check-ins/check-ins.module';
import { SyncModule } from './sync/sync.module';

@Module({
  imports: [
    /** 全局配置
     * isGlobal: true 全局配置
    */
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    TasksModule,
    CheckInsModule,
    SyncModule,
  ],
})
export class AppModule {}