import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Code,
  Database,
  Laptop,
  Network,
  PhoneCall,
  Satellite,
  Settings,
  Shield,
  Store,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import FAQ from '../components/FAQ';
import QuoteSimulator from '../components/QuoteSimulator';
import { usePageContent } from '../hooks/usePageContent';
import Spatial3DShowcase, { SpatialSceneMode } from '../components/Spatial3DShowcase';
import Tilt3DCard from '../components/Tilt3DCard';
import datacenterImg from '../assets/images/it_network_datacenter_1794800663860.jpg';
import starlinkVillaImg from '../assets/images/starlink_coastal_villa_1794800663084.jpg';
import teamStudioImg from '../assets/images/engineering_team_studio_1794800667828.jpg';
import broadcastImg from '../assets/images/broadcast_studio_conference_1794799351862.jpg';

const DEFAULT_CONTENT = {
  badge: 'Prestations',
  title: 'Des prestations complètes',
  subtitle:
    "Découvrez nos solutions technologiques de pointe et notre offre complète d'assistance pour vous accompagner au quotidien.",
  box1Title: 'Logiciels de Gestion',
  box1Desc:
    'Solutions complètes pour les hôtels, restaurants, quincailleries et commerces.',
  box2Title: 'Installation Starlink',
  box2Desc:
    'Connexion internet haut débit par satellite pour les zones reculées.',
  box3Title: 'Vidéosurveillance (CCTV)',
  box3Desc: 'Systèmes de sécurité intelligents avec accès distant sécurisé.',
  box4Title: 'Développement Web',
  box4Desc:
    "Création d'applications sur mesure et sites vitrines optimisés SEO.",
};

const detailedServices = [
  {
    index: '01',
    title: 'Maintenance informatique',
    icon: <Settings size={22} />,
    image: teamStudioImg,
    items: [
      'Entretien et dépannage de postes de travail',
      'Correction de pannes et optimisation système',
      'Installation et mise à jour de logiciels',
      'Support sur site ou à distance',
    ],
  },
  {
    index: '02',
    title: 'Réseaux et administration',
    icon: <Network size={22} />,
    image: datacenterImg,
    items: [
      'Création de réseaux internes',
      'Administration et organisation des accès',
      'Connexion de postes et équipements',
      "Stabilité et sécurisation de l'infrastructure",
    ],
  },
  {
    index: '03',
    title: 'Gestion de données et sécurité',
    icon: <Database size={22} />,
    image: starlinkVillaImg,
    items: [
      'Organisation et protection des données',
      'Sauvegarde et récupération',
      'Bonnes pratiques de sécurité',
      'Accompagnement pour limiter les incidents',
    ],
  },
  {
    index: '04',
    title: 'Logiciels et équipements',
    icon: <Laptop size={22} />,
    image: broadcastImg,
    items: [
      'Création de supports visuels et infographie',
      'Vente de licences et logiciels professionnels',
      'Vente de produits informatiques et accessoires',
      "Conseils d'achat selon vos besoins",
    ],
  },
  {
    index: '05',
    title: 'Téléphonie IP (IPBX & PABX)',
    icon: <PhoneCall size={22} />,
    image: datacenterImg,
    items: [
      'Installation de standards téléphoniques IPBX et PABX',
      'Configuration de la téléphonie sur IP (VoIP)',
      'Câblage téléphonique et interconnexion de sites',
      'Maintenance et gestion de parc téléphonique',
    ],
  },
];

