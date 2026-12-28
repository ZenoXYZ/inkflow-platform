import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { ChaptersService } from './chapters.service.js';
import { CreateChapterDto } from './dto/create-chapter.dto.js';
import { UpdateChapterDto } from './dto/update-chapter.dto.js';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { GetChaptersQueryDto } from './dto/get-chapters-query-dto.js';

@Controller()
export class ChaptersController {
  constructor(private readonly chaptersService: ChaptersService) {}

  @UseGuards(JwtAuthGuard)
  @Post('books/:bookId/chapters')
  create(@Param('bookId', ParseIntPipe) bookId: number, @Req() req: AuthenticatedRequest, @Body() createChapterDto: CreateChapterDto) {
    return this.chaptersService.create(bookId, req.user.id, req.user.role, createChapterDto);
  }

  @Get('books/:bookId/chapters')
  findAllByBook(@Param('bookId', ParseIntPipe) bookId : number, @Query() query: GetChaptersQueryDto) {
    return this.chaptersService.findAllByBook(bookId, query);
  }

  @Get('chapters/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.chaptersService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('chapters/:id')
  update(@Param('id', ParseIntPipe) id: number, @Req() req: AuthenticatedRequest, @Body() updateChapterDto: UpdateChapterDto) {
    return this.chaptersService.update(id, req.user.id, req.user.role, updateChapterDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('chapters/:id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.chaptersService.remove(id, req.user.id, req.user.role);
  }
}
