import { Globe } from 'lucide-react';
import { LANGUAGE_LIST } from '../lib/languages';
import type { LanguageCode } from '../types/healthcare';

interface LanguagePickerProps {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  compact?: boolean;
  className?: string;
  ariaLabel?: string;
}

const PRIMARY_LANGS = LANGUAGE_LIST.filter((l) => l.group === 'primary');
const BIHAR_LANGS = LANGUAGE_LIST.filter((l) => l.group === 'bihar');
const INDIA_LANGS = LANGUAGE_LIST.filter((l) => l.group === 'india');

export function LanguagePicker({
  value,
  onChange,
  compact = false,
  className = '',
  ariaLabel = 'Select language (Bihar & all Indian state languages)',
}: LanguagePickerProps) {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <Globe
        className={`pointer-events-none absolute left-2.5 text-[#b91c1c] ${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'}`}
        aria-hidden="true"
      />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as LanguageCode)}
        aria-label={ariaLabel}
        className={`appearance-none rounded-xl border border-black/[0.12] bg-white text-[#161112] font-medium focus:outline-none focus:border-[#b91c1c] cursor-pointer pr-7 transition-colors hover:border-red-200 ${
          compact ? 'h-9 pl-7 text-xs max-w-[132px] sm:max-w-[165px]' : 'h-10 pl-9 text-sm w-full'
        }`}
      >
        <optgroup label="Auto & Primary">
          {PRIMARY_LANGS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.nativeName} {l.name !== l.nativeName ? `— ${l.name}` : ''}
            </option>
          ))}
        </optgroup>
        <optgroup label="Bihar Languages (बिहार की भाषाएं)">
          {BIHAR_LANGS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.nativeName} — {l.name}
            </option>
          ))}
        </optgroup>
        <optgroup label="Indian State Languages (भारत की भाषाएं)">
          {INDIA_LANGS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.nativeName} — {l.name}
            </option>
          ))}
        </optgroup>
      </select>
      <span
        className="pointer-events-none absolute right-2.5 text-[10px] text-[#756b6b]"
        aria-hidden="true"
      >
        ▾
      </span>
    </div>
  );
}
