import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import Logo from './Logo';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (location.pathname === path) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setIsOpen(false);
    }
  };

  const navLinks = [
    { name: 'Accueil', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Qui nous sommes', path: '/about' },
    { name: 'Streaming', path: '/streaming' },
    { name: 'Mon Projet', path: '/projet' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header className={cn(
      "sticky z-50 px-4 md:px-6 transition-all duration-300",
      isScrolled ? "top-2 md:top-2" : "top-4 md:top-6"
    )}>
      <div className={cn(
        "container bg-white/95 backdrop-blur-md rounded-xl md:rounded-2xl border transition-all duration-300 flex items-center justify-between",
        isScrolled ? "px-4 py-2 md:px-6 md:py-2.5 shadow-md border-slate-200/80" : "px-4 py-3 md:px-8 md:py-4 shadow-sm border-slate-200"
      )}>
        <Link to="/" className="inline-block">
          <Logo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={(e) => handleLinkClick(e, link.path)}
              className={cn(
                "text-sm font-bold transition-all px-4 py-2 rounded-xl",
                location.pathname === link.path 
                  ? "text-accent bg-accent/10" 
                  : "text-slate-600 hover:text-navy hover:bg-slate-50"
              )}
            >
              {link.name}
            </Link>
          ))}
          <Link 
            to="/contact" 
            onClick={(e) => handleLinkClick(e, '/contact')}
            className="ml-4 bg-teal text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-lg shadow-teal-100 hover:bg-[#0b7470] hover:scale-105 transition-all"
          >
            Nous contacter
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button 
          className="lg:hidden text-slate-600 hover:text-navy p-2 bg-slate-50 rounded-xl transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden absolute left-4 right-4 mt-2 bg-white rounded-2xl shadow-2xl shadow-navy/10 border border-slate-200 overflow-hidden z-40"
          >
            <div className="flex flex-col p-4 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={(e) => {
                    handleLinkClick(e, link.path);
                    if (location.pathname !== link.path) setIsOpen(false);
                  }}
                  className={cn(
                    "text-base font-bold py-3 px-4 rounded-xl transition-all",
                    location.pathname === link.path 
                      ? "text-accent bg-accent/10" 
                      : "text-slate-600 hover:bg-slate-50 hover:text-navy"
                  )}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-2 px-2 pb-1 border-t border-slate-100 mt-2">
                <Link 
                  to="/contact" 
                  onClick={(e) => {
                    handleLinkClick(e, '/contact');
                    if (location.pathname !== '/contact') setIsOpen(false);
                  }}
                  className="w-full flex justify-center items-center py-3.5 bg-teal text-white rounded-xl font-bold shadow-lg shadow-teal-100 hover:bg-[#0b7470] transition-colors"
                >
                  Nous contacter
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
