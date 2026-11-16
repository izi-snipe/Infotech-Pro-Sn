import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Globe,
  MapPin,
  Pause,
  Play,
  Radio,
  Shield,
  Cpu,
  Satellite,
  Layers,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Tilt3DCard from './Tilt3DCard';

export interface CmsEventInput {
  badge: string;
  title: string;
  image: string;
  desc: string;
  tag: string;
  index: string;
}

export type EventCategory =
  | 'all'
  | 'telecom'
  | 'security'
  | 'erp'
  | 'innovation';

export interface ITEventItem {
  id: string;
  index: string;
  title: string;
  shortCode: string;
  badge: string;
  category: Exclude<EventCategory, 'all'>;
  location: string;
  period: string;
  statusLabel: string;
  image?: string;
  desc: string;
  tag: string;
  topics: string[];
  accentHex: string;
}

interface ITEventFeedProps {
  cmsEvents: CmsEventInput[];
}

const CATEGORY_FILTERS: {
  id: EventCategory;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: 'all', label: 'Tous les salons', icon: <Globe size={14} /> },
  { id: 'innovation', label: 'IA & Innovation', icon: <Cpu size={14} /> },
  { id: 'telecom', label: 'Télécoms & Satellite', icon: <Satellite size={14} /> },
  { id: 'security', label: 'Cybersécurité', icon: <Shield size={14} /> },
  { id: 'erp', label: 'ERP & Cloud', icon: <Layers size={14} /> },
];

function EventLogoBadge({
  image,
  title,
  shortCode,
  accentHex,
}: {
  image?: string;
  title: string;
  shortCode: string;
  accentHex: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    return (
      <div className="w-full h-full bg-white rounded-2xl p-6 flex items-center justify-center shadow-sm">
        <img
          src={image}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="max-w-[180px] max-h-[88px] w-full object-contain group-hover:scale-105 transition-transform duration-500"
        />
      </div>
    );
  }

  return (
    <div
      className="w-full h-full rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden"
      style={{
        background: `radial-gradient(circle at 30% 25%, ${accentHex}30, rgba(11, 18, 34, 0.96) 75%)`,
      }}
    >
      <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
        {shortCode}
      </span>
      <span className="text-[11px] font-medium text-slate-300 mt-1 line-clamp-1">
        {title}
      </span>
    </div>
  );
}

