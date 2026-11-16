import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  Camera,
  Cast,
  Film,
  Layers,
  Mic,
  MonitorPlay,
  Presentation,
  Radio,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import Broadcast3DScene, { BroadcastMode } from '../components/Broadcast3DScene';
import studioImg from '../assets/images/broadcast_studio_conference_1794799351862.jpg';

const DEFAULT_CONTENT = {
  badge: 'Entreprise & Événementiel',
  title: 'Captation & Live Streaming',
  subtitle:
    "Nous proposons des solutions professionnelles sur-mesure pour la couverture de vos événements. De la captation d'image à la diffusion en direct, en passant par le montage vidéo et la visioconférence.",
  heroTitle: 'Qualité Broadcast pour vos événements',
  heroDesc:
    "Faites rayonner votre entreprise à l'international grâce à une diffusion en direct stable et professionnelle sur les plateformes de votre choix.",
};

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  delay?: number;
}

function Tilt3DCard({
  children,
  className = '',
  glowColor = 'rgba(56, 189, 248, 0.16)',
  delay = 0,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${spotX}% ${spotY}%, ${glowColor}, transparent 68%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px);
    mouseY.set(py);
    spotX.set(px * 100);
    spotY.set(py * 100);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: 1100,
      }}
      className={className}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full rounded-[1.75rem] bg-[#0b1222] border border-white/10 p-7 md:p-8 overflow-hidden shadow-[0_24px_60px_-20px_rgba(2,6,23,0.75)] transition-colors duration-300 hover:border-sky-400/30"
      >
        <motion.div
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
        <div className="relative z-10 h-full flex flex-col justify-between" style={{ transform: 'translateZ(20px)' }}>
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

const PIPELINE_STEPS: {
  id: string;
  mode: BroadcastMode;
  step: string;
  title: string;
  desc: string;
  metrics: { label: string; value: string }[];
  icon: React.ReactNode;
}[] = [
  {
    id: 'capture',
    mode: 'camera',
    step: '01',
    title: 'Captation & Prise de Son',
    desc: 'Caméras 4K cinéma sur stabilisateurs, optiques téléobjectif et parc micros HF redondants pour saisir chaque intervention avec netteté.',
    metrics: [
      { label: 'Flux vidéo', value: '4K / 60fps' },
      { label: 'Liaison', value: '12G-SDI & NDI' },
    ],
    icon: <Camera size={22} />,
  },
  {
    id: 'regie',
    mode: 'studio',
    step: '02',
    title: 'Régie Numérique & Habillage',
    desc: 'Commutation en direct, incrustation de synthés dynamiques, intégration d’intervenants distants et monitoring waveform en temps réel.',
    metrics: [
      { label: 'Commutation', value: '8 entrées ISO' },
      { label: 'Latence', value: '< 1.2 sec' },
    ],
    icon: <Layers size={22} />,
  },
  {
    id: 'stream',
    mode: 'stream',
    step: '03',
    title: 'Diffusion Multi-Plateformes & Replay',
    desc: 'Encodage matériel double route (fibre + 5G bonding) vers YouTube, LinkedIn, Twitch ou portail privé avec enregistrement Master ProRes.',
    metrics: [
      { label: 'Disponibilité', value: '99.98%' },
      { label: 'Livraison', value: 'Master + Teaser' },
    ],
    icon: <Cast size={22} />,
  },
];

export default function Streaming() {
  const content = usePageContent('streaming', DEFAULT_CONTENT);
  const [studioMode, setStudioMode] = useState<BroadcastMode>('camera');

  const activePipeline =
    PIPELINE_STEPS.find((s) => s.mode === studioMode) || PIPELINE_STEPS[0];

  return (
    <main className="bg-[#060913] text-slate-100 -mt-24 overflow-x-clip">
      {/* 1. SPATIAL GPT/ASTRA HERO */}
      <section className="relative pt-32 md:pt-36 pb-20 md:pb-24 overflow-hidden">
        {/* Volumetric Atmospheric Glows (Ambient Depth) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-[620px] h-[620px] rounded-full bg-blue-600/20 blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-32 -right-24 w-[520px] h-[520px] rounded-full bg-teal-500/15 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 flex flex-col items-start"
            >
              <div className="inline-flex items-center gap-2.5 text-sky-400 font-semibold text-xs uppercase tracking-[0.18em] mb-5">
                <span className="w-7 h-[2px] bg-gradient-to-r from-sky-400 to-teal-400" />
                <span>{content.badge}</span>
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-white tracking-tight leading-[1.08] mb-6"
                style={{ textWrap: 'balance' }}
              >
                {content.title}
              </h1>

              <p className="text-base md:text-lg text-slate-300/90 leading-relaxed mb-8 max-w-xl">
                {content.subtitle}
              </p>

              {/* Mode Quick Switcher */}
              <div className="w-full max-w-md mb-8 p-2 rounded-2xl bg-white/[0.04] border border-white/10 grid grid-cols-3 gap-1.5">
                {PIPELINE_STEPS.map((item) => {
                  const isSelected = studioMode === item.mode;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStudioMode(item.mode)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-blue-600/25'
                          : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="opacity-70 tabular-nums">{item.step}</span>
                      <span>
                        {item.mode === 'camera'
                          ? 'Caméra'
                          : item.mode === 'studio'
                          ? 'Régie'
                          : 'Live'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link to="/contact">
                  <button
                    type="button"
                    className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-semibold text-sm flex items-center gap-2.5 shadow-xl shadow-blue-600/25 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Demander un devis broadcast</span>
                    <ArrowRight size={17} />
                  </button>
                </Link>

                <a
                  href="#services-broadcast"
                  className="px-6 py-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 font-semibold text-sm transition-all whitespace-nowrap shrink-0"
                >
                  Explorer les services
                </a>
              </div>
            </motion.div>

            {/* Real-Time 3D WebGL Broadcast Rig Centerpiece */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 relative"
            >
              <div className="relative rounded-[2.2rem] p-[1px] bg-gradient-to-br from-sky-400/40 via-white/10 to-teal-400/30 shadow-[0_30px_90px_-20px_rgba(37,99,235,0.35)]">
                <Broadcast3DScene
                  mode={studioMode}
                  onModeChange={setStudioMode}
                />
              </div>
            </motion.div>
          </div>

          {/* 2. TELEMETRY & SPEC STRIP */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-16 pt-10 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8"
          >
            {[
              {
                label: 'Qualité Mastering',
                value: '4K / 60fps',
                detail: 'Signal natif 10-bit SDI & NDI',
              },
              {
                label: 'Latence Streaming',
                value: '< 1.5s',
                detail: 'Encodage matériel ultra-basse latence',
              },
              {
                label: 'Simultanéité',
                value: 'Multi-Flux',
                detail: 'YouTube, LinkedIn, Zoom & portails privés',
              },
              {
                label: 'Sécurité Réseau',
                value: '100% Redondé',
                detail: 'Agrégation Fibre + 4G/5G multi-opérateurs',
              },
            ].map((spec, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-1.5 border-t border-white/10 pt-4 lg:border-t-0 lg:pt-0"
              >
                <span className="text-xs uppercase tracking-[0.14em] text-slate-400 font-semibold">
                  {spec.label}
                </span>
                <span className="text-2xl md:text-3xl font-bold text-white tabular-nums tracking-tight">
                  {spec.value}
                </span>
                <span className="text-xs text-slate-400 leading-relaxed">
                  {spec.detail}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 3. INTERACTIVE 3D TILT BENTO GRID (NOS SERVICES DE PRODUCTION) */}
      <section id="services-broadcast" className="relative py-20 md:py-28 border-t border-white/[0.06] bg-[#070b15]">
        <div className="container relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5 text-teal-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
                <span className="w-6 h-[2px] bg-teal-400" />
                <span>Savoir-Faire Technique</span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold text-white tracking-tight leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Architecture de Production 3D &amp; Régie Mobile
              </h2>
            </div>
            <p className="text-slate-400 text-sm md:text-base max-w-md leading-relaxed">
              Survolez chaque module pour explorer nos briques matérielles et logicielles déployées sur vos événements.
            </p>
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* Card 01 — Featured Wide (7 cols) */}
            <Tilt3DCard
              className="col-span-12 lg:col-span-7 group"
              glowColor="rgba(56, 189, 248, 0.20)"
            >
              <div className="flex items-start justify-between gap-4 mb-8">
                <div className="w-13 h-13 rounded-2xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center">
                  <Camera size={26} />
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  01 / CAPTATION
                </span>
              </div>
              <div>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight">
                  Captation Vidéo Multicaméra
                </h3>
                <p className="text-slate-300/90 leading-relaxed mb-7 max-w-xl">
                  Couverture de galas, séminaires et conférences avec plusieurs angles de vue motorisés et opérateurs cinéma pour une réalisation dynamique en direct.
                </p>
                {/* Micro architectural diagram */}
                <div className="grid grid-cols-3 gap-3 pt-5 border-t border-white/10">
                  {['CAM A · Plan Large', 'CAM B · Pupitre', 'CAM C · Gimbal'].map(
                    (cam, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2.5 text-xs font-medium text-slate-300 flex items-center justify-between"
                      >
                        <span className="truncate">{cam}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0 ml-2" />
                      </div>
                    )
                  )}
                </div>
              </div>
            </Tilt3DCard>

            {/* Card 02 — Streaming (5 cols) */}
            <Tilt3DCard
              className="col-span-12 lg:col-span-5 group"
              glowColor="rgba(20, 184, 166, 0.22)"
              delay={0.08}
            >
              <div className="flex items-start justify-between gap-4 mb-8">
                <div className="w-13 h-13 rounded-2xl bg-teal-500/15 border border-teal-400/30 text-teal-400 flex items-center justify-center">
                  <Cast size={26} />
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  02 / DIFFUSION
                </span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                  Live Streaming Multi-Flux
                </h3>
                <p className="text-slate-300/90 leading-relaxed mb-7">
                  Diffusion en direct fluide et stable vers YouTube, Facebook, LinkedIn ou vos plateformes privées avec habillage graphique temps réel.
                </p>
                <div className="flex items-center justify-between pt-5 border-t border-white/10 text-xs text-slate-300">
                  <span className="flex items-center gap-2">
                    <Wifi size={15} className="text-teal-400" />
                    Bonding Multi-Lien
                  </span>
                  <span className="font-mono text-teal-300 tabular-nums">
                    RTMP / SRT / HLS
                  </span>
                </div>
              </div>
            </Tilt3DCard>

            {/* Card 03 (4 cols) */}
            <Tilt3DCard
              className="col-span-12 md:col-span-6 lg:col-span-4 group"
              glowColor="rgba(59, 130, 246, 0.20)"
              delay={0.12}
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/30 text-blue-400 flex items-center justify-center">
                  <Presentation size={24} />
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  03 / HYBRIDE
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2.5 tracking-tight">
                  Visioconférence &amp; Hybride
                </h3>
                <p className="text-sm text-slate-300/85 leading-relaxed">
                  Mise en relation fluide pour vos réunions complexes, avec intégration bidirectionnelle d'intervenants distants en haute définition sur scène.
                </p>
              </div>
            </Tilt3DCard>

            {/* Card 04 (4 cols) */}
            <Tilt3DCard
              className="col-span-12 md:col-span-6 lg:col-span-4 group"
              glowColor="rgba(168, 85, 247, 0.20)"
              delay={0.16}
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-400/30 text-purple-400 flex items-center justify-center">
                  <Film size={24} />
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  04 / POST-PROD
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2.5 tracking-tight">
                  Montage &amp; Post-Production
                </h3>
                <p className="text-sm text-slate-300/85 leading-relaxed">
                  Création de teasers, aftermovies, étalonnage colorimétrique et capsules institutionnelles livrés rapidement pour prolonger l'impact de l'événement.
                </p>
              </div>
            </Tilt3DCard>

            {/* Card 05 (4 cols) */}
            <Tilt3DCard
              className="col-span-12 md:col-span-6 lg:col-span-4 group"
              glowColor="rgba(245, 158, 11, 0.20)"
              delay={0.2}
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-400 flex items-center justify-center">
                  <Mic size={24} />
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  05 / AUDIO
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2.5 tracking-tight">
                  Sonorisation Professionnelle
                </h3>
                <p className="text-sm text-slate-300/85 leading-relaxed">
                  Prise de son numérique cristalline avec micros sans fil, pupitres ou cravates et mixage dédié au flux stream pour zéro larsen ni saturation.
                </p>
              </div>
            </Tilt3DCard>

            {/* Card 06 — Full Width Showcase (12 cols) */}
            <Tilt3DCard
              className="col-span-12 group"
              glowColor="rgba(244, 63, 94, 0.18)"
              delay={0.24}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-400 flex items-center justify-center">
                      <MonitorPlay size={24} />
                    </div>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      06 / SCÉNOGRAPHIE &amp; LED
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2.5 tracking-tight">
                    Écrans Géants LED &amp; Éclairage Scénique
                  </h3>
                  <p className="text-slate-300/90 leading-relaxed max-w-2xl">
                    Location et installation de murs d'images LED haute luminosité, retours de scène conférenciers et éclairage broadcast calibré caméra pour sublimer vos plateaux.
                  </p>
                </div>

                <div className="lg:col-span-4 grid grid-cols-2 gap-3">
                  {[
                    { k: 'Murs LED', v: 'Pitch 2.6 mm' },
                    { k: 'Lumière', v: '5600K IRC 96+' },
                    { k: 'Retours', v: 'Double Prompt' },
                    { k: 'Installation', v: 'Clé en main' },
                  ].map((spec, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3.5"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-slate-400">
                        {spec.k}
                      </p>
                      <p className="text-sm font-bold text-white mt-0.5 tabular-nums">
                        {spec.v}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* 4. PIPELINE BROADCAST INTERACTIF */}
      <section className="relative py-20 md:py-28 bg-[#090e1c] border-t border-white/[0.06]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2.5 text-sky-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
                <Sparkles size={14} />
                <span>Workflow Régie</span>
              </div>
              <h2
                className="text-3xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.12] mb-5"
                style={{ textWrap: 'balance' }}
              >
                {content.heroTitle}
              </h2>
              <p className="text-slate-300/90 leading-relaxed mb-8">
                {content.heroDesc}
              </p>

              {/* Active Step Card Highlight */}
              <div className="rounded-2xl bg-gradient-to-br from-blue-600/15 to-teal-500/10 border border-sky-400/25 p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-sky-300">
                    Phase Active · {activePipeline.step}
                  </span>
                  <Radio size={16} className="text-teal-400" />
                </div>
                <p className="text-lg font-bold text-white mb-2">
                  {activePipeline.title}
                </p>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                  {activePipeline.metrics.map((m, idx) => (
                    <div key={idx}>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400">
                        {m.label}
                      </p>
                      <p className="text-sm font-bold text-white tabular-nums mt-0.5">
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4">
              {PIPELINE_STEPS.map((step, index) => {
                const isActive = studioMode === step.mode;
                return (
                  <motion.button
                    key={step.id}
                    type="button"
                    onClick={() => setStudioMode(step.mode)}
                    initial={{ opacity: 0, x: 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: index * 0.08 }}
                    className={`w-full text-left rounded-[1.5rem] p-6 md:p-7 border transition-all duration-300 cursor-pointer flex items-start gap-5 ${
                      isActive
                        ? 'bg-[#0f182e] border-sky-400/45 shadow-[0_18px_45px_-15px_rgba(37,99,235,0.4)]'
                        : 'bg-[#0b1120] border-white/10 hover:border-white/25 hover:bg-[#0d1528]'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-gradient-to-br from-blue-600 to-sky-500 text-white'
                          : 'bg-white/[0.05] text-slate-300'
                      }`}
                    >
                      {step.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-4 mb-1.5">
                        <h3 className="text-lg md:text-xl font-bold text-white">
                          {step.title}
                        </h3>
                        <span
                          className={`text-xs font-mono tabular-nums shrink-0 ${
                            isActive ? 'text-sky-400' : 'text-slate-500'
                          }`}
                        >
                          {step.step}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300/85 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. SECTEURS & ADAPTABILITÉ (SPLIT STUDIO SHOWCASE) */}
      <section className="py-20 md:py-28 bg-[#060913] border-t border-white/[0.06]">
        <div className="container">
          <div className="rounded-[2.25rem] overflow-hidden bg-[#0b1222] border border-white/10 grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-[0_30px_90px_-30px_rgba(0,0,0,0.9)]">
            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2.5 text-teal-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
                <span className="w-6 h-[2px] bg-teal-400" />
                <span>Secteurs &amp; Adaptabilité</span>
              </div>

              <h2
                className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight mb-9"
                style={{ textWrap: 'balance' }}
              >
                À qui s'adressent nos solutions de diffusion ?
              </h2>

              <ul className="space-y-7">
                {[
                  {
                    icon: <ShieldCheck size={20} />,
                    title: 'Grandes Entreprises & Institutions',
                    text: 'Assemblées générales, communications internes, keynotes et lancements de produits sécurisés.',
                  },
                  {
                    icon: <Radio size={20} />,
                    title: 'Événementiel, Salons & Spectacles',
                    text: 'Forums internationaux, conférences tech, concerts et rencontres culturelles ou sportives.',
                  },
                  {
                    icon: <Users size={20} />,
                    title: 'Éducation, Universités & Formation',
                    text: 'Cours magistraux en direct, colloques académiques, webinaires et dispositifs E-learning.',
                  },
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-4 group">
                    <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/10 text-sky-400 flex items-center justify-center shrink-0 group-hover:bg-sky-500 group-hover:text-white group-hover:border-sky-400 transition-colors duration-300">
                      {item.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-300/85 leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 relative min-h-[360px] lg:min-h-full overflow-hidden group">
              <img
                src={studioImg}
                alt="Régie de diffusion broadcast et plateau conférence"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b1222] via-[#0b1222]/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1222]/90 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 p-5 rounded-2xl bg-[#070b14]/90 border border-white/15 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-sky-400 font-semibold">
                    Régie Mobile Déployable
                  </p>
                  <p className="text-sm font-bold text-white mt-0.5">
                    Intervention Dakar &amp; International
                  </p>
                </div>
                <span className="text-xs font-mono text-teal-300 tabular-nums shrink-0">
                  24/7 SUPPORT
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CTA CONVERSION BANNER */}
      <section className="pb-24 pt-6 bg-[#060913]">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative rounded-[2.25rem] p-10 md:p-16 lg:p-20 overflow-hidden bg-gradient-to-br from-[#0e1a36] via-[#0b1327] to-[#081b29] border border-sky-400/20 text-center flex flex-col items-center shadow-2xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-sky-500/20 blur-[110px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-teal-400/15 blur-[100px]"
            />

            <div className="relative z-10 max-w-2xl mx-auto">
              <h2
                className="text-3xl md:text-5xl font-bold text-white mb-5 tracking-tight leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Prêt à propulser votre prochain événement en direct ?
              </h2>
              <p className="text-slate-300 text-base md:text-lg mb-9 leading-relaxed">
                Contactez nos ingénieurs vision et techniciens audiovisuels pour concevoir votre dispositif de captation et diffusion sur-mesure.
              </p>

              <Link to="/contact">
                <button
                  type="button"
                  className="px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-semibold flex items-center gap-3 shadow-xl shadow-blue-600/30 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Obtenir un devis gratuit</span>
                  <ArrowRight size={19} />
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
