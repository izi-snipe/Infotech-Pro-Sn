import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Calendar,
  Compass,
  Home,
  Menu,
  MessageSquare,
  Radio,
  SearchCheck,
  User,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useI18n } from '../lib/i18n';
import Logo from './Logo';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { lang, setLang, t } = useI18n();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (location.pathname === path) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setIsOpen(false);
    }
  };

  const navLinks = [
    { name: t('nav.home'), path: '/', icon: Home },
    { name: t('nav.services'), path: '/services', icon: Compass },
    { name: t('nav.streaming'), path: '/streaming', icon: Radio },
    { name: t('nav.about'), path: '/about', icon: User },
    { name: 'Audit', path: '/rendez-vous', icon: Calendar },
    { name: t('nav.track'), path: '/suivi', icon: SearchCheck },
    { name: t('nav.contact'), path: '/contact', icon: MessageSquare },
  ];

  return (
    <header
      className={cn(
        'sticky z-50 px-4 md:px-6 transition-all duration-300 pointer-events-none',
        isScrolled ? 'top-2.5' : 'top-4 md:top-5'
      )}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Glass Pill */}
        <Link
          to="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className={cn(
            'pointer-events-auto inline-flex items-center shrink-0 rounded-full transition-all duration-300',
            'bg-[#17181d]/75 backdrop-blur-2xl border border-white/25',
            'shadow-[0_14px_38px_-10px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)]',
            isScrolled ? 'py-1.5 pl-2.5 pr-4' : 'py-2 pl-3 pr-4.5'
          )}
        >
          <Logo
            svgClassName="w-8 h-8 md:w-9 md:h-9"
            showSubtitle={false}
            lightText={true}
          />
        </Link>

        {/* Desktop Smoked Frosted Glass Nav Bar */}
        <nav
          aria-label="Navigation principale"
          className={cn(
            'pointer-events-auto hidden lg:flex items-center rounded-full p-1.5 gap-0.5 relative overflow-hidden transition-all duration-300',
            'bg-gradient-to-b from-[#2c2d34]/75 via-[#18191f]/78 to-[#111216]/82 backdrop-blur-2xl',
            'border border-white/25',
            'shadow-[0_22px_50px_-12px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.42),inset_0_-1px_1px_rgba(255,255,255,0.12)]'
          )}
        >
          {navLinks.map((link) => {
            const isSelected = location.pathname === link.path;
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={(e) => handleLinkClick(e, link.path)}
                className={cn(
                  'relative px-2.5 xl:px-3.5 py-2 rounded-full text-xs xl:text-sm transition-colors duration-200 flex items-center gap-1.5 whitespace-nowrap shrink-0',
                  isSelected
                    ? 'text-[#141518] font-semibold'
                    : 'text-white/85 font-medium hover:text-white hover:bg-white/10'
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="liquidGlassActivePill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={cn(
                      'absolute inset-0 rounded-full',
                      'bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd]',
                      'border border-white/95',
                      'shadow-[0_6px_22px_rgba(255,244,230,0.42),0_2px_8px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,1)]'
                    )}
                  />
                )}
                <Icon
                  size={15}
                  strokeWidth={isSelected ? 2.25 : 1.85}
                  className="relative z-10 shrink-0"
                />
                <span className="relative z-10">{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Language Switcher Glass Pill */}
        <div
          role="group"
          aria-label="Language"
          className={cn(
            'pointer-events-auto hidden lg:inline-flex items-center p-1 rounded-full shrink-0',
            'bg-[#17181d]/78 backdrop-blur-2xl border border-white/25',
            'shadow-[0_14px_38px_-10px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.3)]'
          )}
        >
          {(['fr', 'en'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={cn(
                'px-2.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap',
                lang === code
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-white/75 hover:text-white'
              )}
            >
              {code}
            </button>
          ))}
        </div>

        {/* Mobile Glass Toggle */}
        <div className="pointer-events-auto lg:hidden flex items-center gap-2">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center p-0.5 rounded-full bg-[#18191f]/80 backdrop-blur-2xl border border-white/25"
          >
            {(['fr', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={cn(
                  'px-2.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors',
                  lang === code ? 'bg-white text-slate-950' : 'text-white/75'
                )}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label={isOpen ? t('nav.menuClose') : t('nav.menuOpen')}
            className={cn(
              'text-white p-3 rounded-full transition-all cursor-pointer',
              'bg-[#18191f]/80 backdrop-blur-2xl border border-white/25',
              'shadow-[0_14px_34px_-8px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)]',
              'hover:bg-[#23252e]/85'
            )}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Smoked Glass Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'pointer-events-auto lg:hidden max-w-md ml-auto mt-3 rounded-[2rem] p-2.5 overflow-hidden z-40',
              'bg-gradient-to-b from-[#2c2d34]/88 via-[#18191f]/90 to-[#111216]/92 backdrop-blur-2xl',
              'border border-white/25',
              'shadow-[0_24px_60px_-12px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.4)]'
            )}
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isSelected = location.pathname === link.path;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={(e) => {
                      handleLinkClick(e, link.path);
                      if (location.pathname !== link.path) setIsOpen(false);
                    }}
                    className={cn(
                      'relative flex items-center gap-3 px-4 py-3 rounded-full text-sm transition-all',
                      isSelected
                        ? 'text-[#141518] font-semibold bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd] border border-white/90 shadow-[0_6px_20px_rgba(255,244,230,0.35)]'
                        : 'text-white/85 font-medium hover:text-white hover:bg-white/10'
                    )}
                  >
                    <Icon size={17} strokeWidth={isSelected ? 2.25 : 1.85} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
