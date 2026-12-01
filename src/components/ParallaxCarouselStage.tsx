import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Camera,
  Cast,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Globe,
  Layers,
  MapPin,
  Pause,
  Play,
  Radio,
  Satellite,
  Shield,
  Sparkles,
} from 'lucide-react';

import starlinkVillaImg from '../assets/images/starlink_coastal_villa_1794800663084.jpg';
import cctvSecurityImg from '../assets/images/cctv_smart_security_1796113213339.jpg';
import salyTechHubImg from '../assets/images/saly_tech_hub_1796113214774.jpg';
import datacenterImg from '../assets/images/it_network_datacenter_1794800663860.jpg';
import engineeringStudioImg from '../assets/images/engineering_team_studio_1794800667828.jpg';
import streamingStageImg from '../assets/images/streaming_live_stage_1796113213851.jpg';
import broadcastStudioImg from '../assets/images/broadcast_studio_conference_1794799351862.jpg';

export type CarouselVariant = 'home' | 'services' | 'about' | 'streaming' | 'contact';
export type CarouselSlideMode = 'primary' | 'secondary' | 'tertiary';

export interface ParallaxSlide {
  id: CarouselSlideMode;
  step: string;
  label: string;
  eyebrow: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  metrics: { label: string; value: string }[];
  icon: React.ReactNode;
  accentGradient: string;
}

