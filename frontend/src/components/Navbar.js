import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: 'white',
      padding: '15px 0',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      marginBottom: '30px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#333', fontSize: '24px', fontWeight: 'bold' }}>
          📚 Mini Library
        </Link>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Link to="/" style={{ textDecoration: 'none', color: '#666', padding: '8px 16px', borderRadius: '6px', transition: 'background 0.3s' }}>
            Browse Books
          </Link>
          <Link to="/my-books" style={{ textDecoration: 'none', color: '#666', padding: '8px 16px', borderRadius: '6px', transition: 'background 0.3s' }}>
            My Books
          </Link>
          {user.role === 'admin' && (
            <>
              <Link to="/dashboard" style={{ textDecoration: 'none', color: '#666', padding: '8px 16px', borderRadius: '6px', transition: 'background 0.3s' }}>
                Dashboard
              </Link>
              <Link to="/book-management" style={{ textDecoration: 'none', color: '#666', padding: '8px 16px', borderRadius: '6px', transition: 'background 0.3s' }}>
                Book Management
              </Link>
              <Link to="/reports" style={{ textDecoration: 'none', color: '#666', padding: '8px 16px', borderRadius: '6px', transition: 'background 0.3s' }}>
                📊 Reports
              </Link>
            </>
          )}
          
          <span style={{ color: '#333', fontWeight: '500' }}>
            Welcome, {user.username}
          </span>
          
          <button 
            onClick={handleLogout}
            style={{
              background: '#dc3545',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
