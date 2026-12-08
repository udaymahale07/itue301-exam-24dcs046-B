import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Login page authenticating customers and delivery agents into AuthContext.
 */
function LoginPage() {
  const { token, role: currentRole, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    const namePart = email.split('@')[0] || 'User';
    const displayName = namePart.charAt(0).toUpperCase() + namePart.slice(1);

    login({
      customer: { name: displayName, email: email.trim(), role: selectedRole },
      token: `demo-jwt-token-${selectedRole}`,
      role: selectedRole,
    });

    navigate(selectedRole === 'agent' ? '/agent' : '/my-parcels');
  };

  const handleDemoLogin = (demoRole) => {
    const demoEmail = demoRole === 'agent' ? 'agent@swiftparcel.in' : 'customer@swiftparcel.in';
    const demoName = demoRole === 'agent' ? 'Delivery Agent' : 'Aarav Patel';

    login({
      customer: { name: demoName, email: demoEmail, role: demoRole },
      token: `demo-jwt-token-${demoRole}`,
      role: demoRole,
    });

    navigate(demoRole === 'agent' ? '/agent' : '/my-parcels');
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

          <div className="form-group">
            <label htmlFor="login-role">Role</label>
            <select
              id="login-role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="agent">Delivery Agent</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Sign In
          </button>
        </form>

        <div className="divider">
          <span>Quick Demo Access</span>
        </div>

        <div className="button-row">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => handleDemoLogin('customer')}
          >
            Demo Customer
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => handleDemoLogin('agent')}
          >
            Demo Agent
          </button>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
