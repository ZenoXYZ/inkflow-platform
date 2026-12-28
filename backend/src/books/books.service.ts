import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { GetBooksQueryDto } from './dto/get-books-query.dto.js';
import { buildPaginatedResponse } from '../common/utils/pagination.util.js';

const BOOK_SELECT = {
  id: true,
  title: true,
  genre: true,
  synopsis: true,
  status: true,
  createdAt: true,
  userId: true,
  user: {
    select: {
      id: true,
      username: true
    }
  },
  _count: {
    select: {
      chapters: true
    }
  }
} satisfies Prisma.BookSelect;

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: number, createBookDto: CreateBookDto) {
    return this.prisma.book.create({
      data: {
        title: createBookDto.title,
        genre: createBookDto.genre,
        synopsis: createBookDto.synopsis ?? '',
        status: createBookDto.status,
        userId
      },
      select: BOOK_SELECT
    });
  }

  async findAll(query: GetBooksQueryDto) {
    const { page, limit, search, genre, status, userId, order } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.BookWhereInput = {
      ...(genre && { genre: { equals: genre, mode: 'insensitive' } }),
      ...(status && { status }),
      ...(userId && { userId }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { synopsis: { contains: search, mode: 'insensitive'} }
        ]
      })
    };

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        select: BOOK_SELECT,
        orderBy: [{ createdAt: order}, { id: order }],
        skip,
        take: limit
      }),
      this.prisma.book.count({ where })
    ]);

    return buildPaginatedResponse(books, total, page, limit);
    // return this.prisma.book.findMany({
    //   select: BOOK_SELECT,
    //   orderBy: { createdAt: 'desc' }
    // });
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      select: {
        ...BOOK_SELECT
      }
    });

    if (!book) {
      throw new NotFoundException(`Book #${id} not found`);
    }

    return book;
  }

  async update(id: number, userId: number, userRole: string, updateBookDto: UpdateBookDto) {
    await this.verifyOwnership(id, userId, userRole);

    return this.prisma.book.update({
      where: { id },
      data: updateBookDto,
      select: BOOK_SELECT
    });
  }

  async remove(id: number, userId: number, userRole: string) {
    await this.verifyOwnership(id, userId, userRole);
    return this.prisma.book.delete({ where: { id }});
  }

  async verifyOwnership(bookId: number, userId: number, userRole: string) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
      select: { id: true, userId: true }
    });

    if (!book) {
      throw new NotFoundException(`Book #${bookId} not found`);
    }

    if (book.userId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You do not own this book');
    }
    return book;
  }
}
