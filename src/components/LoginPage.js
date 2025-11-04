// src/components/LoginPage.js
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App'; 

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    if (username === 'doctor' && password === 'password') {
      login();
      navigate('/', { replace: true });
    } else {
      setError('Invalid credentials. Use doctor/password.');
    }
  };

  return (
    <div className="form-container">
      <h2>👨‍⚕️ Doctor Login</h2>
      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="username">Username (doctor)</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password (password)</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="error-message" style={{ color: 'red', marginBottom: '15px' }}>{error}</p>}
        <button type="submit" className="btn-primary">
          Login
        </button>
      </form>
    </div>
  );
};

export default LoginPage;