interface EcgWaveformProps {
  className?: string;
  stroke?: string;
  strokeWidth?: number;
}

export function EcgWaveform({
  className = 'w-full h-10',
  stroke = '#b91c1c',
  strokeWidth = 2,
}: EcgWaveformProps) {
  return (
    <svg
      viewBox="0 0 360 56"
      className={className}
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Quiet baseline track */}
      <path
        d="M0 32 H70 L84 28 L96 32 H122 L134 10 L146 48 L158 18 L168 32 H200 L214 27 L228 32 H360"
        stroke={stroke}
        strokeOpacity="0.14"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Animated pulse trace */}
      <path
        d="M0 32 H70 L84 28 L96 32 H122 L134 10 L146 48 L158 18 L168 32 H200 L214 27 L228 32 H360"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ecg-line"
      />
    </svg>
  );
}
