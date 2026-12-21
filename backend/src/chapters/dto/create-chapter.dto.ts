import { Transform } from "class-transformer";
import { IsInt, IsNumber, IsString, MaxLength, Min, MinLength } from "class-validator";

export class CreateChapterDto {
    @IsInt()
    @Min(1)
    chapterNumber: number;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString()
    @MinLength(1, { message : "Title must have at least 1 character" })
    @MaxLength(100, { message: "Title cannot exceed 100 characters" })
    title: string;

    @IsString()
    @MinLength(500, { message: "Content must have at least 500 characters" })
    @MaxLength(100000, {message: "Content cannot exceed 100000 characters"})
    content: string;
}
