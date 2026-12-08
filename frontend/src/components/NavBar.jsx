import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Package, PlusCircle, Boxes, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Full-width top navigation bar with Lucide icons and role-aware React Router Links.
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
          <span className="brand-badge" aria-hidden="true">
            <Package size={18} strokeWidth={2.2} />
          </span>
          <span>SwiftParcel</span>
        </Link>

        {token && (
          <nav className="navbar-links" aria-label="Primary Navigation">
            {role === 'agent' ? (
              <Link to="/agent" className={isActive('/agent')}>
                <ShieldCheck size={16} />
                <span>Agent Panel</span>
              </Link>
            ) : (
              <>
                <Link to="/book" className={isActive('/book')}>
                  <PlusCircle size={16} />
                  <span>Book Parcel</span>
                </Link>
                <Link to="/my-parcels" className={isActive('/my-parcels')}>
                  <Boxes size={16} />
                  <span>My Parcels</span>
                </Link>
              </>
            )}
          </nav>
        )}

        <div className="navbar-actions">
          {token ? (
            <>
              <span className="user-badge">
                {customer?.name || 'User'} <span className="role-chip">{role}</span>
              </span>
              <button style={{border: "1.5px solid rgba(239, 68, 68, 0.35)",background:"rgba(239, 68, 68, 0.1)",color:"#ef4444"
              }} type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                <LogOut size={14} />
                <span>Logout</span>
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
