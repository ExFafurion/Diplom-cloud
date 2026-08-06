import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, clearError } from '../../store/authSlice';

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    password_confirm: '',
  });
  const [formErrors, setFormErrors] = useState({});
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.auth);

  const validateForm = () => {
    const errors = {};
    
    if (!formData.username) {
      errors.username = 'Введите логин';
    } else if (!/^[a-zA-Z][a-zA-Z0-9]{3,19}$/.test(formData.username)) {
      errors.username = 'Логин должен содержать только латинские буквы и цифры, начинаться с буквы и иметь длину от 4 до 20 символов';
    }
    
    if (!formData.email) {
      errors.email = 'Введите email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Введите корректный email';
    }
    
    if (!formData.first_name) {
      errors.first_name = 'Введите имя';
    }
    
    if (!formData.last_name) {
      errors.last_name = 'Введите фамилию';
    }
    
    if (!formData.password) {
      errors.password = 'Введите пароль';
    } else if (formData.password.length < 6) {
      errors.password = 'Пароль должен содержать не менее 6 символов';
    }
    
    if (!formData.password_confirm) {
      errors.password_confirm = 'Подтвердите пароль';
    } else if (formData.password !== formData.password_confirm) {
      errors.password_confirm = 'Пароли не совпадают';
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    dispatch(clearError());
    try {
      await dispatch(register(formData)).unwrap();
      navigate('/storage');
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
    <div className="card" style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h2>Регистрация</h2>
      
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Логин:*</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
          />
          {formErrors.username && (
            <span style={{ color: 'red', fontSize: '12px' }}>{formErrors.username}</span>
          )}
        </div>
        
        <div className="form-group">
          <label>Email:*</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />
          {formErrors.email && (
            <span style={{ color: 'red', fontSize: '12px' }}>{formErrors.email}</span>
          )}
        </div>
        
        <div className="form-group">
          <label>Имя:*</label>
          <input
            type="text"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
          />
          {formErrors.first_name && (
            <span style={{ color: 'red', fontSize: '12px' }}>{formErrors.first_name}</span>
          )}
        </div>
        
        <div className="form-group">
          <label>Фамилия:*</label>
          <input
            type="text"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
          />
          {formErrors.last_name && (
            <span style={{ color: 'red', fontSize: '12px' }}>{formErrors.last_name}</span>
          )}
        </div>
        
        <div className="form-group">
          <label>Пароль:*</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
          />
          {formErrors.password && (
            <span style={{ color: 'red', fontSize: '12px' }}>{formErrors.password}</span>
          )}
        </div>
        
        <div className="form-group">
          <label>Подтверждение пароля:*</label>
          <input
            type="password"
            name="password_confirm"
            value={formData.password_confirm}
            onChange={handleChange}
          />
          {formErrors.password_confirm && (
            <span style={{ color: 'red', fontSize: '12px' }}>{formErrors.password_confirm}</span>
          )}
        </div>
        
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>
        
        <p style={{ marginTop: '15px' }}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;