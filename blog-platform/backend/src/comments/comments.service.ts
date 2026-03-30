import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from '../Entities/comment.entity';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepo: Repository<Comment>,
  ) {}

  async findByPost(postId: number, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [comments, total] = await this.commentsRepo.findAndCount({
      where: { postId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
      relations: ['author'],
    });
    return { comments, total, page, totalPages: Math.ceil(total / limit) };
  }

  async create(content: string, postId: number, authorId: number) {
    const comment = this.commentsRepo.create({ content, postId, authorId });
    return this.commentsRepo.save(comment);
  }

  async remove(id: number, userId: number, userRole: string) {
    const comment = await this.commentsRepo.findOne({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.authorId !== userId && userRole !== 'admin') throw new ForbiddenException('Not allowed');
    await this.commentsRepo.remove(comment);
    return { message: 'Comment deleted' };
  }
}
