import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Plus, LogOut, User, CheckSquare } from 'lucide-react';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="app-header">
      <div className="container header-content">
        <Link to="/" className="logo">
          AuraCRM
        </Link>
        <nav className="nav-links">
          {user ? (
            <>
              <Link to="/" className={`nav-link ${isActive('/')}`}>
                Dashboard
              </Link>
              <Link to="/tasks" className={`nav-link ${isActive('/tasks')}`}>
                Tasks
              </Link>
              <Link to="/contacts/new" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                <Plus size={16} />
                Add Contact
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '15px', fontWeight: 500 }}>
                <User size={16} />
                <span>{user.username}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-text" style={{ padding: '8px 12px' }}>
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '14px' }}>
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
