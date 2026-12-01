import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, Quote, Star } from 'lucide-react';

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  service: string;
  outcome: string;
  time: string;
  content: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'amadou',
    name: 'Amadou Diallo',
    role: '4 avis · Saly',
    service: 'Installation Starlink & Réseau',
    outcome: '260+ Mbps mesurés · Zone isolée connectée',
    time: 'il y a 2 mois',
    content:
      "L'installation Starlink s'est déroulée de manière très professionnelle. Une équipe réactive et compétente. Je recommande vivement pour toutes les zones isolées.",
  },
  {
    id: 'marie',
    name: 'Marie Ndiaye',
    role: '2 avis · Somone',
    service: 'Wi-Fi Mesh & Vidéosurveillance 4K',
    outcome: 'Couverture intégrale · Accès mobile chiffré 24/7',
    time: 'il y a 3 semaines',
    content:
      'Notre réseau Wi-Fi était une catastrophe. Infotech Pro a tout refait à neuf et installé des caméras de sécurité de haute qualité. Le service après-vente est exceptionnel.',
  },
  {
    id: 'jean-pierre',
    name: 'Jean-Pierre T.',
    role: '1 avis · Mbour',
    service: 'Développement Web & E-commerce',
    outcome: 'Boutique en ligne livrée dans les délais',
    time: 'il y a 4 mois',
    content:
      "Infotech Pro a développé notre site web e-commerce de A à Z. Un travail soigné, dans les délais, et une vraie écoute de nos besoins. Bravo à toute l'équipe.",
  },
  {
    id: 'cheikh',
    name: 'Cheikh Fall',
    role: '3 avis · Mbour',
    service: 'Déploiement Odoo ERP & Caisses POS',
    outcome: 'Stocks & facturation unifiés sur site',
    time: 'il y a 1 mois',
    content:
      'La gestion de nos stocks, devis et encaissements est devenue fluide dès la première semaine. Paramétrage sérieux et formation claire pour toute notre équipe.',
  },
  {
    id: 'fatou',
    name: 'Fatou Sarr',
    role: '5 avis · Saly Portudal',
    service: 'Captation & Live Streaming Broadcast',
    outcome: 'Diffusion multi-caméras HD sans coupure',
    time: 'il y a 6 semaines',
    content:
      "Prestation broadcast irréprochable pour notre séminaire annuel. Image nette, son clair et diffusion en direct stable du début à la fin devant nos partenaires internationaux.",
  },
];

const AUTO_INTERVAL_MS = 6500;

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 36 : -36,
    opacity: 0,
    filter: 'blur(4px)',
  }),
  center: {
    x: 0,
    opacity: 1,
    filter: 'blur(0px)',
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -36 : 36,
    opacity: 0,
    filter: 'blur(4px)',
  }),
};

export default function TestimonialCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [autoPlay, setAutoPlay] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  });

  const activeItem = TESTIMONIALS[activeIndex];

  useEffect(() => {
    if (!autoPlay || isHoverPaused) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [autoPlay, isHoverPaused]);

  const goTo = (nextIdx: number) => {
    if (nextIdx === activeIndex) return;
    setDirection(nextIdx > activeIndex ? 1 : -1);
    setActiveIndex(nextIdx);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Témoignages clients Infotech Pro Sn"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHoverPaused(true)}
      onMouseLeave={() => setIsHoverPaused(false)}
      className="relative rounded-[2rem] spatial-glass border border-white/20 p-6 sm:p-8 lg:p-10 overflow-hidden focus-visible:outline-2 focus-visible:outline-sky-400"
    >
      {/* Top Specular Lip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-sky-400/12 blur-3xl"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left: Animated Active Story Spotlight */}
        <div className="lg:col-span-7 flex flex-col justify-between min-h-[290px] sm:min-h-[310px]">
          {/* Header Meta + Controls */}
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/12">
            <div className="flex items-center gap-2.5 text-xs text-slate-300/85">
              <span className="font-mono font-semibold tabular-nums text-white">
                {String(activeIndex + 1).padStart(2, '0')} / {String(TESTIMONIALS.length).padStart(2, '0')}
              </span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span className="text-sky-200 font-medium truncate">{activeItem.service}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Témoignage précédent"
                className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.18] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                aria-label={autoPlay ? 'Mettre en pause le défilement' : 'Reprendre le défilement'}
                className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.18] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                {autoPlay ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Témoignage suivant"
                className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.18] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Animated Quote Content */}
          <div className="py-6 flex-1 flex flex-col justify-center overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeItem.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1 text-amber-300" aria-label="Note 5 sur 5">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} size={15} fill="currentColor" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-300/75">{activeItem.time}</span>
                  </div>
                  <Quote size={24} className="text-sky-300/35 shrink-0" aria-hidden="true" />
                </div>

                <blockquote className="text-lg sm:text-xl md:text-2xl font-medium text-white leading-relaxed tracking-tight">
                  &ldquo;{activeItem.content}&rdquo;
                </blockquote>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-white/[0.12] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] flex items-center justify-center text-white font-bold text-base shrink-0">
                      {activeItem.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-white text-base leading-tight">
                        {activeItem.name}
                      </p>
                      <p className="text-xs text-slate-300/80 mt-0.5">{activeItem.role}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-teal-300/90 font-semibold">
                      Résultat vérifié
                    </p>
                    <p className="text-xs font-mono font-semibold text-slate-100 tabular-nums mt-0.5">
                      {activeItem.outcome}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Interactive Client Selector Queue */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-2 lg:border-l lg:border-white/12 lg:pl-8">
          <div className="space-y-2">
            {TESTIMONIALS.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`relative w-full text-left rounded-2xl px-4 py-3.5 transition-colors cursor-pointer overflow-hidden ${
                    isSelected
                      ? 'text-slate-950'
                      : 'text-slate-200 hover:text-white hover:bg-white/[0.06] border border-white/10'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeTestimonialRail"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd] border border-white shadow-[0_10px_28px_-8px_rgba(255,248,238,0.28)]"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{item.name}</p>
                      <p
                        className={`text-xs truncate mt-0.5 ${
                          isSelected ? 'text-slate-600 font-medium' : 'text-slate-300/75'
                        }`}
                      >
                        {item.service}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-mono tabular-nums shrink-0 ${
                        isSelected ? 'text-slate-700 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                  </div>

                  {isSelected && autoPlay && !isHoverPaused && (
                    <motion.span
                      key={`${item.id}-progress`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: AUTO_INTERVAL_MS / 1000, ease: 'linear' }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-sky-600/80 origin-left z-10"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
