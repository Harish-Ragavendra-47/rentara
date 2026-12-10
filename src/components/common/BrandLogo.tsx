import React from 'react';
import { Building2 } from 'lucide-react';

interface BrandLogoProps {
  darkBg?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ darkBg = false, size = 'md' }) => {
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-sm ${
          darkBg ? 'bg-olive-muted text-forest' : 'bg-olive text-white'
        }`}
      >
        <Building2 className="w-5 h-5" />
      </div>
      <span
        className={`font-black tracking-tight ${textSize} ${
          darkBg ? 'text-white' : 'text-olive-dark'
        }`}
      >
        rent
        <span className={darkBg ? 'text-olive-muted' : 'text-olive'}>ara</span>
      </span>
    </div>
  );
};
