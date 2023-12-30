import { CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export abstract class BaseEntity {
  @CreateDateColumn({ name: 'create_time' })
  @ApiProperty()
  createTime: Date;
  @UpdateDateColumn({ name: 'update_time' })
  @ApiProperty()
  updateTime: Date;
}
