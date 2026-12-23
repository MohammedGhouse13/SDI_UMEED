import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface OfficialLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

/**
 * TEMPORARY OFFICIAL LOGO PLACEHOLDER
 * Per brand requirements, we do NOT recreate, distort, or invent official Arabic calligraphy.
 * Place the official supplied logo artwork at: /public/assets/sdi-ummeed-logo.png
 */
export const OfficialLogo: React.FC<OfficialLogoProps> = ({
  variant = 'dark',
  compact = false,
  className,
}) => {
  const { t } = useTranslation();

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-dashed text-[10px] font-bold tracking-tight',
          variant === 'light'
            ? 'border-goldBrand/80 bg-white/10 text-goldBrand-light'
            : 'border-emeraldBrand/40 bg-emeraldBrand-50 text-emeraldBrand'
        )}
        title="Temporary placeholder — supply official logo at public/assets/sdi-ummeed-logo.png"
        aria-label="SDI Ummeed official logo placeholder"
      >
        LOGO
      </div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={cn(
              'text-sm font-extrabold tracking-tight sm:text-base',
              variant === 'light' ? 'text-white' : 'text-emeraldBrand-dark'
            )}
          >
            {t('brand.name')}
          </div>
          <div
            className={cn(
              'text-[11px] font-medium',
              variant === 'light' ? 'text-goldBrand-light' : 'text-slate-500'
            )}
          >
            {t('brand.org')}
          </div>
        </div>
      )}
    </div>
  );
};
