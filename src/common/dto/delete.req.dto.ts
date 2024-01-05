import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsInt } from 'class-validator';

export class DeleteReqDto {
  @ApiProperty({ type: [Number] })
  @IsArray({ message: 'ids必须为数组类型' })
  @IsInt({ each: true, message: 'ids数组元素必须为数字类型' })
  @ArrayMinSize(1, { message: 'ids不能为空' })
  ids: number[];
}
