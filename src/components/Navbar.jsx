import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, Home, LayoutGrid, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <Heart size={22} fill="currentColor" />
          DonationConnect
        </Link>
        <div className="navbar-links">
          <Link to="/" className={isActive('/')}><Home size={15} /> Home</Link>
          <Link to="/campaigns" className={isActive('/campaigns')}><LayoutGrid size={15} /> Campaigns</Link>
          {user ? (
            <div className="navbar-user">
              <Link to="/dashboard" className={isActive('/dashboard')}>
                <span className="user-badge"><User size={14} /> {user.name}</span>
              </Link>
              <button className="btn-logout" onClick={handleLogout}><LogOut size={14} /> Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/signup" className="btn-nav-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
