import React from 'react';
import { cn } from '../lib/utils';

interface LogoProps {
  className?: string; // Appiled to container
  svgClassName?: string; // Applied to svg
  showText?: boolean;
  showSubtitle?: boolean;
  lightText?: boolean;
}

export default function Logo({
  className,
  svgClassName,
  showText = true,
  showSubtitle = true,
  lightText = false,
}: LogoProps) {
  return (
    <div className={cn("flex items-center gap-3 group", className)}>
      {/* SVG Badge Logo */}
      <svg
        viewBox="0 0 120 120"
        className={cn("w-12 h-12 md:w-16 md:h-16 shrink-0 transition-transform duration-500 group-hover:scale-105 drop-shadow-lg", svgClassName)}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B2C4A" /> {/* navy */}
            <stop offset="100%" stopColor="#14A098" /> {/* accent */}
          </linearGradient>
          <linearGradient id="innerGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#e2f1f8" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#14A098" /> {/* accent */}
            <stop offset="100%" stopColor="#0D6B66" />
          </linearGradient>
          <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* Outer Ring */}
        <circle cx="60" cy="60" r="56" fill="url(#ringGrad)" />
        <circle cx="60" cy="60" r="50" fill="url(#innerGrad)" stroke="#14A098" strokeWidth="1.5" />
        
        {/* Decorative Circuit Lines on inner ring edge */}
        <circle cx="60" cy="60" r="47" fill="none" stroke="#0B2C4A" strokeWidth="0.5" strokeDasharray="4 4" opacity="0.4" />
        <path d="M 20 60 A 40 40 0 0 1 60 20" fill="none" stroke="#14A098" strokeWidth="2" strokeDasharray="10 5 2 5" />
        <path d="M 100 60 A 40 40 0 0 1 60 100" fill="none" stroke="#0B2C4A" strokeWidth="2" strokeDasharray="10 5 2 5" />

        <g filter="url(#shadow)">
          {/* Antenna Left */}
          <g transform="translate(18, 55)">
            <path d="M12,20 L16,0 L20,20 Z" fill="#0B2C4A" opacity="0.8" />
            <line x1="10" y1="15" x2="22" y2="15" stroke="#14A098" strokeWidth="1.5" />
            <line x1="13" y1="8" x2="19" y2="8" stroke="#14A098" strokeWidth="1.5" />
            <circle cx="16" cy="-2" r="3" fill="#14A098" />
            <path d="M10,-6 Q16,-12 22,-6" fill="none" stroke="#0B2C4A" strokeWidth="1.5" />
          </g>

          {/* Central 'i' stylized as Person / Arrow */}
          {/* Head */}
          <circle cx="58" cy="35" r="7" fill="#0B2C4A" />
          {/* Body/Swoosh upward */}
          <path d="M 50 48 C 50 48, 48 70, 70 70 C 85 70, 85 55, 85 55 L 75 55 C 75 55, 75 62, 65 62 C 55 62, 58 48, 58 48 Z" fill="#14A098" />
          <path d="M 52 48 L 60 48 L 56 68 Z" fill="#0B2C4A" />
          {/* Arrow pointing up-right */}
          <path d="M 70 65 L 85 45 L 90 55 Z" fill="#14A098" />

          {/* Circuit nodes coming out of the 'i' */}
          <line x1="58" y1="20" x2="58" y2="28" stroke="#14A098" strokeWidth="1.5" />
          <circle cx="58" cy="18" r="2" fill="#0B2C4A" />
          
          <line x1="45" y1="25" x2="52" y2="30" stroke="#14A098" strokeWidth="1.5" />
          <circle cx="43" cy="23" r="2" fill="#0B2C4A" />

          <line x1="71" y1="25" x2="64" y2="30" stroke="#14A098" strokeWidth="1.5" />
          <circle cx="73" cy="23" r="2" fill="#0B2C4A" />
          
          <path d="M 38 45 L 30 45 L 30 40" fill="none" stroke="#14A098" strokeWidth="1.5" />
          <circle cx="28" cy="40" r="2" fill="#0B2C4A" />

          <path d="M 78 45 L 88 45 L 88 40" fill="none" stroke="#14A098" strokeWidth="1.5" />
          <circle cx="90" cy="40" r="2" fill="#0B2C4A" />

          {/* Texts at the bottom */}
          <g transform="translate(60, 85)" textAnchor="middle" fontWeight="900" fontFamily="sans-serif">
            <text x="0" y="0" fontSize="11" fill="#0B2C4A" letterSpacing="0.5">INFOTECH PRO</text>
            <rect x="-16" y="4" width="32" height="12" rx="2" fill="url(#accentGrad)" />
            <text x="0" y="13" fontSize="8" fill="#FFFFFF" letterSpacing="1">SN</text>
            <line x1="-35" y1="10" x2="-20" y2="10" stroke="#0B2C4A" strokeWidth="1.5" />
            <line x1="20" y1="10" x2="35" y2="10" stroke="#0B2C4A" strokeWidth="1.5" />
          </g>
        </g>
      </svg>
      {showText && (
        <div className="flex flex-col">
          <span
            className={cn(
              "text-base md:text-lg font-bold leading-none whitespace-nowrap",
              lightText ? "text-white" : "text-navy"
            )}
          >
            Infotech Pro Sn
          </span>
          {showSubtitle && (
            <p
              className={cn(
                "hidden sm:block text-[10px] uppercase tracking-widest font-semibold mt-1",
                lightText ? "text-slate-400" : "text-slate-500"
              )}
            >
              Assistance Informatique
            </p>
          )}
        </div>
      )}
    </div>
  );
}
