import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Linkedin, Instagram } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="py-12 border-t border-slate-200">
      <div className="container">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-8">
          <div className="flex items-center gap-3">
            <Logo showText={false} className="opacity-80" svgClassName="md:w-12 md:h-12 w-10 h-10" />
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
              &copy; {new Date().getFullYear()} Infotech Pro Sn. <br className="md:hidden" /> Solutions Digitales & Réseaux.
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <span className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
              Techniciens disponibles
            </span>
            <span className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
              Hub Saly Opérationnel
            </span>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-t border-slate-100 pt-8">
          <nav className="flex justify-center flex-wrap gap-6 md:gap-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <Link to="/" className="hover:text-accent transition-colors">Accueil</Link>
            <Link to="/services" className="hover:text-accent transition-colors">Services</Link>
            <Link to="/about" className="hover:text-accent transition-colors">À Propos</Link>
            <Link to="/contact" className="hover:text-accent transition-colors">Contact</Link>
            <Link to="/admin" className="hover:text-accent transition-colors">Administration</Link>
          </nav>
          
          <div className="flex items-center gap-5">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#1877F2] transition-transform hover:scale-110">
              <span className="sr-only">Facebook</span>
              <Facebook size={20} />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#0A66C2] transition-transform hover:scale-110">
              <span className="sr-only">LinkedIn</span>
              <Linkedin size={20} />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#E4405F] transition-transform hover:scale-110">
              <span className="sr-only">Instagram</span>
              <Instagram size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
