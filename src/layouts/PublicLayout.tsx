import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, MapPin, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OfficialLogo } from '@/components/OfficialLogo';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useAuth, getPortalPathForRole } from '@/context/AuthContext';
import { getBackendStatusLabel } from '@/lib/supabase';
import { cn } from '@/lib/utils';

export const PublicLayout: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const backendStatus = getBackendStatusLabel();

  const navItems = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/about', label: t('nav.about') },
    { to: '/programmes', label: t('nav.programmes') },
    { to: '/career-explorer', label: t('nav.explorer') },
    { to: '/mentorship', label: t('nav.mentorship') },
    { to: '/events', label: t('nav.events') },
    { to: '/resources', label: t('nav.resources') },
    { to: '/contact', label: t('nav.contact') },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Top Info Strip */}
      <div className="bg-emeraldBrand-dark text-[11px] text-white/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-goldBrand" />
              Hyderabad, Telangana, India
            </span>
            {backendStatus.mode === 'local_demo' && (
              <span className="rounded bg-goldBrand/20 px-1.5 py-0.5 font-semibold text-goldBrand-light">
                Demo Mode
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/mission-vision" className="hidden hover:text-goldBrand-light sm:inline">
              {t('nav.mission')}
            </Link>
            <Link to="/team" className="hidden hover:text-goldBrand-light sm:inline">
              {t('nav.team')}
            </Link>
            <LanguageSwitcher variant="light" />
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="shrink-0">
            <OfficialLogo variant="dark" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-emeraldBrand-50 text-emeraldBrand font-semibold'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-emeraldBrand-dark'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <Link
                to={getPortalPathForRole(user.role)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emeraldBrand px-4 py-2 text-sm font-semibold text-white transition hover:bg-emeraldBrand-dark"
              >
                {t('nav.dashboard')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-emeraldBrand px-4 py-2 text-sm font-semibold text-white transition hover:bg-emeraldBrand-dark"
                >
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1">
              {[
                ...navItems,
                { to: '/career-guidance', label: t('nav.guidance') },
                { to: '/mission-vision', label: t('nav.mission') },
                { to: '/team', label: t('nav.team') },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2 text-sm font-medium',
                      isActive ? 'bg-emeraldBrand-50 text-emeraldBrand font-semibold' : 'text-slate-700'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
              {user ? (
                <Link
                  to={getPortalPathForRole(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-emeraldBrand px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t('nav.dashboard')}
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-800"
                  >
                    {t('nav.login')}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-emeraldBrand px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    {t('nav.register')}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Complete Institutional Footer */}
      <footer className="border-t border-emeraldBrand-dark/10 bg-emeraldBrand-dark text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <OfficialLogo variant="light" />
            <p className="text-xs leading-relaxed text-white/80">
              {t('brand.tagline')} Built for scalable career guidance, ethical mentorship, and student development across Hyderabad and future SDI branches.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-goldBrand-light">
              <ShieldCheck className="h-3.5 w-3.5" />
              Safeguarding & Privacy First
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-goldBrand-light">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li><Link to="/about" className="hover:text-white">About SDI Ummeed</Link></li>
              <li><Link to="/mission-vision" className="hover:text-white">Mission & Vision</Link></li>
              <li><Link to="/programmes" className="hover:text-white">Our Programmes</Link></li>
              <li><Link to="/career-guidance" className="hover:text-white">Career Guidance</Link></li>
              <li><Link to="/career-explorer" className="hover:text-white">Career Explorer (20 Careers)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-goldBrand-light">Community</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li><Link to="/mentorship" className="hover:text-white">Mentorship</Link></li>
              <li><Link to="/events" className="hover:text-white">Events & Workshops</Link></li>
              <li><Link to="/resources" className="hover:text-white">Educational Resources</Link></li>
              <li><Link to="/team" className="hover:text-white">Our Team</Link></li>
              <li><Link to="/register" className="hover:text-white">Student Registration</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-goldBrand-light">Contact & Legal</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-goldBrand" />
                <span>Hyderabad, Telangana, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-goldBrand" />
                <span>Official contact pending update</span>
              </li>
              <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy (Draft)</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms & Conditions (Draft)</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/70 sm:flex-row sm:px-6">
            <p>© {new Date().getFullYear()} Sunni Dawate Islami Hyderabad — SDI Ummeed. All rights reserved.</p>
            <p>Sample placeholder content flagged where official organisation records are required.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
