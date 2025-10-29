import { Inject, Injectable } from '@nestjs/common';
import Redis, { Cluster } from 'ioredis';
import _ from 'lodash';
import { MODULE_OPTIONS_TOKEN } from './redis.config';
import { REDIS_CLIENT_DEFAULT_NAME } from './redis.constants';
import { RedisModuleOptions } from './redis.interface';

@Injectable()
export class RedisService {
  private readonly clients: Map<string, Redis | Cluster> = new Map();

  constructor(
    @Inject(MODULE_OPTIONS_TOKEN)
    private readonly options: RedisModuleOptions | RedisModuleOptions[],
  ) {
    if (_.isArray(options)) {
      options.forEach((option) => {
        const name = option.name || REDIS_CLIENT_DEFAULT_NAME;
        if (this.clients.has(name)) {
          throw new Error('Redis Init Error: name must unique');
        }
        this.clients.set(name, this.createClient(option));
      });
    } else {
      const name = options.name || REDIS_CLIENT_DEFAULT_NAME;
      this.clients.set(name, this.createClient(options));
    }
  }

  createClient(options: RedisModuleOptions): Redis | Cluster {
    if (options.cluster) {
      return new Redis.Cluster(options.nodes, options.clusterOptions);
    } else {
      return new Redis(options);
    }
  }

  getRedis(name = REDIS_CLIENT_DEFAULT_NAME): Redis | Cluster {
    if (!this.clients.has(name)) {
      throw new Error(`redis client ${name} does not exist`);
    }
    return this.clients.get(name);
  }
}
