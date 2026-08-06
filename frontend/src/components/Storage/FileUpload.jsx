import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { uploadFile, fetchFiles } from '../../store/storageSlice';

function FileUpload({ userId }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [comment, setComment] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const dispatch = useDispatch();
  const { loading } = useSelector(state => state.storage);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    setError('');
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Выберите файл для загрузки');
      return;
    }

    setUploading(true);
    setError('');

    try {
      await dispatch(uploadFile({
        file: selectedFile,
        comment: comment,
        userId: userId ? parseInt(userId) : null
      })).unwrap();
      
      // Очищаем форму
      setSelectedFile(null);
      setComment('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
    } catch (err) {
      setError('Ошибка при загрузке файла: ' + (err.message || 'Неизвестная ошибка'));
    } finally {
      setUploading(false);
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
    <div className="card">
      <h3>Загрузить новый файл</h3>
      
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}
      
      <div className="form-group">
        <label>Выберите файл:</label>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'block', marginTop: '5px' }}
        />
        {selectedFile && (
          <div style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>
            Выбран файл: {selectedFile.name} ({formatFileSize(selectedFile.size)})
          </div>
        )}
      </div>
      
      <div className="form-group">
        <label>Комментарий (необязательно):</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows="2"
          placeholder="Добавьте комментарий к файлу"
        />
      </div>
      
      <button
        className="btn btn-primary"
        onClick={handleUpload}
        disabled={!selectedFile || uploading}
      >
        {uploading ? 'Загрузка...' : 'Загрузить файл'}
      </button>
    </div>
  );
}

export default FileUpload;