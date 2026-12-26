import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface OfficialLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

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
          'flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm',
          variant === 'light'
            ? 'ring-1 ring-goldBrand/50'
            : 'ring-1 ring-slate-200'
        )}
      >
        <img
          src="/assets/sdi-ummeed-logo.png"
          alt="SDI Ummeed Hyderabad Official Logo"
          className="h-full w-full object-contain"
        />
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
