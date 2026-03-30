import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Post } from '../Entities/post.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postsRepo: Repository<Post>,
  ) {}

  async findAll(page = 1, limit = 6, search = '') {
    const skip = (page - 1) * limit;
    if (search) {
      const [posts, total] = await this.postsRepo.findAndCount({
        where: [{ title: Like(`%${search}%`) }],
        order: { createdAt: 'DESC' },
        skip,
        take: limit,
        relations: ['author'],
      });
      return { posts, total, page, totalPages: Math.ceil(total / limit) };
    }
    const [posts, total] = await this.postsRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
      relations: ['author'],
    });
    return { posts, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const post = await this.postsRepo.findOne({
      where: { id },
      relations: ['author', 'comments', 'comments.author'],
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async create(title: string, content: string, authorId: number, imageUrl?: string) {
    const post = this.postsRepo.create({ title, content, authorId, imageUrl });
    return this.postsRepo.save(post);
  }

  async update(id: number, title: string, content: string, userId: number, userRole: string, imageUrl?: string) {
    const post = await this.postsRepo.findOne({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');
    if (post.authorId !== userId && userRole !== 'admin') throw new ForbiddenException('Not allowed');

    post.title = title;
    post.content = content;
    if (imageUrl) post.imageUrl = imageUrl;
    return this.postsRepo.save(post);
  }

  async remove(id: number, userId: number, userRole: string) {
    const post = await this.postsRepo.findOne({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');
    if (post.authorId !== userId && userRole !== 'admin') throw new ForbiddenException('Not allowed');
    await this.postsRepo.remove(post);
    return { message: 'Post deleted' };
  }
}