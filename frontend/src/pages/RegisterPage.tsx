import { Link, Navigate, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useState, type SubmitEventHandler } from "react";
import { ApiError } from "../api/api";
import { Alert, Button, Card, Form, Spinner } from "react-bootstrap";

export function RegisterPage() {
  const { user, register } = useAuth(); 
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    void submitForm();
  };

  async function submitForm() {
    if (password !== confirmPassword) {
      setErrors(['Passwords do not match']);
      return;
  }
    setErrors([]);
    setSubmitting(true);

    try {
      await register({
        email: email.trim(),
        username: username.trim(),
        password,
      });
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.details.length > 0 ? err.details : [err.message]);
      } else {
        setErrors(['Registration failed']);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto py-4" style={{ maxWidth: '420px' }}>
      <Card className="shadow-sm">
        <Card.Body className="p-4">
          <h1 className="h3 mb-4 text-center">Create an account</h1>

          {errors.length > 0 && (
            <Alert variant="danger">
              {errors.length === 1 ? (
                errors[0]
              ) : (
                <ul className="mb-0 ps-3">
                  {errors.map((msg) => (
                    <li key={msg}>{msg}</li>
                  ))}
                </ul>
              )}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="register-email">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={254}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="register-username">
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="author_name"
                autoComplete="username"
                minLength={3}
                maxLength={30}
                pattern="^[a-zA-Z0-9_-]+$"
                required
              />
              <Form.Text className="text-muted">
                3–30 characters: letters, numbers, underscores, or hyphens.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3" controlId="register-password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
              />
            </Form.Group>

            <Form.Group className="mb-4" controlId="register-confirm-password">
              <Form.Label>Confirm password</Form.Label>
              <Form.Control
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </Form.Group>

            <Button type="submit" className="w-100" disabled={submitting}>
              {submitting ? <Spinner size="sm" animation="border" /> : 'Register'}
            </Button>
          </Form>

          <p className="text-center text-muted small mt-3 mb-0">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}