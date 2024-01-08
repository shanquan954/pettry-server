import { CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export abstract class BaseEntity {
  @CreateDateColumn({ name: 'create_time' })
  @ApiProperty({ description: '创建时间' })
  createTime: Date;
  @UpdateDateColumn({ name: 'update_time' })
  @ApiProperty({ description: '更新时间' })
  updateTime: Date;
}
