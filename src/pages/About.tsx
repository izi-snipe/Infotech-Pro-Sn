import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Globe,
  Heart,
  Lightbulb,
  Settings,
  Shield,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import { CMS_MODULES, resolveCmsImage, splitSafeMultiline } from '../lib/cmsConfig';
import ParallaxCarouselStage, { CarouselSlideMode } from '../components/ParallaxCarouselStage';
import PageBackdrop from '../components/PageBackdrop';
import Tilt3DCard from '../components/Tilt3DCard';
import ITEventFeed from '../components/ITEventFeed';
import TechStackSection from '../components/TechStackSection';
import teamStudioImg from '../assets/images/engineering_team_studio_1794800667828.jpg';

const PARTNERS = [
  {
    name: 'Starlink',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Starlink_Logo.svg',
    role: 'Connectivité Satellite',
    desc: "Installation d'équipements pour internet haut débit dans les zones reculées.",
  },
  {
    name: 'Hikvision',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Hikvision_logo.svg',
    role: 'Vidéosurveillance',
    desc: 'Fourniture de caméras et de systèmes de sécurité de haute technologie.',
  },
  {
    name: 'Ubiquiti',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Ubiquiti_Logo_2023.svg',
    role: 'Réseaux & Wi-Fi',
    desc: 'Matériel réseau professionnel pour une couverture Wi-Fi optimale.',
  },
  {
    name: 'Cisco',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Cisco_logo_blue_2016.svg',
    role: 'Équipements Réseaux',
    desc: 'Solutions réseaux, routeurs et commutateurs haute performance.',
  },
  {
    name: 'Yeastar',
    logo: '',
    role: 'Téléphonie IP (IPBX)',
    desc: 'Systèmes de communications unifiées et standards téléphoniques VoIP.',
  },
  {
    name: 'Grandstream',
    logo: '',
    role: 'Communications VoIP',
    desc: 'Téléphones IP, passerelles et solutions de visioconférence.',
  },
  {
    name: 'ZKTeco',
    logo: '',
    role: "Contrôle d'Accès & Biométrie",
    desc: "Solutions de pointage, contrôle d'accès et sécurité biométrique.",
  },
  {
    name: 'Odoo',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Odoo_logo_rgb.svg',
    role: 'Logiciels de Gestion',
    desc: "Déploiement d'ERP complets pour la gestion de votre activité commerciale.",
  },
];

