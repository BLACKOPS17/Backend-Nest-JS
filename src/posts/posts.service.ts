import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './post.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post) private readonly postsRepo: Repository<Post>,
  ) {}

  async findAll() {
    return this.postsRepo.find({
      relations: ['author'],
      order: { createdAt: 'DESC' },
      select: {
        author: { id: true, name: true, email: true, role: true },
      } as any,
    });
  }

  async findBySlug(slug: string) {
    const post = await this.postsRepo.findOne({
      where: { slug },
      relations: ['author'],
      select: {
        author: { id: true, name: true, email: true, role: true },
      } as any,
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async findMine(userId: string) {
    return this.postsRepo.find({
      where: { author: { id: userId } as any },
      relations: ['author'],
      order: { createdAt: 'DESC' },
      select: {
        author: { id: true, name: true, email: true, role: true },
      } as any,
    });
  }

  async create(dto: CreatePostDto, user: any) {
    const baseSlug = slugify(dto.title);
    let slug = baseSlug;
    let i = 1;

    while (await this.postsRepo.exist({ where: { slug } })) {
      slug = `${baseSlug}-${i++}`;
    }

    const post = this.postsRepo.create({
      ...dto,
      slug,
      author: { id: user.userId } as any,
    });

    return this.postsRepo.save(post);
  }

  async update(id: number, dto: UpdatePostDto, user: any) {
    const post = await this.postsRepo.findOne({
      where: { id },
      relations: ['author'],
    });
    if (!post) throw new NotFoundException('Post not found');

    const isOwner = post.author?.id === user.userId;
    const isAdmin = user.role === 'admin';
    if (!isOwner && !isAdmin) throw new ForbiddenException('Not allowed');

   // If title changes, regenerate slug (ignore current post)
if (dto.title && dto.title !== post.title) {
  const baseSlug = slugify(dto.title);
  let slug = baseSlug;
  let i = 1;

  while (true) {
    const conflict = await this.postsRepo.findOne({
      where: { slug },
      select: { id: true },
    });

    // No conflict OR conflict is this same post => OK
    if (!conflict || conflict.id === post.id) break;

    slug = `${baseSlug}-${i++}`;
  }

  post.slug = slug;
}

    Object.assign(post, dto);
    return this.postsRepo.save(post);
  }

  async remove(id: number, user: any) {
    const post = await this.postsRepo.findOne({
      where: { id },
      relations: ['author'],
    });
    if (!post) throw new NotFoundException('Post not found');

    const isOwner = post.author?.id === user.userId;
    const isAdmin = user.role === 'admin';
    if (!isOwner && !isAdmin) throw new ForbiddenException('Not allowed');

    await this.postsRepo.delete(id);
    return { message: 'Post deleted successfully' };
  }
}