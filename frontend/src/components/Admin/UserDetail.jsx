import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { storageAPI } from '../../services/api';

function UserDetail() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const userResponse = await authAPI.getUser(userId);
      setUser(userResponse.data);
      const filesResponse = await storageAPI.getFiles(userId);
      setFiles(filesResponse.data);
    } catch (err) {
      setError('Ошибка при загрузке данных пользователя');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card">Загрузка...</div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  if (!user) {
    return <div className="alert alert-error">Пользователь не найден</div>;
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div>
      <h2>Информация о пользователе</h2>
      <div className="card">
        <p><strong>Логин:</strong> {user.username}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Имя:</strong> {user.first_name} {user.last_name}</p>
        <p><strong>Администратор:</strong> {user.is_admin ? 'Да' : 'Нет'}</p>
        <p><strong>Хранилище:</strong> {user.storage_path}</p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>
          Назад
        </button>
      </div>

      <h3>Файлы пользователя</h3>
      {files.length === 0 ? (
        <div className="card">У пользователя нет файлов</div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Имя файла</th>
                <th>Размер</th>
                <th>Дата загрузки</th>
                <th>Комментарий</th>
              </tr>
            </thead>
            <tbody>
              {files.map(file => (
                <tr key={file.id}>
                  <td>{file.original_name}</td>
                  <td>{formatFileSize(file.size)}</td>
                  <td>{new Date(file.upload_date).toLocaleString('ru-RU')}</td>
                  <td>{file.comment || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default UserDetail;