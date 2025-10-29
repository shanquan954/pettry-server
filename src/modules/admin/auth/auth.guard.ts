import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import process from 'process';
import { RedisService } from '../../../shared/redis/redis.service';
import { MENU_PERMISSION, MenuOptions } from '../system/menu/menu.decorator';
import { UsersService } from '../system/user/users.service';
import { USER_PASSWORD_VERSION_PREFIX } from './auth.constants';
import { NOPERMISSION, PUBLIC, REQUEST_USER } from './auth.decorator';
import { JwtPayload } from './auth.interface';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly userService: UsersService,
    private readonly redisService: RedisService,
  ) { }
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.get<boolean>(PUBLIC, context.getHandler());
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authorization = request.headers['authorization'];
    if (!authorization) {
      throw new UnauthorizedException('缺少认证令牌，请先登录');
    }
    const [type, token] = authorization.split(' ');
    if (type !== 'Bearer') {
      throw new UnauthorizedException('认证令牌格式错误，请使用 Bearer 格式');
    }
    try {
      const payload = this.jwtService.verify<JwtPayload>(token);
      if (payload.tag !== 'access') {
        throw new Error('令牌类型错误，请使用访问令牌');
      }
      request[REQUEST_USER] = payload;
    } catch (e) {
      throw new UnauthorizedException(
        process.env.NODE_ENV === 'development'
          ? e.message
          : '登录已过期，请重新登录',
      );
    }

    const passwordVersion = await this.getPasswordVersion(request[REQUEST_USER].sub);
    if (passwordVersion !== request[REQUEST_USER].version) {
      throw new UnauthorizedException('登录已过期，请重新登录');
    }

    const noPermission = this.reflector.get<boolean>(
      NOPERMISSION,
      context.getHandler(),
    );
    if (noPermission) {
      return true;
    }

    const action_permissions = this.reflector.get<MenuOptions>(
      MENU_PERMISSION,
      context.getHandler(),
    );
    const permissions = await this.userService.findUserAuthCode(
      request[REQUEST_USER].sub,
    );
    return permissions.indexOf(action_permissions?.permission) !== -1;
  }

  private async getPasswordVersion(userId: number): Promise<string | null> {
    // 直接从 Redis 获取最新版本，不使用缓存
    // 因为密码版本变化需要立即生效，缓存会导致安全漏洞
    const version = await this.redisService
      .getRedis()
      .get(`${USER_PASSWORD_VERSION_PREFIX}:${userId}`);

    return version;
  }
}
