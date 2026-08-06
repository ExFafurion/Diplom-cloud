import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await authAPI.getUsers();
      setUsers(response.data);
    } catch (err) {
      setError('Ошибка при загрузке пользователей');
      console.error('Load users error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (window.confirm(`Вы уверены, что хотите удалить пользователя "${username}"?`)) {
      try {
        await authAPI.deleteUser(userId);
        setMessage(`Пользователь "${username}" успешно удален`);
        setTimeout(() => setMessage(''), 3000);
        loadUsers();
      } catch (err) {
        setError(`Ошибка при удалении пользователя "${username}"`);
        setTimeout(() => setError(''), 3000);
      }
    }
  };

  const handleToggleAdmin = async (userId, username, currentStatus) => {
    const newStatus = !currentStatus;
    const action = newStatus ? 'сделать администратором' : 'снять права администратора';
    
    if (window.confirm(`Вы уверены, что хотите ${action} пользователя "${username}"?`)) {
      try {
        await authAPI.updateUser(userId, { is_admin: newStatus });
        setMessage(`Права пользователя "${username}" успешно изменены`);
        setTimeout(() => setMessage(''), 3000);
        loadUsers();
      } catch (err) {
        setError(`Ошибка при изменении прав пользователя "${username}"`);
        setTimeout(() => setError(''), 3000);
      }
    }
  };

  const handleViewStorage = (userId) => {
    navigate(`/storage?user=${userId}`);
  };

  // Функция для подсчета размера файлов (в реальном приложении нужно получать с сервера)
  const getFileInfo = async (userId) => {
    try {
      const response = await authAPI.getFiles(userId);
      const files = response.data;
      const totalSize = files.reduce((acc, file) => acc + file.size, 0);
      return {
        count: files.length,
        size: totalSize
      };
    } catch (err) {
      return { count: 0, size: 0 };
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div>
      <h2>Управление пользователями</h2>
      
      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}
      
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}
      
      {loading ? (
        <div className="card">
          <p>Загрузка пользователей...</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Логин</th>
                  <th>Email</th>
                  <th>Имя</th>
                  <th>Фамилия</th>
                  <th>Администратор</th>
                  <th>Хранилище</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.first_name}</td>
                    <td>{user.last_name}</td>
                    <td>
                      <span style={{
                        color: user.is_admin ? 'green' : 'gray',
                        fontWeight: 'bold'
                      }}>
                        {user.is_admin ? 'Да' : 'Нет'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleViewStorage(user.id)}
                        style={{ padding: '4px 8px', fontSize: '12px' }}
                      >
                        📁 Хранилище
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleToggleAdmin(user.id, user.username, user.is_admin)}
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                          title={user.is_admin ? 'Снять права администратора' : 'Сделать администратором'}
                        >
                          {user.is_admin ? '👑 Снять' : '👤 Назначить'}
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDeleteUser(user.id, user.username)}
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                          disabled={user.is_superuser}
                          title={user.is_superuser ? 'Нельзя удалить суперпользователя' : 'Удалить пользователя'}
                        >
                          🗑 Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserList;