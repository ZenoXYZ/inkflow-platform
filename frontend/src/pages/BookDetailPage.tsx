import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Form, ListGroup, Pagination, Spinner } from 'react-bootstrap';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ApiError } from '../api/api.ts';
import { apiClient } from '../api/apiClient.ts';
import type { Book, BookStatus, ChapterSummary, PaginationMeta } from '../types/api.ts';
import { useAuth } from '../context/AuthContext.tsx';

const STATUS_VARIANTS: Record<BookStatus, string> = {
  ONGOING: 'success',
  COMPLETED: 'primary',
  HIATUS: 'warning',
  DROPPED: 'danger',
  INACTIVE: 'secondary',
};

const CHAPTERS_LIMIT = 25;

export function BookDetailPage() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const bookId = Number(id);
  const isValidId = Number.isInteger(bookId) && bookId > 0;

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const order = searchParams.get('order') === 'desc' ? 'desc' : 'asc';

  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<ChapterSummary[]>([]);
  const [chaptersMeta, setChaptersMeta] = useState<PaginationMeta | null>(null);

  const [loadingBook, setLoadingBook] = useState(true);
  const [loadingChapters, setLoadingChapters] = useState(true);
  const [bookError, setBookError] = useState<string | null>(null);
  const [chaptersError, setChaptersError] = useState<string | null>(null);

  const loadBook = useCallback(async () => {
    if (!isValidId) {
      setBookError('Invalid book ID');
      setLoadingBook(false);
      return;
    }

    setLoadingBook(true);
    setBookError(null);
    try {
      const data = await apiClient.books.getOne(bookId);
      setBook(data);
    } catch (err) {
      setBookError(err instanceof ApiError ? err.message : "Couldn't load book");
    } finally {
      setLoadingBook(false);
    }
  }, [bookId, isValidId]);

  const loadChapters = useCallback(async () => {
    if (!isValidId) {
      setLoadingChapters(false);
      return;
    }

    setLoadingChapters(true);
    setChaptersError(null);
    try {
      const response = await apiClient.chapters.listByBook(bookId, {
        page,
        limit: CHAPTERS_LIMIT,
        order,
      });
      setChapters(response.data);
      setChaptersMeta(response.meta);
    } catch (err) {
      setChaptersError(
        err instanceof ApiError ? err.message : "Couldn't load chapters",
      );
    } finally {
      setLoadingChapters(false);
    }
  }, [bookId, isValidId, page, order]);

  useEffect(() => {
    void loadBook();
  }, [loadBook]);

  useEffect(() => {
    void loadChapters();
  }, [loadChapters]);

  const updateParams = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setSearchParams(next);
  };

  if (loadingBook) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
      </div>
    );
  }

  if (bookError || !book) {
    return (
      <Alert variant="danger" className="d-flex justify-content-between align-items-center">
        <span>{bookError ?? 'Book not found'}</span>
        <Link to="/" className="btn btn-sm btn-outline-danger">
          Back to books
        </Link>
      </Alert>
    );
  }

  const canManage = currentUser !== null && (currentUser.id === book.userId || currentUser.role === 'ADMIN');

  return (
    <div className="pb-5">
      <div className="mb-3">
        <Link to="/" className="text-decoration-none text-muted small">
          ← Back to all books
        </Link>
      </div>

      {/* Book Header & Synopsis */}
      <Card className="shadow-sm mb-4">
        <Card.Body className="p-4">
          <div className="d-flex flex-wrap gap-2 mb-2">
            <Badge bg="light" text="dark" className="border">
              {book.genre}
            </Badge>
            <Badge bg={STATUS_VARIANTS[book.status]}>{book.status}</Badge>
          </div>

          <h1 className="h2 mb-1">{book.title}</h1>
          <p className="text-muted small mb-3">
            by{' '}
            <Link to={`/users/${book.user.id}`} className="text-decoration-none">
              {book.user.username}
            </Link>{' '}
            · {book._count.chapters}{' '}
            {book._count.chapters === 1 ? 'chapter' : 'chapters'} · Added{' '}
            {new Date(book.createdAt).toLocaleDateString()}
          </p>

          <p className="text-body mb-4" style={{ whiteSpace: 'pre-line' }}>
            {book.synopsis || 'No synopsis provided.'}
          </p>

          <div className="d-flex flex-wrap gap-2">
            {chapters.length > 0 && order === 'asc' && page === 1 && (
              <Link to={`/chapters/${chapters[0].id}`} className="btn btn-primary">
                Start Reading
              </Link>
            )}
            <div className="d-flex flex-wrap gap-2">
              {chapters.length > 0 && order === 'asc' && page === 1 && (
                <Link to={`/chapters/${chapters[0].id}`} className="btn btn-primary">
                  Start Reading
                </Link>
              )}

              {canManage && (
                <>
                  <Link
                    to={`/books/${book.id}/chapters/new`}
                    className="btn btn-outline-primary"
                  >
                    + Add Chapter
                  </Link>
                  <Link
                    to={`/books/${book.id}/edit`}
                    className="btn btn-outline-secondary"
                  >
                    Edit Book
                  </Link>
                </>
              )}
            </div>
          </div>
        </Card.Body>
      </Card>

      <Card className="shadow-sm">
        <Card.Header className="bg-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
          <h2 className="h5 mb-0">
            Chapters {chaptersMeta ? `(${chaptersMeta.total})` : ''}
          </h2>
          <Form.Select
            size="sm"
            value={order}
            onChange={(e) =>
              updateParams({ order: e.target.value, page: '1' })
            }
            style={{ width: '160px' }}
          >
            <option value="asc">Oldest first</option>
            <option value="desc">Newest first</option>
          </Form.Select>
        </Card.Header>

        {loadingChapters && (
          <Card.Body className="text-center py-4">
            <Spinner animation="border" size="sm" role="status" />
          </Card.Body>
        )}

        {!loadingChapters && chaptersError && (
          <Card.Body>
            <Alert variant="danger" className="mb-0 d-flex justify-content-between align-items-center">
              <span>{chaptersError}</span>
              <Button size="sm" variant="outline-danger" onClick={() => void loadChapters()}>
                Retry
              </Button>
            </Alert>
          </Card.Body>
        )}

        {!loadingChapters && !chaptersError && chapters.length === 0 && (
          <Card.Body className="text-center text-muted py-4">
            No chapters published yet.
          </Card.Body>
        )}

        {!loadingChapters && !chaptersError && chapters.length > 0 && (
          <ListGroup variant="flush">
            {chapters.map((chapter) => (
              <ListGroup.Item
                key={chapter.id}
                className="d-flex justify-content-between align-items-center py-3"
              >
                <div>
                  <Link
                    to={`/chapters/${chapter.id}`}
                    className="text-decoration-none text-dark"
                  >
                    <span className="fw-semibold me-2">
                      Chapter {chapter.chapterNumber}:
                    </span>
                    <span>{chapter.title}</span>
                  </Link>
                </div>

                <div className="d-flex align-items-center gap-3 ms-3">
                  <span className="text-muted small text-nowrap">
                    {chapter.wordCount.toLocaleString()} words ·{' '}
                    {new Date(chapter.createdAt).toLocaleDateString()}
                  </span>
                  {canManage && (
                    <Link
                      to={`/chapters/${chapter.id}/edit`}
                      className="btn btn-sm btn-outline-secondary"
                    >
                      Edit
                    </Link>
                  )}
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}

        {chaptersMeta && chaptersMeta.totalPages > 1 && (
          <Card.Footer className="bg-white d-flex justify-content-center py-3">
            <Pagination className="mb-0">
              <Pagination.Prev
                disabled={!chaptersMeta.hasPreviousPage}
                onClick={() => updateParams({ page: String(page - 1) })}
              />
              <Pagination.Item active>
                Page {chaptersMeta.page} of {chaptersMeta.totalPages}
              </Pagination.Item>
              <Pagination.Next
                disabled={!chaptersMeta.hasNextPage}
                onClick={() => updateParams({ page: String(page + 1) })}
              />
            </Pagination>
          </Card.Footer>
        )}
      </Card>
    </div>
  );
}