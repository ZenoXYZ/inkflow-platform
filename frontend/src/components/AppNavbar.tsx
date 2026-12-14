import { Container, Form, Nav, Navbar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './AppNavbar.css';

export function AppNavbar() {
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

          <Form className="navbar-search my-2 my-lg-0">
            <Form.Control
              type="search"
              placeholder="Search by title..."
              className="rounded-pill px-3"
            />
          </Form>

          <Nav className="mt-2 mt-lg-0">
            <Nav.Link as={Link} to="/login" className="inkflow-nav-link px-3">
              Login
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}