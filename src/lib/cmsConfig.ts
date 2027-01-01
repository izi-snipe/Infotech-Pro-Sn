import starlinkVillaImg from '../assets/images/starlink_coastal_villa_1794800663084.jpg';
import cctvSecurityImg from '../assets/images/cctv_smart_security_1796113213339.jpg';
import salyTechHubImg from '../assets/images/saly_tech_hub_1796113214774.jpg';
import datacenterImg from '../assets/images/it_network_datacenter_1794800663860.jpg';
import engineeringStudioImg from '../assets/images/engineering_team_studio_1794800667828.jpg';
import streamingStageImg from '../assets/images/streaming_live_stage_1796113213851.jpg';
import broadcastStudioImg from '../assets/images/broadcast_studio_conference_1794799351862.jpg';
import oceanicBackdropImg from '../assets/images/oceanic_glass_backdrop_1796490682538.jpg';

export type CmsModuleSlug =
  | 'home'
  | 'services'
  | 'about'
  | 'streaming'
  | 'contact'
  | 'footer'
  | 'seo_global'
  | 'dynamic_blocks';

export interface CmsMediaAsset {
  id: string;
  label: string;
  category: string;
  src: string;
}

export const CMS_MEDIA_LIBRARY: CmsMediaAsset[] = [
  { id: 'asset:starlink', label: 'Starlink Villa Côtière', category: 'Satellite', src: starlinkVillaImg },
  { id: 'asset:cctv', label: 'Caméra Dôme 4K', category: 'Sécurité', src: cctvSecurityImg },
  { id: 'asset:techhub', label: 'Hub Technique Saly', category: 'Infrastructure', src: salyTechHubImg },
  { id: 'asset:datacenter', label: 'Baie Réseau & Serveurs', category: 'Réseau', src: datacenterImg },
  { id: 'asset:studio', label: 'Équipe Ingénierie', category: 'Équipe', src: engineeringStudioImg },
  { id: 'asset:streaming', label: 'Scène Live Streaming', category: 'Broadcast', src: streamingStageImg },
  { id: 'asset:broadcast', label: 'Régie Conférence', category: 'Broadcast', src: broadcastStudioImg },
  { id: 'asset:oceanic', label: 'Verre Océanique', category: 'Ambiance', src: oceanicBackdropImg },
];

export function resolveCmsImage(value: string | undefined, fallback: string): string {
  const raw = (value || '').trim();
  if (!raw) return fallback;
  if (raw.startsWith('asset:')) {
    const found = CMS_MEDIA_LIBRARY.find((item) => item.id === raw);
    return found ? found.src : fallback;
  }
  if (
    raw.startsWith('https://') ||
    raw.startsWith('http://') ||
    raw.startsWith('/') ||
    raw.startsWith('data:image/')
  ) {
    return raw;
  }
  return fallback;
}

export interface CmsFieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'image' | 'url' | 'phone' | 'email' | 'select';
  placeholder?: string;
  helper?: string;
  options?: { value: string; label: string }[];
}

export interface CmsSectionDef {
  id: string;
  title: string;
  description: string;
  fields: CmsFieldDef[];
}

export interface CmsSeoData {
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
}

export interface CmsFaqItem {
  id: string;
  question: string;
  answer: string;
  visible: boolean;
}

export interface CmsTestimonialItem {
  id: string;
  name: string;
  role: string;
  service: string;
  outcome: string;
  time: string;
  content: string;
  visible: boolean;
}

export interface CmsProjectItem {
  id: string;
  title: string;
  category: string;
  client: string;
  location: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
  image: string;
  visible: boolean;
}

export interface CmsSimulatorItem {
  id: string;
  name: string;
  description: string;
  unit: string;
  basePrice: number;
  serviceCategory?: string;
  visible: boolean;
}

export interface DynamicBlocksPayload {
  faqs: CmsFaqItem[];
  testimonials: CmsTestimonialItem[];
  projects: CmsProjectItem[];
  simulatorItems: CmsSimulatorItem[];
}

export const DEFAULT_FAQS: CmsFaqItem[] = [
  {
    id: 'faq-starlink',
    question: "Starlink : Fournissez-vous le kit ou dois-je l'acheter ?",
    answer:
      "Nous pouvons nous occuper de tout ! Soit nous vous accompagnons dans la commande en ligne sur le site officiel pour qu'il soit livré chez vous (Saly, Mbour, Dakar), soit nous venons l'installer et le configurer si vous l'avez déjà reçu.",
    visible: true,
  },
  {
    id: 'faq-cctv',
    question: "CCTV : Ai-je besoin d'Internet pour les caméras ?",
    answer:
      "L'enregistrement en local (sur disque dur) fonctionne sans Internet. Cependant, si vous souhaitez visionner vos caméras en direct depuis votre smartphone lors de vos déplacements à l'étranger, une connexion Internet sur place est indispensable.",
    visible: true,
  },
  {
    id: 'faq-zone',
    question: 'Interventions : Vous déplacez-vous en dehors de Saly et Mbour ?',
    answer:
      "Oui, bien que Saly et Mbour soient notre zone principale, nous intervenons également dans d'autres zones (Somone, Ngaparou, Popenguine, et Dakar) selon l'ampleur du projet.",
    visible: true,
  },
];

