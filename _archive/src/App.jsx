import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Auth Pages
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Register from './pages/auth/Register';

// Student Pages
import ResultCard from './pages/student/ResultCard';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminFaculties from './pages/admin/Faculties';
import AdminDepartments from './pages/admin/Departments';
import AdminCourses from './pages/admin/Courses';
import AdminSemesters from './pages/admin/Semesters';
import AdminResults from './pages/admin/Results';
import AdminReports from './pages/admin/Reports';
import AdminSettings from './pages/student/Settings';
import AdminGradeSettings from './pages/admin/GradeSettings';
import AdminPayments from './pages/admin/Payments';
import AdminAttendance from './pages/admin/Attendance';
import AdminSystemLock from './pages/admin/SystemLock';

// Public Verification Page
import VerifyTranscript from './pages/VerifyTranscript';
import CheckResults from './pages/CheckResults';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-transcript/:studentId" element={<VerifyTranscript />} />
            <Route path="/check-results" element={<CheckResults />} />

            {/* Student Route - Read-only Result Card, no sidebar */}
            <Route
              path="/student/result-card"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <ResultCard />
                </ProtectedRoute>
              }
            />

            {/* Admin & Manager Protected Routes - Full Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="faculties" element={<AdminFaculties />} />
              <Route path="departments" element={<AdminDepartments />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="semesters" element={<AdminSemesters />} />
              <Route path="results" element={<AdminResults />} />
              <Route path="payments" element={<AdminPayments />} />
              <Route path="attendance" element={<AdminAttendance />} />
              <Route
                path="system-lock"
                element={
                  <ProtectedRoute allowedRoles={['manager']}>
                    <AdminSystemLock />
                  </ProtectedRoute>
                }
              />
              <Route path="reports" element={<AdminReports />} />
              <Route path="grade-config" element={<AdminGradeSettings />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            {/* Default redirects */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
