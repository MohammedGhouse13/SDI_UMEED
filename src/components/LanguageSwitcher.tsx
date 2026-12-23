import React from 'react';
import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { changeAppLanguage, SUPPORTED_LANGUAGES } from '@/i18n';
import type { LocaleCode } from '@/types/domain';
import { cn } from '@/lib/utils';

export const LanguageSwitcher: React.FC<{ variant?: 'light' | 'dark' }> = ({ variant = 'dark' }) => {
  const { i18n } = useTranslation();
  const current = (i18n.language as LocaleCode) || 'en';

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium',
        variant === 'light'
          ? 'border-white/20 bg-white/10 text-white'
          : 'border-slate-200 bg-white text-slate-700'
      )}
    >
      <Globe className="h-3.5 w-3.5 shrink-0 opacity-75" />
      <select
        aria-label="Select language"
        value={current}
        onChange={(e) => changeAppLanguage(e.target.value as LocaleCode)}
        className={cn(
          'cursor-pointer bg-transparent pr-1 text-xs font-semibold outline-none',
          variant === 'light' ? 'text-white [&>option]:text-slate-900' : 'text-slate-800'
        )}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.native}
          </option>
        ))}
      </select>
    </div>
  );
};