const SLIDES_BY_VARIANT: Record<CarouselVariant, ParallaxSlide[]> = {
  home: [
    {
      id: 'primary',
      step: '01',
      label: 'Starlink',
      eyebrow: 'Connectivité Satellite · Petite Côte',
      title: 'Starlink & Wi-Fi Mesh longue portée',
      caption: 'Déploiement haute précision pour villas, hôtels et entreprises isolées.',
      image: starlinkVillaImg,
      alt: 'Installation Starlink sur villa côtière moderne à Saly',
      metrics: [
        { label: 'Débit', value: '250+ Mbps' },
        { label: 'Latence', value: '25–45 ms' },
      ],
      icon: <Satellite size={14} />,
      accentGradient: 'from-sky-400/25 via-transparent to-teal-400/15',
    },
    {
      id: 'secondary',
      step: '02',
      label: 'Sécurité 360°',
      eyebrow: 'Vidéosurveillance Intelligente',
      title: 'Protection 4K & supervision mobile',
      caption: 'Caméras IP haute définition, vision nocturne et alertes instantanées chiffrées.',
      image: cctvSecurityImg,
      alt: 'Caméra dôme 4K intelligente installée sur une architecture moderne',
      metrics: [
        { label: 'Flux vidéo', value: '4K UHD' },
        { label: 'Accès distant', value: '24/7' },
      ],
      icon: <Shield size={14} />,
      accentGradient: 'from-teal-400/25 via-transparent to-emerald-400/15',
    },
    {
      id: 'tertiary',
      step: '03',
      label: 'Cloud & ERP',
      eyebrow: 'Ingénierie Systèmes & Web',
      title: 'Réseaux pro, Odoo & Cloud sécurisé',
      caption: 'Infrastructures serveurs, sauvegardes automatisées et applications sur mesure.',
      image: salyTechHubImg,
      alt: "Studio d'ingénierie informatique et salle réseau vitrée face à l'océan",
      metrics: [
        { label: 'Disponibilité', value: '99.9%' },
        { label: 'Support local', value: '< 2h' },
      ],
      icon: <Cpu size={14} />,
      accentGradient: 'from-blue-400/25 via-transparent to-sky-300/15',
    },
  ],
  services: [
    {
      id: 'primary',
      step: '01',
      label: 'Infrastructures',
      eyebrow: 'Réseaux & Administration',
      title: 'Cœur réseau haute disponibilité',
      caption: 'Baies de brassage, routeurs d’entreprise et Wi-Fi professionnel multi-zones.',
      image: datacenterImg,
      alt: 'Infrastructure serveur et réseau haute disponibilité',
      metrics: [
        { label: 'Architecture', value: 'Redondée' },
        { label: 'Sécurité', value: 'Pare-feu Pro' },
      ],
      icon: <Layers size={14} />,
      accentGradient: 'from-sky-400/25 via-transparent to-blue-400/15',
    },
    {
      id: 'secondary',
      step: '02',
      label: 'Starlink & CCTV',
      eyebrow: 'Terrain & Déploiement',
      title: 'Connectivité satellite & protection site',
      caption: 'Installation soignée Starlink et caméras extérieures adaptées au climat côtier.',
      image: cctvSecurityImg,
      alt: 'Système de vidéosurveillance extérieure haute précision',
      metrics: [
        { label: 'Couverture', value: 'Petite Côte' },
        { label: 'Garantie pose', value: 'Certifiée' },
      ],
      icon: <Radio size={14} />,
      accentGradient: 'from-teal-400/25 via-transparent to-sky-400/15',
    },
    {
      id: 'tertiary',
      step: '03',
      label: 'Logiciels & IPBX',
      eyebrow: 'Productivité & Téléphonie',
      title: 'ERP Odoo, Web & Téléphonie IP',
      caption: 'Gestion commerciale, facturation et standards IPBX configurés clé en main.',
      image: salyTechHubImg,
      alt: "Équipe d'ingénieurs pilotant des systèmes cloud et ERP",
      metrics: [
        { label: 'Modules', value: 'Sur Mesure' },
        { label: 'Sauvegarde', value: 'Automatisée' },
      ],
      icon: <Cpu size={14} />,
      accentGradient: 'from-indigo-400/25 via-transparent to-sky-400/15',
    },
  ],
  about: [
    {
      id: 'primary',
      step: '01',
      label: 'Équipe Locale',
      eyebrow: 'Saly · Mbour · Dakar',
      title: 'Ingénierie de proximité au Sénégal',
      caption: "Plus de 10 ans d'accompagnement technique auprès des villas, hôtels et PME.",
      image: engineeringStudioImg,
      alt: "L'équipe d'ingénierie Infotech Pro Sn au travail",
      metrics: [
        { label: 'Interventions', value: '500+' },
        { label: 'Clients', value: '300+' },
      ],
      icon: <Globe size={14} />,
      accentGradient: 'from-sky-400/25 via-transparent to-teal-400/15',
    },
    {
      id: 'secondary',
      step: '02',
      label: 'Hub Petite Côte',
      eyebrow: 'Rayonnement Régional',
      title: 'Infrastructures côtières & hôtellerie',
      caption: 'Standards internationaux déployés sur Saly, Somone, Ngaparou et Dakar.',
      image: starlinkVillaImg,
      alt: 'Connectivité haut débit déployée sur la Petite Côte',
      metrics: [
        { label: 'Réactivité', value: '< 2 heures' },
        { label: 'Zone', value: 'Petite Côte' },
      ],
      icon: <Satellite size={14} />,
      accentGradient: 'from-teal-400/25 via-transparent to-sky-400/15',
    },
    {
      id: 'tertiary',
      step: '03',
      label: 'Partenariats',
      eyebrow: 'Écosystème Certifié',
      title: 'Technologies leaders & veille continue',
      caption: 'Intégration Starlink, Ubiquiti, Cisco, Hikvision, Yeastar et Odoo.',
      image: salyTechHubImg,
      alt: 'Centre de supervision réseau moderne et partenariats IT',
      metrics: [
        { label: 'Partenaires', value: '8 Leaders' },
        { label: 'Salons', value: 'GITEX · GISEC' },
      ],
      icon: <Shield size={14} />,
      accentGradient: 'from-blue-400/25 via-transparent to-teal-300/15',
    },
  ],
  streaming: [
    {
      id: 'primary',
      step: '01',
      label: 'Caméra 4K',
      eyebrow: 'Captation Cinéma & Audio HF',
      title: 'Prise de vue multicaméra stabilisée',
      caption: 'Caméras 4K sur trépieds fluides et gimbals avec liaisons 12G-SDI & NDI.',
      image: streamingStageImg,
      alt: 'Caméra broadcast 4K filmant une conférence sur scène',
      metrics: [
        { label: 'Résolution', value: '4K / 60fps' },
        { label: 'Liaison', value: '12G-SDI / NDI' },
      ],
      icon: <Camera size={14} />,
      accentGradient: 'from-sky-400/25 via-transparent to-blue-500/15',
    },
    {
      id: 'secondary',
      step: '02',
      label: 'Régie Mobile',
      eyebrow: 'Commutation & Habillage Temps Réel',
      title: 'Régie numérique multi-entrées ISO',
      caption: 'Incrustations dynamiques, intégration d’intervenants distants et mixage son.',
      image: broadcastStudioImg,
      alt: 'Régie de diffusion broadcast lors d’une conférence',
      metrics: [
        { label: 'Entrées', value: '8 ISO' },
        { label: 'Latence', value: '< 1.2 sec' },
      ],
      icon: <Layers size={14} />,
      accentGradient: 'from-teal-400/25 via-transparent to-sky-400/15',
    },
    {
      id: 'tertiary',
      step: '03',
      label: 'Diffusion Live',
      eyebrow: 'Multi-Plateformes & Redondance',
      title: 'Streaming sécurisé Fibre + 5G Bonding',
      caption: 'Diffusion simultanée YouTube, LinkedIn, Zoom avec enregistrement Master ProRes.',
      image: datacenterImg,
      alt: 'Infrastructure réseau redondée pour diffusion en direct sans coupure',
      metrics: [
        { label: 'Fiabilité', value: '99.98%' },
        { label: 'Flux', value: 'RTMP / SRT' },
      ],
      icon: <Cast size={14} />,
      accentGradient: 'from-emerald-400/22 via-transparent to-sky-400/15',
    },
  ],
  contact: [
    {
      id: 'primary',
      step: '01',
      label: 'Saly & Mbour',
      eyebrow: 'Intervention Rapide Sur Site',
      title: 'Déplacement sous 2h sur la Petite Côte',
      caption: 'Techniciens basés à Saly Portudal et Mbour pour particuliers et hôtels.',
      image: starlinkVillaImg,
      alt: 'Intervention technique rapide à Saly Portudal et Mbour',
      metrics: [
        { label: 'Délai moyen', value: '< 2 heures' },
        { label: 'Secteur', value: 'Saly · Mbour' },
      ],
      icon: <MapPin size={14} />,
      accentGradient: 'from-sky-400/25 via-transparent to-teal-400/15',
    },
    {
      id: 'secondary',
      step: '02',
      label: 'Étude & Devis',
      eyebrow: 'Audit Technique Personnalisé',
      title: 'Accompagnement de la conception au déploiement',
      caption: 'Analyse réseau, plan de couverture Wi-Fi, caméras et architecture logicielle.',
      image: salyTechHubImg,
      alt: 'Bureau d’étude et ingénierie réseau Infotech Pro Sn',
      metrics: [
        { label: 'Réponse', value: 'Sous 24h' },
        { label: 'Devis', value: 'Gratuit' },
      ],
      icon: <Sparkles size={14} />,
      accentGradient: 'from-teal-400/25 via-transparent to-blue-400/15',
    },
    {
      id: 'tertiary',
      step: '03',
      label: 'Dakar & Projets',
      eyebrow: 'Déploiements Entreprises & Events',
      title: 'Couverture étendue Dakar & Sénégal',
      caption: 'Équipement complet de sièges sociaux, chantiers, conférences et streaming.',
      image: streamingStageImg,
      alt: 'Déploiement événementiel et entreprise à Dakar et au Sénégal',
      metrics: [
        { label: 'Portée', value: 'Tout Sénégal' },
        { label: 'Support', value: '7j/7' },
      ],
      icon: <Globe size={14} />,
      accentGradient: 'from-blue-400/25 via-transparent to-sky-300/15',
    },
  ],
};

