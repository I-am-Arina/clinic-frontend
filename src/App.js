import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/layout/Layout';

// Страницы
import LoginPage from './pages/auth/LoginPage';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import MySchedule from './pages/doctor/MySchedule';
import PatientManagement from './pages/doctor/PatientManagement';
import ReportsPage from './pages/doctor/ReportsPage';
import RegistrarDashboard from './pages/registrar/RegistrarDashboard';
import DoctorManagement from './pages/registrar/DoctorManagement';
import PatientManagementRegistrar from './pages/registrar/PatientManagement';
import ScheduleManagement from './pages/registrar/ScheduleManagement';
import ReportGeneration from './pages/registrar/ReportGeneration';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Публичные маршруты */}
          <Route path="/login" element={<LoginPage />} />

          {/* Защищенные маршруты для врача */}
          <Route path="/doctor" element={
            <ProtectedRoute allowedRoles={['DOCTOR']}>
              <Layout>
                <Routes>
                  <Route index element={<DoctorDashboard />} />
                  <Route path="schedule" element={<MySchedule />} />
                  <Route path="patients" element={<PatientManagement />} />
                  <Route path="reports" element={<ReportsPage />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          } />

          {/* Защищенные маршруты для регистратора */}
          <Route path="/registrar" element={
            <ProtectedRoute allowedRoles={['REGISTRAR']}>
              <Layout>
                <Routes>
                  <Route index element={<RegistrarDashboard />} />
                  <Route path="doctors" element={<DoctorManagement />} />
                  <Route path="patients" element={<PatientManagementRegistrar />} />
                  <Route path="schedules" element={<ScheduleManagement />} />
                  <Route path="reports" element={<ReportGeneration />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          } />

          {/* Перенаправление по умолчанию */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;