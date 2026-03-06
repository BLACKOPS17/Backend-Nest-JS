import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({ example: 'My First Blog' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Short summary about the blog (max 300 chars)' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  excerpt: string;

  @ApiProperty({ example: 'Full blog content goes here...' })
  @IsString()
  @IsNotEmpty()
  content: string;
}