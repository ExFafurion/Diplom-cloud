import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Интерцептор для добавления CSRF токена
api.interceptors.request.use((config) => {
  const csrfToken = getCookie('csrftoken');
  if (csrfToken) {
    config.headers['X-CSRFToken'] = csrfToken;
  }
  return config;
});

function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  logout: () => api.post('/auth/logout/'),
  getCurrentUser: () => api.get('/auth/me/'),
  getUsers: () => api.get('/auth/users/'),
  deleteUser: (userId) => api.delete(`/auth/users/${userId}/`),
  updateUser: (userId, data) => api.patch(`/auth/users/${userId}/`, data),
};

export const storageAPI = {
  getFiles: (userId = null) => {
    const url = userId ? `/storage/files/${userId}/` : '/storage/files/';
    return api.get(url);
  },
  uploadFile: (file, comment, userId = null) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('comment', comment || '');
    
    const url = userId ? `/storage/upload/${userId}/` : '/storage/upload/';
    return api.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  deleteFile: (fileId) => api.delete(`/storage/file/${fileId}/`),
  renameFile: (fileId, newName) => api.patch(`/storage/file/${fileId}/`, { new_name: newName }),
  updateComment: (fileId, comment) => api.patch(`/storage/file/${fileId}/`, { comment }),
  downloadFile: (fileId) => api.get(`/storage/download/${fileId}/`, { responseType: 'blob' }),
  getDownloadLink: (specialLink) => `/api/storage/link/${specialLink}/`,
};

export default api;