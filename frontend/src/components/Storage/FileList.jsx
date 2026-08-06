import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchFiles, uploadFile, deleteFile, renameFile } from '../../store/storageSlice';
import FileUpload from './FileUpload';
import { storageAPI } from '../../services/api';

function FileList() {
  const dispatch = useDispatch();
  const { files, loading, error } = useSelector(state => state.storage);
  const { user } = useSelector(state => state.auth);
  const [searchParams] = useSearchParams();
  const [editingFile, setEditingFile] = useState(null);
  const [newName, setNewName] = useState('');
  const [editingComment, setEditingComment] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [message, setMessage] = useState('');

  const userId = searchParams.get('user');

  useEffect(() => {
    dispatch(fetchFiles(userId ? parseInt(userId) : null));
  }, [dispatch, userId]);

  const handleDelete = async (fileId, fileName) => {
    if (window.confirm(`Вы уверены, что хотите удалить файл "${fileName}"?`)) {
      try {
        await dispatch(deleteFile(fileId)).unwrap();
        setMessage(`Файл "${fileName}" успешно удален`);
        setTimeout(() => setMessage(''), 3000);
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  const handleRename = async (fileId) => {
    if (newName.trim()) {
      try {
        await dispatch(renameFile({ fileId, newName: newName.trim() })).unwrap();
        setEditingFile(null);
        setNewName('');
        setMessage('Файл успешно переименован');
        setTimeout(() => setMessage(''), 3000);
      } catch (err) {
        console.error('Rename failed:', err);
      }
    }
  };

  const handleUpdateComment = async (fileId) => {
    try {
      await storageAPI.updateComment(fileId, newComment);
      dispatch(fetchFiles(userId ? parseInt(userId) : null));
      setEditingComment(null);
      setNewComment('');
      setMessage('Комментарий обновлен');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Update comment failed:', err);
    }
  };

  const handleDownload = async (fileId, fileName) => {
    try {
      const response = await storageAPI.downloadFile(fileId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      // Обновляем список файлов после скачивания
      dispatch(fetchFiles(userId ? parseInt(userId) : null));
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  const copyToClipboard = (text) => {
  // Сначала пробуем современный API (работает на HTTPS/localhost)
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      setMessage('Ссылка скопирована в буфер обмена');
      setTimeout(() => setMessage(''), 3000);
    }).catch(err => {
      console.error('Clipboard error:', err);
      fallbackCopy(text);
    });
  } else {
    // Fallback для HTTP: создаём временный textarea
    fallbackCopy(text);
  }
};

const fallbackCopy = (text) => {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-9999px';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    setMessage('Ссылка скопирована в буфер обмена');
    setTimeout(() => setMessage(''), 3000);
  } catch (err) {
    setMessage('Не удалось скопировать ссылку');
    setTimeout(() => setMessage(''), 3000);
  }
  document.body.removeChild(textArea);
};

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Никогда';
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU');
  };

  return (
    <div>
      <h2>
        {userId ? 'Файловое хранилище пользователя' : 'Мое файловое хранилище'}
      </h2>
      
      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}
      
      <FileUpload userId={userId} />
      
      {loading ? (
        <div className="card">
          <p>Загрузка файлов...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">
          Ошибка загрузки файлов: {error}
        </div>
      ) : (
        <div className="card">
          {files.length === 0 ? (
            <p>У вас пока нет загруженных файлов</p>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Имя файла</th>
                    <th>Комментарий</th>
                    <th>Размер</th>
                    <th>Дата загрузки</th>
                    <th>Последнее скачивание</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {files.map(file => (
                    <tr key={file.id}>
                      <td>
                        {editingFile === file.id ? (
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <input
                              type="text"
                              value={newName}
                              onChange={(e) => setNewName(e.target.value)}
                              style={{ width: '150px' }}
                            />
                            <button 
                              className="btn btn-success" 
                              onClick={() => handleRename(file.id)}
                              style={{ padding: '4px 8px', fontSize: '12px' }}
                            >
                              OK
                            </button>
                            <button 
                              className="btn btn-danger" 
                              onClick={() => setEditingFile(null)}
                              style={{ padding: '4px 8px', fontSize: '12px' }}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span>{file.original_name}</span>
                        )}
                      </td>
                      <td>
                        {editingComment === file.id ? (
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <input
                              type="text"
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              style={{ width: '120px' }}
                            />
                            <button 
                              className="btn btn-success" 
                              onClick={() => handleUpdateComment(file.id)}
                              style={{ padding: '4px 8px', fontSize: '12px' }}
                            >
                              OK
                            </button>
                            <button 
                              className="btn btn-danger" 
                              onClick={() => setEditingComment(null)}
                              style={{ padding: '4px 8px', fontSize: '12px' }}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span 
                            onClick={() => {
                              setEditingComment(file.id);
                              setNewComment(file.comment || '');
                            }}
                            style={{ cursor: 'pointer' }}
                            title="Нажмите для редактирования"
                          >
                            {file.comment || 'Нет комментария'}
                          </span>
                        )}
                      </td>
                      <td>{formatFileSize(file.size)}</td>
                      <td>{formatDate(file.upload_date)}</td>
                      <td>{formatDate(file.last_download_date)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                          <button
                            className="btn btn-primary"
                            onClick={() => handleDownload(file.id, file.original_name)}
                            style={{ padding: '4px 8px', fontSize: '12px' }}
                            title="Скачать файл"
                          >
                            ⬇
                          </button>
                          <button
                            className="btn btn-primary"
                            onClick={() => copyToClipboard(
                              `${window.location.origin}/api/storage/link/${file.special_link}/`
                            )}
                            style={{ padding: '4px 8px', fontSize: '12px' }}
                            title="Копировать ссылку"
                          >
                            🔗
                          </button>
                          <button
                            className="btn btn-primary"
                            onClick={() => {
                              setEditingFile(file.id);
                              setNewName(file.original_name);
                            }}
                            style={{ padding: '4px 8px', fontSize: '12px' }}
                            title="Переименовать"
                          >
                            ✏️
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleDelete(file.id, file.original_name)}
                            style={{ padding: '4px 8px', fontSize: '12px' }}
                            title="Удалить"
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default FileList;