export default function Services() {
  const content = usePageContent('services', DEFAULT_CONTENT);
  const [sceneMode, setSceneMode] = useState<SpatialSceneMode>('primary');

  const pillarServices = [
    {
      index: '01',
      icon: <Store size={24} />,
      title: content.box1Title,
      desc: content.box1Desc,
      glow: 'rgba(56, 189, 248, 0.20)',
      accent: 'text-sky-400 bg-sky-500/15 border-sky-400/30',
    },
    {
      index: '02',
      icon: <Satellite size={24} />,
      title: content.box2Title,
      desc: content.box2Desc,
      glow: 'rgba(20, 184, 166, 0.22)',
      accent: 'text-teal-400 bg-teal-500/15 border-teal-400/30',
    },
    {
      index: '03',
      icon: <Shield size={24} />,
      title: content.box3Title,
      desc: content.box3Desc,
      glow: 'rgba(59, 130, 246, 0.20)',
      accent: 'text-blue-400 bg-blue-500/15 border-blue-400/30',
    },
    {
      index: '04',
      icon: <Code size={24} />,
      title: content.box4Title,
      desc: content.box4Desc,
      glow: 'rgba(168, 85, 247, 0.20)',
      accent: 'text-purple-400 bg-purple-500/15 border-purple-400/30',
    },
  ];

  return (
    <main className="bg-[#060913] text-slate-100 -mt-24 overflow-x-clip">
      {/* 1. SPATIAL HERO WITH INTERACTIVE 3D INFRASTRUCTURE CORE */}
      <section className="relative pt-32 md:pt-36 pb-20 md:pb-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/3 w-[600px] h-[600px] rounded-full bg-blue-600/20 blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-32 -left-24 w-[480px] h-[480px] rounded-full bg-teal-500/15 blur-[130px]"
        />

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5 flex flex-col items-start"
            >
              <div className="inline-flex items-center gap-2.5 text-sky-400 font-semibold text-xs uppercase tracking-[0.18em] mb-5">
                <span className="w-7 h-[2px] bg-gradient-to-r from-sky-400 to-teal-400" />
                <span>{content.badge}</span>
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-white tracking-tight leading-[1.08] mb-6"
                style={{ textWrap: 'balance' }}
              >
                {content.title}
              </h1>

              <p className="text-base md:text-lg text-slate-300/90 leading-relaxed mb-8 max-w-xl">
                {content.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#simulateur-devis"
                  className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-semibold text-sm flex items-center gap-2.5 shadow-xl shadow-blue-600/25 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                >
                  <span>Estimer mon projet</span>
                  <ArrowRight size={17} />
                </a>
                <Link
                  to="/contact"
                  className="px-6 py-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 font-semibold text-sm transition-all whitespace-nowrap shrink-0"
                >
                  Parler à un technicien
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="lg:col-span-7"
            >
              <div className="relative rounded-[2.2rem] p-[1px] bg-gradient-to-br from-sky-400/40 via-white/10 to-teal-400/30 shadow-[0_30px_90px_-20px_rgba(37,99,235,0.35)]">
                <Spatial3DShowcase
                  variant="services"
                  mode={sceneMode}
                  onModeChange={setSceneMode}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. 4 PÔLES PHARES — 3D TILT CARDS */}
      <section className="py-20 bg-[#070b15] border-t border-white/[0.06]">
        <div className="container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillarServices.map((service, i) => (
              <Tilt3DCard
                key={i}
                delay={i * 0.08}
                glowColor={service.glow}
              >
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${service.accent}`}
                  >
                    {service.icon}
                  </div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {service.index}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white mb-2.5 tracking-tight">
                    {service.title}
                  </h2>
                  <p className="text-sm text-slate-300/85 leading-relaxed">
                    {service.desc}
                  </p>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TOUS NOS DOMAINES D'INTERVENTION — ASYMMETRIC BENTO 3D */}
      <section className="py-20 md:py-28 bg-[#060913] border-t border-white/[0.06]">
        <div className="container">
          <div className="max-w-2xl mb-14">
            <div className="inline-flex items-center gap-2.5 text-teal-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
              <span className="w-6 h-[2px] bg-teal-400" />
              <span>Catalogue Technique</span>
            </div>
            <h2
              className="text-3xl md:text-5xl font-bold text-white tracking-tight leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Tous nos domaines d&apos;intervention
            </h2>
          </div>

          <div className="grid grid-cols-12 gap-6">
            {detailedServices.map((service, i) => {
              const colSpan =
                i === 4 ? 'col-span-12' : 'col-span-12 lg:col-span-6';
              return (
                <Tilt3DCard
                  key={service.index}
                  className={colSpan}
                  innerClassName="!p-0"
                  delay={i * 0.07}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
                    <div className="sm:col-span-5 relative min-h-[220px] sm:min-h-full overflow-hidden">
                      <img
                        src={service.image}
                        alt={service.title}
                        className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0b1222]/40 to-[#0b1222]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0b1222] via-transparent to-transparent sm:hidden" />
                    </div>

                    <div className="sm:col-span-7 p-7 md:p-8 flex flex-col justify-center">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center">
                          {service.icon}
                        </div>
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          {service.index}
                        </span>
                      </div>

                      <h3 className="text-xl md:text-2xl font-bold text-white mb-5 tracking-tight">
                        {service.title}
                      </h3>

                      <ul className="space-y-3">
                        {service.items.map((item, j) => (
                          <li
                            key={j}
                            className="flex items-start gap-2.5 text-sm text-slate-300/90 leading-relaxed"
                          >
                            <CheckCircle2
                              size={16}
                              className="text-teal-400 shrink-0 mt-0.5"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SIMULATEUR DE DEVIS (DARK SPATIAL MODE) */}
      <section
        id="simulateur-devis"
        className="py-20 bg-[#070b15] border-t border-white/[0.06]"
      >
        <div className="container">
          <QuoteSimulator darkMode={true} />
        </div>
      </section>

      {/* 5. FAQ (DARK SPATIAL MODE) */}
      <section className="py-20 md:py-28 bg-[#060913] border-t border-white/[0.06]">
        <div className="container">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2.5 text-sky-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
              <span className="w-6 h-[2px] bg-sky-400" />
              <span>FAQ</span>
            </div>
            <h2
              className="text-3xl md:text-4xl font-bold text-white tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Foire aux questions
            </h2>
          </div>

          <FAQ darkMode={true} />
        </div>
      </section>
    </main>
  );
}