export default function About() {
  const content = usePageContent('about', CMS_MODULES.about.defaultContent);
  const [globeMode, setGlobeMode] = useState<CarouselSlideMode>('primary');

  const titleLines = splitSafeMultiline(content.title);
  const storyImgSrc = resolveCmsImage(content.storyImage, teamStudioImg);

  const stats = [
    {
      label: content.stat1Label,
      value: content.stat1Value,
      icon: <Zap size={18} className="text-amber-400" />,
    },
    {
      label: content.stat2Label,
      value: content.stat2Value,
      icon: <Heart size={18} className="text-rose-400" />,
    },
    {
      label: content.stat3Label,
      value: content.stat3Value,
      icon: <Award size={18} className="text-sky-400" />,
    },
    {
      label: content.stat4Label,
      value: content.stat4Value,
      icon: <Globe size={18} className="text-teal-400" />,
    },
  ];

  const events = [
    {
      badge: content.event1Badge,
      title: content.event1Title,
      image: content.event1Image,
      desc: content.event1Desc,
      tag: content.event1Tag,
      index: '01',
    },
    {
      badge: content.event2Badge,
      title: content.event2Title,
      image: content.event2Image,
      desc: content.event2Desc,
      tag: content.event2Tag,
      index: '02',
    },
    {
      badge: content.event3Badge,
      title: content.event3Title,
      image: content.event3Image,
      desc: content.event3Desc,
      tag: content.event3Tag,
      index: '03',
    },
  ];

  return (
    <main className="relative page-glass-backdrop text-slate-100 -mt-24 overflow-x-clip">
      <PageBackdrop />

      {/* 1. GLASS HERO WITH PARALLAX IMAGE & ANIMATED CAROUSEL */}
      <section className="relative z-10 pt-32 md:pt-36 pb-20 md:pb-24 overflow-hidden">

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6 flex flex-col items-start"
            >
              <div className="inline-flex items-center gap-2.5 text-sky-400 font-semibold text-xs uppercase tracking-[0.18em] mb-5">
                <span className="w-7 h-[2px] bg-gradient-to-r from-sky-400 to-teal-400" />
                <span>{content.badge}</span>
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-white tracking-tight leading-[1.08] mb-6"
                style={{ textWrap: 'balance' }}
              >
                {titleLines.map((line, i) => (
                  <React.Fragment key={i}>
                    <span className={i === 1 ? 'text-sky-400' : undefined}>{line}</span>
                    {i < titleLines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </h1>

              <p className="text-base md:text-lg text-slate-300/90 leading-relaxed mb-8 max-w-xl">
                {content.subtitle}
              </p>

              {/* 4 Key Stats Grid */}
              <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
                {stats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl spatial-glass-subtle border border-white/18 p-4 flex flex-col gap-1.5"
                  >
                    <div>{stat.icon}</div>
                    <div className="text-xl font-bold text-white tabular-nums tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-medium text-slate-300/80">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Interactive Parallax Image & Animated Carousel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="lg:col-span-6"
            >
              <ParallaxCarouselStage
                variant="about"
                mode={globeMode}
                onModeChange={setGlobeMode}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. HISTOIRE, MISSION & VISION BENTO */}
      <section className="relative z-10 py-20 border-t border-white/[0.1]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Story Card (8 cols) */}
            <Tilt3DCard
              className="lg:col-span-8"
              innerClassName="!p-0"
              glowColor="rgba(56, 189, 248, 0.18)"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 h-full">
                <div className="md:col-span-7 p-8 md:p-10 flex flex-col justify-center">
                  <div className="text-xs font-mono text-sky-400 mb-3">
                    01 / IDENTITÉ
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-5 tracking-tight">
                    {content.histoireTitle}
                  </h2>
                  <div className="space-y-4 text-sm md:text-base text-slate-300/90 leading-relaxed">
                    <p>{content.histoireP1}</p>
                    <p>{content.histoireP2}</p>
                  </div>
                </div>

                <div className="md:col-span-5 relative min-h-[260px] md:min-h-full overflow-hidden">
                  <img
                    src={storyImgSrc}
                    alt="L'équipe d'ingénierie Infotech Pro Sn"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#091224]/90 via-[#091224]/30 to-transparent hidden md:block" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#091224]/90 via-transparent to-transparent md:hidden" />
                </div>
              </div>
            </Tilt3DCard>

            {/* Mission & Vision Stack (4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <Tilt3DCard
                className="flex-1"
                glowColor="rgba(56, 189, 248, 0.2)"
                delay={0.08}
              >
                <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center mb-4">
                  <Target size={22} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Notre Mission</h3>
                <p className="text-sm text-slate-300/90 leading-relaxed">
                  {content.mission}
                </p>
              </Tilt3DCard>

              <Tilt3DCard
                className="flex-1"
                glowColor="rgba(20, 184, 166, 0.22)"
                delay={0.14}
              >
                <div className="w-11 h-11 rounded-xl bg-teal-500/15 border border-teal-400/30 text-teal-400 flex items-center justify-center mb-4">
                  <Lightbulb size={22} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Notre Vision</h3>
                <p className="text-sm text-slate-300/90 leading-relaxed">
                  {content.vision}
                </p>
              </Tilt3DCard>
            </div>
          </div>
        </div>
      </section>

      {/* 3. NOS ENGAGEMENTS (VALUES) */}
      <section className="relative z-10 py-20 border-t border-white/[0.1]">
        <div className="container">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2.5 text-teal-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
              <span className="w-6 h-[2px] bg-teal-400" />
              <span>Nos Valeurs</span>
            </div>
            <h2
              className="text-3xl md:text-5xl font-bold text-white tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Nos Engagements
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Users size={24} />,
                title: 'Proximité',
                desc: "Un support local, rapide et toujours à l'écoute de vos besoins spécifiques.",
              },
              {
                icon: <Shield size={24} />,
                title: 'Fiabilité',
                desc: 'Des solutions technologiques robustes pensées pour durer sur le long terme.',
              },
              {
                icon: <Award size={24} />,
                title: 'Excellence',
                desc: 'La qualité au cœur de chaque intervention et de chaque ligne de code.',
              },
              {
                icon: <Settings size={24} />,
                title: 'Innovation',
                desc: 'Toujours à la pointe des dernières technologies pour vous offrir le meilleur.',
              },
            ].map((val, i) => (
              <Tilt3DCard key={i} delay={i * 0.08}>
                <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/10 text-sky-400 flex items-center justify-center mb-5 group-hover:bg-sky-500 group-hover:text-white group-hover:border-sky-400 transition-colors">
                  {val.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2.5">
                  {val.title}
                </h3>
                <p className="text-sm text-slate-300/85 leading-relaxed">
                  {val.desc}
                </p>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE TECH STACK & HOVER TOOLTIPS */}
      <TechStackSection />

      {/* 4. PARTENAIRES TECHNOLOGIQUES */}
      <section className="relative z-10 py-20 border-t border-white/[0.1]">
        <div className="container">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2.5 text-sky-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
              <span className="w-6 h-[2px] bg-sky-400" />
              <span>Notre Écosystème</span>
            </div>
            <h2
              className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Partenaires Technologiques
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
              Nous collaborons avec les leaders de l&apos;industrie pour déployer des infrastructures fiables, performantes et pérennes.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PARTNERS.map((partner, i) => (
              <Tilt3DCard key={partner.name} delay={i * 0.05}>
                <div className="h-20 rounded-xl bg-white p-4 mb-6 flex items-center justify-center shadow-sm">
                  {partner.logo ? (
                    <img
                      src={partner.logo}
                      alt={`Logo ${partner.name}`}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-lg font-extrabold tracking-tight text-slate-900">
                      {partner.name}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg mb-1">
                    {partner.name}
                  </h3>
                  <p className="text-xs text-sky-400 font-semibold uppercase tracking-wider mb-3">
                    {partner.role}
                  </p>
                  <p className="text-sm text-slate-300/85 leading-relaxed">
                    {partner.desc}
                  </p>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ÉVÉNEMENTS & SALONS (FLUX ANIMÉ ET DYNAMIQUE) */}
      <section className="relative z-10 py-20 border-t border-white/[0.1]">
        <div className="container">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2.5 text-teal-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
              <span className="w-6 h-[2px] bg-teal-400" />
              <span>Notre Rayonnement</span>
            </div>
            <h2
              className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Événements &amp; Salons IT
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
              Suivez notre flux actualisé des grands rendez-vous africains et internationaux de l&apos;innovation, des télécoms, de la cybersécurité et des systèmes ERP.
            </p>
          </div>

          <ITEventFeed cmsEvents={events} />
        </div>
      </section>

      {/* 6. CONVERSION CTA */}
      <section className="relative z-10 pb-24 pt-6">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-[2.25rem] p-10 md:p-16 lg:p-20 spatial-glass border border-white/20 text-center flex flex-col items-center relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"
            />
            <div className="relative z-10 max-w-3xl mx-auto">
              <h2
                className="text-3xl md:text-5xl font-bold text-white mb-8 leading-tight tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Prêt à transformer votre espace avec nos solutions innovantes ?
              </h2>
              <div className="flex flex-wrap gap-4 items-center justify-center">
                <Link
                  to="/contact"
                  className="bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white px-8 py-4 rounded-xl font-semibold transition-all flex items-center gap-2.5 shadow-xl shadow-blue-600/25 hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <span>Démarrer un projet</span>
                  <ArrowRight size={18} />
                </Link>
                <Link
                  to="/services"
                  className="bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white px-8 py-4 rounded-xl font-semibold transition-all whitespace-nowrap"
                >
                  Voir toutes nos prestations
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
