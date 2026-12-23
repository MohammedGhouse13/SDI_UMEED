import React from 'react';
import { cn } from '@/lib/utils';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div
    className={cn(
      'rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-shadow hover:shadow-md',
      className
    )}
    {...props}
  />
);

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'emerald' | 'gold' | 'navy' | 'slate' | 'amber' | 'rose';
  className?: string;
}> = ({ children, variant = 'emerald', className }) => {
  const styles = {
    emerald: 'bg-emeraldBrand-50 text-emeraldBrand border-emeraldBrand-200',
    gold: 'bg-goldBrand-50 text-goldBrand-dark border-goldBrand/40',
    navy: 'bg-navyBrand-50 text-navyBrand border-navyBrand-100',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
};

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'gold' | 'outline' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
  }
> = ({ variant = 'primary', size = 'md', className, ...props }) => {
  const variants = {
    primary: 'bg-emeraldBrand text-white hover:bg-emeraldBrand-dark shadow-sm',
    secondary: 'bg-navyBrand text-white hover:bg-navyBrand-dark shadow-sm',
    gold: 'bg-goldBrand text-emeraldBrand-dark hover:bg-goldBrand-light font-bold shadow-sm',
    outline: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
    ghost: 'text-slate-700 hover:bg-slate-100',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-sm rounded-xl',
    lg: 'px-6 py-3 text-base rounded-xl',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
};

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  helper?: string;
  icon: React.ReactNode;
  accent?: 'emerald' | 'navy' | 'gold';
}> = ({ label, value, helper, icon, accent = 'emerald' }) => {
  const iconBg = {
    emerald: 'bg-emeraldBrand-50 text-emeraldBrand',
    navy: 'bg-navyBrand-50 text-navyBrand',
    gold: 'bg-goldBrand-50 text-goldBrand-dark',
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{value}</p>
          {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
        </div>
        <div className={cn('rounded-xl p-2.5', iconBg[accent])}>{icon}</div>
      </div>
    </Card>
  );
};

export const SectionHeader: React.FC<{
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}> = ({ eyebrow, title, subtitle, align = 'left' }) => (
  <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
    {eyebrow && (
      <p className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">{eyebrow}</p>
    )}
    <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
      {title}
    </h2>
    {subtitle && <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">{subtitle}</p>}
  </div>
);

export const SampleDataBanner: React.FC<{ text?: string }> = ({ text }) => (
  <div className="rounded-xl border border-goldBrand/40 bg-goldBrand-50 px-4 py-2.5 text-xs font-medium text-emeraldBrand-dark">
    {text ??
      'Sample preview content: Replace with official Sunni Dawate Islami Hyderabad details, staff names, venues, and contact information before public launch.'}
  </div>
);
