import React from 'react';
import { ExerciseIllustrationKey } from '../types/fitcore';

interface Props {
  type: ExerciseIllustrationKey['type'];
  className?: string;
}

/**
 * Crisp inline vector exercise guides so every exercise has clean, beginner-friendly
 * visual form cues with zero external broken images.
 */
export const ExerciseIllustration: React.FC<Props> = ({ type, className = 'w-16 h-16' }) => {
  const accent = 'var(--brand-accent)';

  return (
    <div
      className={`${className} rounded-2xl bg-[#111216] border border-white/10 flex items-center justify-center p-2 shrink-0`}
    >
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
        {/* Floor line */}
        <line x1="8" y1="54" x2="56" y2="54" stroke="rgba(255,255,255,0.16)" strokeWidth="2" strokeLinecap="round" />

        {type === 'squat' && (
          <>
            <circle cx="34" cy="15" r="5" stroke={accent} strokeWidth="2.5" />
            <path d="M33 20 L25 34 L38 38 L35 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M30 25 L43 27" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="45" cy="27" r="3" fill={accent} />
          </>
        )}

        {type === 'pushup' && (
          <>
            <circle cx="48" cy="28" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M14 48 L43 32" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M40 34 L42 52" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M14 48 L12 52" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}

        {type === 'plank' && (
          <>
            <circle cx="50" cy="36" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M14 46 L44 39" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M43 40 L43 52 L48 52" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 46 L14 52" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}

        {type === 'row' && (
          <>
            <circle cx="40" cy="18" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M24 34 L36 22" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M24 34 L20 52 M28 36 L34 52" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M35 25 L35 42" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
            <rect x="30" y="41" width="10" height="4" rx="2" fill={accent} />
          </>
        )}

        {type === 'press' && (
          <>
            <circle cx="32" cy="22" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M32 27 L32 45 M26 52 L32 45 L38 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21 29 L21 15 M43 29 L43 15" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="16" y1="14" x2="48" y2="14" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {type === 'lunge' && (
          <>
            <circle cx="32" cy="14" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M32 19 L32 34" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M32 34 L44 38 L44 52" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M32 34 L20 44 L14 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {type === 'deadlift' && (
          <>
            <circle cx="42" cy="20" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M24 34 L38 24" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M24 34 L26 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M36 27 L36 46" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="36" cy="48" r="4" stroke={accent} strokeWidth="2.5" />
          </>
        )}

        {type === 'curl' && (
          <>
            <circle cx="30" cy="15" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M30 20 L30 39 L26 52 M30 39 L35 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M30 24 L38 32 L43 22" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="44" cy="20" r="3" fill={accent} />
          </>
        )}

        {type === 'bridge' && (
          <>
            <circle cx="15" cy="46" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M19 48 L36 33 L46 42 L46 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M34 27 L36 22 M36 22 L39 27" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {type === 'cardio' && (
          <>
            <circle cx="37" cy="15" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M34 20 L29 34 L38 42 L34 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M29 34 L20 43 L14 40" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M22 24 L34 24 L42 29" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {type === 'stretch' && (
          <>
            <circle cx="32" cy="16" r="4.5" stroke={accent} strokeWidth="2.5" />
            <path d="M32 21 L32 38 L22 52 M32 38 L42 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M32 25 C22 18, 22 10, 32 10 C42 10, 42 18, 32 25" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
};
