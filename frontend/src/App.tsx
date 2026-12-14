import { Container } from 'react-bootstrap';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppNavbar } from './components/AppNavbar';

export default function App() {
  return (
    <BrowserRouter>
    <AppNavbar />
      <Container>
        <Routes>
        </Routes>
      </Container>
    </BrowserRouter>
  );
}