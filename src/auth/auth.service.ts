import { Injectable, ConflictException } from '@nestjs/common';
import { UnauthorizedException, TokenExpiredException, InvalidTokenException } from '../common/exceptions/auth.exceptions';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../common/prisma/prisma.service';
import { LoginDto, RegisterDto, AuthResponseDto } from './dto/auth.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { name, email, password } = loginDto;

    // 游客登录（仅用户名）
    if (!email && !password) {
      let user = await this.prisma.user.findFirst({
        where: { name, isGuest: true },
      });

      if (!user) {
        user = await this.prisma.user.create({
          data: {
            name,
            isGuest: true,
          },
        });
      }

      const payload = { sub: user.id, name: user.name };
      const accessToken = this.jwtService.sign(payload);

      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          isGuest: user.isGuest,
        },
        accessToken,
      };
    }

    // 常规邮箱密码登录
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.passwordHash || !password) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const payload = { sub: user.id, name: user.name };
    const accessToken = this.jwtService.sign(payload);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        isGuest: user.isGuest,
      },
      accessToken,
    };
  }

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { name, email, password, avatar } = registerDto;

    // 检查用户是否已存在
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // 密码哈希
    const passwordHash = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await this.prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        avatar,
        isGuest: false,
        settings: {
          create: {
            theme: 'light',
            primaryColor: '#10b981',
          },
        },
      },
    });

    const payload = { sub: user.id, name: user.name };
    const accessToken = this.jwtService.sign(payload);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        isGuest: user.isGuest,
      },
      accessToken,
    };
  }
}