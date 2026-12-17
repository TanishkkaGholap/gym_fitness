import React from 'react';
import { Dumbbell, Flame, Shield, Zap } from 'lucide-react';
import { GymBranding } from '../types/fitcore';

interface BrandLogoProps {
  branding: GymBranding;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  branding,
  size = 'md',
  showTagline = false,
}) => {
  const iconBoxClass =
    size === 'lg' ? 'w-12 h-12 rounded-2xl' : size === 'sm' ? 'w-8 h-8 rounded-xl' : 'w-10 h-10 rounded-xl';
  const iconSize = size === 'lg' ? 24 : size === 'sm' ? 16 : 20;
  const textClass =
    size === 'lg' ? 'text-2xl tracking-tight' : size === 'sm' ? 'text-base tracking-tight' : 'text-lg tracking-tight';

  const IconComponent =
    branding.logoPreset === 'flame'
      ? Flame
      : branding.logoPreset === 'dumbbell'
      ? Dumbbell
      : branding.logoPreset === 'shield'
      ? Shield
      : Zap;

  return (
    <div className="flex items-center gap-3">
      {branding.logoUrl ? (
        <img
          src={branding.logoUrl}
          alt={branding.gymName}
          className={`${iconBoxClass} object-cover border border-white/15 bg-black/50`}
        />
      ) : (
        <div
          className={`${iconBoxClass} flex items-center justify-center shadow-lg shrink-0`}
          style={{
            backgroundColor: 'var(--brand-accent)',
            color: 'var(--brand-accent-contrast)',
          }}
        >
          <IconComponent size={iconSize} strokeWidth={2.5} />
        </div>
      )}
      <div className="min-w-0">
        <div className={`font-display font-bold text-white leading-none truncate ${textClass}`}>
          {branding.gymName}
        </div>
        {showTagline && branding.tagline && (
          <p className="text-xs text-zinc-400 mt-1 truncate">{branding.tagline}</p>
        )}
      </div>
    </div>
  );
};
