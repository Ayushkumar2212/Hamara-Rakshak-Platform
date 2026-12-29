import { RefreshCw, WifiOff, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineAndUpdateBanner() {
  const isOnline = useOnlineStatus();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError() {
      // Fail gracefully in restricted preview iframes
    },
  });

  if (isOnline && !needRefresh) return null;

  return (
    <div
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-md pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {!isOnline && (
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-[#6b0f1a] text-white px-4 py-2.5 text-xs font-medium shadow-xl border border-white/15">
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Offline mode — app shell and local tools stay available. Live AI &amp; calls need signal.</span>
        </div>
      )}

      {needRefresh && (
        <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl bg-[#161112] text-white px-4 py-2.5 text-xs shadow-xl border border-white/15">
          <span className="flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 text-red-300 shrink-0" aria-hidden="true" />
            New update available for HAMARA RAKSHAK AI.
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => updateServiceWorker(true)}
              className="px-2.5 py-1 rounded-lg bg-[#b91c1c] hover:bg-[#dc2626] font-semibold text-white"
            >
              Update
            </button>
            <button
              type="button"
              onClick={() => setNeedRefresh(false)}
              className="p-1 rounded-lg hover:bg-white/10"
              aria-label="Dismiss update notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
