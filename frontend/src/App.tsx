import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DashboardLayout } from './components/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProfilePage } from './pages/ProfilePage';
import { ResumeBuilderPage } from './pages/ResumeBuilderPage';
import { JobFinderPage } from './pages/JobFinderPage';
import { FreelanceMarketplacePage } from './pages/FreelanceMarketplacePage';
import { TalentFinderPage } from './pages/TalentFinderPage';
import { SkillGapPage } from './pages/SkillGapPage';
import { SavedOpportunitiesPage } from './pages/SavedOpportunitiesPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { GeniffyMemoryPage } from './pages/GeniffyMemoryPage';
import { SettingsPage } from './pages/SettingsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/auth?mode=login" replace />;
  }
  return <DashboardLayout>{children}</DashboardLayout>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><OverviewPage /></ProtectedRoute>} />
          <Route path="/dashboard/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/dashboard/resume" element={<ProtectedRoute><ResumeBuilderPage /></ProtectedRoute>} />
          <Route path="/dashboard/jobs" element={<ProtectedRoute><JobFinderPage /></ProtectedRoute>} />
          <Route path="/dashboard/freelance" element={<ProtectedRoute><FreelanceMarketplacePage /></ProtectedRoute>} />
          <Route path="/dashboard/talent-finder" element={<ProtectedRoute><TalentFinderPage /></ProtectedRoute>} />
          <Route path="/dashboard/skill-gap" element={<ProtectedRoute><SkillGapPage /></ProtectedRoute>} />
          <Route path="/dashboard/saved" element={<ProtectedRoute><SavedOpportunitiesPage /></ProtectedRoute>} />
          <Route path="/dashboard/applications" element={<ProtectedRoute><ApplicationsPage /></ProtectedRoute>} />
          <Route path="/dashboard/memory" element={<ProtectedRoute><GeniffyMemoryPage /></ProtectedRoute>} />
          <Route path="/dashboard/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
