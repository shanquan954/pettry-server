import { ClusterNode, ClusterOptions, RedisOptions } from 'ioredis';

export interface RedisModuleOptions extends RedisOptions {
  cluster?: boolean;
  nodes?: ClusterNode[];
  clusterOptions?: ClusterOptions;
}
