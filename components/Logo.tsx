import React from 'react';
import { Activity, ShieldPlus } from 'lucide-react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

const Logo: React.FC<LogoProps> = ({ className = '', variant = 'dark', size = 'md' }) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-slate-800';
  const subColor = variant === 'light' ? 'text-emerald-100' : 'text-medical-600';
  
  const sizeClasses = {
    sm: { icon: 24, title: 'text-lg', sub: 'text-[10px]' },
    md: { icon: 32, title: 'text-xl', sub: 'text-xs' },
    lg: { icon: 48, title: 'text-3xl', sub: 'text-sm' }
  };

  const s = sizeClasses[size];

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`relative flex items-center justify-center bg-medical-600 text-white rounded-xl shadow-lg shadow-medical-200 ${size === 'lg' ? 'w-16 h-16' : 'w-10 h-10'}`}>
         <Activity size={s.icon} className="absolute" />
         <ShieldPlus size={s.icon * 0.5} className="absolute -top-1 -right-1 text-emerald-200" />
      </div>
      <div className="text-right">
        <h1 className={`font-bold leading-tight ${s.title} ${textColor}`}>
          مستشفى الرازي
        </h1>
        <p className={`${s.sub} ${subColor} font-medium tracking-wide`}>
          التخصصي
        </p>
      </div>
    </div>
  );
};

export default Logo;