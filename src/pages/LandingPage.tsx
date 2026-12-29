import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

const LANDING_DURATION_MS = 6000;
const EXIT_FADE_MS = 650;

export function LandingPage() {
  const { setRoute } = useApp();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setExiting(true);
    }, LANDING_DURATION_MS - EXIT_FADE_MS);

    const enterTimer = window.setTimeout(() => {
      setRoute('dashboard');
      window.scrollTo({ top: 0 });
    }, LANDING_DURATION_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(enterTimer);
    };
  }, [setRoute]);

  return (
    <div
      className={`min-h-[100dvh] w-full flex flex-col items-center justify-center relative overflow-hidden bg-[#fcfbfa] select-none transition-all duration-[650ms] ease-out ${
        exiting ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
      aria-label="HAMARA RAKSHAK AI"
    >
      {/* Ambient crimson breathing aura */}
      <div
        className="pointer-events-none absolute w-[min(90vw,680px)] h-[min(90vw,680px)] rounded-full hr-aura-breath"
        style={{
          background:
            'radial-gradient(circle, rgba(185,28,28,0.14) 0%, rgba(107,15,26,0.06) 42%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Concentric expanding pulse rings */}
      <span
        className="pointer-events-none absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-[#b91c1c]/20 hr-ring-pulse"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-[#6b0f1a]/15 hr-ring-pulse-delayed"
        aria-hidden="true"
      />

      {/* Floating ambient micro-particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="float-particle absolute top-[22%] left-[14%] w-2 h-2 rounded-full bg-[#b91c1c]/20" />
        <span
          className="float-particle absolute top-[28%] right-[16%] w-2.5 h-2.5 rounded-full bg-[#6b0f1a]/15"
          style={{ animationDelay: '1.2s' }}
        />
        <span
          className="float-particle absolute bottom-[24%] left-[20%] w-2 h-2 rounded-full bg-[#dc2626]/18"
          style={{ animationDelay: '2.4s' }}
        />
        <span
          className="float-particle absolute bottom-[20%] right-[18%] w-2.5 h-2.5 rounded-full bg-[#6b0f1a]/15"
          style={{ animationDelay: '3.1s' }}
        />
      </div>

      {/* Pure Centered Brandmark & Title */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center gap-8">
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-[30px] liquid-glass flex items-center justify-center hr-shield-enter">
          <svg
            viewBox="0 0 64 64"
            className="w-14 h-14 sm:w-16 sm:h-16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M32 6L12 14V30C12 43.2 20.6 54.4 32 58C43.4 54.4 52 43.2 52 30V14L32 6Z"
              stroke="#6b0f1a"
              strokeWidth="2.6"
              strokeLinejoin="round"
              className="loader-stroke"
            />
            <path
              d="M18 32H25L29 21L34 42L38 29L41 32H46"
              stroke="#b91c1c"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ecg-line"
            />
          </svg>
        </div>

        <div className="flex flex-col items-center gap-5">
          <h1 className="font-display font-extrabold text-[clamp(2rem,6vw,4.5rem)] leading-[1.08] uppercase hr-title-enter">
            HAMARA RAKSHAK AI
          </h1>

          {/* Pure visual 6-second progress trace */}
          <div
            className="w-40 sm:w-56 h-[2.5px] rounded-full bg-black/[0.06] overflow-hidden"
            aria-hidden="true"
          >
            <div className="h-full w-full rounded-full bg-gradient-to-r from-[#6b0f1a] via-[#b91c1c] to-[#dc2626] hr-progress-6s" />
          </div>
        </div>
      </div>
    </div>
  );
}
