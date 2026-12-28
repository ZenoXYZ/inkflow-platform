import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateChapterDto } from './dto/create-chapter.dto.js';
import { UpdateChapterDto } from './dto/update-chapter.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BooksService } from '../books/books.service.js';
import { GetChaptersQueryDto } from './dto/get-chapters-query-dto.js';
import { buildPaginatedResponse } from '../common/utils/pagination.util.js';

const CHAPTER_SUMMARY_SELECT = {
  id: true,
  chapterNumber: true,
  title: true,
  wordCount: true,
  createdAt: true,
  bookId: true,
} satisfies Prisma.ChapterSelect;

const CHAPTER_SELECT = {
  ...CHAPTER_SUMMARY_SELECT,
  content: true,
  book: {
    select: {
      id: true,
      title: true,
      user: {
        select: {
          id: true,
          username: true
        }
      }
    }
  }
} satisfies Prisma.ChapterSelect;

@Injectable()
export class ChaptersService {
  constructor(
    private readonly prisma: PrismaService, 
    private readonly booksService: BooksService
  ) {}


  async create(
    bookId: number,
    userId: number,
    userRole: string,
    createChapterDto: CreateChapterDto) {
    await this.booksService.verifyOwnership(bookId, userId, userRole);

    return this.prisma.chapter.create({
      data: {
        chapterNumber: createChapterDto.chapterNumber,
        title: createChapterDto.title,
        content: createChapterDto.content,
        wordCount: this.countWords(createChapterDto.content), 
        bookId,
      },
      select: CHAPTER_SELECT
    });
  }

  async findAllByBook(bookId: number, query: GetChaptersQueryDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
      select: { id: true }
    });

    if (!book) {
      throw new NotFoundException(`Book #${bookId} not found`);
    }

    const { page, limit, order } = query;
    const skip = (page - 1) * limit

    const [chapters, total] = await Promise.all([
      this.prisma.chapter.findMany({
        where: { bookId },
        select: CHAPTER_SUMMARY_SELECT,
        orderBy: [{ chapterNumber: order }, { id: order }],
        skip,
        take: limit
      }),
      this.prisma.chapter.count({ where: { bookId }})
    ]);

    return buildPaginatedResponse(chapters, total, page, limit);
  }

  async findOne(id: number) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id },
      select: CHAPTER_SELECT
    });

    if (!chapter) {
      throw new NotFoundException(`Chapter #${id} not found`);
    }

    return chapter;
  }

  async update(
    id: number,
    userId: number,
    userRole: string, 
    updateChapterDto: UpdateChapterDto
  ) {
    const existing = await this.prisma.chapter.findUnique({
      where: { id },
      select: { id: true, bookId: true }
    });

    if (!existing) {
      throw new NotFoundException(`Chapter #${id} not found`);
    }

    await this.booksService.verifyOwnership(existing.bookId, userId, userRole);

    return this.prisma.chapter.update({
      where: { id },
      data: {
        ...updateChapterDto,
        ...(updateChapterDto.content !== undefined && { wordCount : this.countWords(updateChapterDto.content)

        })
      },
      select: CHAPTER_SELECT
    });
  }

  async remove(id: number, userId: number, userRole: string) {
    const existing = await this.prisma.chapter.findUnique({
      where: { id },
      select: { id: true, bookId: true }
    });

    if (!existing) {
      throw new NotFoundException(`Chapter #${id} not found`);
    }

    await this.booksService.verifyOwnership(existing.bookId, userId, userRole);

    return this.prisma.chapter.delete({ where : { id }});
  }

  private countWords(content: string): number {
    const trimmed = content.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }
}
