import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Code,
  Cpu,
  MessageSquare,
  Pause,
  Phone,
  Play,
  Satellite,
  Shield,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import ParallaxCarouselStage, { CarouselSlideMode } from '../components/ParallaxCarouselStage';
import PageBackdrop from '../components/PageBackdrop';
import Tilt3DCard from '../components/Tilt3DCard';
import starlinkVillaImg from '../assets/images/starlink_coastal_villa_1794800663084.jpg';
import cctvSecurityImg from '../assets/images/cctv_smart_security_1796113213339.jpg';
import teamStudioImg from '../assets/images/engineering_team_studio_1794800667828.jpg';

const DEFAULT_CONTENT = {
  heroBadge: 'Expertise Certifiée',
  heroTitle: "L'informatique <br /> sans compromis.",
  heroSubtitle:
    'Partenaire technique privilégié sur la Petite Côte pour vos installations Starlink, vidéosurveillance, logiciels de gestion et développements Web.',
  starlinkTitle: 'Installation Starlink',
  starlinkDesc:
    'Haut débit par satellite partout, même en zone isolée. Vitesse stable et latence faible pour un confort optimal.',
  logicielTitle: 'Logiciels & Web',
  logicielDesc:
    'Solutions sur mesure pour automatiser votre activité : suivi des ventes, gestion des stocks, comptabilité et sites internet.',
  videoTitle: 'Vidéosurveillance',
  videoDesc:
    'Caméras HD et accès distant sécurisé sur smartphone pour votre villa, hôtel ou commerce.',
  urgentText: "Besoin d'une intervention rapide ?",
  urgentPhone: '+221 76 695 27 67',
};

interface HeroSlide {
  id: CarouselSlideMode;
  step: string;
  tabLabel: string;
  badge: string;
  titleHtml: string;
  subtitle: string;
  metrics: { label: string; value: string }[];
  ctaLabel: string;
  ctaTo: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'primary',
    step: '01',
    tabLabel: 'Starlink',
    badge: '',
    titleHtml: '',
    subtitle: '',
    metrics: [
      { label: 'Débit descendant', value: '250+ Mbps' },
      { label: 'Latence moyenne', value: '25–45 ms' },
    ],
    ctaLabel: 'Découvrir nos services',
    ctaTo: '/services',
  },
  {
    id: 'secondary',
    step: '02',
    tabLabel: 'Sécurité 360°',
    badge: 'Vidéosurveillance Intelligente',
    titleHtml: 'Sécurité 360° <br /> haute précision.',
    subtitle:
      'Caméras IP 4K vision nocturne, détection intelligente de périmètre et supervision mobile chiffrée pour villas, hôtels et entreprises.',
    metrics: [
      { label: 'Résolution flux', value: '4K UHD' },
      { label: 'Supervision mobile', value: '24/7 chiffrée' },
    ],
    ctaLabel: 'Explorer la sécurité',
    ctaTo: '/services',
  },
  {
    id: 'tertiary',
    step: '03',
    tabLabel: 'Cloud & ERP',
    badge: 'Systèmes & Ingénierie',
    titleHtml: 'Cloud, ERP <br /> & réseaux pro.',
    subtitle:
      'Déploiement Odoo et logiciels de gestion sur mesure, sauvegardes automatisées, téléphonie IPBX et couverture Wi-Fi Mesh multi-zones.',
    metrics: [
      { label: 'Disponibilité cible', value: '99.9%' },
      { label: 'Support Petite Côte', value: '< 2 heures' },
    ],
    ctaLabel: 'Voir nos solutions IT',
    ctaTo: '/services',
  },
];

const CAROUSEL_INTERVAL_MS = 6500;

