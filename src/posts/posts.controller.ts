import { Body, Controller, Delete, Get, Param, Patch, Post as HttpPost, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../users/jwt-auth.guard';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  // Public
  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  // Public
  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.postsService.findBySlug(slug);
  }

  // Auth
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  findMine(@Request() req: any) {
    return this.postsService.findMine(req.user.userId);
  }

  // Auth
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpPost()
  create(@Body() dto: CreatePostDto, @Request() req: any) {
    return this.postsService.create(dto, req.user);
  }

  // Auth (owner/admin)
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: UpdatePostDto, @Request() req: any) {
    return this.postsService.update(id, dto, req.user);
  }

  // Auth (owner/admin)
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: number, @Request() req: any) {
    return this.postsService.remove(id, req.user);
  }
}