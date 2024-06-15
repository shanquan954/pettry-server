import {
  HttpException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { v4 } from 'uuid';
import { User } from '../../../entities/admin/user.entity';
import { RedisService } from '../../../shared/redis/redis.service';
import { UsersService } from '../system/user/users.service';
import { USER_PASSWORD_VERSION_PREFIX } from './auth.constants';
import { LoginDto, RefreshDto } from './auth.dto';
import { JwtPayload } from './auth.interface';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
  ) {}

  async onModuleInit() {
    await this.usersService.createSuperRoleIfNotPresent();
  }

  generateTokens(user_id: number, version: string) {
    const refreshToken = this.jwtService.sign({
      sub: user_id,
      version,
      expiresIn: '7d',
      tag: 'refresh',
    });
    const accessToken = this.jwtService.sign({
      sub: user_id,
      version,
      expiresIn: '6h',
      tag: 'access',
    });
    return {
      accessToken,
      refreshToken,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.userRepository
      .findOneByOrFail({
        username: loginDto.username,
      })
      .catch(() => {
        throw new HttpException('用户不存在', 404);
      });
    if (!bcrypt.compareSync(loginDto.password, user.password)) {
      throw new HttpException('用户名或密码错误', 401);
    }
    const redis = this.redisService.getRedis();
    const version_redis = await redis.get(
      USER_PASSWORD_VERSION_PREFIX + ':' + user.id,
    );
    const version = version_redis || v4();
    redis.set(USER_PASSWORD_VERSION_PREFIX + ':' + user.id, version);

    return this.generateTokens(user.id, version);
  }

  async refresh(refreshDto: RefreshDto) {
    try {
      const payload = this.jwtService.verify<JwtPayload>(
        refreshDto.refresh_token,
      );
      if (payload.tag !== 'refresh') {
        throw new Error('wrong type');
      }
      const passwordVersion = await this.redisService
        .getRedis()
        .get(`${USER_PASSWORD_VERSION_PREFIX}:${payload.sub}`);
      if (passwordVersion !== payload.version) {
        throw new Error('登录已过期');
      }
      return this.generateTokens(payload.sub, payload.version);
    } catch (e) {
      throw new UnauthorizedException(
        process.env.NODE_ENV === 'development'
          ? e.message
          : '登录已过期，请重新登录',
      );
    }
  }

  async logout(user: JwtPayload) {
    const redis = this.redisService.getRedis();
    await redis.del(USER_PASSWORD_VERSION_PREFIX + ':' + user.sub);
  }
}
