import { IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateRoleDto {

  @ApiProperty({
    enum: ['user', 'admin'],   // ✅ THIS creates dropdown
    example: 'admin',
    description: 'User role',
  })
  @IsIn(['user', 'admin'])
  role: 'user' | 'admin';
}