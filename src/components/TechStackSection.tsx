import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Cloud,
  Code2,
  Cpu,
  Database,
  Fingerprint,
  Globe,
  HardDrive,
  Layers,
  Lock,
  PhoneCall,
  Radio,
  Router,
  Satellite,
  ShieldCheck,
  Wifi,
} from 'lucide-react';

type StackCategory = 'all' | 'network' | 'security' | 'software' | 'media';

interface TechItem {
  id: string;
  name: string;
  category: Exclude<StackCategory, 'all'>;
  categoryLabel: string;
  summary: string;
  icon: React.ReactNode;
  specs: { label: string; value: string }[];
  deployment: string;
}

const CATEGORIES: { id: StackCategory; label: string }[] = [
  { id: 'all', label: 'Toute la stack' },
  { id: 'network', label: 'Réseaux & Satellite' },
  { id: 'security', label: 'Sécurité & Vidéo' },
  { id: 'software', label: 'Cloud & Logiciels' },
  { id: 'media', label: 'Broadcast & VoIP' },
];

const TECH_STACK: TechItem[] = [
  {
    id: 'starlink',
    name: 'Starlink Enterprise',
    category: 'network',
    categoryLabel: 'Liaison Satellite LEO',
    summary: 'Connexion haut débit faible latence en zone côtière ou isolée.',
    icon: <Satellite size={20} />,
    specs: [
      { label: 'Débit descendant', value: '150–300+ Mbps' },
      { label: 'Latence moyenne', value: '25–45 ms' },
      { label: 'Mode', value: 'Bypass / Double WAN' },
    ],
    deployment:
      'Pose sur mât traité anticorrosion, alignement dégagé à 110° et couplage routeur pro avec bascule automatique.',
  },
  {
    id: 'unifi',
    name: 'Ubiquiti UniFi Mesh',
    category: 'network',
    categoryLabel: 'Wi-Fi 6 / 6E & Switching',
    summary: 'Couverture sans couture pour villas, hôtels et résidences.',
    icon: <Wifi size={20} />,
    specs: [
      { label: 'Norme radio', value: 'Wi-Fi 6 / 6E' },
      { label: 'Roaming', value: '802.11r/k/v' },
      { label: 'Alimentation', value: 'PoE+ / PoE++' },
    ],
    deployment:
      'Étude de propagation sur plan, bornes intérieures/extérieures IP67 et séparation VLAN invités / administration.',
  },
  {
    id: 'cisco',
    name: 'Cisco & MikroTik Routing',
    category: 'network',
    categoryLabel: 'Cœur de Réseau',
    summary: 'Routage multi-WAN, équilibrage de charge et VPN inter-sites.',
    icon: <Router size={20} />,
    specs: [
      { label: 'Tunneling', value: 'WireGuard / IPsec' },
      { label: 'Failover', value: '< 3 secondes' },
      { label: 'Liaison fibre', value: 'SFP+ 10 Gbps' },
    ],
    deployment:
      'Agrégation Starlink + Fibre Sonatel pour garantir zéro coupure sur vos caisses, serveurs et visioconférences.',
  },
  {
    id: 'hikvision',
    name: 'Hikvision ColorVu 4K',
    category: 'security',
    categoryLabel: 'Vidéosurveillance IP',
    summary: 'Capture couleur nocturne 24/7 et détection intelligente.',
    icon: <Camera size={20} />,
    specs: [
      { label: 'Résolution', value: '8 MP · 4K UHD' },
      { label: 'Analyse IA', value: 'AcuSense Humain/Véhicule' },
      { label: 'Indice', value: 'IP67 / IK10' },
    ],
    deployment:
      'Câblage blindé Cat6 FTP, enregistreur NVR RAID et consultation chiffrée sur smartphone iOS/Android.',
  },
  {
    id: 'zkteco',
    name: 'ZKTeco Biométrie',
    category: 'security',
    categoryLabel: "Contrôle d'Accès",
    summary: 'Pointage du personnel et ouverture sécurisée par badge ou visage.',
    icon: <Fingerprint size={20} />,
    specs: [
      { label: 'Vérification', value: '< 0.5 s' },
      { label: 'Interfaces', value: 'TCP/IP · Wiegand · PoE' },
      { label: 'Export', value: 'Rapports paie & présence' },
    ],
    deployment:
      'Installation sur portes motorisées, portails et bureaux avec synchronisation en temps réel vers la direction.',
  },
  {
    id: 'firewall',
    name: 'Pare-feu & Segmentation',
    category: 'security',
    categoryLabel: 'Cybersécurité Périmétrique',
    summary: 'Isolation des flux sensibles et protection contre les intrusions.',
    icon: <ShieldCheck size={20} />,
    specs: [
      { label: 'Inspection', value: 'DPI / IDS-IPS' },
      { label: 'Cloisonnement', value: 'VLAN 802.1Q' },
      { label: 'Accès distant', value: 'VPN Zero-Trust' },
    ],
    deployment:
      'Sécurisation stricte des caméras, terminaux POS et données comptables contre les accès externes non autorisés.',
  },
  {
    id: 'odoo',
    name: 'Odoo ERP & Gestion',
    category: 'software',
    categoryLabel: 'Progiciel de Gestion',
    summary: 'Ventes, stocks, caisse POS, facturation et comptabilité unifiés.',
    icon: <Layers size={20} />,
    specs: [
      { label: 'Modules', value: 'POS · Stock · Facturation' },
      { label: 'Multi-sites', value: 'Sync temps réel' },
      { label: 'Accès', value: 'Web & Mobile HTTPS' },
    ],
    deployment:
      'Paramétrage adapté à la fiscalité locale (CFA), formation des équipes sur site à Saly/Mbour et support continu.',
  },
  {
    id: 'webstack',
    name: 'React, TypeScript & API',
    category: 'software',
    categoryLabel: 'Ingénierie Web',
    summary: 'Applications métiers rapides et sites vitrines optimisés SEO.',
    icon: <Code2 size={20} />,
    specs: [
      { label: 'Frontend', value: 'React 19 · Tailwind' },
      { label: 'Score perf', value: 'Core Web Vitals 95+' },
      { label: 'Sécurité', value: 'TLS 1.3 · Auth JWT' },
    ],
    deployment:
      'Architecture modulaire sur mesure avec espace client, prise de devis automatisée et référencement local ciblé.',
  },
  {
    id: 'cloud',
    name: 'Cloud & Sauvegarde 3-2-1',
    category: 'software',
    categoryLabel: 'Continuité & Données',
    summary: 'Réplication chiffrée locale et distante de vos bases critiques.',
    icon: <Database size={20} />,
    specs: [
      { label: 'Chiffrement', value: 'AES-256 au repos' },
      { label: 'Rétention', value: 'Snapshots 30–90 jours' },
      { label: 'Stockage', value: 'NAS RAID + Cloud' },
    ],
    deployment:
      'Plan de reprise après sinistre automatisé chaque nuit pour protéger factures, dossiers médicaux et fichiers clients.',
  },
  {
    id: 'broadcast',
    name: 'Régie Blackmagic ATEM',
    category: 'media',
    categoryLabel: 'Captation & Live Streaming',
    summary: 'Commutation multicaméra HD/4K et diffusion multi-plateformes.',
    icon: <Radio size={20} />,
    specs: [
      { label: 'Flux vidéo', value: '1080p60 / 4K SDI-HDMI' },
      { label: 'Protocoles', value: 'RTMP · SRT · NDI' },
      { label: 'Liaison', value: 'Starlink + Bonding 4G' },
    ],
    deployment:
      'Couverture complète de séminaires, conférences et cérémonies avec habillage graphique temps réel et enregistrement ISO.',
  },
  {
    id: 'yeastar',
    name: 'Yeastar IPBX & SIP',
    category: 'media',
    categoryLabel: 'Téléphonie d’Entreprise',
    summary: 'Standard vocal intelligent, SVI d’accueil et postes distants.',
    icon: <PhoneCall size={20} />,
    specs: [
      { label: 'Protocole', value: 'SIP v2 · WebRTC' },
      { label: 'Capacité', value: '20–500+ extensions' },
      { label: 'Mobilité', value: 'Client Linkus iOS/Desktop' },
    ],
    deployment:
      'Routage multi-lignes pour hôtels et PME avec renvoi d’appels sur mobile et messagerie vocale vers e-mail.',
  },
  {
    id: 'nas',
    name: 'Infrastructure & Onduleurs',
    category: 'media',
    categoryLabel: 'Énergie & Baies Rack',
    summary: 'Baies de brassage structurées et protection électrique Online.',
    icon: <HardDrive size={20} />,
    specs: [
      { label: 'Onduleur', value: 'Online Double Conversion' },
      { label: 'Câblage', value: 'Cat6A / Fibre OM3' },
      { label: 'Autonomie', value: '1–4h selon charge' },
    ],
    deployment:
      'Intégration en coffret ventilé, repérage complet des ports et protection contre les micro-coupures réseau Senelec.',
  },
];

