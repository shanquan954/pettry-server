import { HttpException, Injectable, OnModuleInit } from '@nestjs/common';
import { LoginDto } from './auth.dto';
import { UsersService } from '../system/user/users.service';
import bcrypt from 'bcrypt';
import { v4 } from 'uuid';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from '../../../shared/redis/redis.service';
import { USER_PASSWORD_VERSION_PREFIX } from './auth.constants';
import { JwtPayload } from './auth.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../../../entities/admin/user.entity';
import { Repository } from 'typeorm';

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
    const payload = {
      sub: user.id,
      version,
    } as JwtPayload;
    redis.set(USER_PASSWORD_VERSION_PREFIX + ':' + user.id, version);
    const accessToken = this.jwtService.sign(payload);
    return {
      accessToken,
    };
  }

  async logout(user: JwtPayload) {
    const redis = this.redisService.getRedis();
    await redis.del(USER_PASSWORD_VERSION_PREFIX + ':' + user.sub);
  }
}
