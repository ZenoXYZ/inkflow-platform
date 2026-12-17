import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ConflictException } from '@nestjs/common';

const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
  bio: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

const PRIVATE_USER_SELECT = {
  ...PUBLIC_USER_SELECT,
  email: true,
  role: true
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(private readonly prisma : PrismaService) {}

  async create(data: { email: string, username: string, password: string }) {
    try {
      return await this.prisma.user.create({
        data, select: PRIVATE_USER_SELECT
      });
    } catch (error) {
      this.handlePrismaError(error);
      throw error;
    }
  }

  findByEmailForAuth(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        username: true,
        password: true,
        role: true
      }
    });
  }

  async findMe(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: PRIVATE_USER_SELECT
    });
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return user;
  }

  async findPublicById(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: PUBLIC_USER_SELECT
    });
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return user;
  }

  findAll() {
    return this.prisma.user.findMany({
      select: PRIVATE_USER_SELECT,

    })
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    try {
      return await this.prisma.user.update({
        where: { id },
        data: updateUserDto,
        select: PRIVATE_USER_SELECT
      });
    } catch (error) {
      this.handlePrismaError(error, id);
      throw error;
    }
  }

  async remove(id: number) {
    try {
      await this.prisma.user.delete({ 
        where: { id }
      });
    } catch (error) {
      this.handlePrismaError(error, id);
      throw error;
    }
  }

  private handlePrismaError(error: unknown, id?: number): never | void {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return;
    }

    if (error.code === 'P2002') {
      const target = (error.meta?.target as string[] | undefined)?.join(', ');
      throw new ConflictException(
        target ? `Already in use: ${target}` : 'Email or username already exists',
      );
    }

    if (error.code === 'P2025') {
      throw new NotFoundException(`User #${id ?? ''} not found`);
    }
  }
}