export const DEFAULT_TESTIMONIALS: CmsTestimonialItem[] = [
  {
    id: 'amadou',
    name: 'Amadou Diallo',
    role: '4 avis · Saly',
    service: 'Installation Starlink & Réseau',
    outcome: '260+ Mbps mesurés · Zone isolée connectée',
    time: 'il y a 2 mois',
    content:
      "L'installation Starlink s'est déroulée de manière très professionnelle. Une équipe réactive et compétente. Je recommande vivement pour toutes les zones isolées.",
    visible: true,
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
    visible: true,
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
    visible: true,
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
    visible: true,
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
    visible: true,
  },
];

export const DEFAULT_PROJECTS: CmsProjectItem[] = [
  {
    id: 'proj-villa-saly',
    title: 'Connectivité Starlink & Wi-Fi Mesh Multi-Villas',
    category: 'Satellite & Réseau',
    client: 'Complexe Résidentiel Horizon',
    location: 'Saly Portudal',
    summary:
      'Pose sur toiture côtière anti-corrosion, routage redondant et couverture Wi-Fi 6 intégrale sur 3 bâtiments et piscine.',
    metricLabel: 'Débit mesuré',
    metricValue: '265 Mbps',
    image: 'asset:starlink',
    visible: true,
  },
  {
    id: 'proj-securite-somone',
    title: 'Périmètre Vidéosurveillance 4K & Supervision Mobile',
    category: 'Vidéosurveillance CCTV',
    client: 'Hôtel Lagune Bleue',
    location: 'La Somone',
    summary:
      'Déploiement de 12 caméras dômes vision nocturne couleur, enregistreur NVR RAID et alertes intelligentes sur smartphone.',
    metricLabel: 'Couverture',
    metricValue: '24/7 4K',
    image: 'asset:cctv',
    visible: true,
  },
  {
    id: 'proj-erp-mbour',
    title: 'Déploiement Odoo ERP, Stocks & Caisses POS',
    category: 'Logiciels & Web',
    client: 'Distribution Petite Côte',
    location: 'Mbour',
    summary:
      'Digitalisation des encaissements, inventaires multi-dépôts en temps réel, facturation automatisée et formation des équipes.',
    metricLabel: 'Gain temps',
    metricValue: '-60% saisie',
    image: 'asset:studio',
    visible: true,
  },
  {
    id: 'proj-broadcast-dakar',
    title: 'Régie Live Multi-Caméras & Conférence Hybride',
    category: 'Broadcast & Streaming',
    client: 'Forum Économique Atlantique',
    location: 'Dakar · Saly',
    summary:
      'Captation 3 caméras cinéma, sonorisation HF, habillage graphique en direct et diffusion simultanée YouTube & LinkedIn.',
    metricLabel: 'Disponibilité',
    metricValue: '99.98%',
    image: 'asset:streaming',
    visible: true,
  },
];

export const DEFAULT_SIMULATOR_ITEMS: CmsSimulatorItem[] = [
  {
    id: 'starlink_install',
    name: 'Installation Starlink',
    description: 'Pose et configuration de votre kit satellite',
    unit: 'kit',
    basePrice: 50000,
    serviceCategory: 'Starlink',
    visible: true,
  },
  {
    id: 'cctv',
    name: 'Vidéosurveillance (CCTV)',
    description: 'Système complet (Base 4 caméras HD/4K)',
    unit: 'pack',
    basePrice: 200000,
    serviceCategory: 'CCTV',
    visible: true,
  },
  {
    id: 'ipbx',
    name: 'Téléphonie IP (IPBX)',
    description: 'Standard téléphonique et configuration',
    unit: 'installation',
    basePrice: 250000,
    serviceCategory: 'Reseau',
    visible: true,
  },
  {
    id: 'network',
    name: 'Câblage Réseau & Wi-Fi',
    description: "Optimisation couverture et points d'accès",
    unit: 'zone',
    basePrice: 100000,
    serviceCategory: 'Reseau',
    visible: true,
  },
  {
    id: 'software',
    name: 'Logiciel de Gestion',
    description: 'Caisse, stock, facturation (Odoo / POS)',
    unit: 'licence',
    basePrice: 250000,
    serviceCategory: 'Logiciel',
    visible: true,
  },
  {
    id: 'website',
    name: 'Création Site Web',
    description: 'Site vitrine professionnel optimisé SEO',
    unit: 'site',
    basePrice: 300000,
    serviceCategory: 'Web',
    visible: true,
  },
];