export default function ITEventFeed({ cmsEvents }: ITEventFeedProps) {
  const [activeCategory, setActiveCategory] = useState<EventCategory>('all');
  const [selectedId, setSelectedId] = useState<string>('gitex-africa');
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true);
  const [isHoveringStream, setIsHoveringStream] = useState<boolean>(false);

  const allEvents = useMemo<ITEventItem[]>(() => {
    const ev1 = cmsEvents[0];
    const ev2 = cmsEvents[1];
    const ev3 = cmsEvents[2];

    return [
      {
        id: 'gitex-africa',
        index: '01',
        title: ev1?.title || 'GITEX Africa',
        shortCode: 'GITEX',
        badge: ev1?.badge || 'Présence Internationale',
        category: 'innovation',
        location: 'Marrakech, Maroc',
        period: 'Avril · Édition Annuelle',
        statusLabel: 'Salon Phare Afrique',
        image: ev1?.image,
        desc:
          ev1?.desc ||
          "Infotech Pro Sn participe aux rencontres majeures de l'innovation technologique en Afrique afin d'intégrer les avancées IA, cloud et connectivité de demain.",
        tag: ev1?.tag || 'Veille technologique & Innovation continue',
        topics: ['IA Appliquée', 'Infrastructures Cloud', 'Smart Cities'],
        accentHex: '#38bdf8',
      },
      {
        id: 'odoo-show',
        index: '02',
        title: ev2?.title || 'Odoo Show',
        shortCode: 'ODOO',
        badge: ev2?.badge || 'Partenariat ERP',
        category: 'erp',
        location: 'Dakar & International',
        period: 'Octobre · Roadshow Officiel',
        statusLabel: 'Expertise Certifiée',
        image: ev2?.image,
        desc:
          ev2?.desc ||
          "Rencontre dédiée à l'intégration de solutions de gestion d'entreprise : facturation automatisée, comptabilité, gestion de stocks et CRM sur mesure.",
        tag: ev2?.tag || 'Expertise certifiée & Solutions de gestion intégrées',
        topics: ['Odoo ERP', 'Automatisation PME', 'Point de Vente'],
        accentHex: '#a78bfa',
      },
      {
        id: 'gisec-global',
        index: '03',
        title: ev3?.title || 'GISEC Global',
        shortCode: 'GISEC',
        badge: ev3?.badge || 'Cybersécurité Mondiale',
        category: 'security',
        location: 'Dubaï, Émirats Arabes Unis',
        period: 'Mai · Sommet Sécurité',
        statusLabel: 'Défense & Résilience',
        image: ev3?.image,
        desc:
          ev3?.desc ||
          "Participation au carrefour international de la cybersécurité pour renforcer nos architectures Zero-Trust, pare-feu nouvelle génération et protection des données.",
        tag: ev3?.tag || 'Sécurité & Protection des données',
        topics: ['Zero-Trust', 'Vidéosurveillance IA', 'Pare-feu Réseau'],
        accentHex: '#14b8a6',
      },
      {
        id: 'dakar-digital-show',
        index: '04',
        title: 'Dakar Digital Show',
        shortCode: 'DDS',
        badge: 'Écosystème Sénégal',
        category: 'innovation',
        location: 'Dakar / Diamniadio, Sénégal',
        period: 'Novembre · Forum National',
        statusLabel: 'Acteur Local Petite Côte',
        desc:
          "Rendez-vous sénégalais de la transformation numérique réunissant opérateurs, intégrateurs et décideurs autour des infrastructures souveraines et services cloud.",
        tag: 'Déploiement digital sur la Petite Côte',
        topics: ['Souveraineté Numérique', 'E-Commerce', 'Écosystème PME'],
        accentHex: '#0ea5e9',
      },
      {
        id: 'mwc-africa',
        index: '05',
        title: 'MWC Africa',
        shortCode: 'MWC',
        badge: 'Connectivité & Réseaux',
        category: 'telecom',
        location: 'Kigali, Rwanda',
        period: 'Octobre · Congrès Télécoms',
        statusLabel: 'Satellite & Wi-Fi Pro',
        desc:
          "Sommet continental consacré aux réseaux haut débit, aux liaisons satellites LEO (Starlink Entreprise) et aux infrastructures Wi-Fi haute densité pour l'hôtellerie.",
        tag: 'Connectivité haut débit sans coupure',
        topics: ['Starlink Entreprise', 'Wi-Fi 7 Hôtellerie', 'Fibre & SD-WAN'],
        accentHex: '#38bdf8',
      },
      {
        id: 'africa-tech-festival',
        index: '06',
        title: 'Africa Tech Festival',
        shortCode: 'ATF',
        badge: 'Télécoms & Datacenters',
        category: 'telecom',
        location: 'Le Cap, Afrique du Sud',
        period: 'Novembre · AfricaCom',
        statusLabel: 'Infrastructures Critiques',
        desc:
          "Conférence stratégique axée sur la résilience des réseaux d'entreprise, la téléphonie IPBX multi-sites et la continuité de service pour les zones côtières et isolées.",
        tag: 'Architectures télécoms haute disponibilité',
        topics: ['Téléphonie IPBX', 'Réseaux Redondants', 'Edge Computing'],
        accentHex: '#2dd4bf',
      },
      {
        id: 'vivatech-paris',
        index: '07',
        title: 'Viva Technology',
        shortCode: 'VIVA',
        badge: 'Tech & Audiovisuel',
        category: 'innovation',
        location: 'Paris, France',
        period: 'Juin · Salon Européen',
        statusLabel: 'Veille & Partenariats',
        desc:
          "Exploration des nouvelles technologies de captation broadcast 4K, d'automatisation IA et de solutions collaboratives pour les entreprises en croissance.",
        tag: 'Innovation broadcast & solutions hybrides',
        topics: ['Live Streaming 4K', 'IA Générative', 'Collaboration Cloud'],
        accentHex: '#60a5fa',
      },
      {
        id: 'cyber-west-africa',
        index: '08',
        title: 'Cyber Africa Forum',
        shortCode: 'CAF',
        badge: 'Sécurité Régionale',
        category: 'security',
        location: 'Abidjan / Cotonou',
        period: 'Juin · Forum Cybersécurité',
        statusLabel: 'Audit & Conformité',
        desc:
          "Forum ouest-africain dédié à la protection des systèmes d'information, au contrôle d'accès biométrique et à la conformité des données clients.",
        tag: "Sécurisation des SI & contrôle d'accès",
        topics: ['Biométrie ZKTeco', 'Audit Réseau', 'Continuité PRA'],
        accentHex: '#10b981',
      },
    ];
  }, [cmsEvents]);

  const filteredEvents = useMemo(() => {
    if (activeCategory === 'all') return allEvents;
    return allEvents.filter((ev) => ev.category === activeCategory);
  }, [allEvents, activeCategory]);

  // Keep selectedId synchronized when filter changes
  useEffect(() => {
    if (!filteredEvents.some((ev) => ev.id === selectedId) && filteredEvents.length > 0) {
      setSelectedId(filteredEvents[0].id);
    }
  }, [filteredEvents, selectedId]);

  const selectedEvent = useMemo(() => {
    return (
      filteredEvents.find((ev) => ev.id === selectedId) ||
      filteredEvents[0] ||
      allEvents[0]
    );
  }, [filteredEvents, selectedId, allEvents]);

  // Dynamic auto-cycling feed when active and not hovered
  useEffect(() => {
    if (!isAutoPlaying || isHoveringStream || filteredEvents.length <= 1) return;
    const timer = window.setInterval(() => {
      setSelectedId((prev) => {
        const idx = filteredEvents.findIndex((e) => e.id === prev);
        const nextIdx = (idx + 1) % filteredEvents.length;
        return filteredEvents[nextIdx].id;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isHoveringStream, filteredEvents]);

  const handleStep = (dir: -1 | 1) => {
    if (filteredEvents.length === 0) return;
    const idx = filteredEvents.findIndex((e) => e.id === selectedEvent.id);
    const nextIdx = (idx + dir + filteredEvents.length) % filteredEvents.length;
    setSelectedId(filteredEvents[nextIdx].id);
  };

  // Duplicate list for seamless kinetic stream marquee
  const streamTrack = useMemo(() => [...allEvents, ...allEvents], [allEvents]);

  return (
    <div
      className="space-y-8"
      onMouseEnter={() => setIsHoveringStream(true)}
      onMouseLeave={() => setIsHoveringStream(false)}
    >
      {/* 1. KINETIC HORIZONTAL IT EVENTS STREAM */}
      <div className="relative rounded-2xl bg-[#0b1222] border border-white/10 py-3.5 overflow-hidden">
        <div className="flex items-center justify-between px-5 pb-3 mb-3 border-b border-white/[0.06] gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
            <Radio size={15} className="shrink-0" />
            <span>Flux dynamique des salons &amp; sommets IT</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-slate-400 font-normal tabular-nums">
              {allEvents.length} rendez-vous technologiques
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsAutoPlaying((v) => !v)}
              className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAutoPlaying ? <Pause size={12} /> : <Play size={12} />}
              <span>{isAutoPlaying ? 'Pause flux' : 'Reprendre'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Événement précédent"
              className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Événement suivant"
              className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Continuous marquee using compositor transform X */}
        <div className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#0b1222] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#0b1222] to-transparent z-10" />

          <motion.div
            className="flex items-center gap-3 w-max px-4"
            animate={
              isHoveringStream || !isAutoPlaying
                ? undefined
                : { x: ['0%', '-50%'] }
            }
            transition={{
              x: {
                repeat: Infinity,
                repeatType: 'loop',
                duration: 36,
                ease: 'linear',
              },
            }}
          >
            {streamTrack.map((ev, i) => {
              const isSelected = ev.id === selectedEvent.id;
              return (
                <button
                  key={`${ev.id}-${i}`}
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSelectedId(ev.id);
                  }}
                  className={`px-4 py-2.5 rounded-xl border text-left transition-all flex items-center gap-3 shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-sky-500/15 border-sky-400/50 text-white'
                      : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07] hover:border-white/20'
                  }`}
                >
                  <span
                    className="text-[11px] font-mono font-bold tabular-nums"
                    style={{ color: ev.accentHex }}
                  >
                    {ev.index}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-white whitespace-nowrap">
                      {ev.title}
                    </span>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {ev.location}
                    </span>
                  </div>
                </button>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* 2. INTERACTIVE CATEGORY FILTER BAR */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#0b1222] border border-white/10 overflow-x-auto max-w-full">
          {CATEGORY_FILTERS.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {cat.icon}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-400 tabular-nums">
          {filteredEvents.length} salon{filteredEvents.length > 1 ? 's' : ''} affiché
          {filteredEvents.length > 1 ? 's' : ''}
        </div>
      </div>

      {/* 3. ASYMMETRIC SPOTLIGHT STAGE + ANIMATED CHRONOLOGICAL FLUX */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Spotlight Stage (5 cols) */}
        <div className="lg:col-span-5 flex flex-col">
          <Tilt3DCard
            className="flex-1"
            innerClassName="flex flex-col justify-between !p-7 md:!p-8"
            glowColor={`${selectedEvent.accentHex}33`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedEvent.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col h-full justify-between gap-6"
              >
                <div>
                  {/* Pedestal Logo */}
                  <div className="h-36 mb-6">
                    <EventLogoBadge
                      image={selectedEvent.image}
                      title={selectedEvent.title}
                      shortCode={selectedEvent.shortCode}
                      accentHex={selectedEvent.accentHex}
                    />
                  </div>

                  {/* Clean typographic metadata row (zero pills) */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-sky-400 font-semibold mb-3">
                    <span>{selectedEvent.badge}</span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="text-teal-300">{selectedEvent.statusLabel}</span>
                  </div>

                  <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
                    {selectedEvent.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mb-5">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-sky-400" />
                      {selectedEvent.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={14} className="text-teal-400" />
                      {selectedEvent.period}
                    </span>
                  </div>

                  <p className="text-sm md:text-base text-slate-300/90 leading-relaxed mb-6">
                    {selectedEvent.desc}
                  </p>

                  {/* Topics as quiet inline typographic list */}
                  <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-300">
                    {selectedEvent.topics.map((topic, idx) => (
                      <React.Fragment key={topic}>
                        <span>{topic}</span>
                        {idx < selectedEvent.topics.length - 1 && (
                          <span aria-hidden="true" className="text-slate-600">
                            /
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="pt-5 border-t border-white/[0.08] flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
                    <CheckCircle size={15} className="text-teal-400 shrink-0" />
                    <span>{selectedEvent.tag}</span>
                  </div>

                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Échanger avec nous</span>
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </Tilt3DCard>
        </div>

        {/* Right Dynamic Feed Stream (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <AnimatePresence mode="popLayout">
            {filteredEvents.map((ev, idx) => {
              const isSelected = ev.id === selectedEvent.id;
              return (
                <motion.button
                  key={ev.id}
                  layout
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25, delay: idx * 0.03 }}
                  onClick={() => setSelectedId(ev.id)}
                  className={`w-full text-left rounded-2xl border p-5 transition-all cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? 'bg-[#0f1930] border-sky-400/50 shadow-[0_18px_40px_-15px_rgba(14,165,233,0.28)]'
                      : 'bg-[#0b1222] border-white/10 hover:border-white/25 hover:bg-[#0e162a]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center font-mono text-xs font-bold shrink-0 border border-white/10 tabular-nums"
                        style={{
                          backgroundColor: isSelected
                            ? `${ev.accentHex}26`
                            : 'rgba(255,255,255,0.04)',
                          color: isSelected ? ev.accentHex : '#94a3b8',
                        }}
                      >
                        {ev.index}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-1">
                          <span className="font-semibold text-sky-400">
                            {ev.badge}
                          </span>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                          <span>{ev.location}</span>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                          <span>{ev.period}</span>
                        </div>

                        <h4 className="text-base md:text-lg font-bold text-white mb-1 truncate">
                          {ev.title}
                        </h4>

                        <p className="text-xs md:text-sm text-slate-300/85 line-clamp-2 leading-relaxed">
                          {ev.desc}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      size={18}
                      className={`shrink-0 mt-1 transition-transform ${
                        isSelected ? 'text-sky-400 translate-x-0.5' : 'text-slate-500'
                      }`}
                    />
                  </div>

                  {/* Smooth auto-advance progress bar on active item */}
                  {isSelected && isAutoPlaying && !isHoveringStream && (
                    <motion.div
                      key={`progress-${ev.id}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 5.2, ease: 'linear' }}
                      style={{
                        transformOrigin: 'left',
                        backgroundColor: ev.accentHex,
                      }}
                      className="absolute bottom-0 left-0 right-0 h-[2px]"
                    />
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
