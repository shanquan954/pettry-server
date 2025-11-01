import {
  HttpException,
  Injectable,
  UnauthorizedException
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { v4 } from 'uuid';
import { RedisService } from '../../../shared/redis/redis.service';
import { User } from '../system/user/user.entity';
import { UsersService } from '../system/user/users.service';
import { USER_PASSWORD_VERSION_PREFIX } from './auth.constants';
import { LoginDto, RefreshDto } from './auth.dto';
import { JwtPayload } from './auth.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
  ) { }

  generateTokens(user_id: number, version: string) {
    try {
      if (!user_id || !version) {
        throw new Error('Invalid token parameters');
      }

      const refreshToken = this.jwtService.sign(
        { sub: user_id, version, tag: 'refresh' },
        { expiresIn: '7d' },
      );
      const accessToken = this.jwtService.sign(
        { sub: user_id, version, tag: 'access' },
        { expiresIn: '6h' },
      );

      return {
        accessToken,
        refreshToken,
      };
    } catch (error) {
      throw new HttpException('Token generation failed', 500);
    }
  }

  async login(loginDto: LoginDto) {
    // 参数验证
    if (!loginDto.username?.trim() || !loginDto.password?.trim()) {
      throw new HttpException('用户名和密码不能为空', 400);
    }

    // 查找用户
    const user = await this.userRepository
      .findOneByOrFail({
        username: loginDto.username.trim(),
      })
      .catch(() => {
        throw new HttpException('用户名或密码错误', 400);
      });

    // 检查用户状态
    if (user.status === 0) {
      throw new HttpException('账户已被禁用', 403);
    }

    // 验证密码
    if (!bcrypt.compareSync(loginDto.password, user.password)) {
      throw new HttpException('用户名或密码错误', 400);
    }

    try {
      const redis = this.redisService.getRedis();
      // 获取当前密码版本，如果不存在则生成新的
      let version = await redis.get(USER_PASSWORD_VERSION_PREFIX + ':' + user.id);
      if (!version) {
        version = v4();
        await redis.set(USER_PASSWORD_VERSION_PREFIX + ':' + user.id, version);
      }

      // 生成令牌
      return this.generateTokens(user.id, version);
    } catch (error) {
      throw new HttpException('登录失败，请稍后重试', 500);
    }
  }

  async refresh(refreshDto: RefreshDto) {
    if (!refreshDto?.refresh_token) {
      throw new HttpException('刷新令牌不能为空', 400);
    }

    try {
      // 验证刷新令牌
      const payload = this.jwtService.verify<JwtPayload>(
        refreshDto.refresh_token,
      );

      // 验证令牌类型
      if (payload.tag !== 'refresh') {
        throw new UnauthorizedException('无效的令牌类型');
      }

      // 验证用户是否存在
      const user = await this.userRepository.findOneBy({ id: payload.sub });
      if (!user) {
        throw new UnauthorizedException('用户不存在');
      }

      // 验证用户状态
      if (user.status === 0) {
        throw new HttpException('账户已被禁用', 403);
      }

      // 验证密码版本
      const redis = this.redisService.getRedis();
      const passwordVersion = await redis.get(
        `${USER_PASSWORD_VERSION_PREFIX}:${payload.sub}`
      );

      if (!passwordVersion) {
        throw new UnauthorizedException('登录已过期');
      }

      if (passwordVersion !== payload.version) {
        throw new UnauthorizedException('登录已过期，密码可能已被修改');
      }
      const version = v4();
      await redis.set(USER_PASSWORD_VERSION_PREFIX + ':' + user.id, version);
      // 生成新的令牌
      return this.generateTokens(user.id, version);

    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new UnauthorizedException(
        process.env.NODE_ENV === 'development'
          ? error.message
          : '登录已过期，请重新登录',
      );
    }
  }

  async logout(user: JwtPayload) {
    const redis = this.redisService.getRedis();
    await redis.del(USER_PASSWORD_VERSION_PREFIX + ':' + user.sub);
  }
}
