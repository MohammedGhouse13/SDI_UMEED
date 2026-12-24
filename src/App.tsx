import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/context/AuthContext';
import { DataProvider } from '@/context/DataContext';
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';

import { HomePage } from '@/pages/public/HomePage';
import {
  AboutPage,
  CareerGuidancePage,
  MentorshipPage,
  MissionVisionPage,
  PrivacyPolicyPage,
  TeamPage,
  TermsPage,
} from '@/pages/public/InfoPages';
import { CareerExplorerPage } from '@/pages/public/CareerExplorerPage';
import {
  ContactPage,
  EventsPage,
  ProgrammesPage,
  ResourcesPage,
} from '@/pages/public/ProgrammesEventsResourcesPages';
import {
  ForgotPasswordPage,
  LoginPage,
  PendingApprovalPage,
  RegisterPage,
  ResetPasswordPage,
} from '@/pages/public/AuthPages';

import { StudentDashboard } from '@/pages/portals/StudentDashboard';
import { CareerAssessmentPage } from '@/pages/student/CareerAssessmentPage';
import { MentorDashboard } from '@/pages/portals/MentorDashboard';
import { ParentDashboard, ProfessorDashboard } from '@/pages/portals/ParentProfessorDashboards';
import { BranchAdminDashboard } from '@/pages/portals/AdminDashboards';
import { SuperAdminCmsPage } from '@/pages/portals/SuperAdminCmsPage';
import { SuperAdminUsersPage } from '@/pages/portals/SuperAdminUsersPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <DataProvider>
          <BrowserRouter>
            <Routes>
              {/* 18 Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/mission-vision" element={<MissionVisionPage />} />
                <Route path="/programmes" element={<ProgrammesPage />} />
                <Route path="/career-guidance" element={<CareerGuidancePage />} />
                <Route path="/career-explorer" element={<CareerExplorerPage />} />
                <Route path="/mentorship" element={<MentorshipPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/resources" element={<ResourcesPage />} />
                <Route path="/team" element={<TeamPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/pending-approval" element={<PendingApprovalPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
              </Route>

              {/* 6 Role-Based Protected Portals + Full Website Editor */}
              <Route element={<DashboardLayout />}>
                <Route
                  path="/portal/student"
                  element={
                    <ProtectedRoute allowedRoles={['student', 'super_admin']}>
                      <StudentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portal/student/assessment"
                  element={
                    <ProtectedRoute allowedRoles={['student', 'mentor', 'admin', 'super_admin']}>
                      <CareerAssessmentPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portal/mentor"
                  element={
                    <ProtectedRoute allowedRoles={['mentor', 'super_admin']}>
                      <MentorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portal/professor"
                  element={
                    <ProtectedRoute allowedRoles={['professor', 'super_admin']}>
                      <ProfessorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portal/parent"
                  element={
                    <ProtectedRoute allowedRoles={['parent', 'super_admin']}>
                      <ParentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portal/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                      <BranchAdminDashboard isSuperAdmin={false} />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portal/super-admin"
                  element={
                    <ProtectedRoute allowedRoles={['super_admin']}>
                      <BranchAdminDashboard isSuperAdmin={true} />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portal/super-admin/editor"
                  element={
                    <ProtectedRoute allowedRoles={['super_admin']}>
                      <SuperAdminCmsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portal/super-admin/users"
                  element={
                    <ProtectedRoute allowedRoles={['super_admin']}>
                      <SuperAdminUsersPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