interface ParallaxCarouselStageProps {
  variant: CarouselVariant;
  mode?: CarouselSlideMode;
  onModeChange?: (mode: CarouselSlideMode) => void;
  embeddedFrame?: boolean;
  heightClassName?: string;
  autoPlayIntervalMs?: number;
}

export default function ParallaxCarouselStage({
  variant,
  mode: controlledMode,
  onModeChange,
  embeddedFrame = false,
  heightClassName = 'h-[430px] sm:h-[490px] lg:h-[520px]',
  autoPlayIntervalMs = 6000,
}: ParallaxCarouselStageProps) {
  const slides = SLIDES_BY_VARIANT[variant];
  const stageRef = useRef<HTMLDivElement>(null);

  const [internalMode, setInternalMode] = useState<CarouselSlideMode>('primary');
  const activeMode = controlledMode ?? internalMode;
  const activeIndex = Math.max(
    0,
    slides.findIndex((s) => s.id === activeMode)
  );
  const currentSlide = slides[activeIndex];

  const [direction, setDirection] = useState<number>(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  });
  const [isHovered, setIsHovered] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll parallax motion
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const scrollParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-26, 26]
  );

  // Pointer depth parallax motion
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springConfig = { stiffness: 180, damping: 24, mass: 0.6 };
  const smoothPointerX = useSpring(pointerX, springConfig);
  const smoothPointerY = useSpring(pointerY, springConfig);

  const imageParallaxX = useTransform(
    smoothPointerX,
    [-0.5, 0.5],
    prefersReducedMotion ? [0, 0] : [-14, 14]
  );
  const imageParallaxY = useTransform(
    smoothPointerY,
    [-0.5, 0.5],
    prefersReducedMotion ? [0, 0] : [-12, 12]
  );
  const captionParallaxX = useTransform(
    smoothPointerX,
    [-0.5, 0.5],
    prefersReducedMotion ? [0, 0] : [6, -6]
  );
  const captionParallaxY = useTransform(
    smoothPointerY,
    [-0.5, 0.5],
    prefersReducedMotion ? [0, 0] : [5, -5]
  );

  const selectSlide = (nextMode: CarouselSlideMode, dirHint?: number) => {
    const nextIdx = slides.findIndex((s) => s.id === nextMode);
    if (dirHint !== undefined) {
      setDirection(dirHint);
    } else if (nextIdx !== -1) {
      setDirection(nextIdx >= activeIndex ? 1 : -1);
    }
    setInternalMode(nextMode);
    onModeChange?.(nextMode);
  };

  const handlePrev = () => {
    const prevIdx = (activeIndex - 1 + slides.length) % slides.length;
    selectSlide(slides[prevIdx].id, -1);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % slides.length;
    selectSlide(slides[nextIdx].id, 1);
  };

  // Auto-advance only when uncontrolled (if parent drives `mode`, parent handles timer if desired; if uncontrolled or non-home, advance automatically)
  useEffect(() => {
    if (!isAutoPlaying || isHovered || controlledMode !== undefined) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setInternalMode((prev) => {
        const idx = slides.findIndex((s) => s.id === prev);
        const next = slides[(idx + 1) % slides.length].id;
        onModeChange?.(next);
        return next;
      });
    }, autoPlayIntervalMs);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isHovered, controlledMode, slides, autoPlayIntervalMs, onModeChange]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  const imageFailed = !!failedImages[currentSlide.id];

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => setIsHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={
        embeddedFrame
          ? 'relative w-full h-full min-h-[430px] sm:min-h-[490px] overflow-hidden select-none'
          : `relative w-full ${heightClassName} rounded-[2rem] overflow-hidden border border-white/25 spatial-glass shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_32px_90px_-18px_rgba(2,8,23,0.9)] select-none`
      }
    >
      {/* Top & bottom crystal specular rim highlights */}
      {!embeddedFrame && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-14 bottom-0 z-20 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
        </>
      )}

      {/* Animated Parallax Image Plane */}
      <motion.div
        style={{ y: scrollParallaxY }}
        className="absolute -inset-6 z-0 will-change-transform"
      >
        <motion.div
          style={{ x: imageParallaxX, y: imageParallaxY }}
          className="relative w-full h-full will-change-transform"
        >
          <AnimatePresence mode="sync" custom={direction}>
            <motion.div
              key={currentSlide.id}
              custom={direction}
              initial={{
                opacity: 0,
                scale: prefersReducedMotion ? 1 : 1.08,
                x: prefersReducedMotion ? 0 : direction * 34,
              }}
              animate={{
                opacity: 1,
                scale: prefersReducedMotion ? 1 : 1.03,
                x: 0,
              }}
              exit={{
                opacity: 0,
                scale: prefersReducedMotion ? 1 : 0.99,
                x: prefersReducedMotion ? 0 : -direction * 26,
              }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              {!imageFailed ? (
                <motion.img
                  src={currentSlide.image}
                  alt={currentSlide.alt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [currentSlide.id]: true }))
                  }
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { scale: [1.02, 1.08, 1.02] }
                  }
                  transition={{
                    duration: 16,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0d1f3d] via-[#0a182e] to-[#060c1a] flex flex-col items-center justify-center gap-3 p-8 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-white/[0.1] border border-white/20 flex items-center justify-center text-sky-200">
                    {currentSlide.icon}
                  </div>
                  <p className="text-lg font-bold text-white">{currentSlide.title}</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Mode-reactive soft optical glass sheen & contrast scrim */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[2] bg-gradient-to-br ${currentSlide.accentGradient} transition-colors duration-500`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-[#050914]/92 via-[#060c1b]/42 to-[#070d1b]/30"
      />

      {/* Top HUD Bar: Eyebrow metadata + Carousel Controls */}
      <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-3">
        <div className="px-3.5 py-1.5 rounded-full bg-[#091224]/55 backdrop-blur-xl border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.32)] flex items-center gap-2 text-[11px] font-semibold text-sky-100 max-w-[70%]">
          <span className="font-mono tabular-nums text-white shrink-0">
            {currentSlide.step}/0{slides.length}
          </span>
          <span className="text-white/35" aria-hidden="true">
            ·
          </span>
          <span className="truncate">{currentSlide.eyebrow}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Image précédente"
            className="w-9 h-9 rounded-full bg-[#091224]/60 hover:bg-white/[0.2] backdrop-blur-xl border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            <ChevronLeft size={16} />
          </button>
          {controlledMode === undefined && (
            <button
              type="button"
              onClick={() => setIsAutoPlaying((v) => !v)}
              aria-label={isAutoPlaying ? 'Mettre en pause' : 'Lire le carrousel'}
              className="w-9 h-9 rounded-full bg-[#091224]/60 hover:bg-white/[0.2] backdrop-blur-xl border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-300"
            >
              {isAutoPlaying ? <Pause size={13} /> : <Play size={13} />}
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Image suivante"
            className="w-9 h-9 rounded-full bg-[#091224]/60 hover:bg-white/[0.2] backdrop-blur-xl border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Bottom Parallax Frosted Glass Caption + Slide Selector Dock */}
      <motion.div
        style={{ x: captionParallaxX, y: captionParallaxY }}
        className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 flex flex-col gap-3 will-change-transform"
      >
        {/* Glass Info Overlay */}
        <div className="rounded-[1.45rem] bg-[#081020]/62 backdrop-blur-xl border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] p-4 sm:p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
            >
              <div className="min-w-0">
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight truncate">
                  {currentSlide.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-200/90 mt-1 line-clamp-2 leading-relaxed">
                  {currentSlide.caption}
                </p>
              </div>

              <div className="flex items-center gap-5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/12">
                {currentSlide.metrics.map((m, idx) => (
                  <div key={idx} className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-sky-200/80 font-semibold">
                      {m.label}
                    </span>
                    <span className="font-mono text-xs sm:text-sm font-bold text-white tabular-nums">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Segmented Glass Carousel Tabs */}
        <div className="mx-auto w-full max-w-lg p-1 rounded-full bg-[#091122]/75 backdrop-blur-xl border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] grid grid-cols-3 gap-1">
          {slides.map((slide) => {
            const isSelected = activeMode === slide.id;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => selectSlide(slide.id)}
                className={`relative overflow-hidden px-3 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1.5 ${
                  isSelected
                    ? 'text-slate-950'
                    : 'text-slate-200 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId={`parallax-dock-${variant}`}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd] border border-white shadow-[0_6px_18px_rgba(255,248,238,0.28),inset_0_1px_0_rgba(255,255,255,1)]"
                  />
                )}
                <span className="relative z-10 shrink-0">{slide.icon}</span>
                <span className="relative z-10 truncate">{slide.label}</span>
                {isSelected &&
                  isAutoPlaying &&
                  !isHovered &&
                  controlledMode === undefined && (
                    <motion.span
                      key={`${slide.id}-progress`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: autoPlayIntervalMs / 1000,
                        ease: 'linear',
                      }}
                      className="relative z-10 absolute bottom-0 left-3 right-3 h-[2px] bg-sky-600/80 origin-left"
                    />
                  )}
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
