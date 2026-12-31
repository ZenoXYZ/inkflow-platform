import { Container } from 'react-bootstrap';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppNavbar } from './components/AppNavbar';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AuthProvider } from './context/AuthContext';
import { BooksPage } from './pages/BooksPage';
import { BookDetailPage } from './pages/BookDetailPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppNavbar />
        <Container className="py-4">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<BooksPage />} />
            <Route path="/books" element={<Navigate to="/" replace />} />
            <Route path="/books/:id" element={<BookDetailPage />} />
            {/* <Route path="/chapters/:id" element={<ChapterReaderPage />} /> */}
            {/* <Route path="/users/:id" element={<AuthorProfilePage />} /> */}

            {/* Auth routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes*/}
            {/* <Route element={<ProtectedRoute />}> */}
            {/* <Route path="/profile" element={<ProfilePage />} /> */}
            {/* <Route path="/books/new" element={<CreateBookPage />} /> */}
            {/* <Route path="/books/:id/edit" element={<EditBookPage />} /> */}
            {/* <Route path="/books/:bookId/chapters/new" element={<CreateChapterPage />} /> */}
            {/* <Route path="/chapters/:id/edit" element={<EditChapterPage />} /> */}
            {/* </Route> */}

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Container>
      </AuthProvider>
    </BrowserRouter>
  );
}