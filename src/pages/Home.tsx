import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Code,
  Cpu,
  MessageSquare,
  Satellite,
  Shield,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import Spatial3DShowcase, { SpatialSceneMode } from '../components/Spatial3DShowcase';
import Tilt3DCard from '../components/Tilt3DCard';
import starlinkVillaImg from '../assets/images/starlink_coastal_villa_1794800663084.jpg';
import datacenterImg from '../assets/images/it_network_datacenter_1794800663860.jpg';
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

const HERO_MODES: { id: SpatialSceneMode; label: string; step: string }[] = [
  { id: 'primary', label: 'Starlink', step: '01' },
  { id: 'secondary', label: 'Sécurité', step: '02' },
  { id: 'tertiary', label: 'Cloud', step: '03' },
];

export default function Home() {
  const content = usePageContent('home', DEFAULT_CONTENT);
  const [heroMode, setHeroMode] = useState<SpatialSceneMode>('primary');

  return (
    <main className="bg-[#060913] text-slate-100 -mt-24 overflow-x-clip">
      {/* 1. SPATIAL GPT/ASTRA HERO WITH REAL-TIME 3D SCENE */}
      <section className="relative pt-32 md:pt-36 pb-20 md:pb-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-[620px] h-[620px] rounded-full bg-blue-600/20 blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-28 -right-24 w-[520px] h-[520px] rounded-full bg-teal-500/15 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 flex flex-col items-start"
            >
              <div className="inline-flex items-center gap-2.5 text-sky-400 font-semibold text-xs uppercase tracking-[0.18em] mb-5">
                <span className="w-7 h-[2px] bg-gradient-to-r from-sky-400 to-teal-400" />
                <span>{content.heroBadge}</span>
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-white tracking-tight leading-[1.08] mb-6"
                style={{ textWrap: 'balance' }}
                dangerouslySetInnerHTML={{ __html: content.heroTitle }}
              />

              <p className="text-base md:text-lg text-slate-300/90 leading-relaxed mb-8 max-w-xl">
                {content.heroSubtitle}
              </p>

              {/* Synced 3D Mode Quick Switcher */}
              <div className="w-full max-w-md mb-8 p-2 rounded-2xl bg-white/[0.04] border border-white/10 grid grid-cols-3 gap-1.5">
                {HERO_MODES.map((m) => {
                  const active = heroMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHeroMode(m.id)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1.5 ${
                        active
                          ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-blue-600/25'
                          : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="opacity-70 tabular-nums">{m.step}</span>
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link to="/services">
                  <button
                    type="button"
                    className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-semibold text-sm flex items-center gap-2.5 shadow-xl shadow-blue-600/25 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Découvrir nos services</span>
                    <ArrowRight size={17} />
                  </button>
                </Link>

                <Link
                  to="/contact"
                  className="px-6 py-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 font-semibold text-sm transition-all whitespace-nowrap shrink-0"
                >
                  Demander un devis
                </Link>
              </div>
            </motion.div>

            {/* Real-Time Interactive 3D Centerpiece */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 relative"
            >
              <div className="relative rounded-[2.2rem] p-[1px] bg-gradient-to-br from-sky-400/40 via-white/10 to-teal-400/30 shadow-[0_30px_90px_-20px_rgba(37,99,235,0.35)]">
                <Spatial3DShowcase
                  variant="home"
                  mode={heroMode}
                  onModeChange={setHeroMode}
                />
              </div>
            </motion.div>
          </div>

          {/* 2. TELEMETRY & COVERAGE SPEC STRIP */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-16 pt-10 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8"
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
              <div key={idx} className="flex flex-col gap-1.5">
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

      {/* 3. DOMAINES D'EXPERTISE — ASYMMETRIC 3D TILT BENTO */}
      <section className="relative py-20 md:py-28 border-t border-white/[0.06] bg-[#070b15]">
        <div className="container relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5 text-teal-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
                <span className="w-6 h-[2px] bg-teal-400" />
                <span>Pôles Technologiques</span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold text-white tracking-tight leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Nos Domaines d&apos;Expertise
              </h2>
            </div>
            <Link
              to="/services"
              className="text-sky-400 hover:text-sky-300 font-semibold text-sm flex items-center gap-2 group whitespace-nowrap shrink-0"
            >
              <span>Voir tous les services</span>
              <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* Card 1: Starlink (7 cols with local coastal villa imagery) */}
            <Tilt3DCard
              className="col-span-12 lg:col-span-7"
              innerClassName="!p-0 min-h-[420px]"
              glowColor="rgba(56, 189, 248, 0.22)"
            >
              <div className="relative h-full min-h-[420px] flex flex-col justify-end p-8 md:p-10">
                <img
                  src={starlinkVillaImg}
                  alt={content.starlinkTitle}
                  className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/75 to-transparent" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/40 text-sky-300 flex items-center justify-center">
                      <Satellite size={24} />
                    </div>
                    <span className="text-xs font-mono text-sky-300 tabular-nums">
                      01 / SATELLITE
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight">
                    {content.starlinkTitle}
                  </h3>
                  <p className="text-slate-200/90 leading-relaxed mb-6 max-w-xl">
                    {content.starlinkDesc}
                  </p>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-sky-400 hover:text-sky-300 transition-colors"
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
              innerClassName="!p-0 min-h-[420px]"
              glowColor="rgba(20, 184, 166, 0.22)"
              delay={0.08}
            >
              <div className="relative h-full min-h-[420px] flex flex-col justify-end p-8 md:p-10">
                <img
                  src={datacenterImg}
                  alt={content.videoTitle}
                  className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/80 to-transparent" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/40 text-teal-300 flex items-center justify-center">
                      <Shield size={24} />
                    </div>
                    <span className="text-xs font-mono text-teal-300 tabular-nums">
                      02 / SÉCURITÉ
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight">
                    {content.videoTitle}
                  </h3>
                  <p className="text-slate-200/90 leading-relaxed mb-6">
                    {content.videoDesc}
                  </p>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-teal-400 hover:text-teal-300 transition-colors"
                  >
                    <span>Nos installations</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </Tilt3DCard>

            {/* Card 3: Logiciels & Web (Full width split 12 cols) */}
            <Tilt3DCard
              className="col-span-12"
              glowColor="rgba(59, 130, 246, 0.2)"
              delay={0.14}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-4 mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/35 text-blue-400 flex items-center justify-center">
                      <Code size={24} />
                    </div>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      03 / LOGICIELS &amp; INGÉNIERIE WEB
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight">
                    {content.logicielTitle}
                  </h3>
                  <p className="text-slate-300/90 leading-relaxed mb-6 max-w-2xl">
                    {content.logicielDesc}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                    {[
                      { k: 'ERP / Odoo', v: 'Gestion & Stocks' },
                      { k: 'Web & SEO', v: 'Sites Sur Mesure' },
                      { k: 'Cloud Backup', v: 'Zéro Perte' },
                      { k: 'Téléphonie', v: 'IPBX & VoIP' },
                    ].map((mod, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3"
                      >
                        <p className="text-[11px] uppercase tracking-wider text-sky-400 font-semibold">
                          {mod.k}
                        </p>
                        <p className="text-xs font-bold text-white mt-0.5">{mod.v}</p>
                      </div>
                    ))}
                  </div>

                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-sky-400 hover:text-sky-300 transition-colors"
                  >
                    <span>Explorer toutes nos solutions</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>

                <div className="lg:col-span-5 relative rounded-2xl overflow-hidden min-h-[240px] border border-white/10">
                  <img
                    src={teamStudioImg}
                    alt={content.logicielTitle}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#060913]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Cpu size={14} className="text-sky-400" />
                      Déploiement Sur Mesure
                    </span>
                    <span className="text-teal-300 font-mono">SÉNÉGAL</span>
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* 4. EMERGENCY WHATSAPP DISPATCH BANNER */}
      <section className="py-16 md:py-20 bg-[#060913] border-t border-white/[0.06]">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="rounded-[2.25rem] p-8 md:p-12 lg:p-14 bg-gradient-to-br from-[#0c1a2e] via-[#0a1426] to-[#081f24] border border-teal-400/25 flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-emerald-500/15 blur-[100px]"
            />

            <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start lg:items-center gap-6 text-center sm:text-left">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-400 flex items-center justify-center shrink-0">
                <MessageSquare size={34} />
              </div>
              <div>
                <h2
                  className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {content.urgentText}
                </h2>
                <p className="text-slate-300/90 text-sm md:text-base max-w-xl leading-relaxed">
                  Notre équipe technique intervient rapidement à domicile ou en entreprise sur Saly, Mbour et la Somone.
                </p>
              </div>
            </div>

            <a
              href="https://wa.me/221766952767"
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 shrink-0 bg-[#25D366] hover:bg-[#1fc05b] text-slate-950 px-8 py-4 rounded-xl font-bold text-base md:text-lg transition-all hover:-translate-y-0.5 flex items-center gap-3 shadow-xl shadow-emerald-500/20 whitespace-nowrap"
            >
              <svg className="w-6 h-6 fill-current" viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16.05 2.05c-7.7 0-13.9 6.2-13.9 13.9 0 2.46.64 4.86 1.85 6.98L2 29.95l7.18-1.88c2.05 1.1 4.38 1.68 6.82 1.68 7.68 0 13.9-6.2 13.9-13.9S23.75 2.05 16.05 2.05z" />
              </svg>
              <span className="tabular-nums">{content.urgentPhone}</span>
            </a>
          </motion.div>
        </div>
      </section>

      {/* 5. TESTIMONIALS — 3D TILT CARDS */}
      <section className="py-20 md:py-28 bg-[#070b15] border-t border-white/[0.06]">
        <div className="container">
          <div className="flex flex-col items-center text-center mb-14">
            <div className="inline-flex items-center gap-2 text-sky-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
              <Sparkles size={14} />
              <span>Avis Clients Vérifiés</span>
            </div>
            <h2
              className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Ils nous font confiance
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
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
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 font-bold text-lg shrink-0">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-base truncate">
                        {testimonial.name}
                      </h3>
                      <p className="text-xs text-slate-400">{testimonial.role}</p>
                    </div>
                    <div className="ml-auto w-6 h-6 shrink-0">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                      </svg>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex gap-1 text-amber-400">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} size={15} fill="currentColor" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-400">{testimonial.time}</span>
                  </div>

                  <p className="text-slate-300/90 leading-relaxed text-sm md:text-base">
                    &ldquo;{testimonial.content}&rdquo;
                  </p>
                </div>
              </Tilt3DCard>
            ))}
          </div>

          <div className="mt-12 text-center">
            <a
              href="https://share.google/mBZSnGU9KPdJBFxaI"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-white font-semibold py-4 px-8 rounded-xl transition-all text-sm group whitespace-nowrap"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span>Voir tous nos avis sur Google</span>
              <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
