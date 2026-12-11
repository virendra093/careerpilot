import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';

// Public & Auth Pages
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import AboutPage from './pages/public/AboutPage.jsx';
import ContactPage from './pages/public/ContactPage.jsx';
import FeaturesPage from './pages/public/FeaturesPage.jsx';
import HomePage from './pages/public/HomePage.jsx';
import HowItWorksPage from './pages/public/HowItWorksPage.jsx';
import PricingPage from './pages/public/PricingPage.jsx';
import PrivacyPolicyPage from './pages/public/PrivacyPolicyPage.jsx';
import TermsPage from './pages/public/TermsPage.jsx';

// Authenticated Dashboard Pages
import AiAssistantPage from './pages/dashboard/AiAssistantPage.jsx';
import AnalyticsPage from './pages/dashboard/AnalyticsPage.jsx';
import ApplicationsPage from './pages/dashboard/ApplicationsPage.jsx';
import FollowUpsPage from './pages/dashboard/FollowUpsPage.jsx';
import InterviewsPage from './pages/dashboard/InterviewsPage.jsx';
import JobAnalyzerPage from './pages/dashboard/JobAnalyzerPage.jsx';
import JobsPage from './pages/dashboard/JobsPage.jsx';
import NotificationsPage from './pages/dashboard/NotificationsPage.jsx';
import OverviewPage from './pages/dashboard/OverviewPage.jsx';
import ProfilePage from './pages/dashboard/ProfilePage.jsx';
import ResumesPage from './pages/dashboard/ResumesPage.jsx';
import SavedJobsPage from './pages/dashboard/SavedJobsPage.jsx';
import SettingsPage from './pages/dashboard/SettingsPage.jsx';
import SkillsPage from './pages/dashboard/SkillsPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Experience */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
          </Route>

          {/* Authenticated Candidate Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="skills" element={<SkillsPage />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="saved-jobs" element={<SavedJobsPage />} />
            <Route path="analyzer" element={<JobAnalyzerPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="resumes" element={<ResumesPage />} />
            <Route path="ai-assistant" element={<AiAssistantPage />} />
            <Route path="follow-ups" element={<FollowUpsPage />} />
            <Route path="interviews" element={<InterviewsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
