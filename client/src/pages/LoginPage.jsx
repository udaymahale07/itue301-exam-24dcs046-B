import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

/**
 * Login page authenticating customers and delivery agents against /api/v1/auth/login.
 */
function LoginPage() {
  const { token, role: currentRole, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || data.error || 'Unable to sign in. Check your credentials.');
        return;
      }

      const customer = data.customer || data.user || { email: email.trim() };
      const authRole = data.role || customer.role || 'customer';

      login({
        customer,
        token: data.token,
        role: authRole,
      });

      navigate(authRole === 'agent' ? '/agent' : '/my-parcels');
    } catch {
      setError('Network error. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  if (token) {
    return (
      <section className="page-container narrow">
        <div className="card">
          <h1>Welcome back to SwiftParcel</h1>
          <p className="muted">
            You are currently signed in with role <strong>{currentRole}</strong>.
          </p>
          <div className="button-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/book')}
            >
              Book a Parcel
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/my-parcels')}
            >
              View My Parcels
            </button>
            {currentRole === 'agent' && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate('/agent')}
              >
                Open Agent Panel
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-container narrow">
      <div className="card">
        <div className="card-header">
          <h1>Sign in to SwiftParcel</h1>
          <p className="muted">Book, track, and manage regional courier shipments.</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default LoginPage;
