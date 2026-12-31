export type BookStatus =
  | 'ONGOING'
  | 'COMPLETED'
  | 'DROPPED'
  | 'HIATUS'
  | 'INACTIVE';

  export interface User {
    id: number;
    username: string;
    email: string;
    role: string;
    bio: string | null;
    createdAt: string;
  }

  export interface PublicUser {
    id: number;
    username: string;
    bio: string | null;
    createdAt: string;
  }

  export interface AuthResponse {
    accessToken: string;
    user: Pick<User, 'id' | 'email' | 'username' | 'role'>;
  }

  export interface Book {
    id: number;
    title: string;
    genre: string;
    synopsis: string;
    status: BookStatus;
    createdAt: string;
    userId: number;
    user: { id: number; username: string };
    _count: { chapters: number };
  }

  export interface ChapterSummary {
    id: number;
    chapterNumber: number;
    title: string;
    wordCount: number;
    createdAt: string;
    bookId: number;
  }

  export interface Chapter extends ChapterSummary {
    content: string;
    book: {
        id: number;
        title: string;
        user: { id: number; username: string };
    };
  }

  export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  }

  export interface PaginatedResponse<T> {
    data: T[];
    meta: PaginationMeta;
  }