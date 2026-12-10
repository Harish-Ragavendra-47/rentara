import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { useAuth } from '../../contexts/AuthContext';

export const PublicNavbar: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, currentMembership } = useAuth();
  const [open, setOpen] = useState(false);

  const base = import.meta.env.BASE_URL;
  const navLinks = [
    { href: `${base}#top`, label: t('nav.home') },
    { href: `${base}#about`, label: t('nav.about') },
    { href: `${base}#features`, label: t('nav.features') },
    { href: `${base}#how-it-works`, label: t('nav.howItWorks') },
    { href: `${base}#pricing`, label: t('nav.pricing') },
    { href: `${base}#contact`, label: t('nav.contact') },
  ];

  const portalPath = currentMembership ? `/${currentMembership.role}/dashboard` : '/login';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <BrandLogo size="md" />
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-[13px] font-semibold text-ink/80">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-olive transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <LanguageSwitcher />
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => navigate(portalPath)}
              className="px-4 py-2 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark transition-colors"
            >
              Open Portal →
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl border border-border text-xs font-bold text-olive-dark hover:bg-canvas transition-colors"
              >
                {t('nav.login')}
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark transition-colors"
              >
                {t('nav.getStarted')}
              </Link>
            </>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="p-2 rounded-xl border border-border text-ink"
            aria-label="Toggle navigation menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-white px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm font-semibold text-ink hover:text-olive"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-3 border-t border-border flex flex-col gap-2">
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="w-full text-center py-2.5 rounded-xl border border-border text-sm font-bold text-olive-dark"
            >
              {t('nav.login')}
            </Link>
            <Link
              to="/register"
              onClick={() => setOpen(false)}
              className="w-full text-center py-2.5 rounded-xl bg-olive text-white text-sm font-bold"
            >
              {t('nav.getStarted')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
