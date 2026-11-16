import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { db, auth } from '../lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  deleteDoc,
  setDoc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { format, subDays, startOfDay, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';
import {
  Home,
  Briefcase,
  Mail,
  Layers,
  LogOut,
  Search,
  Save,
  Trash2,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  RotateCcw,
  Shield,
  XCircle,
  Reply,
  Inbox,
  FileText,
  ChevronRight,
  ChevronDown,
  Sun,
  Moon,
  Bell,
  Users,
  BarChart3,
  Menu,
  X,
  ArrowUpRight,
  CheckSquare,
  Download,
  Calendar,
  Bot,
  Sparkles,
  CalendarCheck2,
  MapPin,
  Loader2,
  Check,
  RefreshCw,
  ShieldCheck,
  BellRing,
  Filter,
} from 'lucide-react';

import QuoteDiscussion from '../components/QuoteDiscussion';
import LampLogin from '../components/LampLogin';
import AiMessageAgentPanel, {
  AgentAppointmentRecord,
  AiProposal,
  handleFirestoreError,
} from '../components/AiMessageAgentPanel';
import {
  buildWorkspaceGoogleProvider,
  clearWorkspaceAccessToken,
  connectGoogleWorkspace,
  createWorkspaceCalendarEvent,
  emitAdminNotification,
  fetchWorkspaceCalendarEvents,
  getWorkspaceAccessToken,
  scanWorkspaceGmailMessages,
  sendWorkspaceGmailReply,
  setWorkspaceAccessToken,
  subscribeWorkspaceAuthReset,
  WorkspaceCalendarEvent,
  WorkspaceGmailMessage,
} from '../lib/workspaceAuth';

type TabId = 'overview' | 'quotes' | 'messages' | 'appointments' | 'pages';
type StatusFilter = 'all' | 'new' | 'reviewed' | 'contacted' | 'closed';
type AppointmentFilter = 'all' | 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
type ChartSeriesFilter = 'all' | 'quotes' | 'messages';

interface QuoteItem {
  id: string;
  name: string;
  email: string;
  serviceType: string;
  budgetRange: string;
  details: string;
  status: string;
  createdAt?: any;
}

interface MessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  aiReply?: string;
  aiReplySubject?: string;
  aiRepliedAt?: any;
  appointmentId?: string;
  gmailMessageId?: string;
  gmailThreadId?: string;
  gmailSentAt?: any;
  createdAt?: any;
}

interface AppointmentItem extends AgentAppointmentRecord {
  createdAt?: any;
}

interface NotificationItem {
  id: string;
  type: 'appointment_created' | 'email_replied' | 'calendar_synced';
  title: string;
  description: string;
  relatedId?: string;
  linkUrl?: string;
  read: boolean;
  createdAt?: any;
}

type TriageCategory = 'client' | 'proposition' | 'emploi_stage';

interface BatchTriageItem extends AiProposal {
  messageId: string;
  category: TriageCategory;
  source?: 'firestore' | 'gmail';
  clientName?: string;
  clientEmail?: string;
  originalSubject?: string;
  gmailThreadId?: string;
  rfcMessageId?: string;
  isUnread?: boolean;
}

