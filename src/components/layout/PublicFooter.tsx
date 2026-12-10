import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from '../common/BrandLogo';

export const PublicFooter: React.FC = () => {
  const { t } = useTranslation();
  const base = import.meta.env.BASE_URL;

  return (
    <footer className="bg-white border-t border-border py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <BrandLogo size="md" />
          <p className="text-sm text-muted max-w-md leading-relaxed">
            {t('brand.tagline')} Built for independent landlords and property management teams across Tamil Nadu and India.
          </p>
          <p className="text-xs text-muted">
            HP Square, 99 Tank Road, Dr Sivanandha Colony, Coimbatore, Tamil Nadu 641012
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">Platform</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><a href={`${base}#about`} className="hover:text-olive">About Rentara</a></li>
            <li><a href={`${base}#features`} className="hover:text-olive">Features</a></li>
            <li><a href={`${base}#how-it-works`} className="hover:text-olive">How It Works</a></li>
            <li><a href={`${base}#pricing`} className="hover:text-olive">Pricing</a></li>
            <li><a href={`${base}#contact`} className="hover:text-olive">Contact</a></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">Access & Legal</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link to="/login" className="hover:text-olive">Login</Link></li>
            <li><Link to="/register" className="hover:text-olive">Register</Link></li>
            <li><Link to="/admin/login" className="hover:text-olive">Platform Admin Login</Link></li>
            <li><a href={`${base}#security`} className="hover:text-olive">Privacy Policy</a></li>
            <li><a href={`${base}#security`} className="hover:text-olive">Terms and Conditions</a></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted">
        <span>© 2026 Rentara · support@rentara.in</span>
        <span>Frontend Prototype — Sample demonstration data only</span>
      </div>
    </footer>
  );
};
