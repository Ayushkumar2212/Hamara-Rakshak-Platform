import { useEffect, useState } from 'react';

interface CinematicLoaderProps {
  onDone: () => void;
}

export function CinematicLoader({ onDone }: CinematicLoaderProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onDone();
      return;
    }
    const fadeTimer = window.setTimeout(() => setFading(true), 760);
    const doneTimer = window.setTimeout(() => onDone(), 1080);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#fcfbfa] transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="Loading HAMARA RAKSHAK AI"
    >
      <div className="flex flex-col items-center gap-6 px-6 text-center">
        <div className="relative w-20 h-20 rounded-3xl liquid-glass flex items-center justify-center shadow-lg">
          <svg
            viewBox="0 0 64 64"
            className="w-11 h-11"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M32 6L12 14V30C12 43.2 20.6 54.4 32 58C43.4 54.4 52 43.2 52 30V14L32 6Z"
              stroke="#6b0f1a"
              strokeWidth="2.6"
              strokeLinejoin="round"
              className="loader-stroke"
            />
            <path
              d="M19 32H25L29 22L34 41L38 30L41 32H45"
              stroke="#b91c1c"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="loader-stroke"
            />
          </svg>
        </div>
        <div className="space-y-1">
          <div className="font-display text-2xl font-bold tracking-tight text-[#161112]">
            HAMARA RAKSHAK AI
          </div>
          <div className="text-xs font-medium text-[#8f1622]">
            हमारा रक्षक AI
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="mt-10 text-xs text-[#756b6b] hover:text-[#161112] transition-colors"
      >
        Skip
      </button>
    </div>
  );
}
