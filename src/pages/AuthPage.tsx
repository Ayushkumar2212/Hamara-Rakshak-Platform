import { ArrowLeft, FlaskConical, LogIn, ShieldCheck, UserRound } from 'lucide-react';
import { DnaHelix3D } from '../components/DnaHelix3D';
import { MagneticButton } from '../components/MagneticButton';
import { useApp } from '../context/AppContext';

export function AuthPage() {
  const {
    user,
    isDemoMode,
    signInWithGoogle,
    enterGuestMode,
    enterDemoMode,
    exitDemoMode,
    logout,
    authError,
    setRoute,
    profile,
  } = useApp();

  return (
    <div className="min-h-screen bg-[#fcfbfa] flex flex-col lg:flex-row">
      {/* Left Visual Column */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-white border-r border-black/[0.06] flex-col justify-between p-12 overflow-hidden">
        <button
          type="button"
          onClick={() => setRoute('landing')}
          className="inline-flex items-center gap-2 text-sm text-[#5a5052] hover:text-[#161112] w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="h-[460px] relative my-6">
          <DnaHelix3D compact />
        </div>

        <div className="space-y-2 max-w-md">
          <div className="text-xs text-[#8f1622] font-medium">HAMARA RAKSHAK AI · हमारा रक्षक AI</div>
          <h2 className="font-display text-3xl font-bold text-[#161112]">
            Isolated security for real records and demo exploration.
          </h2>
          <p className="text-sm text-[#5a5052] leading-relaxed">
            Authenticated Google sessions enforce strict UID-scoped Firestore rules and immutable roles. The Hackathon Demo runs in its own sandbox with clearly labeled sample records.
          </p>
        </div>
      </div>

      {/* Right Action Column */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md liquid-glass rounded-[28px] p-8 sm:p-10 space-y-6">
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setRoute('landing')}
              className="inline-flex items-center gap-1.5 text-xs text-[#5a5052] hover:text-[#161112] mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </button>
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold text-[#161112]">
              {user ? 'Account Connected' : isDemoMode ? 'Hackathon Demo Active' : 'Sign in to Care Vault'}
            </h1>
            <p className="text-sm text-[#5a5052] mt-2 leading-relaxed">
              {user
                ? 'Your private health records are synced with your Google account.'
                : isDemoMode
                  ? 'You are exploring an isolated sandbox with simulated emergency alerts.'
                  : 'Choose real Google Sign-In for private Firestore persistence, or launch the isolated Hackathon Demo Login.'}
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-[#8f1622]">
              {authError}
            </div>
          )}

          {user ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-black/[0.03] border border-black/[0.06] flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-red-100 text-[#8f1622] flex items-center justify-center shrink-0">
                  <UserRound className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#161112] truncate">
                    {user.displayName || 'Authenticated User'}
                  </div>
                  <div className="text-xs text-[#5a5052] truncate">
                    {user.email} · role: {profile.role}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setRoute('dashboard')}
                className="btn-glossy-red w-full py-3.5 rounded-xl text-sm"
              >
                Continue to Dashboard
              </button>
              <button
                type="button"
                onClick={logout}
                className="btn-glossy-white w-full py-3 rounded-xl text-sm"
              >
                Sign Out
              </button>
            </div>
          ) : isDemoMode ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setRoute('dashboard')}
                className="btn-glossy-red w-full py-3.5 rounded-xl text-sm"
              >
                Return to Demo Dashboard
              </button>
              <button
                type="button"
                onClick={exitDemoMode}
                className="btn-glossy-white w-full py-3 rounded-xl text-sm"
              >
                Exit Demo Mode
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <MagneticButton
                type="button"
                onClick={signInWithGoogle}
                className="btn-glossy-red w-full py-3.5 rounded-xl text-sm"
              >
                <LogIn className="w-4 h-4" />
                Continue with Google
              </MagneticButton>

              <button
                type="button"
                onClick={enterDemoMode}
                className="btn-glossy-white w-full py-3 rounded-xl text-sm text-[#6b0f1a]"
              >
                <FlaskConical className="w-4 h-4" />
                Hackathon Demo Login (Isolated Sandbox)
              </button>

              <div className="relative py-1.5 flex items-center">
                <div className="flex-1 border-t border-black/[0.08]" />
                <span className="px-3 text-xs text-[#756b6b]">or</span>
                <div className="flex-1 border-t border-black/[0.08]" />
              </div>

              <button
                type="button"
                onClick={enterGuestMode}
                className="w-full py-2.5 rounded-xl text-xs font-medium text-[#5a5052] hover:text-[#161112] hover:bg-black/[0.03] transition-colors"
              >
                Browse in Local Preview Mode
              </button>

              <div className="flex items-start gap-2.5 pt-3 text-xs text-[#5a5052] leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#8f1622] shrink-0 mt-0.5" />
                <span>
                  Demo Login uses sample data and simulated emergency notifications stored separately from real user accounts.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