export default function TechStackSection() {
  const [activeCategory, setActiveCategory] = useState<StackCategory>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const visibleItems =
    activeCategory === 'all'
      ? TECH_STACK
      : TECH_STACK.filter((item) => item.category === activeCategory);

  return (
    <section
      aria-labelledby="tech-stack-heading"
      className="relative z-20 py-20 border-t border-white/[0.1]"
    >
      <div className="container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-sky-400 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
              <span className="w-6 h-[2px] bg-sky-400" />
              <span>Architecture &amp; Outils</span>
            </div>
            <h2
              id="tech-stack-heading"
              className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-3"
              style={{ textWrap: 'balance' }}
            >
              Stack Technique Interactive
            </h2>
            <p className="text-slate-300/85 text-base md:text-lg leading-relaxed">
              Survolez chaque technologie pour consulter ses spécifications réelles et notre méthode de déploiement sur le terrain.
            </p>
          </div>

          {/* Interactive Category Tabs */}
          <div
            role="tablist"
            aria-label="Filtrer la stack technique par domaine"
            className="flex items-center gap-1 p-1.5 rounded-2xl spatial-glass-subtle border border-white/15 overflow-x-auto max-w-full"
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setHoveredId(null);
                  }}
                  className={`relative px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-slate-950'
                      : 'text-slate-200/80 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="aboutTechStackTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-b from-white via-[#f7f8fa] to-[#e6ebf2] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Tech Grid with Floating Hover Tooltips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleItems.map((item, idx) => {
            const isTooltipOpen = hoveredId === item.id;
            // Anchor bottom-edge tooltip upward on lower rows or downward safely; on desktop row-1 opens downward or upward cleanly
            const openUpward = idx >= 4;

            return (
              <div
                key={item.id}
                className={`relative ${isTooltipOpen ? 'z-40' : 'z-10'}`}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              >
                <button
                  type="button"
                  onFocus={() => setHoveredId(item.id)}
                  onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                  onClick={() => setHoveredId((prev) => (prev === item.id ? null : item.id))}
                  aria-expanded={isTooltipOpen}
                  aria-describedby={`tooltip-${item.id}`}
                  className={`w-full text-left rounded-[1.5rem] spatial-glass-subtle border p-6 transition-all duration-200 cursor-pointer group focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isTooltipOpen
                      ? 'border-sky-300/60 bg-white/[0.11] -translate-y-1 shadow-[0_24px_56px_-14px_rgba(14,165,233,0.28)]'
                      : 'border-white/15 hover:border-white/30'
                  }`}
                >
                  {/* Top Specular Lip */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  />

                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-colors ${
                        isTooltipOpen
                          ? 'bg-sky-400/20 border-sky-300/45 text-sky-200'
                          : 'bg-white/[0.07] border-white/15 text-sky-300'
                      }`}
                    >
                      {item.icon}
                    </div>
                    <span className="text-[11px] font-mono text-slate-300/75 flex items-center gap-1 pt-1">
                      <Cpu size={12} className="text-sky-300/80" />
                      <span>Détails</span>
                    </span>
                  </div>

                  <p className="text-[11px] uppercase tracking-[0.14em] text-sky-300/90 font-semibold mb-1">
                    {item.categoryLabel}
                  </p>
                  <h3 className="text-lg font-bold text-white tracking-tight mb-2">
                    {item.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed">
                    {item.summary}
                  </p>
                </button>

                {/* Hover / Focus Floating Technical Tooltip */}
                <AnimatePresence>
                  {isTooltipOpen && (
                    <motion.div
                      id={`tooltip-${item.id}`}
                      role="tooltip"
                      initial={{
                        opacity: 0,
                        y: openUpward ? 8 : -8,
                        scale: 0.97,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        y: openUpward ? 6 : -6,
                        scale: 0.97,
                      }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className={`absolute left-0 right-0 sm:w-[330px] sm:left-1/2 sm:-translate-x-1/2 z-50 rounded-2xl bg-[#071224]/95 backdrop-blur-2xl border border-sky-300/35 p-5 shadow-[0_28px_70px_-10px_rgba(2,6,23,0.92),inset_0_1px_0_rgba(255,255,255,0.28)] pointer-events-none ${
                        openUpward ? 'bottom-full mb-3' : 'top-full mt-3'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-white/12">
                        <span className="text-xs font-bold text-white truncate">
                          {item.name}
                        </span>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-sky-300 shrink-0">
                          Fiche technique
                        </span>
                      </div>

                      <div className="space-y-1.5 mb-3.5">
                        {item.specs.map((spec) => (
                          <div
                            key={spec.label}
                            className="flex items-center justify-between gap-3 text-xs"
                          >
                            <span className="text-slate-300/80">{spec.label}</span>
                            <span className="font-mono font-semibold text-white tabular-nums text-right">
                              {spec.value}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2.5 border-t border-white/10">
                        <p className="text-[10px] uppercase tracking-[0.12em] font-semibold text-teal-300 mb-1 flex items-center gap-1.5">
                          <Globe size={11} />
                          <span>Déploiement Infotech Pro</span>
                        </p>
                        <p className="text-xs text-slate-200/90 leading-relaxed">
                          {item.deployment}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Clean helper caption */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300/70 border-t border-white/10 pt-5">
          <span className="flex items-center gap-2">
            <Lock size={13} className="text-sky-300" />
            <span>Équipements certifiés constructeurs &amp; configurés sur mesure</span>
          </span>
          <span className="flex items-center gap-2 font-mono tabular-nums">
            <Cloud size={13} className="text-teal-300" />
            <span>{visibleItems.length} technologies affichées</span>
          </span>
        </div>
      </div>
    </section>
  );
}
