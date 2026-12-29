import { apiFetch, buildQuery } from "./api";

import type { User, AuthResponse, PublicUser, BookStatus, PaginatedResponse, Book, ChapterSummary, Chapter } from '../types/api';

export const apiClient = {
  auth: {
    register(data: { email: string; username: string; password: string }) {
      return apiFetch<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    login(data: { email: string; password: string }) {
      return apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    }
  },

  users: {
    me() {
      return apiFetch<User>('/users/me');
    },

    updateMe(data: { username?: string; bio?: string }) {
      return apiFetch<User>('/users/me', {
        method: 'PATCH',
        body: JSON.stringify(data)
      });
    },

    getPublicProfile(id: number) {
      return apiFetch<PublicUser>(`/users/${id}`);
    }
  },

  books: {
    list(params?: {
      page?: number;
      limit?: number;
      search?: string;
      genre?: string;
      status?: BookStatus;
      userId?: number;
      order?: 'asc' | 'desc';
    }) {
      return apiFetch<PaginatedResponse<Book>>(`/books${buildQuery(params)}`);
    },

    getOne(id: number) {
      return apiFetch<Book & { chapters: ChapterSummary[]}>(`/books/${id}`);
    },

    create(data: {
      title: string;
      genre: string;
      synopsis?: string;
      status: BookStatus;
    }) {
      return apiFetch<Book>('/books', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    update(
      id: number,
      data: Partial<{
        title: string;
        genre: string;
        synopsis:string;
        status: BookStatus;
      }>
    ) {
      return apiFetch<Book>(`/books/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      })
    },

    remove(id: number) {
      return apiFetch<void>(`/books/${id}`, {
        method: 'DELETE'
      });
    }
  },

  chapters: {
    listByBook(
      bookId: number,
      params?: { page?: number; limit?: number; order?: 'asc' | 'desc' }
    ) {
      return apiFetch<PaginatedResponse<ChapterSummary>>(
        `/books/${bookId}/chapters${buildQuery(params)}`
      )
    },

    getOne(id: number) {
      return apiFetch<Chapter>(`/chapters/${id}`);
    },

    create(
      bookId: number,
      data: { 
        chapterNumber: number;
        title: string;
        content: string
      }
    ) {
      return apiFetch<Chapter>(`/books/${bookId}/chapters`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    update(
      id: number,
      data: Partial<{ chapterNumber: number; title: string; content: string }>
    ) {
      return apiFetch<Chapter>(`chapters/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      });
    },

    remove(id: number) {
      return apiFetch<void>(`/chapters.${id}`, {
        method: 'DELETE'
      });
    }
  }
}