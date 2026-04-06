import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleTheme = () => {
    document.body.classList.toggle('light-mode');
  };

  return (
    <nav className="navbar container">
      <Link to="/" className="navbar-brand">ImtihanSaathi</Link>
      <div className="navbar-links">
        <button onClick={toggleTheme} className="btn btn-outline" style={{padding: '0.5rem 1rem'}}>🌓</button>
        {user ? (
          <>
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Hello, {user.name}</span>
            <Link to="/dashboard" className="btn btn-outline">Dashboard</Link>
            {user.role === 'admin' && <Link to="/admin" className="btn btn-outline">Admin Panel</Link>}
            <button onClick={handleLogout} className="btn btn-primary">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">Login</Link>
            <Link to="/register" className="btn btn-primary">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
