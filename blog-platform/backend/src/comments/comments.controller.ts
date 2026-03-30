import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/comments.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('comments')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Get('post/:postId')
  findByPost(
    @Param('postId') postId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.commentsService.findByPost(Number(postId), Number(page), Number(limit));
  }

  @UseGuards(JwtAuthGuard)
  @Post('post/:postId')
  create(@Param('postId') postId: string, @Body() dto: CreateCommentDto, @Request() req) {
    return this.commentsService.create(dto.content, Number(postId), req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.commentsService.remove(Number(id), req.user.id, req.user.role);
  }
}
