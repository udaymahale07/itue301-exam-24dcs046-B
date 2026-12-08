import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Package, User, Phone, ArrowRight } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

/**
 * Centered authentication card supporting Sign In and Customer Registration.
 */
function LoginPage() {
  const { token, role: currentRole, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim() || !password.trim() || (mode === 'register' && !name.trim())) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.message || 'Unable to register. Please try again.');
          return;
        }
        setSuccessMsg('Account created! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
        return;
      }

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
      <section className="auth-stage">
        <div className="card auth-card">
          <div className="auth-logo-header">
            <span className="auth-icon-circle">
              <Package size={22} />
            </span>
            <div>
              <h1>Welcome back</h1>
              <p className="muted">
                Signed in as <strong>{currentRole}</strong>
              </p>
            </div>
          </div>

          <div className="button-row">
            {currentRole === 'agent' ? (
              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={() => navigate('/agent')}
              >
                <span>Open Agent Panel</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-stage">
      <div className="card auth-card">
        <div className="auth-logo-header">
          <span className="auth-icon-circle">
            <Package size={22} />
          </span>
          <div>
            <h1>{mode === 'login' ? 'Sign in to SwiftParcel' : 'Create Customer Account'}</h1>
            <p className="muted">
              {mode === 'login'
                ? 'Fast, reliable regional courier tracking.'
                : 'Register to book and track your shipments.'}
            </p>
          </div>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success" role="status">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label htmlFor="register-name">Full Name</label>
                <div className="input-with-icon">
                  <User size={16} className="input-icon" />
                  <input
                    id="register-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Patel"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="register-phone">Phone Number</label>
                <div className="input-with-icon">
                  <Phone size={16} className="input-icon" />
                  <input
                    id="register-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                  />
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <div className="input-with-icon">
              <Mail size={16} className="input-icon" />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-with-icon">
              <Lock size={16} className="input-icon" />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default LoginPage;
