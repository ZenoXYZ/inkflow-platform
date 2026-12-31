import { useCallback, useEffect, useState } from "react";
import type { PaginationMeta, Book, BookStatus } from '../types/api.ts';
import { apiClient } from "../api/apiClient";
import { ApiError } from "../api/api";
import { Link, useSearchParams } from "react-router";
import { Form, Button, Spinner, Alert, Card, Row, Col, Badge, Pagination } from "react-bootstrap"

const STATUS_VARIANTS: Record<BookStatus, string> = {
  ONGOING: 'success',
  COMPLETED: 'primary',
  HIATUS: 'warning',
  DROPPED: 'danger',
  INACTIVE: 'secondary'
}

const PAGE_LIMIT = 12;

export function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const search = searchParams.get('search') ?? '';
  const genre = searchParams.get('genre') ?? '';
  const status = (searchParams.get('status') as BookStatus) || '';
  const order = searchParams.get('order') === 'asc' ? 'asc' : 'desc';

  const [books, setBooks] = useState<Book[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.books.list({
        page,
        limit: PAGE_LIMIT,
        search: search || undefined,
        genre: genre || undefined,
        status: status || undefined,
        order
      });
      setBooks(response.data)
      setMeta(response.meta);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load books");
    } finally {
      setLoading(false);
    }
  }, [page, search, genre, status, order]);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  const updateParams = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setSearchParams(next);
  }

  const handleFilterSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() || undefined, page: '1' });
  };

  const hasFilters = Boolean(search || genre || status);

  return (

    <div className="pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Browse Novels</h1>
          {meta && (
            <p className="text-muted mb-0 small">
              {meta.total} {meta.total === 1 ? 'book' : 'books'} found
            </p>
          )}
        </div>

        <Form onSubmit={handleFilterSubmit} className="d-flex flex-wrap gap-2">
          <Form.Control
            type="search"
            placeholder="Search title..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={{ width: '220px' }}
          />
          <Form.Select
            value={status}
            onChange={(e) =>
              updateParams({ status: e.target.value || undefined, page: '1' })
            }
            style={{ width: '150px' }}
          >
            <option value="">All statuses</option>
            <option value="ONGOING">Ongoing</option>
            <option value="COMPLETED">Completed</option>
            <option value="HIATUS">Hiatus</option>
            <option value="DROPPED">Dropped</option>
          </Form.Select>
          <Form.Select
            value={order}
            onChange={(e) =>
              updateParams({ order: e.target.value, page: '1' })
            }
            style={{ width: '140px' }}
          >
            <option value="desc">Newest</option>
            <option value="asc">Oldest</option>
          </Form.Select>

          <Button type="submit" variant="primary">
            Filter
          </Button>
        </Form>
      </div>
      
      {loading && (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" />
        </div>
      )}

      {!loading && error && (
        <Alert variant="danger" className="d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <Button size="sm" variant="outline-danger" onClick={() => void loadBooks()}>
            Retry
          </Button>
        </Alert>
      )}

      {!loading && !error && books.length === 0 && (
        <Card body className="text-center py-5 text-muted">
          <p className="mb-2">
            {hasFilters ? 'No books match your filters.' : 'No books published yet.'}
          </p>
        </Card>
      )}

      {!loading && !error && books.length > 0 && (
        <>
          <Row xs={1} md={2} lg={3} className="g-4">
            {books.map((book) => (
              <Col key={book.id}>
                <Card className="h-100 shadow-sm">
                  <Card.Body className="d-flex flex-column p-4">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                      <Badge bg="light" text="dark" className="border">
                        {book.genre}
                      </Badge>
                      <Badge
                        bg={STATUS_VARIANTS[book.status]}
                        text={book.status === 'HIATUS' ? 'dark' : undefined}
                      >
                        {book.status}
                      </Badge>
                    </div>

                    <Card.Title className="h5 mb-1">
                      <Link
                        to={`/books/${book.id}`}
                        className="text-decoration-none text-dark fw-bold"
                      >
                        {book.title}
                      </Link>
                    </Card.Title>
                      <Card.Subtitle className="mb-3 text-muted small">
                        by{' '}
                        <Link
                          to={`/users/${book.user.id}`}
                          className="text-decoration-none"
                        >
                          {book.user.username}
                        </Link>
                      </Card.Subtitle>

                    <Card.Text
                      className="text-secondary small flex-grow-1 mb-3"
                      style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {book.synopsis || 'No synopsis provided.'}
                    </Card.Text>

                    <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-auto">
                      <span className="small text-muted">
                        {book._count.chapters}{' '}
                        {book._count.chapters === 1 ? 'chapter' : 'chapters'}
                      </span>
                      <Link
                        to={`/books/${book.id}`}
                        className="btn btn-sm btn-outline-primary"
                      >
                        Read
                      </Link>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {meta && meta.totalPages > 1 && (
            <div className="d-flex justify-content-center mt-4">
              <Pagination>
                <Pagination.Prev
                  disabled={!meta.hasPreviousPage}
                  onClick={() => updateParams({ page: String(page - 1) })}
                />
                <Pagination.Item active>
                  Page {meta.page} of {meta.totalPages}
                </Pagination.Item>
                <Pagination.Next
                  disabled={!meta.hasNextPage}
                  onClick={() => updateParams({ page: String(page + 1) })}
                />
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>

  );  
}