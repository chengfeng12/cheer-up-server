import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../common/prisma/prisma.service';
import { TokenExpiredException, InvalidTokenException } from '../common/exceptions/auth.exceptions';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    // 检查用户是否存在
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        isGuest: true,
      },
    });

    if (!user) {
      throw new InvalidTokenException('用户不存在，令牌无效');
    }

    // 检查 token 是否即将过期（在 error 之前，passport 会检查过期）
    const now = Math.floor(Date.now() / 1000);
    const timeUntilExpiry = payload.exp - now;
    
    // 如果 token 在 5 分钟内过期，可以提示客户端（可选）
    if (timeUntilExpiry < 300 && timeUntilExpiry > 0) {
      // 这里可以添加自定义 header 提示客户端
      console.log(`Token for user ${payload.sub} expires in ${timeUntilExpiry} seconds`);
    }

    return user;
  }
}

// JWT Payload 接口定义
interface JwtPayload {
  sub: string;
  name: string;
  iat: number;
  exp: number;
}