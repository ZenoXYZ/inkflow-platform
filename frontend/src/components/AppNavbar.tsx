import { Button, Container, Form, InputGroup, Nav, Navbar } from 'react-bootstrap';
import { Link, useLocation, useMatch, useNavigate, useSearchParams } from 'react-router-dom';
import './AppNavbar.css';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState, type SubmitEventHandler } from 'react';

export function AppNavbar() {
  const { user, loading, logout } = useAuth(); 
  const navigate = useNavigate();
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState('');

  const isBooksList = Boolean(useMatch('/'))
  const bookDetailMatch = useMatch('/books/:id');
  const isBookDetail = Boolean(bookDetailMatch && /^\d+$/.test(bookDetailMatch.params.id ?? ''));
  const showSearch = isBooksList || isBookDetail

  useEffect(() => {
    setQuery(pathname === '/' ?
      (searchParams.get('search') ?? '') : '');
    }, [pathname, searchParams]
  );

  const handleSearch: SubmitEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    void searchForm();
  };

  async function searchForm() {
    const trimmed = query.trim();
    navigate(trimmed ? `/?search=${encodeURIComponent(trimmed)}` : '/')
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Navbar expand="lg" sticky="top" className="inkflow-navbar mb-4">
      <Container className="position-relative">
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2 fw-bold fs-4">
          Ink<span style={{ color: '#4f46e5' }}>Flow</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navbar" className="border-0 shadow-none" />

        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto ms-lg-4 gap-1">
            <Nav.Link
              as={Link}
              to="/"
              className="inkflow-nav-link d-flex align-items-center gap-2 px-3"
            >
              <span>Browse</span>
            </Nav.Link>
          </Nav>

          {showSearch && (
            <Form onSubmit={handleSearch} className="navbar-search my-2 my-lg-0">
              <InputGroup>
                <Form.Control
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by title..."
                  aria-label="Search books"
                  className="rounded-start-pill px-3"
                />
                <Button
                  type="submit"
                  variant="outline-primary"
                  className="rounded-end-pill px-3"
                >
                  Search
                </Button>
              </InputGroup>
            </Form>
          )}

          <Nav className="mt-2 mt-lg-0">
            {loading ? null : user ? (
              <>
                <Nav.Link as={Link} to="/books/new" className="inkflow-nav-link px-3">
                  Write
                </Nav.Link>
                <Nav.Link as={Link} to="/profile" className="inkflow-nav-link px-3">
                  {user.username}
                </Nav.Link>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  className="rounded-pill px-3 ms-lg-1"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="inkflow-nav-link px-3">
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register" className="inkflow-nav-link px-3">
                  Register
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}