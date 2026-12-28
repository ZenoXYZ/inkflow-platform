import { IsEnum, IsIn, IsInt, IsOptional, IsString, MaxLength , Min} from "class-validator";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto.js";
import { Transform, Type } from "class-transformer";
import { BookStatus } from "../../generated/prisma/enums.js";

export class GetBooksQueryDto extends PaginationQueryDto {

    @IsOptional()
    @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
    @IsString()
    @MaxLength(50)
    search?: string;

    @IsOptional()
    @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
    @IsString()
    @MaxLength(50)
    genre?: string

    @IsOptional()
    @IsEnum(BookStatus)
    status?: BookStatus;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    userId?: number;
    
    @IsOptional()
    @IsIn(['asc', 'desc'])
    order: 'asc' | 'desc' = 'desc';
}
