import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Top navigation bar using React Router Links for client-side navigation without page reloads.
 */
function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon" aria-hidden="true">📦</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar-links" aria-label="Primary Navigation">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Login
            </Link>
          )}
          {token && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={isActive('/my-parcels')}>
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className={isActive('/agent')}>
                  Agent Panel
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="navbar-actions">
          {token ? (
            <>
              <span className="user-badge">
                {customer?.name || 'User'} <span className="role-chip">{role}</span>
              </span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="guest-note">Regional Courier Platform</span>
          )}
        </div>
      </div>
    </header>
  );
}

export default NavBar;
