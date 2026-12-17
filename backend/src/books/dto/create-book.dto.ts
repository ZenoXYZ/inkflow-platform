import { Transform } from "class-transformer"
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator"

import { BookStatus } from  '../../generated/prisma/enums.js'

export class CreateBookDto {

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString()
    @MinLength(2, { message: "Title must be at least 2 characters" })
    @MaxLength(150, { message: "Title cannot exceed 150 characters" })
    title: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString()
    @IsNotEmpty()
    @MaxLength(50, { message: "Genre cannot exceed 50 characters" })
    genre: string;

    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString()
    @MaxLength(2000, { message: "Synopsis cannot exceed 2000 characters" })
    synopsis?: string;

    @IsOptional()
    @IsEnum(BookStatus, { message: "Invalid book status" })
    status: BookStatus;
}
