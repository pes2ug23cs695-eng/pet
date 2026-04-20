import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { PetsPage } from './pages/PetsPage';
import { PetDetailsPage } from './pages/PetDetailsPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdoptionStatus } from './pages/AdoptionStatus';
import { MeetingsPage } from './pages/MeetingsPage';
import { DonationPage } from './pages/DonationPage';
import { VolunteerDashboard } from './pages/VolunteerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { StaffPanel } from './pages/StaffPanel';
import { VetPanel } from './pages/VetPanel';
import { NotificationsPage } from './pages/NotificationsPage';

export default function App() {
  return (
    <div className="min-h-screen bg-app">
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/pets" element={<PetsPage />} />
        <Route path="/pets/:id" element={<PetDetailsPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-applications"
          element={
            <ProtectedRoute allowedRoles={['adopter']}>
              <AdoptionStatus />
            </ProtectedRoute>
          }
        />
        <Route
          path="/adoptions"
          element={
            <ProtectedRoute allowedRoles={['adopter']}>
              <AdoptionStatus />
            </ProtectedRoute>
          }
        />

        <Route
          path="/adopt/:id"
          element={
            <ProtectedRoute allowedRoles={['adopter']}>
              <PetDetailsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/meetings"
          element={
            <ProtectedRoute allowedRoles={['adopter']}>
              <MeetingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donations"
          element={
            <ProtectedRoute allowedRoles={['adopter']}>
              <DonationPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/volunteer/dashboard"
          element={
            <ProtectedRoute allowedRoles={['volunteer']}>
              <VolunteerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/volunteer"
          element={
            <ProtectedRoute allowedRoles={['volunteer']}>
              <VolunteerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/staff/panel"
          element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <StaffPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <StaffPanel />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vet/panel"
          element={
            <ProtectedRoute allowedRoles={['vet', 'admin']}>
              <VetPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vet"
          element={
            <ProtectedRoute allowedRoles={['vet', 'admin']}>
              <VetPanel />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
