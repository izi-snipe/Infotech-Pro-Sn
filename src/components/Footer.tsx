import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Linkedin, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="py-12 border-t border-slate-200">
      <div className="container">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-8">
          <div className="flex items-center gap-3">
            <svg 
              viewBox="0 0 100 100" 
              className="w-10 h-10 shrink-0 opacity-80" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <line x1="50" y1="57" x2="72" y2="33" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className="text-navy" />
              <g transform="translate(72, 33) rotate(-25)">
                <path d="M -5 -8 L 5 -8 L 0 0 Z" fill="currentColor" className="text-navy" />
                <rect x="-20" y="-16" width="40" height="8" rx="3" fill="currentColor" className="text-accent" />
                <path d="M -10 -24 Q 0 -34 10 -24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-teal" />
                <path d="M -18 -32 Q 0 -48 18 -32" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-teal" />
              </g>
              <rect x="8" y="37" width="58" height="40" rx="6" fill="white" stroke="currentColor" strokeWidth="6" className="text-navy" />
              <path d="M 27 77 L 21 95 L 53 95 L 47 77" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" className="text-navy" />
              <line x1="15" y1="95" x2="59" y2="95" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-navy" />
              <line x1="18" y1="49" x2="32" y2="49" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-accent" />
              <line x1="18" y1="59" x2="50" y2="59" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-teal" />
              <line x1="18" y1="69" x2="42" y2="69" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-navy" strokeOpacity="0.5" />
            </svg>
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
