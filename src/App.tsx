import { lazy, Suspense, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { EmergencyContactsSetupModal } from './components/EmergencyContactsSetupModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { JeevanVoiceOrb } from './components/JeevanVoiceOrb';
import { OfflineAndUpdateBanner } from './components/OfflineIndicator';
import { AppProvider, useApp } from './context/AppContext';
import { EmergencySOSPage } from './pages/EmergencySOSPage';
import { LandingPage } from './pages/LandingPage';

// Route-based code splitting for fast low-end Android initial load.
// EmergencySOSPage & LandingPage remain eager so critical actions never delay.
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const AIDoctorPage = lazy(() => import('./pages/AIDoctorPage').then((m) => ({ default: m.AIDoctorPage })));
const MedicalScannerPage = lazy(() => import('./pages/MedicalScannerPage').then((m) => ({ default: m.MedicalScannerPage })));
const HospitalFinderPage = lazy(() => import('./pages/HospitalFinderPage').then((m) => ({ default: m.HospitalFinderPage })));
const BloodBankFinderPage = lazy(() => import('./pages/BloodBankFinderPage').then((m) => ({ default: m.BloodBankFinderPage })));
const DoctorFinderPage = lazy(() => import('./pages/DoctorFinderPage').then((m) => ({ default: m.DoctorFinderPage })));
const DiagnosticsFinderPage = lazy(() => import('./pages/DiagnosticsFinderPage').then((m) => ({ default: m.DiagnosticsFinderPage })));
const SkinAnalyzerPage = lazy(() => import('./pages/SkinAnalyzerPage').then((m) => ({ default: m.SkinAnalyzerPage })));
const HealthLockerPage = lazy(() => import('./pages/HealthLockerPage').then((m) => ({ default: m.HealthLockerPage })));
const FamilyProtectionPage = lazy(() => import('./pages/FamilyProtectionPage').then((m) => ({ default: m.FamilyProtectionPage })));
const HealthcareMapPage = lazy(() => import('./pages/HealthcareMapPage').then((m) => ({ default: m.HealthcareMapPage })));
const HistoryNotificationsPage = lazy(() => import('./pages/HistoryNotificationsPage').then((m) => ({ default: m.HistoryNotificationsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));

function PageSkeleton() {
  return (
    <div className="space-y-4 py-4" aria-busy="true" aria-label="Loading screen">
      <div className="h-8 w-56 rounded-xl skeleton-shimmer" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="h-24 rounded-2xl skeleton-shimmer" />
        <div className="h-24 rounded-2xl skeleton-shimmer" />
        <div className="h-24 rounded-2xl skeleton-shimmer" />
        <div className="h-24 rounded-2xl skeleton-shimmer" />
      </div>
      <div className="h-56 rounded-2xl skeleton-shimmer" />
    </div>
  );
}

function AppContent() {
  const { route, toast, announcement, contacts, isDemoMode, authReady } = useApp();
  const [showEmergencySetup, setShowEmergencySetup] = useState(false);

  useEffect(() => {
    if (!authReady || isDemoMode || route === 'landing' || route === 'auth') return;
    if (contacts.length > 0) {
      setShowEmergencySetup(false);
      return;
    }
    try {
      if (!sessionStorage.getItem('hr_sos_setup_skipped')) {
        setShowEmergencySetup(true);
      }
    } catch {
      setShowEmergencySetup(true);
    }
  }, [authReady, isDemoMode, route, contacts.length]);

  const renderPage = () => {
    switch (route) {
      case 'landing':
        return <LandingPage />;
      case 'auth':
        return <AuthPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'sos':
        return <EmergencySOSPage />;
      case 'ai-doctor':
        return <AIDoctorPage />;
      case 'scanner':
        return <MedicalScannerPage />;
      case 'hospitals':
        return <HospitalFinderPage />;
      case 'blood-bank':
        return <BloodBankFinderPage />;
      case 'doctors':
        return <DoctorFinderPage />;
      case 'diagnostics':
        return <DiagnosticsFinderPage />;
      case 'skin-analyzer':
        return <SkinAnalyzerPage />;
      case 'health-locker':
        return <HealthLockerPage />;
      case 'family':
        return <FamilyProtectionPage />;
      case 'map':
        return <HealthcareMapPage />;
      case 'history':
        return <HistoryNotificationsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Global screen-reader live announcer */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* PWA offline state & service worker update banner (hidden on pure landing screen) */}
      {route !== 'landing' && <OfflineAndUpdateBanner />}

      <Suspense fallback={<PageSkeleton />}>
        {route === 'landing' || route === 'auth' ? (
          <div id="main-content" tabIndex={-1} className="outline-none">
            {renderPage()}
          </div>
        ) : (
          <AppShell>{renderPage()}</AppShell>
        )}
      </Suspense>

      {/* Persistent floating 3D Animated AI Flame Orb (hidden on pure landing screen) */}
      {route !== 'landing' && <JeevanVoiceOrb />}

      {/* Startup prompt asking user for 5 Emergency SOS numbers */}
      <EmergencyContactsSetupModal
        open={showEmergencySetup}
        onClose={() => setShowEmergencySetup(false)}
      />

      {/* Subtle Toast Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[154px] left-1/2 -translate-x-1/2 md:left-6 md:translate-x-0 md:bottom-6 z-50 px-4 py-2.5 rounded-xl bg-[#161112] text-white text-xs font-medium shadow-xl max-w-[90vw]"
        >
          {toast}
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
