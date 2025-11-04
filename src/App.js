// src/App.js
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import PatientList from './components/PatientsList';
import PatientDetails from './components/PatientDetails';
import LoginPage from './components/LoginPage';

export const AuthContext = React.createContext(null);

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = React.useContext(AuthContext);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const login = () => setIsAuthenticated(true);
  const logout = () => setIsAuthenticated(false);
  const authValue = { isAuthenticated, login, logout };

  return (
    <AuthContext.Provider value={authValue}>
      <BrowserRouter>
        <div className="app-container">
          <h1>🏥 Health Dashboard</h1>
          <nav className="nav-bar">
            <div>
              <Link to="/">Dashboard</Link>
              <Link to="/patients">Patients</Link>
            </div>
            {isAuthenticated ? (
              <button onClick={logout} className="btn-secondary">Logout</button>
            ) : (
              <Link to="/login">Login</Link>
            )}
          </nav>
          
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/patients" element={<PrivateRoute><PatientList /></PrivateRoute>} />
            <Route path="/patients/:id" element={<PrivateRoute><PatientDetails /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthContext.Provider>
  );
};

export default App;