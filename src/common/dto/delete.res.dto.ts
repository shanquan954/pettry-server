import { ApiProperty } from '@nestjs/swagger';

export class DeleteResDto {
  @ApiProperty({ description: '受影响的行数' })
  affected: number;
}
