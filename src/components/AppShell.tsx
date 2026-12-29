import React, { useState } from 'react';
import {
  Accessibility,
  Activity,
  ArrowLeft,
  Bell,
  Building2,
  Droplets,
  FileScan,
  FolderLock,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  MessageSquareHeart,
  Mic,
  Microscope,
  RotateCcw,
  ScanEye,
  Settings,
  ShieldAlert,
  Stethoscope,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRouteTitle, getUI } from '../lib/i18n';
import type { AppRoute } from '../types/healthcare';
import { LanguagePicker } from './LanguagePicker';
import { PWAInstallButton } from './PWAInstallButton';

const MOBILE_BOTTOM_NAV: Array<{
  id: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isCenter?: boolean;
}> = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'ai-doctor', label: 'Doctor', icon: MessageSquareHeart },
  { id: 'sos', label: 'SOS', icon: ShieldAlert, isCenter: true },
  { id: 'hospitals', label: 'Hospitals', icon: Building2 },
  { id: 'health-locker', label: 'Locker', icon: FolderLock },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  landing: 'Home',
  auth: 'Account',
  dashboard: 'Healthcare Dashboard',
  sos: 'Smart Emergency SOS',
  'ai-doctor': 'AI Doctor',
  scanner: 'AI Medical Scanner',
  hospitals: 'Hospital Finder',
  'blood-bank': 'Blood Bank Finder',
  doctors: 'Doctor Finder',
  diagnostics: 'Diagnostic Test Finder',
  'skin-analyzer': 'AI Skin Analyzer',
  'health-locker': 'Digital Health Locker',
  profile: 'My Profile & Saved Vault',
  family: 'Family Protection',
  map: 'Interactive Healthcare Map',
  history: 'Emergency History & Notifications',
  settings: 'Preferences & Readiness',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    route,
    setRoute,
    goBack,
    canGoBack,
    accessibility,
    updateAccessibility,
    user,
    isGuestMode,
    isDemoMode,
    exitDemoMode,
    resetDemoData,
    logout,
    unreadCount,
    dataSyncError,
    profile,
    updateProfile,
    showToast,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const lang = profile.preferredLanguage;
  const ui = getUI(lang);

  const navGroups: Array<{
    label: string;
    items: Array<{ id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }>;
  }> = [
    {
      label: ui.coreCare,
      items: [
        { id: 'dashboard', label: ui.dashboard, icon: LayoutDashboard },
        { id: 'sos', label: ui.sos, icon: ShieldAlert },
        { id: 'ai-doctor', label: ui.aiDoctor, icon: MessageSquareHeart },
        { id: 'scanner', label: ui.scanner, icon: FileScan },
        { id: 'skin-analyzer', label: ui.skinAnalyzer, icon: ScanEye },
      ],
    },
    {
      label: ui.findBook,
      items: [
        { id: 'hospitals', label: ui.hospitals, icon: Building2 },
        { id: 'blood-bank', label: ui.bloodBank, icon: Droplets },
        { id: 'doctors', label: ui.doctors, icon: Stethoscope },
        { id: 'diagnostics', label: ui.diagnostics, icon: Microscope },
        { id: 'map', label: ui.map, icon: MapPin },
      ],
    },
    {
      label: ui.recordsSafety,
      items: [
        { id: 'profile', label: ui.profile, icon: UserRound },
        { id: 'health-locker', label: ui.healthLocker, icon: FolderLock },
        { id: 'family', label: ui.family, icon: Users },
        { id: 'history', label: ui.history, icon: Bell },
        { id: 'settings', label: ui.settings, icon: Settings },
      ],
    },
  ];

  const navigate = (target: AppRoute) => {
    setRoute(target);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-6 pb-5 border-b border-black/[0.06]">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="text-left focus:outline-none"
        >
          <span className="font-display text-lg font-bold tracking-tight text-[#161112] block whitespace-nowrap">
            HAMARA RAKSHAK
          </span>
          <span className="text-xs text-[#8f1622] font-medium block mt-0.5">
            हमारा रक्षक AI
          </span>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-2 text-[11px] font-medium text-[#756b6b] tracking-wide">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                const isSos = item.id === 'sos';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? isSos
                          ? 'bg-gradient-to-r from-[#b91c1c] to-[#6b0f1a] text-white shadow-sm'
                          : 'bg-red-50 text-[#8f1622]'
                        : isSos
                          ? 'text-[#b91c1c] hover:bg-red-50/70'
                          : 'text-[#3c3434] hover:bg-black/[0.04] hover:text-[#161112]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'history' && unreadCount > 0 && (
                      <span className="text-xs font-mono tabular-nums font-semibold text-[#b91c1c]">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-black/[0.06] space-y-2">
        <div className="text-xs text-[#5a5052] px-1">
          <div className="font-semibold text-[#161112] truncate">
            {isDemoMode
              ? 'Hackathon Demo Session'
              : user
                ? user.displayName || profile.displayName
                : 'Local Preview Mode'}
          </div>
          <div className="truncate text-[#756b6b]">
            {isDemoMode
              ? 'Simulated sandbox · isolated'
              : user
                ? `${user.email} · ${profile.role}`
                : 'Sign in to sync securely'}
          </div>
        </div>
        {isDemoMode ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetDemoData}
              className="flex-1 btn-glossy-white py-2 px-2 rounded-xl text-[11px]"
              title="Reset sample demo records"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={exitDemoMode}
              className="flex-1 btn-glossy-red py-2 px-2 rounded-xl text-[11px]"
            >
              Exit Demo
            </button>
          </div>
        ) : user ? (
          <button
            type="button"
            onClick={logout}
            className="w-full btn-glossy-white py-2 px-3 rounded-xl text-xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="w-full btn-glossy-red py-2 px-3 rounded-xl text-xs"
          >
            <LogIn className="w-3.5 h-3.5" />
            {isGuestMode ? ui.signIn : ui.profile}
          </button>
        )}
        <PWAInstallButton className="w-full" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#fcfbfa]">
      {/* Desktop Frosted Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col border-r border-black/[0.06] bg-white/82 backdrop-blur-xl sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[274px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-[#5a5052] hover:bg-black/[0.05]"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 border-b border-black/[0.06] bg-[#fcfbfa]/85 backdrop-blur-xl">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#161112] hover:bg-black/[0.05] shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            {canGoBack && (
              <button
                type="button"
                onClick={goBack}
                className="p-2 rounded-lg text-[#5a5052] hover:bg-black/[0.05] hover:text-[#161112] shrink-0"
                aria-label="Go back to previous page"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-2 min-w-0 text-sm">
              <Activity className="w-4 h-4 text-[#b91c1c] shrink-0 hidden sm:block" aria-hidden="true" />
              <span className="font-display font-semibold text-[#161112] truncate">
                {getRouteTitle(route, lang) || ROUTE_TITLES[route]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <LanguagePicker
              compact
              value={lang}
              onChange={(code) => {
                void updateProfile({ preferredLanguage: code });
              }}
            />
            {isDemoMode && (
              <span className="hidden xl:inline text-xs font-medium text-[#8f1622]">
                Hackathon Demo
              </span>
            )}
            <PWAInstallButton compact className="hidden lg:inline-flex" />
            <button
              type="button"
              onClick={() => navigate('profile')}
              className={`p-1.5 rounded-xl border transition-colors shrink-0 ${
                route === 'profile'
                  ? 'border-[#b91c1c] bg-red-50 text-[#b91c1c]'
                  : 'border-black/[0.1] bg-white text-[#4a4142] hover:border-red-200'
              }`}
              aria-label={ui.profile}
              title={ui.profile}
            >
              {user?.photoURL ? (
                <img src={user.photoURL} alt={ui.profile} referrerPolicy="no-referrer" className="w-5 h-5 rounded-lg object-cover" />
              ) : (
                <UserRound className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('hr:voice-start'));
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-red-200 bg-red-50/80 hover:bg-red-100 text-[#8f1622] text-xs font-semibold transition-colors shrink-0"
              aria-label="Start Voice Command"
              title="Speak a Voice Command (Alt+J)"
            >
              <Mic className="w-3.5 h-3.5 text-[#b91c1c]" aria-hidden="true" />
              <span className="hidden sm:inline">Voice</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !accessibility.handsFreeMode;
                updateAccessibility({ handsFreeMode: next });
                showToast(
                  next
                    ? 'Hands-Free Voice Mode enabled.'
                    : 'Hands-Free Voice Mode turned off.',
                );
              }}
              className={`p-2 rounded-xl border transition-colors shrink-0 ${
                accessibility.handsFreeMode
                  ? 'bg-[#b91c1c] text-white border-[#8f1622]'
                  : 'bg-white text-[#4a4142] border-black/[0.1] hover:border-red-200'
              }`}
              aria-label="Toggle Hands-Free Accessibility Mode"
              aria-pressed={accessibility.handsFreeMode}
              title="Hands-Free Accessibility Mode"
            >
              <Accessibility className="w-4 h-4" />
            </button>
            {route !== 'sos' && (
              <button
                type="button"
                onClick={() => navigate('sos')}
                className="btn-glossy-red px-3 sm:px-4 py-2 rounded-xl text-xs"
                aria-label="Open Emergency SOS"
              >
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                <span>SOS</span>
              </button>
            )}
          </div>
        </header>

        {isDemoMode && (
          <div className="px-4 sm:px-8 py-2 bg-[#6b0f1a] text-white text-xs flex flex-wrap items-center justify-between gap-2">
            <span>
              Isolated Hackathon Demo Mode active — sample records and SOS alerts are simulated and never affect live user data.
            </span>
            <button
              type="button"
              onClick={exitDemoMode}
              className="underline font-medium hover:text-red-100 whitespace-nowrap"
            >
              Exit Demo
            </button>
          </div>
        )}

        {dataSyncError && !isDemoMode && (
          <div className="px-4 sm:px-8 py-2.5 bg-red-50 border-b border-red-200 text-xs text-[#8f1622]">
            {dataSyncError}
          </div>
        )}

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 min-w-0 px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-44 md:pb-28 max-w-[1220px] w-full mx-auto page-enter outline-none"
        >
          {children}
        </main>
      </div>

      {/* Premium Mobile Frosted Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/88 backdrop-blur-2xl border-t border-black/[0.08] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-end justify-around"
        aria-label="Mobile quick navigation"
      >
        {MOBILE_BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          if (item.isCenter) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className="btn-glossy-red -mt-4 w-13 h-13 rounded-2xl flex-col gap-0.5 text-[10px] shadow-lg"
                aria-label="Emergency SOS"
              >
                <Icon className="w-5 h-5" />
                <span>SOS</span>
              </button>
            );
          }
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition-colors whitespace-nowrap ${
                active ? 'text-[#b91c1c]' : 'text-[#6c6264]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
