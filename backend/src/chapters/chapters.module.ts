import { Module } from '@nestjs/common';
import { ChaptersService } from './chapters.service.js';
import { ChaptersController } from './chapters.controller.js';
import { BooksModule } from '../books/books.module.js';

@Module({
  imports: [BooksModule],
  controllers: [ChaptersController],
  providers: [ChaptersService],
})
export class ChaptersModule {}
