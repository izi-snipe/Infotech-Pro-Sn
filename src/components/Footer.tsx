import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Facebook, Linkedin, Instagram } from 'lucide-react';
import Logo from './Logo';

const DARK_SPATIAL_ROUTES = ['/', '/services', '/about', '/streaming', '/contact'];

export default function Footer() {
  const { pathname } = useLocation();
  const isDark = DARK_SPATIAL_ROUTES.includes(pathname) || true;

  return (
    <footer
      className={`py-12 border-t transition-colors ${
        isDark
          ? 'bg-[#050811] border-white/10 text-slate-400'
          : 'border-slate-200 text-slate-500'
      }`}
    >
      <div className="container">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-8">
          <div className="flex items-center gap-3">
            <Logo
              showText={false}
              className={isDark ? 'opacity-95' : 'opacity-80'}
              svgClassName="md:w-12 md:h-12 w-10 h-10"
            />
            <p
              className={`text-xs font-semibold tracking-wide leading-relaxed ${
                isDark ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              &copy; {new Date().getFullYear()} Infotech Pro Sn.{' '}
              <span className={isDark ? 'text-slate-400 font-normal' : 'text-slate-400 font-normal'}>
                Solutions Digitales &amp; Réseaux.
              </span>
            </p>
          </div>

          <div
            className={`flex flex-wrap justify-center items-center gap-4 text-xs font-medium ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            <span>Saly · Mbour · Dakar</span>
            <span aria-hidden="true">·</span>
            <span>Assistance &amp; Infrastructures IT</span>
          </div>
        </div>

        <div
          className={`flex flex-col md:flex-row justify-between items-center gap-6 border-t pt-8 ${
            isDark ? 'border-white/10' : 'border-slate-100'
          }`}
        >
          <nav
            className={`flex justify-center flex-wrap gap-6 md:gap-8 text-xs font-semibold tracking-wide ${
              isDark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            <Link to="/" className={isDark ? 'hover:text-sky-400 transition-colors' : 'hover:text-accent transition-colors'}>
              Accueil
            </Link>
            <Link to="/services" className={isDark ? 'hover:text-sky-400 transition-colors' : 'hover:text-accent transition-colors'}>
              Services
            </Link>
            <Link to="/streaming" className={isDark ? 'hover:text-sky-400 transition-colors' : 'hover:text-accent transition-colors'}>
              Streaming
            </Link>
            <Link to="/about" className={isDark ? 'hover:text-sky-400 transition-colors' : 'hover:text-accent transition-colors'}>
              À Propos
            </Link>
            <Link to="/contact" className={isDark ? 'hover:text-sky-400 transition-colors' : 'hover:text-accent transition-colors'}>
              Contact
            </Link>
            <Link to="/admin" className={isDark ? 'hover:text-sky-400 transition-colors' : 'hover:text-accent transition-colors'}>
              Administration
            </Link>
          </nav>

          <div className="flex items-center gap-5">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-[#1877F2] transition-transform hover:scale-110"
            >
              <span className="sr-only">Facebook</span>
              <Facebook size={20} />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-[#0A66C2] transition-transform hover:scale-110"
            >
              <span className="sr-only">LinkedIn</span>
              <Linkedin size={20} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-[#E4405F] transition-transform hover:scale-110"
            >
              <span className="sr-only">Instagram</span>
              <Instagram size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
