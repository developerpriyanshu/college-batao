import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/Resetpassword ';
import Dashboard from './pages/Dashboard';
import CollegesList from './pages/colleges/CollegesList';
import CollegeForm from './pages/colleges/CollegeForm';
import PartnersList from './pages/partners/PartnersList';
import PartnerForm from './pages/partners/PartnerForm';
import LeadsList from './pages/leads/LeadList';
import MessagesList from './pages/messages/MessagesList';
import TestimonialsList from './pages/testimonials/TestimonialsList'; // ✅ NEW

const AdminLayout = ({ children }) => (
  <div className="flex min-h-screen bg-gray-50">
    <Sidebar />
    <div className="flex-1 ml-64 flex flex-col">
      {children}
    </div>
  </div>
);

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Protected routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/colleges" element={
          <ProtectedRoute><AdminLayout><CollegesList /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/colleges/new" element={
          <ProtectedRoute><AdminLayout><CollegeForm /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/colleges/:id/edit" element={
          <ProtectedRoute><AdminLayout><CollegeForm /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/partners" element={
          <ProtectedRoute><AdminLayout><PartnersList /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/partners/new" element={
          <ProtectedRoute><AdminLayout><PartnerForm /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/partners/:id/edit" element={
          <ProtectedRoute><AdminLayout><PartnerForm /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/leads" element={
          <ProtectedRoute><AdminLayout><LeadsList /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/messages" element={
          <ProtectedRoute><AdminLayout><MessagesList /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/testimonials" element={
          <ProtectedRoute><AdminLayout><TestimonialsList /></AdminLayout></ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
    <Toaster position="top-right" />
  </AuthProvider>
);

export default App;