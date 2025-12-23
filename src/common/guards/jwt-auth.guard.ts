import { Injectable, ExecutionContext, Logger, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TokenExpiredException, InvalidTokenException } from '../exceptions/auth.exceptions';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const result = await super.canActivate(context);
      return result as boolean;
    } catch (error) {
      this.logger.error(`JWT认证失败: ${error.message}`, error.stack);
      
      if (error.name === 'TokenExpiredError') {
        throw new TokenExpiredException();
      } else if (error.name === 'JsonWebTokenError') {
        throw new InvalidTokenException();
      } else if (error.name === 'NotBeforeError') {
        throw new InvalidTokenException('令牌尚未生效，请检查时间');
      }
      
      throw new UnauthorizedException('认证失败，请重新登录');
    }
  }

  handleRequest(err: any, user: any, info: any) {
    // 处理 JWT 相关错误
    if (err) {
      this.logger.error(`JWT请求处理错误: ${err.message}`, err.stack);
      throw new UnauthorizedException('认证过程中发生错误');
    }

    if (!user) {
      if (info) {
        this.logger.warn(`JWT验证失败: ${info.name} - ${info.message}`);
        
        if (info.name === 'TokenExpiredError') {
          throw new TokenExpiredException();
        } else if (info.name === 'JsonWebTokenError') {
          throw new InvalidTokenException();
        } else if (info.name === 'NotBeforeError') {
          throw new InvalidTokenException('令牌尚未生效，请检查时间');
        }
      }
      throw new UnauthorizedException();
    }

    return user;
  }
}