import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/authSlice';

function Header() {
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  return (
    <header style={{
      backgroundColor: '#2c3e50',
      color: 'white',
      padding: '15px 0',
      marginBottom: '20px'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h1 style={{ margin: 0 }}>
          <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
            My Cloud
          </Link>
        </h1>
        
        <nav>
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn btn-primary" style={{ marginRight: '10px' }}>
                Вход
              </Link>
              <Link to="/register" className="btn btn-success">
                Регистрация
              </Link>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span>{user?.username}</span>
              {user?.is_admin && (
                <Link to="/admin" className="btn btn-primary">
                  Управление пользователями
                </Link>
              )}
              <Link to="/storage" className="btn btn-primary">
                Мое хранилище
              </Link>
              <button onClick={handleLogout} className="btn btn-danger">
                Выход
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;