import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import Analytics from './pages/Analytics';
import Departments from './pages/Departments';
import Faculty from './pages/Faculty';
import Profile from './pages/Profile';
import Setup from './pages/Setup';
import RegistrarDashboard from './pages/RegistrarDashboard';
import CashierDashboard from './pages/CashierDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import AccountingDashboard from './pages/AccountingDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#22c55e',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="reports" element={<Reports />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="departments" element={<Departments />} />
              <Route path="faculty" element={<Faculty />} />
              <Route path="profile" element={<Profile />} />
              <Route path="setup" element={<ProtectedRoute roles={['admin']}><Setup /></ProtectedRoute>} />
              <Route path="registrar-dashboard" element={<ProtectedRoute roles={['registrar']}><RegistrarDashboard /></ProtectedRoute>} />
              <Route path="cashier-dashboard" element={<ProtectedRoute roles={['cashier']}><CashierDashboard /></ProtectedRoute>} />
              <Route path="faculty-dashboard" element={<ProtectedRoute roles={['faculty']}><FacultyDashboard /></ProtectedRoute>} />
              <Route path="accounting-dashboard" element={<ProtectedRoute roles={['accounting']}><AccountingDashboard /></ProtectedRoute>} />
            </Route>
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App; 