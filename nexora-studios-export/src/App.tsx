import React, { Component, Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LoadingScreen } from './components/common/LoadingScreen';
import { Button } from './components/common/Button';
import {
  EnterIntroAnimation,
  PageFlipTransition,
  ParallaxGoldAura,
  ScrollProgressBar,
} from './components/common/MotionEffects';
import { AGENCY_NAME, WHATSAPP_DISPLAY, buildWhatsAppUrl } from './config/constants';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const ShowcasePage = lazy(() =>
  import('./pages/ShowcasePage').then((m) => ({ default: m.ShowcasePage }))
);
const ConsultationPage = lazy(() =>
  import('./pages/ConsultationPage').then((m) => ({ default: m.ConsultationPage }))
);
const ReviewsPage = lazy(() =>
  import('./pages/ReviewsPage').then((m) => ({ default: m.ReviewsPage }))
);
const TeamPage = lazy(() => import('./pages/TeamPage').then((m) => ({ default: m.TeamPage })));
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const BlogPage = lazy(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const AdminSetupPage = lazy(() =>
  import('./pages/AdminSetupPage').then((m) => ({ default: m.AdminSetupPage }))
);
const ClientDashboard = lazy(() =>
  import('./pages/dashboard/ClientDashboard').then((m) => ({ default: m.ClientDashboard }))
);
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

class AppErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMsg: string }
> {
  state = { hasError: false, errorMsg: '' };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 text-center bg-[#050505]">
          <div className="nx-card p-8 max-w-md space-y-4">
            <h1 className="font-display font-bold text-xl text-[#FFD970]">
              Something went wrong
            </h1>
            <p className="text-xs text-amber-100/70">{this.state.errorMsg}</p>
            <Button onClick={() => window.location.reload()}>Reload Page</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const NotFoundPage: React.FC = () => (
  <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
    <p className="font-mono text-sm text-[#FFD970]">ERROR 404</p>
    <h1 className="font-display font-bold text-4xl text-neutral-900 dark:text-amber-50">
      Sector Not Found
    </h1>
    <p className="text-sm text-neutral-600 dark:text-amber-100/65">
      The page you requested does not exist or has moved.
    </p>
    <Link to="/">
      <Button>Return to NEXORA Home</Button>
    </Link>
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const routeKey = location.pathname.split('/')[1] || 'home';

  return (
    <PageFlipTransition routeKey={routeKey}>
      <Suspense fallback={<LoadingScreen />}>
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/showcase" element={<ShowcasePage />} />
          <Route path="/consultation" element={<ConsultationPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/legal/privacy" element={<LegalPage docType="privacy" />} />
          <Route path="/legal/terms" element={<LegalPage docType="terms" />} />
          <Route path="/legal/cancellation" element={<LegalPage docType="cancellation" />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />
          <Route path="/forgot-password" element={<AuthPage />} />
          <Route path="/reset-password" element={<AuthPage />} />
          <Route path="/admin/setup" element={<AdminSetupPage />} />
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <ClientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </PageFlipTransition>
  );
};

export function App() {
  const floatingWaUrl = buildWhatsAppUrl(
    `Hello ${AGENCY_NAME}! I'm interested in building a custom game.`
  );

  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <EnterIntroAnimation />
              <ScrollProgressBar />
              <ParallaxGoldAura />
              <div className="min-h-screen flex flex-col">
                <Navbar />
                <main className="flex-1">
                  <AnimatedRoutes />
                </main>
                <Footer />
              </div>

              {/* Floating Direct WhatsApp Button */}
              <a
                href={floatingWaUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Chat on WhatsApp ${WHATSAPP_DISPLAY}`}
                title={`Chat on WhatsApp (${WHATSAPP_DISPLAY})`}
                className="fixed bottom-5 right-5 z-[70] inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#1F8A4C] hover:bg-[#25A25A] text-white font-bold text-xs shadow-[0_0_28px_rgba(34,197,94,0.5)] border border-[#FFD970]/60 transition-transform hover:scale-105"
              >
                <MessageCircle className="w-5 h-5" />
                <span className="hidden sm:inline">WhatsApp Us</span>
              </a>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
}

export default App;
