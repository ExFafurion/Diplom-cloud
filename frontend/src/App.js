import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import store from './store';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import UserList from './components/Admin/UserList';
import UserDetail from './components/Admin/UserDetail';
import FileList from './components/Storage/FileList';
import { getCurrentUser } from './store/authSlice';
import './App.css';

function AppContent() {
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const dispatch = store.dispatch;

  useEffect(() => {
    dispatch(getCurrentUser());
  }, [dispatch]);

  return (
    <div className="App">
      <Header />
      <main className="container">
        <Routes>
          <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/storage" />} />
          <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/storage" />} />
          <Route 
            path="/admin/users/:userId"
            element={isAuthenticated && user?.is_admin ? <UserDetail /> : <Navigate to="/login" />} />
          <Route 
            path="/admin" 
            element={isAuthenticated && user?.is_admin ? <UserList /> : <Navigate to="/login" />} 
          />
          <Route
            path="/storage" 
            element={isAuthenticated ? <FileList /> : <Navigate to="/login" />} 
          />
          <Route path="/" element={<Navigate to="/storage" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Provider store={store}>
      <Router>
        <AppContent />
      </Router>
    </Provider>
  );
}

export default App;