const PAGES_CONFIG: Record<string, { title: string; description: string; defaultContent: Record<string, string> }> = {
  home: {
    title: 'Accueil',
    description: 'Textes principaux de la page d’accueil et blocs de services.',
    defaultContent: {
      heroBadge: 'Expertise Certifiée',
      heroTitle: "L'informatique <br /> sans compromis.",
      heroSubtitle:
        'Partenaire technique privilégié sur la Petite Côte pour vos installations Starlink, vidéosurveillance, logiciels de gestion et développements Web.',
      starlinkTitle: 'Installation Starlink',
      starlinkDesc: 'Haut débit par satellite partout, même en zone isolée. Vitesse stable et latence faible.',
      logicielTitle: 'Logiciels de Gestion Pro',
      logicielDesc:
        'Installation et configuration de solutions de gestion sur mesure pour automatiser votre activité : suivi des ventes, gestion des stocks, et comptabilité.',
      videoTitle: 'Vidéosurveillance',
      videoDesc: 'Accès distant HD sur smartphone pour votre villa ou commerce.',
      webTitle: 'Développement Web',
      webDesc: 'Applications sur mesure et sites vitrines optimisés SEO.',
      urgentText: 'Disponible 24h/7 pour interventions à domicile',
      urgentPhone: '+221 76 695 27 67',
    },
  },
  about: {
    title: 'À Propos',
    description: 'Présentation de l’agence, mission, vision et salons technologiques.',
    defaultContent: {
      badge: "À propos d'Infotech Pro Sn",
      title: 'Expertise technique, engagement local.',
      subtitle:
        "Infotech Pro Sn est née de la volonté d'offrir un support technique de haut niveau à Saly et Mbour, alliant réactivité internationale et proximité sénégalaise.",
      histoireTitle: 'Notre Histoire',
      histoireP1:
        "Basée au cœur de la Petite Côte, notre agence s'est rapidement imposée comme le partenaire de confiance des particuliers et des professionnels exigeants.",
      histoireP2:
        "De l'installation de solutions de connectivité par satellite à la sécurisation des espaces par la vidéosurveillance intelligente, nous repoussons les limites du possible.",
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
  },
  services: {
    title: 'Services',
    description: 'En-tête et présentation générale du catalogue de prestations.',
    defaultContent: {
      badge: 'Nos Services',
      title: "L'expertise technique à votre service.",
      subtitle:
        "Nous couvrons l'ensemble de vos besoins technologiques. De l'infrastructure réseau à la création de votre identité numérique.",
    },
  },
  streaming: {
    title: 'Streaming & Média',
    description: 'Offre de captation multicaméra, régie et diffusion broadcast.',
    defaultContent: {
      badge: 'Entreprise & Événementiel',
      title: 'Captation & Live Streaming',
      subtitle:
        "Nous proposons des solutions professionnelles sur-mesure pour la couverture de vos événements. De la captation d'image à la diffusion en direct, en passant par le montage vidéo et la visioconférence.",
      heroTitle: 'Qualité Broadcast pour vos événements',
      heroDesc:
        "Faites rayonner votre entreprise à l'international grâce à une diffusion en direct stable et professionnelle sur les plateformes de votre choix.",
    },
  },
};

const FIELD_LABELS: Record<string, string> = {
  heroBadge: 'Sur-titre Hero',
  heroTitle: 'Titre principal',
  heroSubtitle: 'Sous-titre principal',
  starlinkTitle: 'Titre Starlink',
  starlinkDesc: 'Description Starlink',
  logicielTitle: 'Titre Logiciels',
  logicielDesc: 'Description Logiciels',
  videoTitle: 'Titre Vidéosurveillance',
  videoDesc: 'Description Vidéosurveillance',
  webTitle: 'Titre Développement Web',
  webDesc: 'Description Développement Web',
  urgentText: 'Bandeau disponibilité',
  urgentPhone: 'Téléphone urgence',
  badge: 'Sur-titre',
  title: 'Titre de la page',
  subtitle: 'Sous-titre',
  histoireTitle: 'Titre section histoire',
  histoireP1: 'Histoire — Paragraphe 1',
  histoireP2: 'Histoire — Paragraphe 2',
  mission: 'Notre Mission',
  vision: 'Notre Vision',
  event1Badge: 'Événement 1 — Catégorie',
  event1Title: 'Événement 1 — Nom',
  event1Image: 'Événement 1 — URL du logo',
  event1Desc: 'Événement 1 — Description',
  event1Tag: 'Événement 1 — Point fort',
  event2Badge: 'Événement 2 — Catégorie',
  event2Title: 'Événement 2 — Nom',
  event2Image: 'Événement 2 — URL du logo',
  event2Desc: 'Événement 2 — Description',
  event2Tag: 'Événement 2 — Point fort',
  event3Badge: 'Événement 3 — Catégorie',
  event3Title: 'Événement 3 — Nom',
  event3Image: 'Événement 3 — URL du logo',
  event3Desc: 'Événement 3 — Description',
  event3Tag: 'Événement 3 — Point fort',
  heroDesc: 'Description bannière',
};

function formatDate(ts: any, compact = false) {
  if (!ts || typeof ts.toDate !== 'function') return 'Récent';
  try {
    return format(ts.toDate(), compact ? 'dd MMM' : 'dd MMM yyyy · HH:mm', { locale: fr });
  } catch {
    return 'Récent';
  }
}

function getInitials(name: string) {
  const parts = (name || 'IP').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function SmoothBezierChart({
  data,
  labels,
  isDark,
}: {
  data: number[];
  labels: string[];
  isDark: boolean;
}) {
  const width = 540;
  const height = 210;
  const padLeft = 28;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 28;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(...data, 4);
  const stepX = data.length > 1 ? chartW / (data.length - 1) : chartW;

  const points = data.map((val, i) => ({
    x: padLeft + i * stepX,
    y: padTop + chartH - (val / maxVal) * chartH,
    val,
  }));

  // Monotonic horizontal cubic Bezier curve
  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const dx = (p1.x - p0.x) * 0.45;
      d += ` C ${(p0.x + dx).toFixed(1)} ${p0.y.toFixed(1)}, ${(p1.x - dx).toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  };

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`
      : '';

  // Highlight peak point
  let peakIdx = 0;
  data.forEach((v, i) => {
    if (v >= data[peakIdx]) peakIdx = i;
  });
  const peakPoint = points[peakIdx];

  const yTicks = [0, Math.round(maxVal / 2), maxVal];
  const gridStroke = isDark ? '#252c3d' : '#eef2f8';
  const textFill = isDark ? '#64748b' : '#94a3b8';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
      <defs>
        <linearGradient id="royalBlueAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.01" />
        </linearGradient>
      </defs>

      {yTicks.map((tick, idx) => {
        const y = padTop + chartH - (tick / maxVal) * chartH;
        return (
          <g key={idx}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke={gridStroke}
              strokeWidth="1"
            />
            <text
              x={padLeft - 8}
              y={y + 3}
              textAnchor="end"
              fill={textFill}
              fontSize="10"
              className="tabular-nums"
            >
              {tick}
            </text>
          </g>
        );
      })}

      {areaPath && <path d={areaPath} fill="url(#royalBlueAreaGrad)" />}
      {linePath && (
        <path
          d={linePath}
          fill="none"
          stroke="#0ea5e9"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}

      {/* Active Peak Dot */}
      {peakPoint && (
        <g>
          <circle cx={peakPoint.x} cy={peakPoint.y} r="8" fill="#0ea5e9" fillOpacity="0.18" />
          <circle
            cx={peakPoint.x}
            cy={peakPoint.y}
            r="4.5"
            fill="#0ea5e9"
            stroke={isDark ? '#181e2c' : '#ffffff'}
            strokeWidth="2"
          />
        </g>
      )}

      {points.map((pt, i) => {
        const showLabel = i === 0 || i === 4 || i === 9 || i === points.length - 1;
        return (
          showLabel &&
          labels[i] && (
            <text
              key={i}
              x={pt.x}
              y={height - 6}
              textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
              fill={textFill}
              fontSize="10"
              className="tabular-nums"
            >
              {labels[i]}
            </text>
          )
        );
      })}
    </svg>
  );
}

export default function Admin() {
  const [user, setUser] = useState(auth.currentUser);
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [isDark, setIsDark] = useState(false); // White-themed design by default matching the Reel
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pagesMenuOpen, setPagesMenuOpen] = useState(false);
  const [showNotificationsPanel, setShowNotificationsPanel] = useState(false);
  const [error, setError] = useState('');

  // Google Workspace (Gmail + Calendar) State (in-memory token only)
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(() => getWorkspaceAccessToken());
  const [calendarEvents, setCalendarEvents] = useState<WorkspaceCalendarEvent[]>([]);
  const [unreadGmail, setUnreadGmail] = useState<WorkspaceGmailMessage[]>([]);
  const [isSyncingWorkspace, setIsSyncingWorkspace] = useState(false);
  const [desktopNotificationsEnabled, setDesktopNotificationsEnabled] = useState<boolean>(
    () => typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted'
  );

  // Filtering & selection state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [appointmentFilter, setAppointmentFilter] = useState<AppointmentFilter>('all');
  const [overviewStatusFilter, setOverviewStatusFilter] = useState<'all' | 'new' | 'reviewed' | 'closed'>('all');
  const [chartFilter, setChartFilter] = useState<ChartSeriesFilter>('all');
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    collection: 'quotes' | 'messages' | 'appointments';
    id: string;
    label: string;
  } | null>(null);

  // Batch AI Triage, Full-Inbox Newsletter Filtering & Confirmation state
  const [isBatchTriaging, setIsBatchTriaging] = useState(false);
  const [batchProposals, setBatchProposals] = useState<BatchTriageItem[]>([]);
  const [triageCategoryFilter, setTriageCategoryFilter] = useState<'all' | TriageCategory>('all');
  const [includeProcessedInScan, setIncludeProcessedInScan] = useState(false);
  const [hasCompletedScan, setHasCompletedScan] = useState(false);
  const [gmailScanStats, setGmailScanStats] = useState({
    scannedCount: 0,
    excludedHeadersCount: 0,
    excludedAiCount: 0,
    totalAnalyzed: 0,
  });
  const [approvingBatchId, setApprovingBatchId] = useState<string | null>(null);
  const [pendingBatchConfirm, setPendingBatchConfirm] = useState<BatchTriageItem[] | null>(null);

  // CMS State
  const [selectedPage, setSelectedPage] = useState<string>('home');
  const [pageData, setPageData] = useState<Record<string, string>>({});
  const [initialPageData, setInitialPageData] = useState<Record<string, string>>({});
  const [isLoadingPage, setIsLoadingPage] = useState(false);
  const [isSavingPage, setIsSavingPage] = useState(false);

  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsLoadingData(false);
        setWorkspaceToken(null);
      }
    });
    const unsubReset = subscribeWorkspaceAuthReset(() => {
      setWorkspaceToken(null);
      setCalendarEvents([]);
      setUnreadGmail([]);
    });
    return () => {
      unsubAuth();
      unsubReset();
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    setIsLoadingData(true);
    setError('');

    const qQuotes = query(collection(db, 'quotes'), orderBy('createdAt', 'desc'));
    const unsubQuotes = onSnapshot(
      qQuotes,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuoteItem, 'id'>) }));
        setQuotes(list);
        setIsLoadingData(false);
      },
      (err) => {
        console.error(err);
        setError('Erreur de chargement ou permissions Firestore insuffisantes.');
        setIsLoadingData(false);
      }
    );

    const qMessages = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
    const unsubMessages = onSnapshot(
      qMessages,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MessageItem, 'id'>) }));
        setMessages(list);
      },
      (err) => {
        console.error(err);
      }
    );

    const qAppointments = query(collection(db, 'appointments'), orderBy('date', 'asc'));
    const unsubAppointments = onSnapshot(
      qAppointments,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AppointmentItem, 'id'>),
        }));
        setAppointments(list);
      },
      (err) => {
        console.error('Appointments listener error:', err);
      }
    );

    const qNotifications = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const unsubNotifications = onSnapshot(
      qNotifications,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<NotificationItem, 'id'>),
        }));
        setNotifications(list);
      },
      (err) => {
        console.error('Notifications listener error:', err);
      }
    );

    return () => {
      unsubQuotes();
      unsubMessages();
      unsubAppointments();
      unsubNotifications();
    };
  }, [user]);

  const syncWorkspaceData = async (tokenOverride?: string | null) => {
    const activeToken = tokenOverride || workspaceToken;
    if (!activeToken) return;
    setIsSyncingWorkspace(true);
    try {
      const [events, gmailScan] = await Promise.all([
        fetchWorkspaceCalendarEvents(activeToken),
        scanWorkspaceGmailMessages(activeToken, true),
      ]);
      setCalendarEvents(events);
      setUnreadGmail(gmailScan.messages);
      setGmailScanStats((prev) => ({
        ...prev,
        scannedCount: gmailScan.scannedCount,
        excludedHeadersCount: gmailScan.excludedHeadersCount,
      }));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Session Google Workspace expirée.';
      if (msg.toLowerCase().includes('401') || msg.toLowerCase().includes('credential')) {
        clearWorkspaceAccessToken();
        setWorkspaceToken(null);
      }
      toast.error(msg);
    } finally {
      setIsSyncingWorkspace(false);
    }
  };

  useEffect(() => {
    if (workspaceToken) {
      void syncWorkspaceData(workspaceToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceToken]);

  useEffect(() => {
    if (!user || activeTab !== 'pages') return;

    const loadPage = async () => {
      setIsLoadingPage(true);
      const defaults = PAGES_CONFIG[selectedPage].defaultContent;
      try {
        const docSnap = await getDoc(doc(db, 'pages', selectedPage));
        if (docSnap.exists() && docSnap.data().content) {
          try {
            const parsed = JSON.parse(docSnap.data().content);
            const merged = { ...defaults, ...parsed };
            setPageData(merged);
            setInitialPageData(merged);
          } catch {
            setPageData(defaults);
            setInitialPageData(defaults);
          }
        } else {
          setPageData(defaults);
          setInitialPageData(defaults);
        }
      } catch (err) {
        console.error(err);
        setPageData(defaults);
        setInitialPageData(defaults);
        toast.error('Impossible de charger les données de cette page.');
      } finally {
        setIsLoadingPage(false);
      }
    };

    loadPage();
  }, [user, activeTab, selectedPage]);

  const handleLogin = async () => {
    try {
      setError('');
      const provider = buildWorkspaceGoogleProvider();
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setWorkspaceAccessToken(credential.accessToken);
        setWorkspaceToken(credential.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/unauthorized-domain') {
        setError(
          `Domaine non autorisé (${window.location.hostname}). Ajoutez ce nom de domaine dans Firebase Authentication → Paramètres → Domaines autorisés.`
        );
      } else {
        setError(`Erreur de connexion : ${err.message}`);
      }
    }
  };

  const handleConnectWorkspace = async () => {
    try {
      const { accessToken } = await connectGoogleWorkspace();
      setWorkspaceToken(accessToken);
      toast.success('Gmail & Google Calendar connectés !');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Connexion Google Workspace annulée.';
      toast.error(msg);
    }
  };

  const handleEnableDesktopNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      toast.error('Notifications navigateur non prises en charge.');
      return;
    }
    const perm = await Notification.requestPermission();
    setDesktopNotificationsEnabled(perm === 'granted');
    if (perm === 'granted') {
      toast.success('Alertes bureau activées !');
    } else {
      toast.error('Permission refusée pour les alertes bureau.');
    }
  };

  const markAllNotificationsRead = async () => {
    const unreadNotifs = notifications.filter((n) => !n.read);
    if (unreadNotifs.length === 0) return;
    try {
      const batch = writeBatch(db);
      unreadNotifs.forEach((n) => {
        batch.update(doc(db, 'notifications', n.id), { read: true });
      });
      await batch.commit();
      toast.success('Notifications marquées comme lues');
    } catch (err) {
      handleFirestoreError(err, 'update', 'notifications');
    }
  };

  const handleStatusChange = async (
    collectionName: 'quotes' | 'messages' | 'appointments',
    id: string,
    newStatus: string
  ) => {
    try {
      await updateDoc(doc(db, collectionName, id), { status: newStatus });
      toast.success('Statut mis à jour');
    } catch (err) {
      console.error(err);
      toast.error('Impossible de mettre à jour le statut');
    }
  };

  const handleBatchAiTriage = async () => {
    setIsBatchTriaging(true);
    try {
      // Refresh full Workspace Gmail inbox (read + unread, headers pre-filtered) & Calendar
      let liveEvents = calendarEvents;
      let liveGmail = unreadGmail;
      let scannedCount = gmailScanStats.scannedCount;
      let excludedHeadersCount = gmailScanStats.excludedHeadersCount;

      if (workspaceToken) {
        const [ev, gmScan] = await Promise.all([
          fetchWorkspaceCalendarEvents(workspaceToken),
          scanWorkspaceGmailMessages(workspaceToken, true),
        ]);
        liveEvents = ev;
        liveGmail = gmScan.messages;
        scannedCount = gmScan.scannedCount;
        excludedHeadersCount = gmScan.excludedHeadersCount;
        setCalendarEvents(ev);
        setUnreadGmail(gmScan.messages);
      }

      const firestoreCandidates = messages
        .filter((m) =>
          includeProcessedInScan ? m.status !== 'closed' : m.status === 'new' && !m.appointmentId
        )
        .map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          subject: m.subject,
          message: m.message,
          source: 'firestore' as const,
          isUnread: m.status === 'new',
        }));

      const processedGmailIds = new Set(
        messages.map((m) => m.gmailMessageId).filter(Boolean) as string[]
      );

      const gmailCandidates = liveGmail
        .filter(
          (g) =>
            (includeProcessedInScan || !processedGmailIds.has(g.gmailMessageId)) &&
            g.fromEmail.toLowerCase() !== (user?.email || '').toLowerCase()
        )
        .map((g) => ({
          id: `gmail_${g.gmailMessageId}`,
          name: g.fromName,
          email: g.fromEmail,
          subject: g.subject,
          message: g.body || g.snippet,
          source: 'gmail' as const,
          gmailThreadId: g.threadId,
          rfcMessageId: g.rfcMessageId,
          isUnread: g.isUnread,
        }));

      const combinedInput = [...gmailCandidates, ...firestoreCandidates].slice(0, 15);
      if (combinedInput.length === 0) {
        setGmailScanStats({
          scannedCount,
          excludedHeadersCount,
          excludedAiCount: 0,
          totalAnalyzed: 0,
        });
        setHasCompletedScan(true);
        setBatchProposals([]);
        toast(
          workspaceToken
            ? `${scannedCount} e-mail(s) scanné(s) · ${excludedHeadersCount} newsletter(s) exclue(s) · aucun nouveau message client/proposition/stage.`
            : 'Aucun nouveau message client à traiter.'
        );
        setIsBatchTriaging(false);
        return;
      }

      const mergedBusySlots = [
        ...appointments
          .filter((a) => a.status !== 'cancelled')
          .map((a) => ({
            date: a.date,
            time: a.time,
            durationMinutes: a.durationMinutes,
            title: a.title,
            status: a.status,
          })),
        ...liveEvents.map((ev) => ({
          date: ev.date,
          time: ev.time,
          durationMinutes: ev.durationMinutes,
          title: `[Google Calendar] ${ev.summary}`,
          status: 'confirmed',
        })),
      ];

      const response = await fetch('/api/ai/batch-triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: combinedInput.map((item) => ({
            id: item.id,
            name: item.name,
            email: item.email,
            subject: item.subject,
            message: item.message,
          })),
          existingAppointments: mergedBusySlots,
          currentDateIso: new Date().toISOString(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de l'analyse groupée.");
      }

      const excludedAiCount = typeof data.excludedAiCount === 'number' ? data.excludedAiCount : 0;
      const totalAnalyzed = typeof data.totalAnalyzed === 'number' ? data.totalAnalyzed : combinedInput.length;

      const results: BatchTriageItem[] = (Array.isArray(data.results) ? data.results : []).map(
        (res: AiProposal & { messageId: string; category?: string }) => {
          const matched = combinedInput.find((c) => c.id === res.messageId);
          const validCat: TriageCategory =
            res.category === 'proposition' || res.category === 'emploi_stage'
              ? res.category
              : 'client';
          return {
            ...res,
            category: validCat,
            source: matched?.source || 'firestore',
            clientName: matched?.name || 'Client',
            clientEmail: matched?.email || '',
            originalSubject: matched?.subject || '',
            gmailThreadId: matched?.gmailThreadId,
            rfcMessageId: matched?.rfcMessageId,
            isUnread: matched?.isUnread,
          };
        }
      );

      setGmailScanStats({
        scannedCount,
        excludedHeadersCount,
        excludedAiCount,
        totalAnalyzed,
      });
      setHasCompletedScan(true);
      setTriageCategoryFilter('all');
      setBatchProposals(results);

      const totalExcluded = excludedHeadersCount + excludedAiCount;
      toast.success(
        `${results.length} message(s) retenu(s) (Clients, Propositions, Stages/Emplois) · ${totalExcluded} newsletter(s)/auto exclu(s)`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Impossible d'exécuter le triage IA.";
      toast.error(msg);
    } finally {
      setIsBatchTriaging(false);
    }
  };

  const requestBatchApprove = (items: BatchTriageItem[]) => {
    if (items.length === 0) return;
    if (workspaceToken) {
      // Mandatory user confirmation dialog before mutating Gmail / Google Calendar
      setPendingBatchConfirm(items);
    } else {
      void executeBatchProposals(items);
    }
  };

  const executeBatchProposals = async (items: BatchTriageItem[]) => {
    setPendingBatchConfirm(null);
    for (const proposal of items) {
      await approveBatchProposal(proposal);
    }
    if (workspaceToken) {
      void syncWorkspaceData();
    }
  };

  const approveBatchProposal = async (proposal: BatchTriageItem) => {
    const isFromGmail = proposal.source === 'gmail' || proposal.messageId.startsWith('gmail_');
    const targetMsg = !isFromGmail ? messages.find((m) => m.id === proposal.messageId) : undefined;
    const clientName = targetMsg?.name || proposal.clientName || 'Client';
    const clientEmail = targetMsg?.email || proposal.clientEmail || '';
    const originalSubject = targetMsg?.subject || proposal.originalSubject || 'Votre demande';

    setApprovingBatchId(proposal.messageId);
    try {
      let appointmentId: string | undefined;
      let googleEventId: string | undefined;
      let googleCalendarLink: string | undefined;

      // 1. Schedule on Google Calendar + Firestore if proposed
      if (proposal.appointment?.shouldSchedule) {
        if (workspaceToken) {
          const calRes = await createWorkspaceCalendarEvent(workspaceToken, {
            summary: proposal.appointment.title || `RDV — ${clientName}`,
            description: `Client: ${clientName} (${clientEmail})\nService: ${proposal.detectedService}\n\n${proposal.appointment.notes || ''}`,
            location: proposal.appointment.location || 'Saly / Petite Côte',
            date: proposal.appointment.date,
            time: proposal.appointment.time,
            durationMinutes: Math.min(480, Math.max(15, Number(proposal.appointment.durationMinutes) || 60)),
            attendeeEmail: clientEmail,
          });
          googleEventId = calRes.id;
          googleCalendarLink = calRes.htmlLink || '';
        }

        const aptPayload: Record<string, unknown> = {
          clientName: clientName.slice(0, 160),
          clientEmail: (clientEmail || 'client@infotechpro.sn').slice(0, 160),
          title: (proposal.appointment.title || `RDV — ${clientName}`).slice(0, 200),
          serviceType: (proposal.appointment.serviceType || proposal.detectedService || 'IT').slice(0, 120),
          date: proposal.appointment.date,
          time: proposal.appointment.time,
          durationMinutes: Math.min(480, Math.max(15, Number(proposal.appointment.durationMinutes) || 60)),
          meetingType: (proposal.appointment.meetingType || 'sur-site').slice(0, 100),
          location: (proposal.appointment.location || 'Saly / Petite Côte').slice(0, 200),
          notes: (proposal.appointment.notes || '').slice(0, 2000),
          status: googleEventId ? 'confirmed' : 'scheduled',
          createdByAi: true,
          createdAt: serverTimestamp(),
        };
        if (targetMsg?.id) aptPayload.sourceMessageId = targetMsg.id;
        if (googleEventId) aptPayload.googleEventId = googleEventId.slice(0, 256);
        if (googleCalendarLink) aptPayload.googleCalendarLink = googleCalendarLink.slice(0, 500);

        try {
          const aptRef = await addDoc(collection(db, 'appointments'), aptPayload);
          appointmentId = aptRef.id;
        } catch (err) {
          handleFirestoreError(err, 'create', 'appointments');
        }

        await emitAdminNotification({
          type: 'appointment_created',
          title: `Rendez-vous fixé : ${proposal.appointment.title || clientName}`,
          description: `${proposal.appointment.date} à ${proposal.appointment.time} (${proposal.appointment.durationMinutes} min) · ${
            googleEventId ? 'Synchronisé Google Calendar' : 'Agenda Admin'
          }`,
          relatedId: appointmentId,
          linkUrl: googleCalendarLink,
          accessToken: workspaceToken,
        });
      }

      // 2. Send email reply via Gmail if connected, else Firestore mail queue
      let sentGmailId: string | undefined;
      if (workspaceToken && clientEmail) {
        const gmailRes = await sendWorkspaceGmailReply(workspaceToken, {
          to: clientEmail,
          subject: proposal.suggestedSubject || `RE: ${originalSubject}`,
          body: proposal.replyDraft,
          threadId: proposal.gmailThreadId || targetMsg?.gmailThreadId,
          inReplyTo: proposal.rfcMessageId,
        });
        sentGmailId = gmailRes.id;

        await emitAdminNotification({
          type: 'email_replied',
          title: `E-mail répondu à ${clientName}`,
          description: `Objet : ${proposal.suggestedSubject} · Envoyé automatiquement via Gmail (${clientEmail})`,
          relatedId: targetMsg?.id || sentGmailId,
        });
      } else if (clientEmail) {
        try {
          const safeReply = proposal.replyDraft
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br />');
          await addDoc(collection(db, 'mail'), {
            to: clientEmail.slice(0, 160),
            message: {
              subject: (proposal.suggestedSubject || `RE: ${originalSubject}`).slice(0, 300),
              html: `<div style="font-family:Inter,Arial,sans-serif;line-height:1.6;"><p>${safeReply}</p></div>`,
            },
          });
        } catch (err) {
          handleFirestoreError(err, 'create', 'mail');
        }

        await emitAdminNotification({
          type: 'email_replied',
          title: `Réponse enregistrée pour ${clientName}`,
          description: `Objet : ${proposal.suggestedSubject} · ${clientEmail}`,
          relatedId: targetMsg?.id,
        });
      }

      // 3. Persist message trace in Firestore
      if (targetMsg) {
        const updatePayload: Record<string, unknown> = {
          aiReply: (proposal.replyDraft || '').slice(0, 6000),
          aiReplySubject: (proposal.suggestedSubject || `RE: ${originalSubject}`).slice(0, 300),
          aiRepliedAt: serverTimestamp(),
          status: 'contacted',
        };
        if (appointmentId) updatePayload.appointmentId = appointmentId;
        if (sentGmailId) {
          updatePayload.gmailMessageId = sentGmailId.slice(0, 200);
          updatePayload.gmailSentAt = serverTimestamp();
        }
        try {
          await updateDoc(doc(db, 'messages', targetMsg.id), updatePayload);
        } catch (err) {
          handleFirestoreError(err, 'update', `messages/${targetMsg.id}`);
        }
      } else if (isFromGmail) {
        // Save processed Gmail email summary to messages so it isn't re-processed
        const rawGmailId = proposal.messageId.replace(/^gmail_/, '');
        const newMsgPayload: Record<string, unknown> = {
          name: clientName.slice(0, 200),
          email: clientEmail.slice(0, 200),
          subject: originalSubject.slice(0, 300),
          message: `E-mail reçu dans Gmail (${proposal.analysisSummary})`.slice(0, 5000),
          createdAt: serverTimestamp(),
          status: 'contacted',
          aiReply: (proposal.replyDraft || '').slice(0, 6000),
          aiReplySubject: (proposal.suggestedSubject || `RE: ${originalSubject}`).slice(0, 300),
          aiRepliedAt: serverTimestamp(),
          gmailMessageId: rawGmailId.slice(0, 200),
        };
        if (appointmentId) newMsgPayload.appointmentId = appointmentId;
        if (proposal.gmailThreadId) newMsgPayload.gmailThreadId = proposal.gmailThreadId.slice(0, 200);
        if (sentGmailId) newMsgPayload.gmailSentAt = serverTimestamp();

        try {
          await addDoc(collection(db, 'messages'), newMsgPayload);
        } catch (err) {
          handleFirestoreError(err, 'create', 'messages');
        }
      }

      setBatchProposals((prev) => prev.filter((p) => p.messageId !== proposal.messageId));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Impossible de valider cette proposition.';
      toast.error(msg);
    } finally {
      setApprovingBatchId(null);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const { collection: col, id } = pendingDelete;
    try {
      await deleteDoc(doc(db, col, id));
      if (col === 'quotes' && selectedQuoteId === id) setSelectedQuoteId(null);
      if (col === 'messages' && selectedMessageId === id) setSelectedMessageId(null);
      toast.success('Élément supprimé');
    } catch (err) {
      console.error(err);
      toast.error('Erreur lors de la suppression');
    } finally {
      setPendingDelete(null);
    }
  };

  const handlePageFieldChange = (key: string, value: string) => {
    setPageData((prev) => ({ ...prev, [key]: value }));
  };

  const savePage = async () => {
    setIsSavingPage(true);
    try {
      const payload = {
        title: PAGES_CONFIG[selectedPage].title,
        slug: selectedPage,
        content: JSON.stringify(pageData),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'pages', selectedPage), payload);
      setInitialPageData(pageData);
      toast.success('Modifications enregistrées et publiées');
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de l'enregistrement");
    } finally {
      setIsSavingPage(false);
    }
  };

  const resetPageToDefaults = () => {
    setPageData(PAGES_CONFIG[selectedPage].defaultContent);
    toast('Valeurs par défaut chargées (cliquez sur Enregistrer pour appliquer)');
  };

  // Real computed metrics
  const newQuotesCount = useMemo(() => quotes.filter((q) => q.status === 'new').length, [quotes]);
  const newMessagesCount = useMemo(() => messages.filter((m) => m.status === 'new').length, [messages]);
  const upcomingAppointmentsCount = useMemo(
    () => appointments.filter((a) => a.status === 'scheduled' || a.status === 'confirmed').length,
    [appointments]
  );
  const aiAppointmentsCount = useMemo(
    () => appointments.filter((a) => a.createdByAi).length,
    [appointments]
  );
  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((apt) => {
      if (appointmentFilter !== 'all' && apt.status !== appointmentFilter) return false;
      if (!q) return true;
      return (
        apt.clientName?.toLowerCase().includes(q) ||
        apt.clientEmail?.toLowerCase().includes(q) ||
        apt.title?.toLowerCase().includes(q) ||
        apt.serviceType?.toLowerCase().includes(q) ||
        apt.location?.toLowerCase().includes(q)
      );
    });
  }, [appointments, appointmentFilter, searchQuery]);
  const totalRequests = quotes.length + messages.length;
  const totalClosed = useMemo(
    () => quotes.filter((q) => q.status === 'closed').length + messages.filter((m) => m.status === 'closed').length,
    [quotes, messages]
  );
  const totalUnread = newQuotesCount + newMessagesCount;
  const completionRate = totalRequests > 0 ? Math.round((totalClosed / totalRequests) * 100) : 0;

  // Unique contacts from real data
  const uniqueContacts = useMemo(() => {
    const map = new Map<string, { name: string; email: string }>();
    [...quotes, ...messages].forEach((item) => {
      if (item.email && !map.has(item.email.toLowerCase())) {
        map.set(item.email.toLowerCase(), { name: item.name || item.email, email: item.email });
      }
    });
    return Array.from(map.values());
  }, [quotes, messages]);

  // 14-day smooth area series
  const last14DaysSeries = useMemo(() => {
    const today = startOfDay(new Date());
    const days = Array.from({ length: 14 }, (_, i) => subDays(today, 13 - i));
    const labels = days.map((d) => format(d, 'dd MMM', { locale: fr }));

    const quoteCounts = days.map(
      (day) => quotes.filter((q) => q.createdAt?.toDate && isSameDay(q.createdAt.toDate(), day)).length
    );
    const messageCounts = days.map(
      (day) => messages.filter((m) => m.createdAt?.toDate && isSameDay(m.createdAt.toDate(), day)).length
    );
    const combinedCounts = days.map((_, idx) => quoteCounts[idx] + messageCounts[idx]);

    return { labels, quoteCounts, messageCounts, combinedCounts };
  }, [quotes, messages]);

  const activeChartData = useMemo(() => {
    if (chartFilter === 'quotes') return last14DaysSeries.quoteCounts;
    if (chartFilter === 'messages') return last14DaysSeries.messageCounts;
    return last14DaysSeries.combinedCounts;
  }, [chartFilter, last14DaysSeries]);

  // Donut breakdown by service
  const serviceBreakdown = useMemo(() => {
    let starlink = 0;
    let security = 0;
    let others = 0;
    quotes.forEach((q) => {
      const s = (q.serviceType || '').toLowerCase();
      if (s.includes('starlink') || s.includes('réseau') || s.includes('wifi')) starlink += 1;
      else if (s.includes('vidéo') || s.includes('surveillance') || s.includes('sécurité')) security += 1;
      else others += 1;
    });
    const total = Math.max(starlink + security + others, 1);
    return [
      { label: 'Starlink & Réseau', count: starlink, pct: (starlink / total) * 100, color: '#0ea5e9' },
      { label: 'Vidéosurveillance', count: security, pct: (security / total) * 100, color: '#38bdf8' },
      { label: 'Web, ERP & Média', count: others, pct: (others / total) * 100, color: '#93c5fd' },
    ];
  }, [quotes]);

  const handleExportCsv = () => {
    const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const rows = [
      ['Type', 'Client', 'Email', 'Service / Objet', 'Budget / Info', 'Statut', 'Date'].join(','),
      ...quotes.map((q) =>
        [
          'Devis',
          escapeCsv(q.name),
          escapeCsv(q.email),
          escapeCsv(q.serviceType),
          escapeCsv(q.budgetRange || '-'),
          escapeCsv(q.status),
          escapeCsv(formatDate(q.createdAt)),
        ].join(',')
      ),
      ...messages.map((m) =>
        [
          'Message',
          escapeCsv(m.name),
          escapeCsv(m.email),
          escapeCsv(m.subject || 'Message contact'),
          '-',
          escapeCsv(m.status),
          escapeCsv(formatDate(m.createdAt)),
        ].join(',')
      ),
    ];

    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `infotech-pro-demandes-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Export CSV téléchargé');
  };

  const filteredQuotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return quotes.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.serviceType?.toLowerCase().includes(q) ||
        item.details?.toLowerCase().includes(q)
      );
    });
  }, [quotes, searchQuery, statusFilter]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.subject?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q)
      );
    });
  }, [messages, searchQuery, statusFilter]);

  const selectedQuote = useMemo(
    () => filteredQuotes.find((q) => q.id === selectedQuoteId) || filteredQuotes[0] || null,
    [filteredQuotes, selectedQuoteId]
  );

  const selectedMessage = useMemo(
    () => filteredMessages.find((m) => m.id === selectedMessageId) || filteredMessages[0] || null,
    [filteredMessages, selectedMessageId]
  );

  const recentActivity = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const combined = [
      ...quotes.map((item) => ({
        kind: 'quote' as const,
        id: item.id,
        name: item.name,
        email: item.email,
        summary: item.serviceType,
        extra: item.budgetRange || 'Sur devis',
        status: item.status,
        createdAt: item.createdAt,
        millis: item.createdAt?.toMillis ? item.createdAt.toMillis() : 0,
      })),
      ...messages.map((item) => ({
        kind: 'message' as const,
        id: item.id,
        name: item.name,
        email: item.email,
        summary: item.subject || 'Message contact',
        extra: 'Message direct',
        status: item.status,
        createdAt: item.createdAt,
        millis: item.createdAt?.toMillis ? item.createdAt.toMillis() : 0,
      })),
    ]
      .filter((item) => {
        if (overviewStatusFilter !== 'all' && item.status !== overviewStatusFilter) return false;
        if (!q) return true;
        return (
          item.name?.toLowerCase().includes(q) ||
          item.email?.toLowerCase().includes(q) ||
          item.summary?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.millis - a.millis);

    return combined.slice(0, 7);
  }, [quotes, messages, searchQuery, overviewStatusFilter]);

  const hasUnsavedPageChanges = useMemo(
    () => JSON.stringify(pageData) !== JSON.stringify(initialPageData),
    [pageData, initialPageData]
  );

  const statusMeta = (status: string) => {
    switch (status) {
      case 'new':
        return {
          label: 'Non traité',
          textClass: isDark ? 'text-rose-400' : 'text-rose-600',
          icon: <AlertCircle size={14} className={isDark ? 'text-rose-400 shrink-0' : 'text-rose-600 shrink-0'} />,
        };
      case 'reviewed':
        return {
          label: 'En cours',
          textClass: isDark ? 'text-amber-400' : 'text-amber-600',
          icon: <Clock size={14} className={isDark ? 'text-amber-400 shrink-0' : 'text-amber-600 shrink-0'} />,
        };
      case 'contacted':
        return {
          label: 'En attente',
          textClass: isDark ? 'text-sky-400' : 'text-blue-600',
          icon: <Mail size={14} className={isDark ? 'text-sky-400 shrink-0' : 'text-blue-600 shrink-0'} />,
        };
      case 'closed':
        return {
          label: 'Traité',
          textClass: isDark ? 'text-emerald-400' : 'text-emerald-600',
          icon: <CheckCircle2 size={14} className={isDark ? 'text-emerald-400 shrink-0' : 'text-emerald-600 shrink-0'} />,
        };
      default:
        return {
          label: status,
          textClass: isDark ? 'text-slate-400' : 'text-slate-600',
          icon: <Clock size={14} className="shrink-0" />,
        };
    }
  };

  // Glossy Frosted Glass Tokens (Aqua Glass default + Midnight Glass dark mode)
  const t = isDark
    ? {
        shell:
          'relative bg-gradient-to-br from-[#060b14] via-[#0c1a2e] to-[#050811] text-slate-100',
        sidebar:
          'bg-white/[0.06] backdrop-blur-2xl border-white/15 shadow-[inset_-1px_0_0_rgba(255,255,255,0.12)]',
        card:
          'bg-white/[0.08] backdrop-blur-2xl border-white/18 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.22)]',
        subSurface: 'bg-white/[0.06] backdrop-blur-xl border-white/15',
        input:
          'bg-white/[0.08] backdrop-blur-xl border-white/20 text-white placeholder:text-slate-400',
        heading: 'text-white',
        muted: 'text-slate-300/80',
        divider: 'border-white/12',
        rowHover: 'hover:bg-white/[0.06]',
        navIdle: 'text-slate-300/85 hover:text-white hover:bg-white/[0.08]',
      }
    : {
        shell:
          'relative bg-gradient-to-br from-[#062a37] via-[#0f546b] to-[#072636] text-slate-900',
        sidebar:
          'bg-white/[0.08] backdrop-blur-2xl border-white/20 shadow-[inset_-1px_0_0_rgba(255,255,255,0.18)]',
        card:
          'bg-white/68 backdrop-blur-2xl border-white/75 shadow-[0_18px_42px_-12px_rgba(6,38,52,0.28),inset_0_1px_1px_rgba(255,255,255,0.95)]',
        subSurface: 'bg-white/55 backdrop-blur-xl border-white/70',
        input:
          'bg-white/75 backdrop-blur-xl border-white/80 text-slate-900 placeholder:text-slate-500',
        heading: 'text-slate-900',
        muted: 'text-slate-600',
        divider: 'border-slate-900/10',
        rowHover: 'hover:bg-white/50',
        navIdle: 'text-cyan-50/85 hover:text-white hover:bg-white/[0.12]',
      };

  // Unauthenticated view
  if (!user) {
    return (
      <LampLogin
        onGoogleLogin={handleLogin}
        externalError={error}
        onClearError={() => setError('')}
      />
    );
  }

  const ADMIN_EMAILS = ['infotechprosn@gmail.com'];
  if (user && !ADMIN_EMAILS.includes(user.email || '')) {
    return (
      <div className={`min-h-screen flex items-center justify-center px-4 py-16 ${t.shell}`}>
        <div className={`border rounded-2xl p-8 md:p-10 max-w-md w-full ${t.card}`}>
          <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-6">
            <XCircle size={20} />
          </div>
          <h1 className={`text-2xl font-bold tracking-tight mb-2 ${t.heading}`}>Accès restreint</h1>
          <p className={`text-sm leading-relaxed mb-6 ${t.muted}`}>
            L'adresse <span className={`font-semibold ${t.heading}`}>{user.email}</span> n'est pas autorisée à accéder à cet espace.
          </p>
          <button
            onClick={() => signOut(auth)}
            className={`w-full font-semibold text-sm py-3 px-5 rounded-xl border transition-colors cursor-pointer ${t.subSurface} ${t.heading}`}
          >
            Changer de compte
          </button>
        </div>
      </div>
    );
  }

  // Donut chart math
  const donutRadius = 42;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let accumulatedPct = 0;

  const navGroups: {
    group: string;
    items: { id: TabId; label: string; icon: React.ReactNode; badge?: number }[];
  }[] = [
    {
      group: 'Tableau de bord',
      items: [{ id: 'overview', label: "Vue d'ensemble", icon: <Home size={16} /> }],
    },
    {
      group: 'Clients & Opérations',
      items: [
        { id: 'quotes', label: 'Demandes de devis', icon: <Briefcase size={16} />, badge: newQuotesCount },
        { id: 'messages', label: 'Messages clients', icon: <Mail size={16} />, badge: newMessagesCount },
        {
          id: 'appointments',
          label: 'Rendez-vous IA',
          icon: <Calendar size={16} />,
          badge: upcomingAppointmentsCount,
        },
      ],
    },
    {
      group: 'Site & Édition',
      items: [{ id: 'pages', label: 'Contenu CMS', icon: <Layers size={16} /> }],
    },
  ];

  const tabHeadingMap: Record<TabId, { title: string; subtitle: string }> = {
    overview: {
      title: "Vue d'ensemble",
      subtitle: 'Suivi en temps réel des devis, messages et contenus du site.',
    },
    quotes: {
      title: 'Demandes de devis',
      subtitle: 'Consultez, qualifiez et répondez aux demandes clients.',
    },
    messages: {
      title: 'Messages clients',
      subtitle: 'Boîte de réception directe avec Agent IA de réponse & prise de rendez-vous.',
    },
    appointments: {
      title: 'Rendez-vous & Agent IA',
      subtitle: 'Agenda des interventions planifiées automatiquement depuis vos messages clients.',
    },
    pages: {
      title: 'Contenu CMS',
      subtitle: 'Modifiez et publiez les textes de vos pages publiques.',
    },
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-300 overflow-x-clip ${t.shell}`}>
      {/* Ambient Glossy Radial Depth Orbs behind Glass Surfaces */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 left-1/4 w-[560px] h-[560px] rounded-full bg-cyan-400/20 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-1/5 w-[520px] h-[520px] rounded-full bg-sky-300/20 blur-[140px]"
      />

      {/* Delete confirmation modal */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`border rounded-2xl max-w-sm w-full p-6 shadow-2xl ${t.card}`}>
            <h3 className={`text-base font-bold mb-2 ${t.heading}`}>Confirmer la suppression</h3>
            <p className={`text-sm mb-6 ${t.muted}`}>
              Voulez-vous supprimer définitivement{' '}
              <span className={`font-semibold ${t.heading}`}>{pendingDelete.label}</span> ? Cette action est irréversible.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className={`px-4 py-2 text-sm font-medium rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${t.subSurface} ${t.heading}`}
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-slate-950/55 z-40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Glossy Translucent Glass Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[256px] shrink-0 border-r flex flex-col justify-between transition-transform duration-200 ${
          t.sidebar
        } ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="p-5 overflow-y-auto">
          {/* Sidebar Brand Lockup */}
          <Link
            to="/admin"
            onClick={() => {
              setActiveTab('overview');
              setMobileNavOpen(false);
            }}
            className="flex items-center gap-3 px-2 mb-7"
          >
            <div className="w-9 h-9 rounded-xl bg-white/20 border border-white/35 backdrop-blur-md text-white flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.5)] shrink-0">
              <BarChart3 size={18} />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-sm tracking-tight block truncate text-white">
                Infotech Admin
              </span>
              <span className="text-[11px] font-medium block truncate text-cyan-100/70">
                Centre de pilotage
              </span>
            </div>
          </Link>

          {/* Categorized Navigation */}
          <nav className="space-y-6">
            {navGroups.map((section) => (
              <div key={section.group}>
                <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-100/55">
                  {section.group}
                </p>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <div key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.id === 'pages') setPagesMenuOpen(!pagesMenuOpen);
                            setActiveTab(item.id);
                            setStatusFilter('all');
                            setMobileNavOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                            isActive
                              ? 'bg-white/22 border border-white/35 text-white font-semibold shadow-[0_8px_24px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.45)]'
                              : t.navIdle
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            {item.icon}
                            <span>{item.label}</span>
                          </span>
                          {typeof item.badge === 'number' && item.badge > 0 ? (
                            <span
                              className={`text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md ${
                                isActive
                                  ? 'bg-white/25 text-white'
                                  : 'bg-white/15 text-cyan-50'
                              }`}
                            >
                              {item.badge}
                            </span>
                          ) : item.id === 'pages' ? (
                            <ChevronDown
                              size={14}
                              className={`transition-transform ${pagesMenuOpen ? 'rotate-180' : ''}`}
                            />
                          ) : null}
                        </button>

                        {item.id === 'pages' && pagesMenuOpen && (
                          <div className="mt-1.5 ml-4 pl-3 border-l border-white/20 space-y-1">
                            {Object.keys(PAGES_CONFIG).map((slug) => {
                              const isPageSelected = activeTab === 'pages' && selectedPage === slug;
                              return (
                                <button
                                  key={slug}
                                  type="button"
                                  onClick={() => {
                                    setSelectedPage(slug);
                                    setActiveTab('pages');
                                    setMobileNavOpen(false);
                                  }}
                                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                    isPageSelected
                                      ? 'text-white font-semibold bg-white/15'
                                      : 'text-cyan-100/75 hover:text-white'
                                  }`}
                                >
                                  {PAGES_CONFIG[slug].title}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar Bottom Progress Widget & Actions */}
        <div className="p-4 border-t border-white/15 space-y-3">
          <div className="rounded-xl bg-white/[0.1] border border-white/20 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
            <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
              <span className="text-cyan-100/80">Dossiers clôturés</span>
              <span className="tabular-nums text-white">{completionRate}%</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-white transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Link
              to="/"
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${t.navIdle}`}
            >
              <ExternalLink size={14} />
              <span>Voir le site public</span>
            </Link>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${t.navIdle} hover:text-rose-200`}
            >
              <LogOut size={14} />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        {/* Top Glossy Glass Utility Header */}
        <header className="sticky top-0 z-30 backdrop-blur-xl px-5 md:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden p-2 rounded-xl bg-white/[0.12] border border-white/25 text-white cursor-pointer"
              aria-label="Menu"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <div className="relative flex-1 max-w-md hidden sm:block">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-cyan-100/70" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher clients, devis, messages, services..."
                className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-full bg-white/[0.12] border border-white/25 text-white placeholder:text-cyan-100/65 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-cyan-300/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Google Workspace Connection Status / Official Google Sign-In Button */}
            {workspaceToken ? (
              <button
                type="button"
                onClick={() => syncWorkspaceData()}
                disabled={isSyncingWorkspace}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-50 text-xs font-semibold backdrop-blur-xl hover:bg-emerald-500/30 transition-all cursor-pointer"
                title="Synchroniser Gmail & Google Calendar"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Gmail &amp; Calendar</span>
                <RefreshCw size={12} className={isSyncingWorkspace ? 'animate-spin' : ''} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConnectWorkspace}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white text-slate-800 border border-white/80 hover:bg-slate-50 text-xs font-semibold shadow-sm transition-all cursor-pointer whitespace-nowrap"
                title="Connecter Gmail & Google Calendar"
              >
                <svg width="14" height="14" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span className="hidden sm:inline">Connecter Gmail &amp; Calendar</span>
                <span className="sm:hidden">Google</span>
              </button>
            )}

            {/* Notification Bell + Interactive Center */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotificationsPanel(!showNotificationsPanel)}
                className="relative p-2.5 rounded-full bg-white/[0.12] border border-white/25 text-white hover:bg-white/20 backdrop-blur-xl transition-colors cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                title="Centre de notifications Agent IA"
              >
                <Bell size={16} />
                {(notifications.filter((n) => !n.read).length > 0 || totalUnread > 0) && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                    {notifications.filter((n) => !n.read).length || totalUnread}
                  </span>
                )}
              </button>

              {showNotificationsPanel && (
                <div
                  className={`absolute right-0 mt-2 w-[340px] sm:w-[390px] rounded-2xl border shadow-2xl z-50 overflow-hidden backdrop-blur-2xl ${
                    isDark ? 'bg-slate-900/95 border-white/20 text-white' : 'bg-white/95 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${t.divider}`}>
                    <div className="flex items-center gap-2">
                      <BellRing size={15} className="text-cyan-500" />
                      <span className="text-xs font-bold">Notifications Agent IA</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {!desktopNotificationsEnabled && (
                        <button
                          type="button"
                          onClick={handleEnableDesktopNotifications}
                          className="text-[11px] font-semibold text-cyan-500 hover:underline cursor-pointer"
                        >
                          Alertes bureau
                        </button>
                      )}
                      {notifications.some((n) => !n.read) && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[11px] font-semibold text-emerald-500 hover:underline cursor-pointer"
                        >
                          Tout lire
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowNotificationsPanel(false)}
                        className={`p-1 rounded-lg ${t.muted} hover:text-rose-500 cursor-pointer`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-500/10">
                    {notifications.length === 0 ? (
                      <div className="py-10 px-4 text-center">
                        <Bell size={24} className={`mx-auto mb-2 ${t.muted}`} />
                        <p className="text-xs font-semibold">Aucune notification récente</p>
                        <p className={`text-[11px] mt-1 ${t.muted}`}>
                          Chaque rendez-vous fixé ou e-mail répondu apparaîtra ici instantanément.
                        </p>
                      </div>
                    ) : (
                      notifications.slice(0, 15).map((notif) => (
                        <div
                          key={notif.id}
                          onClick={async () => {
                            if (!notif.read) {
                              await updateDoc(doc(db, 'notifications', notif.id), { read: true });
                            }
                            if (notif.type === 'appointment_created' || notif.type === 'calendar_synced') {
                              setActiveTab('appointments');
                            } else if (notif.type === 'email_replied') {
                              if (notif.relatedId) setSelectedMessageId(notif.relatedId);
                              setActiveTab('messages');
                            }
                            setShowNotificationsPanel(false);
                          }}
                          className={`px-4 py-3 cursor-pointer transition-colors ${
                            !notif.read
                              ? isDark
                                ? 'bg-cyan-500/10'
                                : 'bg-cyan-50/70'
                              : t.rowHover
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                notif.type === 'appointment_created'
                                  ? 'bg-emerald-500/15 text-emerald-500'
                                  : 'bg-cyan-500/15 text-cyan-500'
                              }`}
                            >
                              {notif.type === 'appointment_created' ? (
                                <CalendarCheck2 size={14} />
                              ) : (
                                <Mail size={14} />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold leading-snug">{notif.title}</p>
                              <p className={`text-[11px] mt-0.5 leading-snug ${t.muted}`}>
                                {notif.description}
                              </p>
                              <div className="flex items-center justify-between gap-2 mt-1.5">
                                <span className={`text-[10px] ${t.muted}`}>
                                  {formatDate(notif.createdAt)}
                                </span>
                                {notif.linkUrl && (
                                  <a
                                    href={notif.linkUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-500 hover:underline"
                                  >
                                    <span>Voir Calendar</span>
                                    <ExternalLink size={10} />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              className="p-2.5 rounded-full bg-white/[0.12] border border-white/25 text-white hover:bg-white/20 backdrop-blur-xl transition-colors cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
              title={isDark ? 'Passer au thème Aqua Glossy' : 'Passer au thème Midnight Glossy'}
              aria-label="Changer de thème"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <div className="hidden md:flex items-center gap-2.5 pl-1.5 pr-3.5 py-1 rounded-full bg-white/[0.14] border border-white/30 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
              <div
                className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-300 to-sky-500 text-slate-950 text-[11px] font-bold flex items-center justify-center shrink-0"
                title={user.email || ''}
              >
                {getInitials(user.displayName || user.email || 'IP')}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-white">Infotech Pro Sn</p>
                <p className="text-[10px] text-cyan-100/75">Administrateur</p>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Search Bar */}
        <div className="px-5 pb-3 sm:hidden">
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-cyan-100/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un client, devis, message..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-full bg-white/[0.14] border border-white/25 text-white placeholder:text-cyan-100/65 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-cyan-300/40"
            />
          </div>
        </div>

        {/* Glossy Frosted Main Sheet */}
        <main
          className={`flex-1 lg:rounded-tl-[2rem] border-t border-l px-5 md:px-8 py-7 backdrop-blur-2xl transition-colors duration-300 ${
            isDark
              ? 'bg-white/[0.04] border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.12)]'
              : 'bg-gradient-to-br from-white/55 via-[#dff2f8]/50 to-[#bce3ef]/45 border-white/55 shadow-[inset_0_1px_1px_rgba(255,255,255,0.75)]'
          }`}
        >
          {/* Page Header Row */}
          <div className="max-w-[1360px] flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className={`text-2xl md:text-[1.75rem] font-bold tracking-tight ${t.heading}`}>
                {tabHeadingMap[activeTab].title}
              </h1>
              <p className={`text-xs sm:text-sm mt-0.5 ${t.muted}`}>
                {tabHeadingMap[activeTab].subtitle}
              </p>
            </div>

            {activeTab === 'overview' && (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-full border transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${t.card} ${t.heading} hover:scale-[1.02]`}
                >
                  <Download size={14} />
                  <span>Exporter CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('quotes');
                    setStatusFilter('new');
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-full bg-slate-900 hover:bg-slate-800 text-white border border-white/20 transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer shadow-[0_10px_24px_-6px_rgba(15,23,42,0.5)]"
                >
                  <span>Traiter les devis ({newQuotesCount})</span>
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="max-w-[1360px] mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6 max-w-[1360px]">
              {/* 4 Clean White KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {/* KPI 1 */}
                <button
                  type="button"
                  onClick={() => setActiveTab('quotes')}
                  className={`text-left border rounded-2xl p-5 transition-all hover:-translate-y-0.5 cursor-pointer ${t.card}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isDark ? 'bg-sky-500/15 text-sky-400' : 'bg-slate-100 text-slate-700'}`}>
                      <Briefcase size={17} />
                    </div>
                    <span className={`text-[11px] font-semibold tabular-nums ${newQuotesCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {newQuotesCount > 0 ? `${newQuotesCount} à traiter` : 'À jour'}
                    </span>
                  </div>
                  <p className={`text-2xl md:text-3xl font-bold tabular-nums tracking-tight ${t.heading}`}>
                    {quotes.length}
                  </p>
                  <p className={`text-xs font-semibold mt-1 ${t.heading}`}>Demandes de devis</p>
                  <p className={`text-[11px] mt-0.5 ${t.muted}`}>Propositions commerciales</p>
                </button>

                {/* KPI 2 */}
                <button
                  type="button"
                  onClick={() => setActiveTab('messages')}
                  className={`text-left border rounded-2xl p-5 transition-all hover:-translate-y-0.5 cursor-pointer ${t.card}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isDark ? 'bg-blue-500/15 text-blue-400' : 'bg-slate-100 text-slate-700'}`}>
                      <Mail size={17} />
                    </div>
                    <span className={`text-[11px] font-semibold tabular-nums ${newMessagesCount > 0 ? 'text-sky-600' : 'text-emerald-600'}`}>
                      {newMessagesCount > 0 ? `${newMessagesCount} non lus` : 'Tous lus'}
                    </span>
                  </div>
                  <p className={`text-2xl md:text-3xl font-bold tabular-nums tracking-tight ${t.heading}`}>
                    {messages.length}
                  </p>
                  <p className={`text-xs font-semibold mt-1 ${t.heading}`}>Messages reçus</p>
                  <p className={`text-[11px] mt-0.5 ${t.muted}`}>Formulaire de contact</p>
                </button>

                {/* KPI 3 */}
                <div className={`border rounded-2xl p-5 ${t.card}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isDark ? 'bg-indigo-500/15 text-indigo-400' : 'bg-slate-100 text-slate-700'}`}>
                      <Users size={17} />
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-600 tabular-nums">
                      {totalRequests} échanges
                    </span>
                  </div>
                  <p className={`text-2xl md:text-3xl font-bold tabular-nums tracking-tight ${t.heading}`}>
                    {uniqueContacts.length}
                  </p>
                  <p className={`text-xs font-semibold mt-1 ${t.heading}`}>Contacts uniques</p>
                  <p className={`text-[11px] mt-0.5 ${t.muted}`}>Base clients active</p>
                </div>

                {/* KPI 4 */}
                <button
                  type="button"
                  onClick={() => setActiveTab('pages')}
                  className={`text-left border rounded-2xl p-5 transition-all hover:-translate-y-0.5 cursor-pointer ${t.card}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-100 text-slate-700'}`}>
                      <CheckSquare size={17} />
                    </div>
                    <span className="text-[11px] font-semibold text-sky-600 tabular-nums">
                      {completionRate}% clôture
                    </span>
                  </div>
                  <p className={`text-2xl md:text-3xl font-bold tabular-nums tracking-tight ${t.heading}`}>
                    {totalClosed}
                  </p>
                  <p className={`text-xs font-semibold mt-1 ${t.heading}`}>Dossiers traités</p>
                  <p className={`text-[11px] mt-0.5 ${t.muted}`}>
                    {Object.keys(PAGES_CONFIG).length} pages CMS publiées
                  </p>
                </button>
              </div>

              {/* Analytics Row: Smooth Chart + Completion Donut Ring & 3 Mini Summary Cards */}
              <div className="grid grid-cols-1 xl:grid-cols-[1.7fr_1fr] gap-5">
                {/* Left: Smooth Curve Overview */}
                <div className={`border rounded-2xl p-6 flex flex-col justify-between ${t.card}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div>
                      <h2 className={`text-base font-bold ${t.heading}`}>Activité sur 14 jours</h2>
                      <p className={`text-xs mt-0.5 ${t.muted}`}>Évolution quotidienne des devis et messages</p>
                    </div>
                    <div className={`flex items-center gap-1 p-1 rounded-xl border ${t.subSurface}`}>
                      {(
                        [
                          { id: 'all', label: 'Tous' },
                          { id: 'quotes', label: 'Devis' },
                          { id: 'messages', label: 'Messages' },
                        ] as { id: ChartSeriesFilter; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setChartFilter(opt.id)}
                          className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                            chartFilter === opt.id
                              ? isDark
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-900 text-white shadow-xs'
                              : `${t.muted} hover:text-sky-600`
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <SmoothBezierChart
                    data={activeChartData}
                    labels={last14DaysSeries.labels}
                    isDark={isDark}
                  />
                </div>

                {/* Right: Donut Progress + 3 Summary Tiles matching Reference */}
                <div className={`border rounded-2xl p-6 flex flex-col justify-between ${t.card}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className={`text-base font-bold ${t.heading}`}>Répartition &amp; Clôture</h2>
                      <p className={`text-xs mt-0.5 ${t.muted}`}>Pôles de services &amp; traitement</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('quotes')}
                      className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer shrink-0"
                    >
                      Détails
                    </button>
                  </div>

                  <div className="my-5 flex items-center justify-center">
                    <div className="relative w-[142px] h-[142px] flex items-center justify-center">
                      <svg width="142" height="142" viewBox="0 0 112 112" className="-rotate-90">
                        <circle
                          cx="56"
                          cy="56"
                          r={donutRadius}
                          fill="none"
                          stroke={isDark ? '#252c3d' : '#e6eff8'}
                          strokeWidth="12"
                        />
                        {quotes.length > 0 &&
                          serviceBreakdown.map((seg, idx) => {
                            const dash = (seg.pct / 100) * donutCircumference;
                            const offset = -(accumulatedPct / 100) * donutCircumference;
                            accumulatedPct += seg.pct;
                            if (seg.count === 0) return null;
                            return (
                              <circle
                                key={idx}
                                cx="56"
                                cy="56"
                                r={donutRadius}
                                fill="none"
                                stroke={seg.color}
                                strokeWidth="12"
                                strokeDasharray={`${dash} ${donutCircumference}`}
                                strokeDashoffset={offset}
                                strokeLinecap="round"
                              />
                            );
                          })}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className={`text-2xl font-bold tabular-nums ${t.heading}`}>
                          {completionRate}%
                        </span>
                        <span className={`text-[11px] font-medium ${t.muted}`}>Traités</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { label: 'Devis', value: quotes.length },
                      { label: 'Messages', value: messages.length },
                      { label: 'En attente', value: totalUnread },
                    ].map((tile) => (
                      <div
                        key={tile.label}
                        className={`rounded-xl border px-3 py-2.5 text-center ${t.subSurface}`}
                      >
                        <p className={`text-sm font-bold tabular-nums ${t.heading}`}>{tile.value}</p>
                        <p className={`text-[11px] font-medium truncate mt-0.5 ${t.muted}`}>
                          {tile.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Requests Table with Segmented Status Filter Pills */}
              <div className={`border rounded-2xl p-6 ${t.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <div>
                    <h2 className={`text-base font-bold ${t.heading}`}>Demandes récentes</h2>
                    <p className={`text-xs mt-0.5 ${t.muted}`}>
                      Vue unifiée des devis et messages clients reçus
                    </p>
                  </div>

                  <div className={`flex items-center gap-1 p-1 rounded-xl border overflow-x-auto ${t.subSurface}`}>
                    {(
                      [
                        { id: 'all', label: `Tous (${totalRequests})` },
                        { id: 'new', label: `Non traités (${totalUnread})` },
                        { id: 'reviewed', label: 'En cours' },
                        { id: 'closed', label: 'Traités' },
                      ] as { id: 'all' | 'new' | 'reviewed' | 'closed'; label: string }[]
                    ).map((f) => {
                      const active = overviewStatusFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setOverviewStatusFilter(f.id)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? isDark
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-900 text-white'
                              : `${t.muted} hover:text-slate-900`
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {isLoadingData ? (
                  <div className="space-y-2.5">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className={`h-12 rounded-xl animate-pulse ${t.subSurface}`} />
                    ))}
                  </div>
                ) : recentActivity.length === 0 ? (
                  <div className="py-12 text-center">
                    <Inbox className={`mx-auto mb-2 ${t.muted}`} size={28} />
                    <p className={`text-sm font-semibold ${t.heading}`}>Aucune demande trouvée</p>
                    <p className={`text-xs mt-1 ${t.muted}`}>
                      Aucune entrée ne correspond aux filtres sélectionnés.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className={`border-b text-[11px] uppercase tracking-wider font-semibold ${t.divider} ${t.muted}`}>
                          <th className="py-3 pr-4">Client</th>
                          <th className="py-3 px-4">Service / Objet</th>
                          <th className="py-3 px-4">Détail</th>
                          <th className="py-3 px-4">Statut</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 pl-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y text-sm ${t.divider}`}>
                        {recentActivity.map((item) => {
                          const st = statusMeta(item.status);
                          const openItem = () => {
                            if (item.kind === 'quote') {
                              setSelectedQuoteId(item.id);
                              setActiveTab('quotes');
                            } else {
                              setSelectedMessageId(item.id);
                              setActiveTab('messages');
                            }
                          };
                          return (
                            <tr
                              key={`${item.kind}-${item.id}`}
                              onClick={openItem}
                              className={`cursor-pointer transition-colors ${t.rowHover}`}
                            >
                              <td className="py-3.5 pr-4">
                                <div className="flex items-center gap-3">
                                  <div className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${isDark ? 'bg-sky-500/20 text-sky-300' : 'bg-sky-50 text-sky-600'}`}>
                                    {getInitials(item.name)}
                                  </div>
                                  <div className="min-w-0">
                                    <p className={`font-semibold text-sm truncate max-w-[170px] ${t.heading}`}>
                                      {item.name}
                                    </p>
                                    <p className={`text-xs truncate max-w-[170px] ${t.muted}`}>{item.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <p className={`text-xs font-semibold truncate max-w-[200px] ${t.heading}`}>
                                  {item.summary}
                                </p>
                                <p className={`text-[11px] ${t.muted}`}>
                                  {item.kind === 'quote' ? 'Devis' : 'Message'}
                                </p>
                              </td>
                              <td className={`py-3.5 px-4 text-xs tabular-nums whitespace-nowrap ${t.muted}`}>
                                {item.extra}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${st.textClass}`}>
                                  {st.icon}
                                  {st.label}
                                </span>
                              </td>
                              <td className={`py-3.5 px-4 text-xs tabular-nums whitespace-nowrap ${t.muted}`}>
                                {formatDate(item.createdAt, true)}
                              </td>
                              <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openItem();
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                                >
                                  Ouvrir
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* QUOTES TAB */}
          {activeTab === 'quotes' && (
            <div className="max-w-[1360px] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className={`text-lg font-bold ${t.heading}`}>Demandes de devis</h2>
                  <p className={`text-xs mt-0.5 ${t.muted}`}>
                    Suivez, mettez à jour et répondez aux demandes clients en direct.
                  </p>
                </div>

                <div className={`flex items-center gap-1 p-1 rounded-xl border overflow-x-auto ${t.card}`}>
                  {(
                    [
                      { id: 'all', label: `Tous (${quotes.length})` },
                      { id: 'new', label: `Non traités (${newQuotesCount})` },
                      { id: 'reviewed', label: 'En cours' },
                      { id: 'contacted', label: 'En attente' },
                      { id: 'closed', label: 'Traités' },
                    ] as { id: StatusFilter; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        statusFilter === f.id ? 'bg-blue-600 text-white' : `${t.muted} hover:text-blue-600`
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`border rounded-2xl overflow-hidden ${t.card}`}>
                {isLoadingData ? (
                  <div className="p-6 space-y-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className={`h-16 rounded-xl animate-pulse ${t.subSurface}`} />
                    ))}
                  </div>
                ) : filteredQuotes.length === 0 ? (
                  <div className="py-20 px-4 text-center">
                    <FileText className={`mx-auto mb-3 ${t.muted}`} size={34} />
                    <p className={`text-sm font-semibold ${t.heading}`}>Aucune demande de devis trouvée</p>
                    <p className={`text-xs mt-1 mb-4 ${t.muted}`}>
                      Aucun élément ne correspond aux critères sélectionnés.
                    </p>
                    {(searchQuery || statusFilter !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('all');
                        }}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
                      >
                        Réinitialiser les filtres
                      </button>
                    )}
                  </div>
                ) : (
                  <div className={`grid grid-cols-1 lg:grid-cols-[340px_1fr] divide-y lg:divide-y-0 lg:divide-x ${t.divider}`}>
                    <div className={`max-h-[680px] overflow-y-auto divide-y ${t.divider}`}>
                      {filteredQuotes.map((quote) => {
                        const isSelected = selectedQuote?.id === quote.id;
                        const st = statusMeta(quote.status);
                        return (
                          <button
                            key={quote.id}
                            type="button"
                            onClick={() => setSelectedQuoteId(quote.id)}
                            className={`w-full text-left p-4 transition-colors cursor-pointer block ${
                              isSelected ? (isDark ? 'bg-blue-600/10' : 'bg-blue-50/70') : t.rowHover
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <span
                                className={`font-semibold text-sm truncate ${
                                  isSelected ? 'text-blue-600' : t.heading
                                }`}
                              >
                                {quote.name}
                              </span>
                              <span className={`text-[11px] tabular-nums shrink-0 ${t.muted}`}>
                                {formatDate(quote.createdAt, true)}
                              </span>
                            </div>
                            <p className={`text-xs font-medium truncate mb-2 ${t.muted}`}>{quote.serviceType}</p>
                            <div className="flex items-center gap-2 text-xs">
                              <span className={`inline-flex items-center gap-1 font-medium ${st.textClass}`}>
                                {st.icon}
                                {st.label}
                              </span>
                              <span aria-hidden="true" className={t.muted}>
                                ·
                              </span>
                              <span className={`truncate tabular-nums ${t.muted}`}>{quote.budgetRange}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {selectedQuote && (
                      <div className="p-6 md:p-7 overflow-y-auto max-h-[680px]">
                        <div className={`flex flex-wrap items-start justify-between gap-4 pb-6 border-b ${t.divider}`}>
                          <div>
                            <h3 className={`text-xl font-bold ${t.heading}`}>{selectedQuote.name}</h3>
                            <div className={`flex flex-wrap items-center gap-2 text-xs mt-1.5 ${t.muted}`}>
                              <span>{selectedQuote.email}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{formatDate(selectedQuote.createdAt)}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={selectedQuote.status}
                              onChange={(e) => handleStatusChange('quotes', selectedQuote.id, e.target.value)}
                              className={`text-xs font-semibold border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${t.input}`}
                            >
                              <option value="new">Non traité</option>
                              <option value="reviewed">En cours</option>
                              <option value="contacted">En attente de réponse</option>
                              <option value="closed">Traité</option>
                            </select>

                            <a
                              href={`mailto:${selectedQuote.email}?subject=RE: Demande de devis - ${selectedQuote.serviceType}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap"
                            >
                              <Reply size={14} />
                              Répondre par email
                            </a>

                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  collection: 'quotes',
                                  id: selectedQuote.id,
                                  label: `le devis de ${selectedQuote.name}`,
                                })
                              }
                              className={`p-2 border rounded-xl transition-colors cursor-pointer ${t.subSurface} ${t.muted} hover:text-rose-600 hover:border-rose-300`}
                              title="Supprimer ce devis"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>

                        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-b ${t.divider}`}>
                          <div>
                            <p className={`text-xs font-medium mb-1 ${t.muted}`}>Service demandé</p>
                            <p className={`text-sm font-bold ${t.heading}`}>{selectedQuote.serviceType}</p>
                          </div>
                          <div>
                            <p className={`text-xs font-medium mb-1 ${t.muted}`}>Budget estimatif</p>
                            <p className={`text-sm font-semibold tabular-nums ${t.heading}`}>
                              {selectedQuote.budgetRange}
                            </p>
                          </div>
                        </div>

                        <div className="py-5">
                          <p className={`text-xs font-medium mb-2 ${t.muted}`}>Détails du projet</p>
                          <p
                            className={`text-sm leading-relaxed whitespace-pre-wrap border rounded-xl p-4 ${t.subSurface} ${t.heading}`}
                          >
                            {selectedQuote.details}
                          </p>
                        </div>

                        <QuoteDiscussion
                          quoteId={selectedQuote.id}
                          currentUserEmail={user.email || ''}
                          isAdmin={true}
                          darkMode={isDark}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MESSAGES TAB */}
          {activeTab === 'messages' && (
            <div className="max-w-[1360px] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className={`text-lg font-bold ${t.heading}`}>Messages clients</h2>
                  <p className={`text-xs mt-0.5 ${t.muted}`}>
                    Consultez et traitez les messages envoyés depuis le formulaire de contact.
                  </p>
                </div>

                <div className={`flex items-center gap-1 p-1 rounded-xl border overflow-x-auto ${t.card}`}>
                  {(
                    [
                      { id: 'all', label: `Tous (${messages.length})` },
                      { id: 'new', label: `Non traités (${newMessagesCount})` },
                      { id: 'reviewed', label: 'En cours' },
                      { id: 'contacted', label: 'En attente' },
                      { id: 'closed', label: 'Traités' },
                    ] as { id: StatusFilter; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        statusFilter === f.id ? 'bg-blue-600 text-white' : `${t.muted} hover:text-blue-600`
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`border rounded-2xl overflow-hidden ${t.card}`}>
                {isLoadingData ? (
                  <div className="p-6 space-y-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className={`h-16 rounded-xl animate-pulse ${t.subSurface}`} />
                    ))}
                  </div>
                ) : filteredMessages.length === 0 ? (
                  <div className="py-20 px-4 text-center">
                    <MessageSquare className={`mx-auto mb-3 ${t.muted}`} size={34} />
                    <p className={`text-sm font-semibold ${t.heading}`}>Aucun message trouvé</p>
                    <p className={`text-xs mt-1 mb-4 ${t.muted}`}>
                      Aucun message ne correspond aux critères sélectionnés.
                    </p>
                    {(searchQuery || statusFilter !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('all');
                        }}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
                      >
                        Réinitialiser les filtres
                      </button>
                    )}
                  </div>
                ) : (
                  <div className={`grid grid-cols-1 lg:grid-cols-[340px_1fr] divide-y lg:divide-y-0 lg:divide-x ${t.divider}`}>
                    <div className={`max-h-[680px] overflow-y-auto divide-y ${t.divider}`}>
                      {filteredMessages.map((msg) => {
                        const isSelected = selectedMessage?.id === msg.id;
                        const st = statusMeta(msg.status);
                        return (
                          <button
                            key={msg.id}
                            type="button"
                            onClick={() => setSelectedMessageId(msg.id)}
                            className={`w-full text-left p-4 transition-colors cursor-pointer block ${
                              isSelected ? (isDark ? 'bg-blue-600/10' : 'bg-blue-50/70') : t.rowHover
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <span
                                className={`font-semibold text-sm truncate ${
                                  isSelected ? 'text-blue-600' : t.heading
                                }`}
                              >
                                {msg.name}
                              </span>
                              <span className={`text-[11px] tabular-nums shrink-0 ${t.muted}`}>
                                {formatDate(msg.createdAt, true)}
                              </span>
                            </div>
                            <p className={`text-xs font-medium truncate mb-2 ${t.muted}`}>
                              {msg.subject || 'Sans objet'}
                            </p>
                            <div className="flex items-center justify-between gap-2">
                              <span className={`inline-flex items-center gap-1 text-xs font-medium ${st.textClass}`}>
                                {st.icon}
                                {st.label}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {msg.aiReply && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-600 text-[10px] font-semibold">
                                    <Bot size={10} />
                                    IA
                                  </span>
                                )}
                                {msg.appointmentId && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 text-[10px] font-semibold">
                                    <Calendar size={10} />
                                    RDV
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {selectedMessage && (
                      <div className="p-6 md:p-7 overflow-y-auto max-h-[680px]">
                        <div className={`flex flex-wrap items-start justify-between gap-4 pb-6 border-b ${t.divider}`}>
                          <div>
                            <h3 className={`text-xl font-bold ${t.heading}`}>{selectedMessage.name}</h3>
                            <div className={`flex flex-wrap items-center gap-2 text-xs mt-1.5 ${t.muted}`}>
                              <span>{selectedMessage.email}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{formatDate(selectedMessage.createdAt)}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={selectedMessage.status}
                              onChange={(e) => handleStatusChange('messages', selectedMessage.id, e.target.value)}
                              className={`text-xs font-semibold border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${t.input}`}
                            >
                              <option value="new">Non traité</option>
                              <option value="reviewed">En cours</option>
                              <option value="contacted">En attente de réponse</option>
                              <option value="closed">Traité</option>
                            </select>

                            <a
                              href={`mailto:${selectedMessage.email}?subject=RE: ${selectedMessage.subject || 'Votre message'}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap"
                            >
                              <Reply size={14} />
                              Répondre par email
                            </a>

                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  collection: 'messages',
                                  id: selectedMessage.id,
                                  label: `le message de ${selectedMessage.name}`,
                                })
                              }
                              className={`p-2 border rounded-xl transition-colors cursor-pointer ${t.subSurface} ${t.muted} hover:text-rose-600 hover:border-rose-300`}
                              title="Supprimer ce message"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>

                        <div className={`py-5 border-b ${t.divider}`}>
                          <p className={`text-xs font-medium mb-1 ${t.muted}`}>Objet</p>
                          <p className={`text-base font-bold ${t.heading}`}>
                            {selectedMessage.subject || 'Sans objet'}
                          </p>
                        </div>

                        <div className="py-5">
                          <p className={`text-xs font-medium mb-2 ${t.muted}`}>Message</p>
                          <p
                            className={`text-sm leading-relaxed whitespace-pre-wrap border rounded-xl p-4 ${t.subSurface} ${t.heading}`}
                          >
                            {selectedMessage.message}
                          </p>

                          <AiMessageAgentPanel
                            message={selectedMessage}
                            existingAppointments={appointments}
                            calendarEvents={calendarEvents}
                            workspaceToken={workspaceToken}
                            onConnectWorkspace={handleConnectWorkspace}
                            isDark={isDark}
                            onJumpToAppointments={() => setActiveTab('appointments')}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* APPOINTMENTS & AI AGENT TAB */}
          {activeTab === 'appointments' && (
            <div className="max-w-[1360px] space-y-5">
              {/* Batch Confirmation Modal for Gmail & Google Calendar */}
              {pendingBatchConfirm && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <div
                    className={`border rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 ${
                      isDark ? 'bg-slate-900 border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-500 flex items-center justify-center shrink-0">
                          <ShieldCheck size={18} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold">
                            Confirmer l’automatisation Gmail &amp; Calendar ({pendingBatchConfirm.length})
                          </h4>
                          <p className={`text-[11px] ${t.muted}`}>
                            Ces réponses seront envoyées depuis votre Gmail et les rendez-vous ajoutés à votre Google Calendar.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPendingBatchConfirm(null)}
                        className={`p-1 rounded-lg ${t.muted} hover:text-rose-500 cursor-pointer`}
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="max-h-60 overflow-y-auto space-y-2.5">
                      {pendingBatchConfirm.map((item) => (
                        <div key={item.messageId} className={`rounded-xl border p-3 text-xs ${t.subSurface}`}>
                          <p className="font-bold">{item.clientName} ({item.clientEmail})</p>
                          <p className={t.muted}>Gmail : {item.suggestedSubject}</p>
                          {item.appointment?.shouldSchedule && (
                            <p className="text-emerald-500 font-semibold mt-1">
                              Calendar : {item.appointment.title} — {item.appointment.date} à {item.appointment.time}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPendingBatchConfirm(null)}
                        className={`px-4 py-2 text-xs font-semibold rounded-xl border cursor-pointer ${t.subSurface} ${t.heading}`}
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        onClick={() => executeBatchProposals(pendingBatchConfirm)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 rounded-xl shadow-md cursor-pointer"
                      >
                        Confirmer et exécuter ({pendingBatchConfirm.length})
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Google Workspace Live Sync Status Card */}
              <div className={`border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 ${t.card}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      workspaceToken ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                    }`}
                  >
                    <Bot size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-sm font-bold ${t.heading}`}>
                      {workspaceToken
                        ? 'Agent connecté à Gmail & Google Calendar (Filtre anti-newsletter actif)'
                        : 'Connectez Gmail & Google Calendar pour l’automatisation complète'}
                    </p>
                    <p className={`text-xs truncate ${t.muted}`}>
                      {workspaceToken
                        ? `${gmailScanStats.scannedCount} e-mail(s) scannés · ${gmailScanStats.excludedHeadersCount} newsletter(s) exclue(s) · ${unreadGmail.length} candidat(s) · ${calendarEvents.length} événement(s) Calendar`
                        : 'Scanne tous vos e-mails, exclut les newsletters et ne garde que Clients, Propositions & Stages/Emplois.'}
                    </p>
                  </div>
                </div>

                {workspaceToken ? (
                  <button
                    type="button"
                    onClick={() => syncWorkspaceData()}
                    disabled={isSyncingWorkspace}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${t.subSurface} ${t.heading}`}
                  >
                    <RefreshCw size={13} className={isSyncingWorkspace ? 'animate-spin' : ''} />
                    <span>Actualiser Gmail &amp; Calendar</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleConnectWorkspace}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 text-xs font-semibold shadow-xs cursor-pointer"
                  >
                    <span>Sign in with Google</span>
                  </button>
                )}
              </div>

              {/* Top Actions & Batch AI Triage */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className={`text-lg font-bold ${t.heading}`}>Agenda des rendez-vous</h2>
                  <p className={`text-xs mt-0.5 ${t.muted}`}>
                    Scan complet Gmail &amp; messages : newsletters exclues, tri par Clients, Propositions &amp; Stages/Emplois.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[11px] font-semibold cursor-pointer select-none ${t.subSurface} ${t.heading}`}
                    title="Inclure également les e-mails déjà traités lors du scan"
                  >
                    <input
                      type="checkbox"
                      checked={includeProcessedInScan}
                      onChange={(e) => setIncludeProcessedInScan(e.target.checked)}
                      className="rounded border-slate-300 text-cyan-500 focus:ring-cyan-500"
                    />
                    <span>Inclure déjà traités</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleBatchAiTriage}
                    disabled={isBatchTriaging}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 text-white text-xs font-semibold shadow-md shadow-blue-500/25 transition-all cursor-pointer whitespace-nowrap"
                  >
                    {isBatchTriaging ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Filter size={14} />
                    )}
                    <span>
                      {isBatchTriaging
                        ? 'Scan & filtrage en cours...'
                        : workspaceToken
                          ? `Scanner tous les mails (${unreadGmail.length} + ${
                              messages.filter((m) =>
                                includeProcessedInScan
                                  ? m.status !== 'closed'
                                  : m.status === 'new' && !m.appointmentId
                              ).length
                            })`
                          : `Filtrer & analyser (${
                              messages.filter((m) =>
                                includeProcessedInScan
                                  ? m.status !== 'closed'
                                  : m.status === 'new' && !m.appointmentId
                              ).length
                            })`}
                    </span>
                  </button>

                  <div className={`flex items-center gap-1 p-1 rounded-xl border overflow-x-auto ${t.card}`}>
                    {(
                      [
                        { id: 'all', label: `Tous (${appointments.length})` },
                        { id: 'scheduled', label: 'Planifiés' },
                        { id: 'confirmed', label: 'Confirmés' },
                        { id: 'completed', label: 'Terminés' },
                        { id: 'cancelled', label: 'Annulés' },
                      ] as { id: AppointmentFilter; label: string }[]
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setAppointmentFilter(f.id)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          appointmentFilter === f.id
                            ? 'bg-blue-600 text-white'
                            : `${t.muted} hover:text-blue-600`
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4 Compact Appointment KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total rendez-vous',
                    value: appointments.length,
                    icon: <Calendar size={16} />,
                    tone: 'text-sky-500 bg-sky-500/15',
                  },
                  {
                    label: 'À venir',
                    value: upcomingAppointmentsCount,
                    icon: <Clock size={16} />,
                    tone: 'text-amber-500 bg-amber-500/15',
                  },
                  {
                    label: 'Confirmés',
                    value: appointments.filter((a) => a.status === 'confirmed').length,
                    icon: <CalendarCheck2 size={16} />,
                    tone: 'text-emerald-500 bg-emerald-500/15',
                  },
                  {
                    label: 'Créés par l’IA',
                    value: aiAppointmentsCount,
                    icon: <Bot size={16} />,
                    tone: 'text-cyan-500 bg-cyan-500/15',
                  },
                ].map((stat) => (
                  <div key={stat.label} className={`border rounded-2xl p-4 flex items-center gap-3.5 ${t.card}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${stat.tone}`}>
                      {stat.icon}
                    </div>
                    <div>
                      <p className={`text-xl font-bold tabular-nums ${t.heading}`}>{stat.value}</p>
                      <p className={`text-xs font-medium ${t.muted}`}>{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Scan & Newsletter Exclusion Summary + Categorized AI Proposals Review Panel */}
              {(hasCompletedScan || batchProposals.length > 0) && (() => {
                const clientCount = batchProposals.filter((p) => p.category === 'client').length;
                const propCount = batchProposals.filter((p) => p.category === 'proposition').length;
                const emploiCount = batchProposals.filter((p) => p.category === 'emploi_stage').length;
                const visibleProposals =
                  triageCategoryFilter === 'all'
                    ? batchProposals
                    : batchProposals.filter((p) => p.category === triageCategoryFilter);
                const totalExcluded =
                  gmailScanStats.excludedHeadersCount + gmailScanStats.excludedAiCount;

                const categoryBadge = (cat: TriageCategory) => {
                  switch (cat) {
                    case 'proposition':
                      return {
                        label: 'Proposition',
                        cls: 'bg-violet-500/15 text-violet-500 border border-violet-500/25',
                      };
                    case 'emploi_stage':
                      return {
                        label: 'Stage / Emploi',
                        cls: 'bg-amber-500/15 text-amber-500 border border-amber-500/25',
                      };
                    default:
                      return {
                        label: 'Client',
                        cls: 'bg-cyan-500/15 text-cyan-500 border border-cyan-500/25',
                      };
                  }
                };

                return (
                  <div className={`border rounded-2xl p-5 space-y-4 ${t.card}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Filter size={17} className="text-cyan-500" />
                          <h3 className={`text-sm font-bold ${t.heading}`}>
                            Boîte filtrée — Clients, Propositions &amp; Stages/Emplois ({batchProposals.length})
                          </h3>
                        </div>
                        <p className={`text-[11px] ${t.muted}`}>
                          {gmailScanStats.scannedCount > 0
                            ? `${gmailScanStats.scannedCount} e-mail(s) Gmail scannés · `
                            : ''}
                          <span className="font-semibold text-rose-500">
                            {totalExcluded} newsletter(s) &amp; mails automatiques exclus
                          </span>{' '}
                          · {batchProposals.length} message(s) pertinent(s) affiché(s)
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {visibleProposals.length > 0 && (
                          <button
                            type="button"
                            onClick={() => requestBatchApprove(visibleProposals)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold cursor-pointer shadow-sm"
                          >
                            <Check size={12} />
                            <span>Tout approuver ({visibleProposals.length})</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setBatchProposals([]);
                            setHasCompletedScan(false);
                          }}
                          className={`text-xs font-semibold ${t.muted} hover:text-rose-500 cursor-pointer`}
                        >
                          Fermer
                        </button>
                      </div>
                    </div>

                    {/* Category Filter Pills */}
                    <div className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border ${t.subSurface}`}>
                      {(
                        [
                          { id: 'all', label: `Tous retenus (${batchProposals.length})` },
                          { id: 'client', label: `Clients (${clientCount})` },
                          { id: 'proposition', label: `Propositions (${propCount})` },
                          { id: 'emploi_stage', label: `Stages & Emplois (${emploiCount})` },
                        ] as { id: 'all' | TriageCategory; label: string }[]
                      ).map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setTriageCategoryFilter(cat.id)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                            triageCategoryFilter === cat.id
                              ? 'bg-slate-900 text-white'
                              : `${t.muted} hover:text-cyan-500`
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {visibleProposals.length === 0 ? (
                      <div className={`rounded-xl border p-6 text-center ${t.subSurface}`}>
                        <p className={`text-xs font-semibold ${t.heading}`}>
                          Aucun message dans cette catégorie après exclusion des newsletters.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {visibleProposals.map((prop) => {
                          const src = messages.find((m) => m.id === prop.messageId);
                          const displayName = src?.name || prop.clientName || 'Client';
                          const displayEmail = src?.email || prop.clientEmail || '';
                          const catInfo = categoryBadge(prop.category);
                          return (
                            <div key={prop.messageId} className={`rounded-xl border p-4 space-y-3 ${t.subSurface}`}>
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <p className={`text-sm font-bold truncate ${t.heading}`}>{displayName}</p>
                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${catInfo.cls}`}>
                                      {catInfo.label}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                        prop.source === 'gmail'
                                          ? 'bg-rose-500/15 text-rose-500'
                                          : 'bg-sky-500/15 text-sky-500'
                                      }`}
                                    >
                                      {prop.source === 'gmail' ? (prop.isUnread ? 'Gmail · Non lu' : 'Gmail') : 'Site web'}
                                    </span>
                                  </div>
                                  <p className={`text-[11px] truncate ${t.muted}`}>{displayEmail}</p>
                                  {prop.originalSubject && (
                                    <p className={`text-[11px] font-medium truncate mt-0.5 ${t.heading}`}>
                                      Objet : {prop.originalSubject}
                                    </p>
                                  )}
                                </div>
                                <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-500 text-[10px] font-bold uppercase shrink-0">
                                  {prop.detectedService}
                                </span>
                              </div>

                              <p className={`text-xs ${t.muted}`}>{prop.analysisSummary}</p>

                              <div className={`text-xs p-3 rounded-lg border whitespace-pre-wrap max-h-28 overflow-y-auto ${t.card} ${t.heading}`}>
                                {prop.replyDraft}
                              </div>

                              {prop.appointment?.shouldSchedule && (
                                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-500">
                                  <CalendarCheck2 size={14} />
                                  <span>
                                    {prop.appointment.date} à {prop.appointment.time} ({prop.appointment.durationMinutes} min) ·{' '}
                                    {prop.appointment.location}
                                  </span>
                                </div>
                              )}

                              <div className="flex items-center justify-end gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setBatchProposals((prev) => prev.filter((p) => p.messageId !== prop.messageId))
                                  }
                                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${t.card} ${t.muted}`}
                                >
                                  Ignorer
                                </button>
                                <button
                                  type="button"
                                  onClick={() => requestBatchApprove([prop])}
                                  disabled={approvingBatchId === prop.messageId}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                                >
                                  {approvingBatchId === prop.messageId ? (
                                    <Loader2 size={12} className="animate-spin" />
                                  ) : (
                                    <Check size={12} />
                                  )}
                                  <span>
                                    {workspaceToken ? 'Envoyer Gmail & Planifier Calendar' : 'Approuver réponse & RDV'}
                                  </span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Appointments List */}
              <div className={`border rounded-2xl overflow-hidden ${t.card}`}>
                {filteredAppointments.length === 0 ? (
                  <div className="py-16 px-4 text-center">
                    <Calendar className={`mx-auto mb-3 ${t.muted}`} size={34} />
                    <p className={`text-sm font-semibold ${t.heading}`}>Aucun rendez-vous trouvé</p>
                    <p className={`text-xs mt-1 mb-4 ${t.muted}`}>
                      Ouvrez un message client et lancez l’Agent IA pour proposer et enregistrer un rendez-vous.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('messages')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
                    >
                      Aller aux messages clients
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className={`border-b text-[11px] uppercase tracking-wider font-semibold ${t.divider} ${t.muted}`}>
                          <th className="py-3.5 px-5">Client</th>
                          <th className="py-3.5 px-4">Rendez-vous &amp; Service</th>
                          <th className="py-3.5 px-4">Créneau</th>
                          <th className="py-3.5 px-4">Lieu / Format</th>
                          <th className="py-3.5 px-4">Statut</th>
                          <th className="py-3.5 px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y text-sm ${t.divider}`}>
                        {filteredAppointments.map((apt) => (
                          <tr key={apt.id} className={`transition-colors ${t.rowHover}`}>
                            <td className="py-4 px-5">
                              <p className={`font-semibold text-sm ${t.heading}`}>{apt.clientName}</p>
                              <p className={`text-xs ${t.muted}`}>{apt.clientEmail}</p>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                <p className={`text-xs font-bold ${t.heading}`}>{apt.title}</p>
                                {apt.createdByAi && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-500 text-[10px] font-semibold shrink-0">
                                    <Bot size={10} />
                                    IA
                                  </span>
                                )}
                              </div>
                              <p className={`text-[11px] mt-0.5 ${t.muted}`}>{apt.serviceType}</p>
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              <p className={`text-xs font-bold tabular-nums ${t.heading}`}>{apt.date}</p>
                              <p className={`text-[11px] tabular-nums ${t.muted}`}>
                                {apt.time} · {apt.durationMinutes} min
                              </p>
                            </td>
                            <td className="py-4 px-4">
                              <p className={`text-xs font-medium flex items-center gap-1 ${t.heading}`}>
                                <MapPin size={12} className="text-cyan-500 shrink-0" />
                                <span>{apt.location}</span>
                              </p>
                              <p className={`text-[11px] ${t.muted}`}>{apt.meetingType}</p>
                            </td>
                            <td className="py-4 px-4">
                              <select
                                value={apt.status}
                                onChange={(e) => handleStatusChange('appointments', apt.id, e.target.value)}
                                className={`text-xs font-semibold border rounded-lg px-2.5 py-1.5 outline-none cursor-pointer ${t.input}`}
                              >
                                <option value="scheduled">Planifié</option>
                                <option value="confirmed">Confirmé</option>
                                <option value="completed">Terminé</option>
                                <option value="cancelled">Annulé</option>
                              </select>
                            </td>
                            <td className="py-4 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                {apt.googleCalendarLink && (
                                  <a
                                    href={apt.googleCalendarLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition-colors inline-flex items-center gap-1"
                                    title="Ouvrir dans Google Calendar"
                                  >
                                    <span>Calendar</span>
                                    <ExternalLink size={11} />
                                  </a>
                                )}
                                {apt.sourceMessageId && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedMessageId(apt.sourceMessageId || null);
                                      setActiveTab('messages');
                                    }}
                                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${t.subSurface} ${t.heading}`}
                                    title="Voir le message d’origine"
                                  >
                                    Message
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingDelete({
                                      collection: 'appointments',
                                      id: apt.id,
                                      label: `le rendez-vous de ${apt.clientName}`,
                                    })
                                  }
                                  className={`p-1.5 border rounded-lg transition-colors cursor-pointer ${t.subSurface} ${t.muted} hover:text-rose-600 hover:border-rose-300`}
                                  title="Supprimer ce rendez-vous"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Synced Google Calendar Upcoming Events Preview */}
              {workspaceToken && calendarEvents.length > 0 && (
                <div className={`border rounded-2xl p-5 space-y-3 ${t.card}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CalendarCheck2 size={16} className="text-emerald-500" />
                      <h3 className={`text-sm font-bold ${t.heading}`}>
                        Événements à venir sur votre Google Calendar ({calendarEvents.length})
                      </h3>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {calendarEvents.slice(0, 6).map((ev) => (
                      <div key={ev.id} className={`rounded-xl border p-3.5 space-y-1.5 ${t.subSurface}`}>
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-xs font-bold line-clamp-1 ${t.heading}`}>{ev.summary}</p>
                          {ev.htmlLink && (
                            <a
                              href={ev.htmlLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-cyan-500 hover:text-cyan-400 shrink-0"
                              title="Ouvrir dans Google Calendar"
                            >
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                        <p className={`text-[11px] font-semibold tabular-nums ${t.muted}`}>
                          {ev.date} · {ev.time} ({ev.durationMinutes} min)
                        </p>
                        {ev.location && (
                          <p className={`text-[11px] truncate ${t.muted}`}>
                            <MapPin size={10} className="inline mr-1 text-cyan-500" />
                            {ev.location}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PAGES CMS TAB */}
          {activeTab === 'pages' && (
            <div className="max-w-[1360px] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className={`text-lg font-bold ${t.heading}`}>
                    Éditeur de contenu : {PAGES_CONFIG[selectedPage].title}
                  </h2>
                  <p className={`text-xs mt-0.5 ${t.muted}`}>{PAGES_CONFIG[selectedPage].description}</p>
                </div>

                <div className="flex items-center gap-2">
                  {hasUnsavedPageChanges && (
                    <span className="text-xs font-semibold text-amber-600 mr-2">
                      Modifications non enregistrées
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={resetPageToDefaults}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${t.card} ${t.muted} hover:text-blue-600`}
                  >
                    <RotateCcw size={14} />
                    Par défaut
                  </button>
                  <button
                    type="button"
                    onClick={savePage}
                    disabled={isSavingPage || isLoadingPage}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl shadow-sm shadow-blue-500/20 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    {isSavingPage ? (
                      <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save size={14} />
                    )}
                    Enregistrer
                  </button>
                </div>
              </div>

              <div
                className={`border rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-[240px_1fr] divide-y lg:divide-y-0 lg:divide-x ${t.card} ${t.divider}`}
              >
                <div className={`p-4 ${isDark ? 'bg-white/[0.04]' : 'bg-white/45'}`}>
                  <p className={`text-xs font-semibold px-3 mb-2 ${t.muted}`}>Pages du site</p>
                  <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
                    {Object.keys(PAGES_CONFIG).map((slug) => {
                      const isActive = selectedPage === slug;
                      return (
                        <button
                          key={slug}
                          type="button"
                          onClick={() => setSelectedPage(slug)}
                          className={`text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-between ${
                            isActive
                              ? 'bg-slate-900 text-white shadow-sm'
                              : isDark
                                ? 'text-slate-300 hover:text-white hover:bg-white/10'
                                : 'text-slate-700 hover:text-slate-900 hover:bg-white/70'
                          }`}
                        >
                          <span>{PAGES_CONFIG[slug].title}</span>
                          {isActive && <ChevronRight size={15} className="hidden lg:block" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6 md:p-8 max-h-[700px] overflow-y-auto">
                  {isLoadingPage ? (
                    <div className="space-y-4">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className={`h-14 rounded-xl animate-pulse ${t.subSurface}`} />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-5 max-w-3xl">
                      {Object.keys(PAGES_CONFIG[selectedPage].defaultContent).map((key) => {
                        const val = pageData[key] || '';
                        const isImageField = key.toLowerCase().includes('image');
                        const isLongText =
                          !isImageField &&
                          (val.length > 65 ||
                            key.toLowerCase().includes('desc') ||
                            key.toLowerCase().includes('subtitle') ||
                            key.toLowerCase().includes('histoire'));
                        const label = FIELD_LABELS[key] || key.replace(/([A-Z])/g, ' $1').trim();

                        return (
                          <div key={key} className="space-y-1.5">
                            <label className={`block text-xs font-semibold ${t.heading}`}>{label}</label>
                            {isLongText ? (
                              <textarea
                                value={val}
                                onChange={(e) => handlePageFieldChange(key, e.target.value)}
                                rows={3}
                                className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 outline-none transition-all resize-y ${t.input}`}
                              />
                            ) : (
                              <div className="flex items-center gap-3">
                                <input
                                  type="text"
                                  value={val}
                                  onChange={(e) => handlePageFieldChange(key, e.target.value)}
                                  className={`flex-1 px-3.5 py-2.5 text-sm border rounded-xl focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 outline-none transition-all ${t.input}`}
                                />
                                {isImageField && val && (
                                  <div className="w-16 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center p-1 shrink-0 overflow-hidden">
                                    <img
                                      src={val}
                                      alt={label}
                                      referrerPolicy="no-referrer"
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
