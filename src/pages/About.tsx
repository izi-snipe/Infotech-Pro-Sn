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
import Spatial3DShowcase, { SpatialSceneMode } from '../components/Spatial3DShowcase';
import Tilt3DCard from '../components/Tilt3DCard';
import ITEventFeed from '../components/ITEventFeed';
import teamStudioImg from '../assets/images/engineering_team_studio_1794800667828.jpg';

const DEFAULT_CONTENT = {
  badge: "À propos d'Infotech Pro Sn",
  title:
    'Expertise technique,\n<span class="text-sky-400">engagement local.</span>',
  subtitle:
    "Infotech Pro Sn est née de la volonté d'offrir un support technique de haut niveau à Saly et Mbour, alliant réactivité internationale et proximité sénégalaise.",
  histoireTitle: 'Notre Histoire',
  histoireP1:
    "Basée au cœur de la Petite Côte, notre agence s'est rapidement imposée comme le partenaire de confiance des particuliers et des professionnels exigeants.",
  histoireP2:
    "De l'installation de solutions de connectivité par satellite à la sécurisation des espaces par la vidéosurveillance intelligente, nous repoussons les limites du possible pour connecter le Sénégal au reste du monde.",
  mission: 'Simplifier la technologie pour nos clients au quotidien.',
  vision: 'Devenir le pilier technologique de la Petite Côte.',
  event1Badge: 'Présence Internationale',
  event1Title: 'GITEX Africa',
  event1Image: 'https://gitexafrica.com/images/gitex-africa-logo.svg',
  event1Desc:
    "Infotech Pro Sn est fière de participer aux événements majeurs de l'innovation technologique en Afrique. Le GITEX Africa nous permet de découvrir les dernières avancées du secteur et de nouer des partenariats stratégiques pour vous offrir les solutions de demain.",
  event1Tag: 'Veille technologique & Innovation continue',
  event2Badge: 'Partenariat ERP',
  event2Title: 'Odoo Show',
  event2Image:
    'https://upload.wikimedia.org/wikipedia/commons/4/4d/Odoo_logo_rgb.svg',
  event2Desc:
    "Notre participation active à l'Odoo Show réaffirme notre expertise dans l'intégration de solutions de gestion d'entreprise. Cet événement est l'occasion d'échanger sur les meilleures pratiques et de certifier nos compétences sur la plateforme Odoo.",
  event2Tag: 'Expertise certifiée & Solutions de gestion intégrées',
  event3Badge: 'Cybersécurité Mondiale',
  event3Title: 'GISEC Global',
  event3Image: 'https://gisec.ae/images/GisecUpdatedLogo_as.png',
  event3Desc:
    "Nous participons au salon international de la cybersécurité GISEC pour rester à la pointe des solutions de protection des données et d'infrastructures informatiques. Cet événement incontournable nous permet de renforcer notre pôle sécurité.",
  event3Tag: 'Sécurité & Protection des données',
};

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
  const content = usePageContent('about', DEFAULT_CONTENT);
  const [globeMode, setGlobeMode] = useState<SpatialSceneMode>('primary');

  const stats = [
    {
      label: 'Interventions',
      value: '500+',
      icon: <Zap size={18} className="text-amber-400" />,
    },
    {
      label: 'Clients satisfaits',
      value: '300+',
      icon: <Heart size={18} className="text-rose-400" />,
    },
    {
      label: "Années d'expertise",
      value: '10+',
      icon: <Award size={18} className="text-sky-400" />,
    },
    {
      label: 'Zone couverte',
      value: 'Petite Côte',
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
    <main className="bg-[#060913] text-slate-100 -mt-24 overflow-x-clip">
      {/* 1. SPATIAL HERO WITH 3D CONNECTED GLOBE */}
      <section className="relative pt-32 md:pt-36 pb-20 md:pb-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-1/4 w-[600px] h-[600px] rounded-full bg-blue-600/20 blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-40 -left-20 w-[480px] h-[480px] rounded-full bg-teal-500/15 blur-[130px]"
        />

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
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-white tracking-tight leading-[1.08] mb-6 whitespace-pre-line"
                style={{ textWrap: 'balance' }}
                dangerouslySetInnerHTML={{ __html: content.title }}
              />

              <p className="text-base md:text-lg text-slate-300/90 leading-relaxed mb-8 max-w-xl">
                {content.subtitle}
              </p>

              {/* 4 Key Stats Grid */}
              <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
                {stats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#0b1222] border border-white/10 p-4 flex flex-col gap-1.5"
                  >
                    <div>{stat.icon}</div>
                    <div className="text-xl font-bold text-white tabular-nums tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-medium text-slate-400">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Interactive 3D Connected Globe */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-[2.2rem] p-[1px] bg-gradient-to-br from-sky-400/40 via-white/10 to-teal-400/30 shadow-[0_30px_90px_-20px_rgba(37,99,235,0.35)]">
                <Spatial3DShowcase
                  variant="about"
                  mode={globeMode}
                  onModeChange={setGlobeMode}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. HISTOIRE, MISSION & VISION BENTO 3D */}
      <section className="py-20 bg-[#070b15] border-t border-white/[0.06]">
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
                    src={teamStudioImg}
                    alt="L'équipe d'ingénierie Infotech Pro Sn"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0b1222] via-[#0b1222]/30 to-transparent hidden md:block" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b1222] via-transparent to-transparent md:hidden" />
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
      <section className="py-20 bg-[#060913] border-t border-white/[0.06]">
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

      {/* 4. PARTENAIRES TECHNOLOGIQUES */}
      <section className="py-20 bg-[#070b15] border-t border-white/[0.06]">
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
      <section className="py-20 bg-[#060913] border-t border-white/[0.06]">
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
      <section className="pb-24 pt-6 bg-[#060913]">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-[2.25rem] p-10 md:p-16 lg:p-20 bg-gradient-to-br from-[#0e1a36] via-[#0b1327] to-[#081b29] border border-sky-400/20 text-center flex flex-col items-center relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-sky-500/20 blur-[110px]"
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
