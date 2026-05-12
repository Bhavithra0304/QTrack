import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/public/Home';
import Login from './pages/public/Login';
import Register from './pages/public/Register';

import UserDashboard from './pages/user/UserDashboard';
import GenerateToken from './pages/user/GenerateToken';
import QueueTracker from './pages/user/QueueTracker';
import MyTokens from './pages/user/MyTokens';

import StaffDashboard from './pages/staff/StaffDashboard';
import QueueControl from './pages/staff/QueueControl';

import AdminDashboard from './pages/admin/AdminDashboard';
import Organizations from './pages/admin/Organizations';
import Departments from './pages/admin/Departments';
import Counters from './pages/admin/Counters';
import Users from './pages/admin/Users';
import Analytics from './pages/admin/Analytics';

import './App.css';

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'staff' ? '/staff' : '/dashboard'} /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

        {/* User */}
        <Route path="/dashboard" element={<ProtectedRoute roles={['user']}><UserDashboard /></ProtectedRoute>} />
        <Route path="/generate-token" element={<ProtectedRoute roles={['user']}><GenerateToken /></ProtectedRoute>} />
        <Route path="/track/:id" element={<ProtectedRoute roles={['user']}><QueueTracker /></ProtectedRoute>} />
        <Route path="/my-tokens" element={<ProtectedRoute roles={['user']}><MyTokens /></ProtectedRoute>} />

        {/* Staff */}
        <Route path="/staff" element={<ProtectedRoute roles={['staff']}><StaffDashboard /></ProtectedRoute>} />
        <Route path="/staff/queue-control" element={<ProtectedRoute roles={['staff']}><QueueControl /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/organizations" element={<ProtectedRoute roles={['admin']}><Organizations /></ProtectedRoute>} />
        <Route path="/admin/departments" element={<ProtectedRoute roles={['admin']}><Departments /></ProtectedRoute>} />
        <Route path="/admin/counters" element={<ProtectedRoute roles={['admin']}><Counters /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute roles={['admin']}><Analytics /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