export const DEFAULT_DYNAMIC_BLOCKS: DynamicBlocksPayload = {
  faqs: DEFAULT_FAQS,
  testimonials: DEFAULT_TESTIMONIALS,
  projects: DEFAULT_PROJECTS,
  simulatorItems: DEFAULT_SIMULATOR_ITEMS,
};

export interface CmsModuleDefinition {
  slug: CmsModuleSlug;
  title: string;
  shortTitle: string;
  route: string;
  description: string;
  supportsSeo: boolean;
  defaultContent: Record<string, string>;
  defaultSeo?: CmsSeoData;
  sections: CmsSectionDef[];
}

export const CMS_MODULES: Record<CmsModuleSlug, CmsModuleDefinition> = {
  home: {
    slug: 'home',
    title: 'Accueil',
    shortTitle: 'Accueil',
    route: '/',
    description: 'Bannière principale, pôles d’expertise, réalisations et bandeau d’urgence.',
    supportsSeo: true,
    defaultContent: {
      heroBadge: 'Expertise Certifiée',
      heroTitle: "L'informatique\nsans compromis.",
      heroSubtitle:
        'Partenaire technique privilégié sur la Petite Côte pour vos installations Starlink, vidéosurveillance, logiciels de gestion et développements Web.',
      starlinkTitle: 'Installation Starlink',
      starlinkDesc:
        'Haut débit par satellite partout, même en zone isolée. Vitesse stable et latence faible pour un confort optimal.',
      starlinkImage: 'asset:starlink',
      videoTitle: 'Vidéosurveillance',
      videoDesc:
        'Caméras HD et accès distant sécurisé sur smartphone pour votre villa, hôtel ou commerce.',
      videoImage: 'asset:cctv',
      logicielTitle: 'Logiciels & Web',
      logicielDesc:
        'Solutions sur mesure pour automatiser votre activité : suivi des ventes, gestion des stocks, comptabilité et sites internet.',
      logicielImage: 'asset:studio',
      projectsBadge: 'Réalisations Récentes',
      projectsTitle: 'Déploiements sur le terrain',
      urgentText: "Besoin d'une intervention rapide ?",
      urgentPhone: '+221 76 695 27 67',
      promoEnabled: 'true',
      promoMode: 'banner',
      promoBadge: 'Offre de saison · Petite Côte',
      promoTitle: 'Audit réseau & Starlink offert pour tout nouveau projet pro',
      promoSubtitle: 'Valable à Saly, Mbour, Somone et Dakar sur demande de devis.',
      promoCtaLabel: 'En profiter',
      promoCtaLink: '/contact?tab=devis',
      promoEndDate: '2027-03-31T23:59',
    },
    defaultSeo: {
      title: 'Informatique, Starlink, Vidéosurveillance & Téléphonie IP - Saly, Sénégal',
      description:
        'Infotech Pro Sn est votre partenaire informatique à Saly Portudal, Sénégal. Installations Starlink, caméras, réseaux, téléphonie IP (IPBX) et développement web.',
      keywords:
        'téléphonie IP, IPBX, Starlink, CCTV, vidéosurveillance, réseau Wi-Fi, développement web, ERP Odoo, Saly, Sénégal',
      ogImage: 'asset:starlink',
    },
    sections: [
      {
        id: 'hero',
        title: 'Bannière Hero & Accroche',
        description: 'Premier message affiché dès l’arrivée sur le site.',
        fields: [
          { key: 'heroBadge', label: 'Sur-titre Hero', type: 'text' },
          {
            key: 'heroTitle',
            label: 'Titre principal',
            type: 'textarea',
            helper: 'Utilisez un saut de ligne pour séparer la phrase sur deux lignes.',
          },
          { key: 'heroSubtitle', label: 'Sous-titre principal', type: 'textarea' },
        ],
      },
      {
        id: 'expertise',
        title: 'Pôles Technologiques (Cartes Bento)',
        description: 'Trois cartes phares présentées en vitrine sur la page d’accueil.',
        fields: [
          { key: 'starlinkTitle', label: '01 · Titre Starlink', type: 'text' },
          { key: 'starlinkDesc', label: '01 · Description Starlink', type: 'textarea' },
          { key: 'starlinkImage', label: '01 · Visuel Starlink', type: 'image' },
          { key: 'videoTitle', label: '02 · Titre Vidéosurveillance', type: 'text' },
          { key: 'videoDesc', label: '02 · Description Vidéosurveillance', type: 'textarea' },
          { key: 'videoImage', label: '02 · Visuel Vidéosurveillance', type: 'image' },
          { key: 'logicielTitle', label: '03 · Titre Logiciels & Web', type: 'text' },
          { key: 'logicielDesc', label: '03 · Description Logiciels & Web', type: 'textarea' },
          { key: 'logicielImage', label: '03 · Visuel Logiciels & Web', type: 'image' },
        ],
      },
      {
        id: 'projects_header',
        title: 'Vitrine Réalisations & Bandeau Urgence',
        description: 'Titres de la section projets et numéro d’intervention rapide.',
        fields: [
          { key: 'projectsBadge', label: 'Sur-titre Réalisations', type: 'text' },
          { key: 'projectsTitle', label: 'Titre section Réalisations', type: 'text' },
          { key: 'urgentText', label: 'Titre bandeau disponibilité', type: 'text' },
          { key: 'urgentPhone', label: 'Téléphone d’urgence', type: 'phone' },
        ],
      },
      {
        id: 'promo',
        title: 'Bannière Promo & Compte à rebours',
        description: 'Affichez une offre promotionnelle statique ou un compte à rebours daté sur l’accueil.',
        fields: [
          {
            key: 'promoEnabled',
            label: 'Afficher la bannière',
            type: 'select',
            options: [
              { value: 'true', label: 'Visible sur l’accueil' },
              { value: 'false', label: 'Masquée' },
            ],
          },
          {
            key: 'promoMode',
            label: 'Mode d’affichage',
            type: 'select',
            options: [
              { value: 'banner', label: 'Bannière promo simple' },
              { value: 'countdown', label: 'Compte à rebours vers une date' },
            ],
          },
          { key: 'promoBadge', label: 'Sur-titre / Badge', type: 'text' },
          { key: 'promoTitle', label: 'Titre de l’offre', type: 'text' },
          { key: 'promoSubtitle', label: 'Sous-titre (optionnel)', type: 'text' },
          { key: 'promoCtaLabel', label: 'Texte du bouton', type: 'text' },
          {
            key: 'promoCtaLink',
            label: 'Lien du bouton (route interne)',
            type: 'text',
            placeholder: '/contact?tab=devis',
          },
          {
            key: 'promoEndDate',
            label: 'Date de fin (mode compte à rebours, format ISO)',
            type: 'text',
            placeholder: '2027-03-31T23:59',
            helper: 'Exemple : 2027-06-30T23:59. Utilisé uniquement en mode compte à rebours.',
          },
        ],
      },
    ],
  },

  services: {
    slug: 'services',
    title: 'Services',
    shortTitle: 'Services',
    route: '/services',
    description: 'Présentation générale, 4 cartes piliers et titres du catalogue.',
    supportsSeo: true,
    defaultContent: {
      badge: 'Prestations',
      title: 'Des prestations complètes',
      subtitle:
        "Découvrez nos solutions technologiques de pointe et notre offre complète d'assistance pour vous accompagner au quotidien.",
      box1Title: 'Logiciels de Gestion',
      box1Desc: 'Solutions complètes pour les hôtels, restaurants, quincailleries et commerces.',
      box2Title: 'Installation Starlink',
      box2Desc: 'Connexion internet haut débit par satellite pour les zones reculées.',
      box3Title: 'Vidéosurveillance (CCTV)',
      box3Desc: 'Systèmes de sécurité intelligents avec accès distant sécurisé.',
      box4Title: 'Développement Web',
      box4Desc: "Création d'applications sur mesure et sites vitrines optimisés SEO.",
      faqBadge: 'FAQ',
      faqTitle: 'Foire aux questions',
    },
    defaultSeo: {
      title: 'Solutions Informatiques, Starlink, Réseaux & Téléphonie IP',
      description:
        'Expert en installation de kit Starlink, vidéosurveillance CCTV, téléphonie IP (IPBX), systèmes réseaux complets et développement de logiciels sur mesure à Saly.',
      keywords:
        'téléphonie IP, IPBX, PABX, Cisco, Yeastar, Grandstream, ZKTeco, logiciels de gestion, Starlink, CCTV, Saly, Sénégal',
      ogImage: 'asset:datacenter',
    },
    sections: [
      {
        id: 'header',
        title: 'En-tête Services',
        description: 'Introduction affichée en haut de la page Services.',
        fields: [
          { key: 'badge', label: 'Sur-titre', type: 'text' },
          { key: 'title', label: 'Titre principal', type: 'text' },
          { key: 'subtitle', label: 'Sous-titre descriptif', type: 'textarea' },
        ],
      },
      {
        id: 'pillars',
        title: '4 Cartes Piliers',
        description: 'Les 4 domaines mis en avant juste sous le hero.',
        fields: [
          { key: 'box1Title', label: 'Pilier 01 · Titre', type: 'text' },
          { key: 'box1Desc', label: 'Pilier 01 · Description', type: 'textarea' },
          { key: 'box2Title', label: 'Pilier 02 · Titre', type: 'text' },
          { key: 'box2Desc', label: 'Pilier 02 · Description', type: 'textarea' },
          { key: 'box3Title', label: 'Pilier 03 · Titre', type: 'text' },
          { key: 'box3Desc', label: 'Pilier 03 · Description', type: 'textarea' },
          { key: 'box4Title', label: 'Pilier 04 · Titre', type: 'text' },
          { key: 'box4Desc', label: 'Pilier 04 · Description', type: 'textarea' },
        ],
      },
      {
        id: 'faq_section',
        title: 'En-tête Foire aux questions',
        description: 'Modifiez les questions/réponses dans le module « FAQ, Avis & Projets ».',
        fields: [
          { key: 'faqBadge', label: 'Sur-titre FAQ', type: 'text' },
          { key: 'faqTitle', label: 'Titre section FAQ', type: 'text' },
        ],
      },
    ],
  },

  about: {
    slug: 'about',
    title: 'À Propos',
    shortTitle: 'À Propos',
    route: '/about',
    description: 'Présentation de l’agence, statistiques, histoire, mission et salons IT.',
    supportsSeo: true,
    defaultContent: {
      badge: "À propos d'Infotech Pro Sn",
      title: 'Expertise technique,\nengagement local.',
      subtitle:
        "Infotech Pro Sn est née de la volonté d'offrir un support technique de haut niveau à Saly et Mbour, alliant réactivité internationale et proximité sénégalaise.",
      stat1Value: '500+',
      stat1Label: 'Interventions',
      stat2Value: '300+',
      stat2Label: 'Clients satisfaits',
      stat3Value: '10+',
      stat3Label: "Années d'expertise",
      stat4Value: 'Petite Côte',
      stat4Label: 'Zone couverte',
      histoireTitle: 'Notre Histoire',
      histoireP1:
        "Basée au cœur de la Petite Côte, notre agence s'est rapidement imposée comme le partenaire de confiance des particuliers et des professionnels exigeants.",
      histoireP2:
        "De l'installation de solutions de connectivité par satellite à la sécurisation des espaces par la vidéosurveillance intelligente, nous repoussons les limites du possible pour connecter le Sénégal au reste du monde.",
      storyImage: 'asset:studio',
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
      event2Image: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Odoo_logo_rgb.svg',
      event2Desc:
        "Notre participation active à l'Odoo Show réaffirme notre expertise dans l'intégration de solutions de gestion d'entreprise. Cet événement est l'occasion d'échanger sur les meilleures pratiques et de certifier nos compétences sur la plateforme Odoo.",
      event2Tag: 'Expertise certifiée & Solutions de gestion intégrées',
      event3Badge: 'Cybersécurité Mondiale',
      event3Title: 'GISEC Global',
      event3Image: 'https://gisec.ae/images/GisecUpdatedLogo_as.png',
      event3Desc:
        "Nous participons au salon international de la cybersécurité GISEC pour rester à la pointe des solutions de protection des données et d'infrastructures informatiques. Cet événement incontournable nous permet de renforcer notre pôle sécurité.",
      event3Tag: 'Sécurité & Protection des données',
    },
    defaultSeo: {
      title: 'À Propos - Partenaire Informatique, Réseau & Téléphonie Saly',
      description:
        "Infotech Pro Sn est née de la volonté d'offrir un support technique de haut niveau à Saly et Mbour : Starlink, CCTV, Téléphonie IP, Réseau et Développement ERP.",
      keywords:
        'à propos, Infotech Pro Sn, Saly, Mbour, Sénégal, informatique, téléphonie IP, Odoo, Cisco, ZKTeco, Starlink',
      ogImage: 'asset:studio',
    },
    sections: [
      {
        id: 'hero',
        title: 'Présentation & Chiffres Clés',
        description: 'En-tête et 4 indicateurs de confiance.',
        fields: [
          { key: 'badge', label: 'Sur-titre', type: 'text' },
          { key: 'title', label: 'Titre principal', type: 'textarea' },
          { key: 'subtitle', label: 'Sous-titre', type: 'textarea' },
          { key: 'stat1Value', label: 'Chiffre 1 (valeur)', type: 'text' },
          { key: 'stat1Label', label: 'Chiffre 1 (libellé)', type: 'text' },
          { key: 'stat2Value', label: 'Chiffre 2 (valeur)', type: 'text' },
          { key: 'stat2Label', label: 'Chiffre 2 (libellé)', type: 'text' },
          { key: 'stat3Value', label: 'Chiffre 3 (valeur)', type: 'text' },
          { key: 'stat3Label', label: 'Chiffre 3 (libellé)', type: 'text' },
          { key: 'stat4Value', label: 'Chiffre 4 (valeur)', type: 'text' },
          { key: 'stat4Label', label: 'Chiffre 4 (libellé)', type: 'text' },
        ],
      },
      {
        id: 'story',
        title: 'Histoire, Mission & Vision',
        description: 'Identité et vision de l’agence.',
        fields: [
          { key: 'histoireTitle', label: 'Titre section histoire', type: 'text' },
          { key: 'histoireP1', label: 'Histoire — Paragraphe 1', type: 'textarea' },
          { key: 'histoireP2', label: 'Histoire — Paragraphe 2', type: 'textarea' },
          { key: 'storyImage', label: 'Photo d’équipe', type: 'image' },
          { key: 'mission', label: 'Notre Mission', type: 'textarea' },
          { key: 'vision', label: 'Notre Vision', type: 'textarea' },
        ],
      },
      {
        id: 'events',
        title: 'Salons & Événements IT',
        description: 'Les 3 événements technologiques affichés dans le flux.',
        fields: [
          { key: 'event1Badge', label: 'Événement 1 · Catégorie', type: 'text' },
          { key: 'event1Title', label: 'Événement 1 · Nom', type: 'text' },
          { key: 'event1Image', label: 'Événement 1 · Logo / Image', type: 'image' },
          { key: 'event1Desc', label: 'Événement 1 · Description', type: 'textarea' },
          { key: 'event1Tag', label: 'Événement 1 · Point fort', type: 'text' },
          { key: 'event2Badge', label: 'Événement 2 · Catégorie', type: 'text' },
          { key: 'event2Title', label: 'Événement 2 · Nom', type: 'text' },
          { key: 'event2Image', label: 'Événement 2 · Logo / Image', type: 'image' },
          { key: 'event2Desc', label: 'Événement 2 · Description', type: 'textarea' },
          { key: 'event2Tag', label: 'Événement 2 · Point fort', type: 'text' },
          { key: 'event3Badge', label: 'Événement 3 · Catégorie', type: 'text' },
          { key: 'event3Title', label: 'Événement 3 · Nom', type: 'text' },
          { key: 'event3Image', label: 'Événement 3 · Logo / Image', type: 'image' },
          { key: 'event3Desc', label: 'Événement 3 · Description', type: 'textarea' },
          { key: 'event3Tag', label: 'Événement 3 · Point fort', type: 'text' },
        ],
      },
    ],
  },

  streaming: {
    slug: 'streaming',
    title: 'Streaming & Média',
    shortTitle: 'Streaming',
    route: '/streaming',
    description: 'Offre de captation multicaméra, régie et diffusion broadcast.',
    supportsSeo: true,
    defaultContent: {
      badge: 'Entreprise & Événementiel',
      title: 'Captation & Live Streaming',
      subtitle:
        "Nous proposons des solutions professionnelles sur-mesure pour la couverture de vos événements. De la captation d'image à la diffusion en direct, en passant par le montage vidéo et la visioconférence.",
      heroTitle: 'Qualité Broadcast pour vos événements',
      heroDesc:
        "Faites rayonner votre entreprise à l'international grâce à une diffusion en direct stable et professionnelle sur les plateformes de votre choix.",
      studioImage: 'asset:broadcast',
    },
    defaultSeo: {
      title: 'Streaming Live & Événementiel - Dakar, Saly, Mbour',
      description:
        'Captation vidéo, live streaming multi-caméras, montage et solutions de visioconférence professionnelle pour vos événements au Sénégal.',
      keywords:
        'streaming, live streaming, événementiel, captation vidéo, montage vidéo, visioconférence, Dakar, Saly, Mbour, Sénégal',
      ogImage: 'asset:streaming',
    },
    sections: [
      {
        id: 'hero',
        title: 'Hero Broadcast',
        description: 'Titre et présentation principale du pôle streaming.',
        fields: [
          { key: 'badge', label: 'Sur-titre', type: 'text' },
          { key: 'title', label: 'Titre principal', type: 'text' },
          { key: 'subtitle', label: 'Sous-titre', type: 'textarea' },
        ],
      },
      {
        id: 'banner',
        title: 'Section Qualité Broadcast',
        description: 'Bannière secondaire et visuel régie.',
        fields: [
          { key: 'heroTitle', label: 'Titre section Broadcast', type: 'text' },
          { key: 'heroDesc', label: 'Description Broadcast', type: 'textarea' },
          { key: 'studioImage', label: 'Photo Régie Studio', type: 'image' },
        ],
      },
    ],
  },

  contact: {
    slug: 'contact',
    title: 'Contact & Devis',
    shortTitle: 'Contact',
    route: '/contact',
    description: 'Textes de la page contact, coordonnées directes et zone d’intervention.',
    supportsSeo: true,
    defaultContent: {
      badge: 'Contact & Devis',
      title: 'Parlons de votre projet',
      subtitle:
        'Basée à Mbour et Saly sur la Petite Côte du Sénégal, notre équipe intervient rapidement pour vos besoins en informatique, réseau, vidéosurveillance et développement web.',
      phoneDisplay: '+221 76 695 27 67',
      whatsappNumber: '221766952767',
      emailDisplay: 'infotechprosn@gmail.com',
      addressDisplay: 'Mbour / Saly, Sénégal',
      interventionTitle: 'Intervention sur site',
      interventionDesc:
        "Nous couvrons Saly, Mbour, Ngaparou, Somone et toute la Petite Côte. Possibilité de déplacement sur Dakar pour les projets d'envergure ou d'urgence.",
      mapTitle: "Notre Zone d'Intervention",
      mapDesc:
        'Nous sommes principalement actifs sur Mbour et Saly Portudal avec des interventions rapides garanties.',
    },
    defaultSeo: {
      title: 'Contact & Localisation - Informatique Saly, Thiès, Mbour',
      description:
        'Contactez Infotech Pro Sn pour un dépannage informatique, une installation Starlink ou un devis web à Saly, Mbour, Somone, Ngaparou et sur toute la Petite Côte.',
      keywords:
        'contact, devis informatique, Saly, Mbour, dépannage informatique, installation Starlink, Sénégal',
      ogImage: 'asset:techhub',
    },
    sections: [
      {
        id: 'intro',
        title: 'En-tête Page Contact',
        description: 'Titre et présentation affichés à côté du carrousel.',
        fields: [
          { key: 'badge', label: 'Sur-titre', type: 'text' },
          { key: 'title', label: 'Titre principal', type: 'text' },
          { key: 'subtitle', label: 'Description introductive', type: 'textarea' },
        ],
      },
      {
        id: 'coords',
        title: 'Coordonnées Directes',
        description: 'Téléphone, WhatsApp, email et localisation affichés.',
        fields: [
          { key: 'phoneDisplay', label: 'Téléphone affiché', type: 'phone' },
          {
            key: 'whatsappNumber',
            label: 'Numéro WhatsApp (format international sans +)',
            type: 'text',
            placeholder: '221766952767',
          },
          { key: 'emailDisplay', label: 'Email professionnel', type: 'email' },
          { key: 'addressDisplay', label: 'Adresse / Ville', type: 'text' },
        ],
      },
      {
        id: 'zones',
        title: 'Zones d’Intervention & Carte',
        description: 'Encadrés d’information locale et légende de la carte.',
        fields: [
          { key: 'interventionTitle', label: 'Titre encadré intervention', type: 'text' },
          { key: 'interventionDesc', label: 'Texte couverture locale', type: 'textarea' },
          { key: 'mapTitle', label: 'Titre sur la carte', type: 'text' },
          { key: 'mapDesc', label: 'Description sur la carte', type: 'textarea' },
        ],
      },
    ],
  },

  footer: {
    slug: 'footer',
    title: 'Pied de page',
    shortTitle: 'Pied de page',
    route: '/',
    description: 'Slogan, formulaire infolettre, coordonnées et liens sociaux du pied de page.',
    supportsSeo: false,
    defaultContent: {
      brandName: 'Infotech Pro Sn',
      headline: 'Votre infrastructure IT,\nfiable chaque jour.',
      emailPlaceholder: 'vous@entreprise.sn',
      newsletterNote: 'Conseils réseau Starlink, vidéosurveillance & cloud · Sans spam.',
      locationLabel: 'Petite Côte & Dakar, Sénégal',
      phoneDisplay: '+221 76 695 27 67',
      emailDisplay: 'infotechprosn@gmail.com',
      whatsappUrl: 'https://wa.me/221766952767',
      facebookUrl: 'https://facebook.com',
      linkedinUrl: 'https://linkedin.com',
      instagramUrl: 'https://instagram.com',
      backdropImage: 'asset:oceanic',
    },
    sections: [
      {
        id: 'editorial',
        title: 'Identité & Infolettre',
        description: 'Colonne gauche du pied de page.',
        fields: [
          { key: 'brandName', label: 'Nom de marque', type: 'text' },
          { key: 'headline', label: 'Slogan principal (2 lignes max)', type: 'textarea' },
          { key: 'emailPlaceholder', label: 'Placeholder champ email', type: 'text' },
          { key: 'newsletterNote', label: 'Mention sous le formulaire', type: 'text' },
          { key: 'backdropImage', label: 'Image de fond du pied de page', type: 'image' },
        ],
      },
      {
        id: 'links',
        title: 'Coordonnées & Réseaux Sociaux',
        description: 'Liens directs et barre utilitaire inférieure.',
        fields: [
          { key: 'locationLabel', label: 'Localisation copyright', type: 'text' },
          { key: 'phoneDisplay', label: 'Téléphone affiché', type: 'phone' },
          { key: 'emailDisplay', label: 'Email affiché', type: 'email' },
          { key: 'whatsappUrl', label: 'Lien WhatsApp', type: 'url' },
          { key: 'facebookUrl', label: 'Lien Facebook', type: 'url' },
          { key: 'linkedinUrl', label: 'Lien LinkedIn', type: 'url' },
          { key: 'instagramUrl', label: 'Lien Instagram', type: 'url' },
        ],
      },
    ],
  },

  seo_global: {
    slug: 'seo_global',
    title: 'SEO Global',
    shortTitle: 'SEO Global',
    route: '/',
    description: 'Identité Schema.org, nom de marque dans les titres Google et image sociale par défaut.',
    supportsSeo: false,
    defaultContent: {
      siteName: 'Infotech Pro Sn',
      baseUrl: 'https://infotechpro.sn',
      defaultOgImage: 'asset:starlink',
      defaultTitle: 'Infotech Pro Sn - Expertise Informatique Petite Côte',
      defaultDescription:
        'Expert informatique à Saly Portudal : Starlink, Vidéosurveillance, Développement Web, Téléphonie IP et Réseau.',
      businessPhone: '+221766952767',
      businessEmail: 'infotechprosn@gmail.com',
      city: 'Saly Portudal',
      region: 'Thiès',
    },
    sections: [
      {
        id: 'global_meta',
        title: 'Identité & Partage Social par Défaut',
        description: 'Utilisé sur toutes les pages si aucune image spécifique n’est fournie.',
        fields: [
          { key: 'siteName', label: 'Nom du site (suffixe des titres Google)', type: 'text' },
          { key: 'baseUrl', label: 'URL canonique principale', type: 'url' },
          { key: 'defaultTitle', label: 'Titre de secours', type: 'text' },
          { key: 'defaultDescription', label: 'Description de secours', type: 'textarea' },
          { key: 'defaultOgImage', label: 'Image OpenGraph par défaut', type: 'image' },
        ],
      },
      {
        id: 'schema_org',
        title: 'Fiche Entreprise Schema.org',
        description: 'Coordonnées structurées transmises aux moteurs de recherche.',
        fields: [
          { key: 'businessPhone', label: 'Téléphone Schema.org', type: 'phone' },
          { key: 'businessEmail', label: 'Email Schema.org', type: 'email' },
          { key: 'city', label: 'Ville principale', type: 'text' },
          { key: 'region', label: 'Région', type: 'text' },
        ],
      },
    ],
  },

  dynamic_blocks: {
    slug: 'dynamic_blocks',
    title: 'FAQ, Avis, Projets & Tarifs',
    shortTitle: 'Blocs Dynamiques',
    route: '/',
    description: 'Gérez vos questions fréquentes, avis clients, réalisations et tarifs du simulateur.',
    supportsSeo: false,
    defaultContent: {
      faqsJson: JSON.stringify(DEFAULT_FAQS),
      testimonialsJson: JSON.stringify(DEFAULT_TESTIMONIALS),
      projectsJson: JSON.stringify(DEFAULT_PROJECTS),
      simulatorItemsJson: JSON.stringify(DEFAULT_SIMULATOR_ITEMS),
    },
    sections: [],
  },
};

export const CMS_ROUTE_TO_SLUG: Record<string, CmsModuleSlug> = {
  '/': 'home',
  '/services': 'services',
  '/about': 'about',
  '/streaming': 'streaming',
  '/contact': 'contact',
};

export function splitSafeMultiline(raw: string): string[] {
  return (raw || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line, idx, arr) => line.length > 0 || (idx > 0 && idx < arr.length - 1));
}
