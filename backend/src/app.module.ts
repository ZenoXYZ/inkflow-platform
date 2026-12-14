import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { BooksModule } from './books/books.module.js';
import { ChaptersModule } from './chapters/chapters.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ 
    isGlobal: true, 
    envFilePath: '../.env' 
  }), 
  PrismaModule, 
  AuthModule, 
  UsersModule, 
  BooksModule, 
  ChaptersModule
],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