export default function Home() {
  const content = usePageContent('home', DEFAULT_CONTENT);
  const [heroMode, setHeroMode] = useState<CarouselSlideMode>('primary');
  const [autoPlay, setAutoPlay] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  });
  const [isHoverPaused, setIsHoverPaused] = useState(false);

  const activeSlideIndex = Math.max(
    0,
    HERO_SLIDES.findIndex((s) => s.id === heroMode)
  );
  const currentSlide = HERO_SLIDES[activeSlideIndex];

  useEffect(() => {
    if (!autoPlay || isHoverPaused) return;
    const timer = window.setInterval(() => {
      setHeroMode((prev) => {
        const idx = HERO_SLIDES.findIndex((s) => s.id === prev);
        return HERO_SLIDES[(idx + 1) % HERO_SLIDES.length].id;
      });
    }, CAROUSEL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, isHoverPaused]);

  const handlePrevSlide = () => {
    const prevIdx = (activeSlideIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length;
    setHeroMode(HERO_SLIDES[prevIdx].id);
  };

  const handleNextSlide = () => {
    const nextIdx = (activeSlideIndex + 1) % HERO_SLIDES.length;
    setHeroMode(HERO_SLIDES[nextIdx].id);
  };

  const slideBadge = currentSlide.id === 'primary' ? content.heroBadge : currentSlide.badge;
  const slideTitleHtml =
    currentSlide.id === 'primary' ? content.heroTitle : currentSlide.titleHtml;
  const slideSubtitle =
    currentSlide.id === 'primary' ? content.heroSubtitle : currentSlide.subtitle;

  const telHref = `tel:${content.urgentPhone.replace(/\s+/g, '')}`;

  return (
    <main className="relative page-glass-backdrop text-slate-100 -mt-24 overflow-x-clip">
      <PageBackdrop />

      {/* 1. LIQUID-GLASS HERO + PARALLAX CAROUSEL STAGE */}
      <section className="relative z-10 pt-32 md:pt-36 pb-16 md:pb-24 overflow-hidden">

        <div className="container relative z-10">
          <div
            className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch"
            onMouseEnter={() => setIsHoverPaused(true)}
            onMouseLeave={() => setIsHoverPaused(false)}
          >
            {/* Left Frosted Glass Editorial Console */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 relative rounded-[2rem] spatial-glass border border-white/20 p-6 sm:p-8 flex flex-col justify-between overflow-hidden"
            >
              {/* Top specular glass lip */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
              />
              {/* Soft inner frosted refraction wash */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-white/[0.08] blur-2xl"
              />

              <div className="relative z-10 flex flex-col flex-1 justify-between">
                {/* Header row: clean inline metadata + frosted glass step controls */}
                <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/12">
                  <div className="min-w-0 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-sky-200">
                    <span className="font-mono tabular-nums text-white">
                      {currentSlide.step}/0{HERO_SLIDES.length}
                    </span>
                    <span className="text-white/35" aria-hidden="true">
                      ·
                    </span>
                    <span className="truncate text-slate-200">{slideBadge}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Diapositive précédente"
                      className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.18] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-slate-100 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-300"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoPlay((v) => !v)}
                      aria-label={
                        autoPlay ? 'Mettre le carrousel en pause' : 'Lire le carrousel'
                      }
                      className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.18] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-slate-100 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-300"
                    >
                      {autoPlay ? <Pause size={13} /> : <Play size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Diapositive suivante"
                      className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.18] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-slate-100 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-300"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                {/* Animated Carousel Slide Copy */}
                <div className="py-6 min-h-[245px] sm:min-h-[260px] flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <h1
                        className="text-3xl sm:text-4xl xl:text-[3.1rem] font-extrabold text-white tracking-tight leading-[1.08] mb-4"
                        style={{ textWrap: 'balance' }}
                        dangerouslySetInnerHTML={{ __html: slideTitleHtml }}
                      />

                      <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed mb-6">
                        {slideSubtitle}
                      </p>

                      {/* Hairline metric pair */}
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/12">
                        {currentSlide.metrics.map((metric, idx) => (
                          <div key={idx} className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-medium text-slate-300/80">
                              {metric.label}
                            </span>
                            <span className="font-mono text-sm sm:text-base font-semibold text-white tabular-nums">
                              {metric.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Bottom Controls: Segmented Glass Tabs + Action Buttons */}
                <div className="pt-5 border-t border-white/12 flex flex-col gap-4">
                  <div className="p-1 rounded-2xl bg-black/25 border border-white/15 shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)] grid grid-cols-3 gap-1">
                    {HERO_SLIDES.map((slide) => {
                      const active = heroMode === slide.id;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setHeroMode(slide.id)}
                          className={`relative overflow-hidden px-2.5 py-2.5 min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                            active
                              ? 'text-slate-950'
                              : 'text-slate-200/85 hover:text-white hover:bg-white/[0.08]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="heroGlassSegment"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-xl bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd] border border-white shadow-[0_6px_18px_rgba(255,248,238,0.28),inset_0_1px_0_rgba(255,255,255,1)]"
                            />
                          )}
                          <span className="relative z-10 opacity-75 font-mono tabular-nums">
                            {slide.step}
                          </span>
                          <span className="relative z-10 truncate">{slide.tabLabel}</span>
                          {active && autoPlay && !isHoverPaused && (
                            <motion.span
                              key={`${slide.id}-progress`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{
                                duration: CAROUSEL_INTERVAL_MS / 1000,
                                ease: 'linear',
                              }}
                              className="relative z-10 absolute bottom-0 left-0 right-0 h-[2px] bg-sky-600/80 origin-left"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link to={currentSlide.ctaTo} className="flex-1 min-w-[195px]">
                      <button
                        type="button"
                        className="w-full px-5 py-3.5 min-h-[44px] rounded-full bg-gradient-to-b from-white via-[#f7f8fa] to-[#e4eaf2] hover:to-white text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-[0_14px_30px_-8px_rgba(255,255,255,0.35),inset_0_1px_0_rgba(255,255,255,1)] transition-transform hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
                      >
                        <span>{currentSlide.ctaLabel}</span>
                        <ArrowRight size={16} />
                      </button>
                    </Link>

                    <Link
                      to="/contact"
                      className="px-5 py-3.5 min-h-[44px] rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] text-white font-semibold text-sm flex items-center justify-center transition-colors whitespace-nowrap shrink-0"
                    >
                      Demander un devis
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Interactive Parallax Image & Animated Carousel Stage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 relative min-h-[430px] sm:min-h-[490px] lg:h-full rounded-[2rem] overflow-hidden border border-white/25 spatial-glass shadow-[inset_0_1px_1px_rgba(255,255,255,0.48),inset_0_-1px_1px_rgba(255,255,255,0.12),0_32px_90px_-18px_rgba(2,8,23,0.9)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/65 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-14 bottom-0 z-20 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
              <ParallaxCarouselStage
                variant="home"
                mode={heroMode}
                onModeChange={setHeroMode}
                embeddedFrame
              />
            </motion.div>
          </div>

          {/* Unified Frosted Glass Spec & Coverage Bar */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-10 rounded-[1.75rem] spatial-glass-subtle border border-white/[0.16] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 overflow-hidden"
          >
            {[
              {
                label: 'Disponibilité Réseau',
                value: '99.9%',
                detail: 'Installations Starlink & Wi-Fi Mesh calibrées',
              },
              {
                label: 'Réactivité Support',
                value: '< 2h',
                detail: 'Interventions rapides sur Saly, Mbour & Somone',
              },
              {
                label: 'Clients Équipés',
                value: '300+',
                detail: 'Villas, hôtels, commerces et entreprises',
              },
              {
                label: 'Couverture Locale',
                value: 'Petite Côte',
                detail: 'Saly · Mbour · Ngaparou · Dakar',
              },
            ].map((spec, idx) => (
              <div key={idx} className="px-6 py-5 sm:py-6 flex flex-col gap-1">
                <span className="text-[11px] uppercase tracking-[0.14em] text-sky-200/80 font-semibold">
                  {spec.label}
                </span>
                <span className="text-2xl md:text-3xl font-extrabold text-white tabular-nums tracking-tight">
                  {spec.value}
                </span>
                <span className="text-xs text-slate-300/80 leading-relaxed">
                  {spec.detail}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 2. DOMAINES D'EXPERTISE — ASYMMETRIC FROSTED GLASS BENTO */}
      <section className="relative z-10 py-20 md:py-26 border-t border-white/[0.1] overflow-hidden">
        <div className="container relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sky-300 font-semibold text-xs uppercase tracking-[0.18em] mb-3">
                Pôles Technologiques
              </p>
              <h2
                className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-[1.1]"
                style={{ textWrap: 'balance' }}
              >
                Nos Domaines d&apos;Expertise
              </h2>
            </div>

            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full spatial-glass-subtle border border-white/20 text-white hover:bg-white/[0.14] font-semibold text-sm group whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Voir tous les services</span>
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* Card 1: Starlink (7 cols with coastal photography & frosted glass overlay deck) */}
            <Tilt3DCard
              className="col-span-12 lg:col-span-7"
              innerClassName="!p-0 min-h-[430px]"
              glowColor="rgba(56, 189, 248, 0.22)"
            >
              <div className="relative h-full min-h-[430px] flex flex-col justify-end">
                <img
                  src={starlinkVillaImg}
                  alt={content.starlinkTitle}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060a14] via-[#060a14]/55 to-transparent" />

                <div className="relative z-10 m-3 sm:m-4 rounded-[1.45rem] bg-[#091122]/65 backdrop-blur-xl border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-white/[0.12] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] text-sky-200 flex items-center justify-center">
                      <Satellite size={22} />
                    </div>
                    <span className="text-xs font-mono text-sky-200 tabular-nums">
                      01 · Satellite
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2.5 tracking-tight">
                    {content.starlinkTitle}
                  </h3>
                  <p className="text-slate-200/90 text-sm sm:text-base leading-relaxed mb-5 max-w-xl">
                    {content.starlinkDesc}
                  </p>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-sky-200 transition-colors"
                  >
                    <span>Détails de l&apos;offre</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </Tilt3DCard>

            {/* Card 2: Vidéosurveillance (5 cols) */}
            <Tilt3DCard
              className="col-span-12 lg:col-span-5"
              innerClassName="!p-0 min-h-[430px]"
              glowColor="rgba(20, 184, 166, 0.22)"
              delay={0.08}
            >
              <div className="relative h-full min-h-[430px] flex flex-col justify-end">
                <img
                  src={cctvSecurityImg}
                  alt={content.videoTitle}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060a14] via-[#060a14]/60 to-transparent" />

                <div className="relative z-10 m-3 sm:m-4 rounded-[1.45rem] bg-[#091122]/68 backdrop-blur-xl border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-white/[0.12] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] text-teal-200 flex items-center justify-center">
                      <Shield size={22} />
                    </div>
                    <span className="text-xs font-mono text-teal-200 tabular-nums">
                      02 · Sécurité
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2.5 tracking-tight">
                    {content.videoTitle}
                  </h3>
                  <p className="text-slate-200/90 text-sm sm:text-base leading-relaxed mb-5">
                    {content.videoDesc}
                  </p>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-teal-200 transition-colors"
                  >
                    <span>Nos installations</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </Tilt3DCard>

            {/* Card 3: Logiciels & Web (Full width frosted glass split) */}
            <Tilt3DCard
              className="col-span-12"
              glowColor="rgba(56, 189, 248, 0.18)"
              delay={0.14}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-4 mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-white/[0.1] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.32)] text-sky-200 flex items-center justify-center">
                      <Code size={22} />
                    </div>
                    <span className="text-xs font-mono text-slate-300 tabular-nums">
                      03 · Logiciels &amp; Ingénierie Web
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight">
                    {content.logicielTitle}
                  </h3>
                  <p className="text-slate-200/90 leading-relaxed mb-6 max-w-2xl">
                    {content.logicielDesc}
                  </p>

                  {/* Hairline-divided capability grid (avoids card-in-card nesting) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-white/12 divide-y sm:divide-y-0 sm:divide-x divide-white/10 mb-6">
                    {[
                      { k: 'ERP / Odoo', v: 'Gestion & Stocks' },
                      { k: 'Web & SEO', v: 'Sites Sur Mesure' },
                      { k: 'Cloud Backup', v: 'Zéro Perte' },
                      { k: 'Téléphonie', v: 'IPBX & VoIP' },
                    ].map((mod, idx) => (
                      <div key={idx} className="py-3.5 sm:px-4 first:sm:pl-0 last:sm:pr-0">
                        <p className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">
                          {mod.k}
                        </p>
                        <p className="text-xs font-bold text-white mt-0.5">{mod.v}</p>
                      </div>
                    ))}
                  </div>

                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-sky-200 transition-colors"
                  >
                    <span>Explorer toutes nos solutions</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>

                <div className="lg:col-span-5 relative rounded-[1.5rem] overflow-hidden min-h-[250px] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                  <img
                    src={teamStudioImg}
                    alt={content.logicielTitle}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070b15]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-[#091122]/65 backdrop-blur-lg border border-white/18 px-4 py-2.5 flex items-center justify-between text-xs text-white font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Cpu size={14} className="text-sky-300" />
                      Déploiement Sur Mesure
                    </span>
                    <span className="text-teal-200 font-mono">Sénégal</span>
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* 3. DIRECT SUPPORT & INTERVENTION LIQUID-GLASS BANNER */}
      <section className="relative z-10 py-16 md:py-20 border-t border-white/[0.1]">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="relative rounded-[2.25rem] p-8 md:p-12 lg:p-14 spatial-glass border border-white/22 flex flex-col lg:flex-row items-center justify-between gap-8 overflow-hidden"
          >
            {/* Top specular sheen + subtle coastal emerald refraction */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22)_0%,transparent_70%)] blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16)_0%,transparent_70%)] blur-2xl"
            />

            <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start lg:items-center gap-6 text-center sm:text-left">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/[0.1] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.38)] text-emerald-300 flex items-center justify-center shrink-0">
                <MessageSquare size={32} />
              </div>
              <div>
                <h2
                  className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-white mb-2 tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {content.urgentText}
                </h2>
                <p className="text-slate-200/85 text-sm md:text-base max-w-xl leading-relaxed">
                  Notre équipe technique intervient rapidement à domicile ou en entreprise sur Saly, Mbour et la Somone.
                </p>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 shrink-0">
              <a
                href="https://wa.me/221766952767"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gradient-to-b from-[#34e378] to-[#22c55e] hover:to-[#28d86b] text-slate-950 px-7 py-3.5 min-h-[46px] rounded-full font-bold text-base transition-transform hover:-translate-y-0.5 flex items-center gap-2.5 shadow-[0_14px_32px_-8px_rgba(37,211,102,0.45),inset_0_1px_0_rgba(255,255,255,0.55)] whitespace-nowrap"
              >
                <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M16.05 2.05c-7.7 0-13.9 6.2-13.9 13.9 0 2.46.64 4.86 1.85 6.98L2 29.95l7.18-1.88c2.05 1.1 4.38 1.68 6.82 1.68 7.68 0 13.9-6.2 13.9-13.9S23.75 2.05 16.05 2.05z" />
                </svg>
                <span className="tabular-nums">{content.urgentPhone}</span>
              </a>

              <a
                href={telHref}
                aria-label={`Appeler le ${content.urgentPhone}`}
                className="px-5 py-3.5 min-h-[46px] rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-white font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Phone size={15} />
                <span>Appeler</span>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. CLIENT PROOF — FROSTED GLASS TESTIMONIALS */}
      <section className="relative z-10 py-20 md:py-28 border-t border-white/[0.1] overflow-hidden">
        <div className="container relative z-10">
          <div className="flex flex-col items-center text-center mb-14">
            <div className="inline-flex items-center gap-2 text-sky-300 font-semibold text-xs uppercase tracking-[0.18em] mb-3">
              <Sparkles size={14} />
              <span>Avis Clients Vérifiés</span>
            </div>
            <h2
              className="text-3xl md:text-5xl font-extrabold text-white mb-4 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Ils nous font confiance
            </h2>
            <p className="text-slate-300/85 max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
              Découvrez les retours d&apos;expérience de nos clients particuliers et professionnels sur la Petite Côte.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Amadou Diallo',
                role: '4 avis · Saly',
                content:
                  "L'installation Starlink s'est déroulée de manière très professionnelle. Une équipe réactive et compétente. Je recommande vivement pour toutes les zones isolées.",
                time: 'il y a 2 mois',
              },
              {
                name: 'Marie Ndiaye',
                role: '2 avis · Somone',
                content:
                  'Notre réseau Wi-Fi était une catastrophe. Infotech Pro a tout refait à neuf et installé des caméras de sécurité de haute qualité. Le service après-vente est exceptionnel.',
                time: 'il y a 3 semaines',
              },
              {
                name: 'Jean-Pierre T.',
                role: '1 avis · Mbour',
                content:
                  "Infotech Pro a développé notre site web e-commerce de A à Z. Un travail soigné, dans les délais, et une vraie écoute de nos besoins. Bravo à toute l'équipe.",
                time: 'il y a 4 mois',
              },
            ].map((testimonial, i) => (
              <Tilt3DCard
                key={i}
                delay={i * 0.08}
                glowColor="rgba(56, 189, 248, 0.16)"
              >
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-white/12">
                      <div className="w-11 h-11 rounded-2xl bg-white/[0.1] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] flex items-center justify-center text-white font-bold text-base shrink-0">
                        {testimonial.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-white text-base truncate">
                          {testimonial.name}
                        </h3>
                        <p className="text-xs text-slate-300/80">{testimonial.role}</p>
                      </div>
                      <div className="ml-auto w-5 h-5 shrink-0">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                          />
                          <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                          />
                          <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            fill="#FBBC05"
                          />
                          <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            fill="#EA4335"
                          />
                        </svg>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex gap-1 text-amber-300">
                        {Array.from({ length: 5 }).map((_, j) => (
                          <Star key={j} size={14} fill="currentColor" />
                        ))}
                      </div>
                      <span className="text-xs text-slate-300/75">{testimonial.time}</span>
                    </div>

                    <p className="text-slate-100/90 leading-relaxed text-sm md:text-base">
                      &ldquo;{testimonial.content}&rdquo;
                    </p>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>

          <div className="mt-12 text-center">
            <a
              href="https://share.google/mBZSnGU9KPdJBFxaI"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 spatial-glass-subtle hover:bg-white/[0.15] border border-white/22 text-white font-semibold py-3.5 px-7 rounded-full transition-colors text-sm group whitespace-nowrap"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span>Voir tous nos avis sur Google</span>
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
