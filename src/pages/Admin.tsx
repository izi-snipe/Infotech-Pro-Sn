import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { db, auth } from '../lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  updateDoc,
  doc,
  deleteDoc,
  serverTimestamp,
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
  Trash2,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  XCircle,
  Reply,
  Inbox,
  FileText,
  ChevronRight,
  ChevronDown,
  Sun,
  Moon,
  Users,
  BarChart3,
  Menu,
  X,
  CheckSquare,
  Download,
  ArrowRight,
  FileDown,
  Paperclip,
  CalendarClock,
  Calendar,
  Send,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import QuoteDiscussion from '../components/QuoteDiscussion';
import LampLogin from '../components/LampLogin';
import PageBackdrop from '../components/PageBackdrop';
import CmsStudio from '../components/cms/CmsStudio';
import AdminCrmActions, { mapAdminStatusToTracking } from '../components/admin/AdminCrmActions';
import AdminAppointmentsTab from '../components/admin/AdminAppointmentsTab';
import AdminEmailStudioTab from '../components/admin/AdminEmailStudioTab';
import AdminWhatsAppTab from '../components/admin/AdminWhatsAppTab';
import { CMS_MODULES, CmsModuleSlug } from '../lib/cmsConfig';
import { downloadQuotePdf } from '../lib/pdfQuote';

type TabId = 'overview' | 'quotes' | 'messages' | 'appointments' | 'newsletter' | 'whatsapp' | 'pages';
type StatusFilter = 'all' | 'new' | 'reviewed' | 'contacted' | 'closed' | 'followup';
type ChartSeriesFilter = 'all' | 'quotes' | 'messages';

interface QuoteItem {
  id: string;
  name: string;
  email: string;
  serviceType: string;
  budgetRange: string;
  details: string;
  status: string;
  trackingCode?: string;
  attachmentName?: string;
  followUpDate?: string;
  followUpNote?: string;
  adminLastReply?: string;
  adminLastRepliedAt?: any;
  clientDecision?: 'approved' | 'revision_requested';
  clientDecisionNote?: string;
  clientDecisionAt?: any;
  createdAt?: any;
}

interface MessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  followUpDate?: string;
  followUpNote?: string;
  adminLastReply?: string;
  adminLastRepliedAt?: any;
  createdAt?: any;
}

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
  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const textFill = isDark ? '#94a3b8' : '#64748b';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
      <defs>
        <linearGradient id="royalBlueAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity={isDark ? '0.32' : '0.24'} />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.01" />
        </linearGradient>
        <linearGradient id="lineStrokeGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#2dd4bf" />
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
              strokeDasharray={idx > 0 ? '3 4' : undefined}
              strokeWidth="1"
            />
            <text
              x={padLeft - 8}
              y={y + 3}
              textAnchor="end"
              fill={textFill}
              fontSize="10"
              className="font-mono tabular-nums"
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
          stroke="url(#lineStrokeGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}

      {/* Subtle nodes for active days */}
      {points.map((pt, idx) =>
        pt.val > 0 && idx !== peakIdx ? (
          <circle
            key={`node-${idx}`}
            cx={pt.x}
            cy={pt.y}
            r="2.8"
            fill="#38bdf8"
            fillOpacity="0.75"
          />
        ) : null
      )}

      {/* Active Peak Dot */}
      {peakPoint && (
        <g>
          <circle cx={peakPoint.x} cy={peakPoint.y} r="9" fill="#38bdf8" fillOpacity="0.2" />
          <circle
            cx={peakPoint.x}
            cy={peakPoint.y}
            r="4.5"
            fill="#38bdf8"
            stroke={isDark ? '#091529' : '#ffffff'}
            strokeWidth="2"
          />
          {peakPoint.val > 0 && (
            <text
              x={peakPoint.x}
              y={Math.max(peakPoint.y - 12, 11)}
              textAnchor="middle"
              fill={isDark ? '#e0f2fe' : '#0369a1'}
              fontSize="10"
              fontWeight="600"
              className="font-mono tabular-nums"
            >
              {peakPoint.val}
            </text>
          )}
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
              className="font-mono tabular-nums"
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
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [isDark, setIsDark] = useState(true); // Unified Oceanic Spatial Glass default
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pagesMenuOpen, setPagesMenuOpen] = useState(false);
  const [error, setError] = useState('');

  // Filtering & selection state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [overviewStatusFilter, setOverviewStatusFilter] = useState<'all' | 'new' | 'reviewed' | 'closed'>('all');
  const [chartFilter, setChartFilter] = useState<ChartSeriesFilter>('all');
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    collection: 'quotes' | 'messages';
    id: string;
    label: string;
  } | null>(null);

  // CMS Studio active module
  const [selectedPage, setSelectedPage] = useState<CmsModuleSlug>('home');

  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsLoadingData(false);
      }
    });
    return () => {
      unsubAuth();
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

    return () => {
      unsubQuotes();
      unsubMessages();
    };
  }, [user]);

  const handleLogin = async () => {
    try {
      setError('');
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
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

  const handleStatusChange = async (
    collectionName: 'quotes' | 'messages',
    id: string,
    newStatus: string
  ) => {
    try {
      await updateDoc(doc(db, collectionName, id), { status: newStatus });
      if (collectionName === 'quotes') {
        const target = quotes.find((q) => q.id === id);
        if (target?.trackingCode) {
          try {
            await updateDoc(doc(db, 'quote_tracking', target.trackingCode), {
              status: mapAdminStatusToTracking(newStatus),
              updatedAt: serverTimestamp(),
            });
          } catch (trackErr) {
            console.error('Could not sync quote_tracking status:', trackErr);
          }
        }
      }
      toast.success('Statut mis à jour');
    } catch (err) {
      console.error(err);
      toast.error('Impossible de mettre à jour le statut');
    }
  };

  const todayIso = format(new Date(), 'yyyy-MM-dd');
  const remindersDueCount = useMemo(() => {
    const quoteDue = quotes.filter(
      (q) => q.followUpDate && q.followUpDate <= todayIso && q.status !== 'closed'
    ).length;
    const msgDue = messages.filter(
      (m) => m.followUpDate && m.followUpDate <= todayIso && m.status !== 'closed'
    ).length;
    return quoteDue + msgDue;
  }, [quotes, messages, todayIso]);

  const handleDownloadQuotePdf = (quote: QuoteItem) => {
    downloadQuotePdf({
      referenceCode: quote.trackingCode || `DEV-${quote.id.slice(0, 6).toUpperCase()}`,
      lang: 'fr',
      mode: 'quote',
      issuedAt: quote.createdAt?.toDate ? quote.createdAt.toDate() : new Date(),
      clientName: quote.name,
      clientEmail: quote.email,
      budgetLabel: quote.budgetRange,
      notes: quote.details,
      items: [
        {
          name: quote.serviceType || 'Prestation IT',
          description: quote.details ? quote.details.slice(0, 220) : '',
          quantity: 1,
          unitPrice: 0,
        },
      ],
    });
    toast.success('PDF du devis téléchargé');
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

  // Real computed metrics
  const newQuotesCount = useMemo(() => quotes.filter((q) => q.status === 'new').length, [quotes]);
  const newMessagesCount = useMemo(() => messages.filter((m) => m.status === 'new').length, [messages]);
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
      if (statusFilter === 'followup') {
        if (!item.followUpDate || item.status === 'closed') return false;
      } else if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.serviceType?.toLowerCase().includes(q) ||
        item.trackingCode?.toLowerCase().includes(q) ||
        item.details?.toLowerCase().includes(q)
      );
    });
  }, [quotes, searchQuery, statusFilter]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((item) => {
      if (statusFilter === 'followup') {
        if (!item.followUpDate || item.status === 'closed') return false;
      } else if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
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

  const statusMeta = (status: string) => {
    switch (status) {
      case 'new':
        return {
          label: 'Non traité',
          textClass: isDark ? 'text-rose-300' : 'text-rose-700',
          pillClass: isDark
            ? 'bg-rose-500/15 border-rose-400/25 text-rose-200'
            : 'bg-rose-50 border-rose-200 text-rose-700',
          icon: <AlertCircle size={13} className={isDark ? 'text-rose-300 shrink-0' : 'text-rose-600 shrink-0'} />,
        };
      case 'reviewed':
        return {
          label: 'En cours',
          textClass: isDark ? 'text-amber-300' : 'text-amber-700',
          pillClass: isDark
            ? 'bg-amber-500/15 border-amber-400/25 text-amber-200'
            : 'bg-amber-50 border-amber-200 text-amber-700',
          icon: <Clock size={13} className={isDark ? 'text-amber-300 shrink-0' : 'text-amber-600 shrink-0'} />,
        };
      case 'contacted':
        return {
          label: 'En attente',
          textClass: isDark ? 'text-sky-300' : 'text-sky-700',
          pillClass: isDark
            ? 'bg-sky-500/15 border-sky-400/25 text-sky-200'
            : 'bg-sky-50 border-sky-200 text-sky-700',
          icon: <Mail size={13} className={isDark ? 'text-sky-300 shrink-0' : 'text-sky-600 shrink-0'} />,
        };
      case 'closed':
        return {
          label: 'Traité',
          textClass: isDark ? 'text-emerald-300' : 'text-emerald-700',
          pillClass: isDark
            ? 'bg-emerald-500/15 border-emerald-400/25 text-emerald-200'
            : 'bg-emerald-50 border-emerald-200 text-emerald-700',
          icon: <CheckCircle2 size={13} className={isDark ? 'text-emerald-300 shrink-0' : 'text-emerald-600 shrink-0'} />,
        };
      default:
        return {
          label: status,
          textClass: isDark ? 'text-slate-300' : 'text-slate-600',
          pillClass: isDark
            ? 'bg-white/10 border-white/15 text-slate-200'
            : 'bg-slate-100 border-slate-200 text-slate-700',
          icon: <Clock size={13} className="shrink-0" />,
        };
    }
  };

  // Unified Modern Oceanic Spatial Glass Tokens (Midnight Glass + Aqua Glass modes)
  const t = isDark
    ? {
        shell: 'relative page-glass-backdrop text-slate-100',
        sidebar:
          'bg-[#071122]/75 backdrop-blur-2xl border-white/12 shadow-[inset_-1px_0_0_rgba(255,255,255,0.08)]',
        card: 'spatial-glass border-white/15',
        subSurface: 'spatial-glass-subtle border-white/12',
        input:
          'bg-white/[0.06] backdrop-blur-xl border-white/15 text-white placeholder:text-slate-400',
        option: 'bg-[#0b172c] text-white',
        heading: 'text-white',
        body: 'text-slate-200',
        muted: 'text-slate-300/75',
        divider: 'border-white/10',
        rowHover: 'hover:bg-white/[0.06]',
        navIdle: 'text-slate-300/80 hover:text-white hover:bg-white/[0.06]',
        primaryBtn:
          'bg-white text-slate-950 hover:bg-sky-100 shadow-[0_10px_24px_-6px_rgba(56,189,248,0.3)]',
        accentBtn:
          'bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold shadow-[0_8px_20px_-6px_rgba(56,189,248,0.4)]',
        pillHover: 'hover:text-white',
        selectedText: 'text-sky-300',
        selectedBg: 'bg-sky-400/12 border-l-2 border-l-sky-400',
      }
    : {
        shell:
          'relative bg-gradient-to-br from-[#062a37] via-[#0f546b] to-[#072636] text-slate-900',
        sidebar:
          'bg-white/[0.08] backdrop-blur-2xl border-white/20 shadow-[inset_-1px_0_0_rgba(255,255,255,0.18)]',
        card:
          'bg-white/75 backdrop-blur-2xl border-white/80 shadow-[0_18px_42px_-12px_rgba(6,38,52,0.22),inset_0_1px_1px_rgba(255,255,255,0.95)]',
        subSurface: 'bg-white/60 backdrop-blur-xl border-white/75',
        input:
          'bg-white/80 backdrop-blur-xl border-white/85 text-slate-900 placeholder:text-slate-500',
        option: 'bg-white text-slate-900',
        heading: 'text-slate-900',
        body: 'text-slate-700',
        muted: 'text-slate-600',
        divider: 'border-slate-900/10',
        rowHover: 'hover:bg-white/55',
        navIdle: 'text-cyan-50/85 hover:text-white hover:bg-white/[0.12]',
        primaryBtn:
          'bg-slate-900 hover:bg-slate-800 text-white shadow-[0_10px_24px_-6px_rgba(15,23,42,0.45)]',
        accentBtn:
          'bg-sky-600 hover:bg-sky-500 text-white font-semibold shadow-sm shadow-sky-500/20',
        pillHover: 'hover:text-slate-900',
        selectedText: 'text-sky-700',
        selectedBg: 'bg-sky-50/90 border-l-2 border-l-sky-600',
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
      <div className={`min-h-screen flex items-center justify-center px-4 py-16 overflow-x-clip ${t.shell}`}>
        {isDark && <PageBackdrop variant="fixed" />}
        <div className={`relative z-10 border rounded-2xl p-8 md:p-10 max-w-md w-full ${t.card}`}>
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
        { id: 'appointments', label: 'Rendez-vous', icon: <Calendar size={16} /> },
        { id: 'newsletter', label: 'Newsletter & Modèles', icon: <Send size={16} /> },
        { id: 'whatsapp', label: 'WhatsApp IA & Meta', icon: <MessageSquare size={16} /> },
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
      subtitle: 'Consultez et traitez les messages envoyés depuis le formulaire de contact.',
    },
    appointments: {
      title: 'Rendez-vous & Audits',
      subtitle: 'Gérez les réservations /rendez-vous et bloquez vos indisponibilités.',
    },
    newsletter: {
      title: 'Newsletter & Modèles d’emails',
      subtitle: 'Diffusez des campagnes, exportez vos abonnés et créez vos modèles réutilisables.',
    },
    whatsapp: {
      title: 'WhatsApp IA & Meta Cloud API',
      subtitle: 'Suivez les conversations, testez la qualification Gemini et gérez le webhook Meta.',
    },
    pages: {
      title: 'Studio CMS',
      subtitle: 'Édition par sections, SEO, blocs dynamiques, brouillons et aperçu en direct.',
    },
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-300 overflow-x-clip ${t.shell}`}>
      {isDark && <PageBackdrop variant="fixed" />}
      {/* Ambient Glossy Radial Depth Orbs behind Glass Surfaces */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 left-1/4 w-[620px] h-[620px] rounded-full bg-sky-500/15 blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-1/6 w-[540px] h-[540px] rounded-full bg-teal-400/12 blur-[150px]"
      />

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`border rounded-2xl max-w-sm w-full p-6 shadow-2xl ${t.card}`}
            >
              <h3 className={`text-base font-bold mb-2 ${t.heading}`}>Confirmer la suppression</h3>
              <p className={`text-sm mb-6 leading-relaxed ${t.muted}`}>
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
                  className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Glossy Translucent Glass Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[264px] shrink-0 border-r flex flex-col justify-between transition-transform duration-200 ${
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
            className="flex items-center gap-3 px-2 mb-7 group"
          >
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 backdrop-blur-md text-sky-300 flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.35)] shrink-0 group-hover:scale-105 transition-transform">
              <BarChart3 size={18} />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-sm tracking-tight block truncate text-white">
                Infotech Admin
              </span>
              <span className="text-[11px] font-medium block truncate text-sky-200/70">
                Centre de pilotage
              </span>
            </div>
          </Link>

          {/* Categorized Navigation */}
          <nav className="space-y-6">
            {navGroups.map((section) => (
              <div key={section.group}>
                <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-100/45">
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
                          className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            isActive ? 'text-white font-semibold' : t.navIdle
                          }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="admin-sidebar-active"
                              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                              className="absolute inset-0 rounded-xl bg-white/[0.16] border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.35)]"
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-2.5">
                            {item.icon}
                            <span>{item.label}</span>
                          </span>
                          {typeof item.badge === 'number' && item.badge > 0 ? (
                            <span
                              className={`relative z-10 text-[11px] font-mono font-semibold tabular-nums px-1.5 py-0.5 rounded-md ${
                                isActive
                                  ? 'bg-sky-400 text-slate-950'
                                  : 'bg-white/15 text-sky-100'
                              }`}
                            >
                              {item.badge}
                            </span>
                          ) : item.id === 'pages' ? (
                            <ChevronDown
                              size={14}
                              className={`relative z-10 transition-transform ${pagesMenuOpen ? 'rotate-180' : ''}`}
                            />
                          ) : null}
                        </button>

                        {item.id === 'pages' && pagesMenuOpen && (
                          <div className="mt-1.5 ml-4 pl-3 border-l border-white/15 space-y-1">
                            {(Object.keys(CMS_MODULES) as CmsModuleSlug[]).map((slug) => {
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
                                      : 'text-sky-100/65 hover:text-white'
                                  }`}
                                >
                                  {CMS_MODULES[slug].shortTitle}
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
        <div className="p-4 border-t border-white/12 space-y-3">
          <div className="rounded-xl bg-white/[0.08] border border-white/15 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
            <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
              <span className="text-sky-100/75">Dossiers clôturés</span>
              <span className="font-mono tabular-nums text-white">{completionRate}%</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-teal-300 transition-all duration-500"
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
        <header className="sticky top-0 z-30 backdrop-blur-xl px-5 md:px-8 py-3.5 flex items-center justify-between gap-4 border-b border-white/8">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden p-2 rounded-xl bg-white/[0.12] border border-white/20 text-white cursor-pointer"
              aria-label="Menu"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <div className="hidden xl:flex items-center gap-2 text-xs text-sky-100/60 shrink-0 mr-2">
              <span className="font-medium">Infotech Admin</span>
              <ChevronRight size={13} />
              <span className="font-semibold text-white">{tabHeadingMap[activeTab].title}</span>
            </div>

            <div className="relative flex-1 max-w-md hidden sm:block">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-sky-200/70" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher clients, devis, messages, services..."
                className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm rounded-full bg-white/[0.1] border border-white/20 text-white placeholder:text-sky-100/55 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-sky-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sky-200/70 hover:text-white cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              className="p-2.5 rounded-full bg-white/[0.1] border border-white/20 text-white hover:bg-white/20 backdrop-blur-xl transition-colors cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
              title={isDark ? 'Passer au thème Aqua Glass' : 'Passer au thème Midnight Glass'}
              aria-label="Changer de thème"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <div className="hidden md:flex items-center gap-2.5 pl-1.5 pr-3.5 py-1 rounded-full bg-white/[0.1] border border-white/20 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <div
                className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-300 to-teal-400 text-slate-950 text-[11px] font-bold flex items-center justify-center shrink-0"
                title={user.email || ''}
              >
                {getInitials(user.displayName || user.email || 'IP')}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-white">Infotech Pro Sn</p>
                <p className="text-[10px] text-sky-100/70">Administrateur</p>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Search Bar */}
        <div className="px-5 pb-3 pt-2 sm:hidden">
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-sky-100/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un client, devis, message..."
              className="w-full pl-9 pr-9 py-2 text-sm rounded-full bg-white/[0.12] border border-white/20 text-white placeholder:text-sky-100/60 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-sky-400/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Effacer la recherche"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sky-200/70 hover:text-white cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Glossy Frosted Main Sheet */}
        <main
          className={`relative z-10 flex-1 lg:rounded-tl-[2rem] border-t border-l px-5 md:px-8 py-7 backdrop-blur-2xl transition-colors duration-300 ${
            isDark
              ? 'bg-white/[0.025] border-white/12 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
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
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {remindersDueCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('quotes');
                      setStatusFilter('followup');
                    }}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-full border transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      isDark
                        ? 'bg-amber-500/15 border-amber-400/30 text-amber-200 hover:bg-amber-500/25'
                        : 'bg-amber-50 border-amber-200 text-amber-700'
                    }`}
                  >
                    <CalendarClock size={14} />
                    <span className="tabular-nums">{remindersDueCount} relance(s) à faire</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-full border transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${t.subSurface} ${t.heading} hover:scale-[1.02]`}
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
                  className={`px-4 py-2 text-xs font-semibold rounded-full transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${t.primaryBtn}`}
                >
                  <span>Traiter les devis ({newQuotesCount})</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            )}
          </div>

          {error && (
            <div
              className={`max-w-[1360px] mb-5 p-3.5 rounded-xl border text-sm font-medium flex items-center gap-2 ${
                isDark
                  ? 'bg-rose-500/15 border-rose-400/30 text-rose-200'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <motion.div
                key="tab-overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6 max-w-[1360px]"
              >
                {/* 4 Clean Glass KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  {/* KPI 1 */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('quotes')}
                    className={`text-left border rounded-2xl p-5 transition-all hover:-translate-y-0.5 cursor-pointer group ${t.card}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${isDark ? 'bg-sky-400/15 border-sky-400/20 text-sky-300' : 'bg-sky-50 border-sky-200/80 text-sky-700'}`}>
                        <Briefcase size={17} />
                      </div>
                      <span className={`text-[11px] font-mono font-semibold tabular-nums ${newQuotesCount > 0 ? (isDark ? 'text-amber-300' : 'text-amber-600') : (isDark ? 'text-emerald-300' : 'text-emerald-600')}`}>
                        {newQuotesCount > 0 ? `${newQuotesCount} à traiter` : 'À jour'}
                      </span>
                    </div>
                    <p className={`text-2xl md:text-3xl font-bold font-mono tabular-nums tracking-tight ${t.heading}`}>
                      {quotes.length}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <p className={`text-xs font-semibold ${t.heading}`}>Demandes de devis</p>
                      <ArrowRight size={13} className={`${t.muted} opacity-0 group-hover:opacity-100 transition-opacity`} />
                    </div>
                    <p className={`text-[11px] mt-0.5 ${t.muted}`}>Propositions commerciales</p>
                  </button>

                  {/* KPI 2 */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('messages')}
                    className={`text-left border rounded-2xl p-5 transition-all hover:-translate-y-0.5 cursor-pointer group ${t.card}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${isDark ? 'bg-cyan-400/15 border-cyan-400/20 text-cyan-300' : 'bg-cyan-50 border-cyan-200/80 text-cyan-700'}`}>
                        <Mail size={17} />
                      </div>
                      <span className={`text-[11px] font-mono font-semibold tabular-nums ${newMessagesCount > 0 ? (isDark ? 'text-sky-300' : 'text-sky-600') : (isDark ? 'text-emerald-300' : 'text-emerald-600')}`}>
                        {newMessagesCount > 0 ? `${newMessagesCount} non lus` : 'Tous lus'}
                      </span>
                    </div>
                    <p className={`text-2xl md:text-3xl font-bold font-mono tabular-nums tracking-tight ${t.heading}`}>
                      {messages.length}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <p className={`text-xs font-semibold ${t.heading}`}>Messages reçus</p>
                      <ArrowRight size={13} className={`${t.muted} opacity-0 group-hover:opacity-100 transition-opacity`} />
                    </div>
                    <p className={`text-[11px] mt-0.5 ${t.muted}`}>Formulaire de contact</p>
                  </button>

                  {/* KPI 3 */}
                  <div className={`border rounded-2xl p-5 ${t.card}`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${isDark ? 'bg-indigo-400/15 border-indigo-400/20 text-indigo-300' : 'bg-indigo-50 border-indigo-200/80 text-indigo-700'}`}>
                        <Users size={17} />
                      </div>
                      <span className={`text-[11px] font-mono font-semibold tabular-nums ${isDark ? 'text-emerald-300' : 'text-emerald-600'}`}>
                        {totalRequests} échanges
                      </span>
                    </div>
                    <p className={`text-2xl md:text-3xl font-bold font-mono tabular-nums tracking-tight ${t.heading}`}>
                      {uniqueContacts.length}
                    </p>
                    <p className={`text-xs font-semibold mt-1 ${t.heading}`}>Contacts uniques</p>
                    <p className={`text-[11px] mt-0.5 ${t.muted}`}>Base clients active</p>
                  </div>

                  {/* KPI 4 */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('pages')}
                    className={`text-left border rounded-2xl p-5 transition-all hover:-translate-y-0.5 cursor-pointer group ${t.card}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${isDark ? 'bg-emerald-400/15 border-emerald-400/20 text-emerald-300' : 'bg-emerald-50 border-emerald-200/80 text-emerald-700'}`}>
                        <CheckSquare size={17} />
                      </div>
                      <span className={`text-[11px] font-mono font-semibold tabular-nums ${isDark ? 'text-sky-300' : 'text-sky-600'}`}>
                        {completionRate}% clôture
                      </span>
                    </div>
                    <p className={`text-2xl md:text-3xl font-bold font-mono tabular-nums tracking-tight ${t.heading}`}>
                      {totalClosed}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <p className={`text-xs font-semibold ${t.heading}`}>Dossiers traités</p>
                      <ArrowRight size={13} className={`${t.muted} opacity-0 group-hover:opacity-100 transition-opacity`} />
                    </div>
                    <p className={`text-[11px] mt-0.5 tabular-nums ${t.muted}`}>
                      {Object.keys(CMS_MODULES).length} modules CMS actifs
                    </p>
                  </button>
                </div>

                {/* Analytics Row: Smooth Chart + Completion Donut Ring & Service Legend */}
                <div className="grid grid-cols-1 xl:grid-cols-[1.65fr_1fr] gap-5">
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
                        ).map((opt) => {
                          const active = chartFilter === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setChartFilter(opt.id)}
                              className={`relative px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                active ? (isDark ? 'text-slate-950' : 'text-white') : `${t.muted} ${t.pillHover}`
                              }`}
                            >
                              {active && (
                                <motion.div
                                  layoutId="chart-filter-pill"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                  className={`absolute inset-0 rounded-lg ${isDark ? 'bg-white' : 'bg-slate-900 shadow-xs'}`}
                                />
                              )}
                              <span className="relative z-10">{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <SmoothBezierChart
                      data={activeChartData}
                      labels={last14DaysSeries.labels}
                      isDark={isDark}
                    />
                  </div>

                  {/* Right: Donut Progress + Service Legend + Summary Tiles */}
                  <div className={`border rounded-2xl p-6 flex flex-col justify-between ${t.card}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className={`text-base font-bold ${t.heading}`}>Répartition &amp; Clôture</h2>
                        <p className={`text-xs mt-0.5 ${t.muted}`}>Pôles de services &amp; traitement</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('quotes')}
                        className={`text-xs font-semibold hover:underline cursor-pointer shrink-0 ${isDark ? 'text-sky-300' : 'text-sky-600'}`}
                      >
                        Détails
                      </button>
                    </div>

                    <div className="my-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="relative w-[134px] h-[134px] shrink-0 flex items-center justify-center">
                        <svg width="134" height="134" viewBox="0 0 112 112" className="-rotate-90">
                          <circle
                            cx="56"
                            cy="56"
                            r={donutRadius}
                            fill="none"
                            stroke={isDark ? 'rgba(255,255,255,0.08)' : '#e6eff8'}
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
                          <span className={`text-xl font-bold font-mono tabular-nums ${t.heading}`}>
                            {completionRate}%
                          </span>
                          <span className={`text-[11px] font-medium ${t.muted}`}>Traités</span>
                        </div>
                      </div>

                      {/* Service Breakdown Legend */}
                      <div className="flex-1 w-full space-y-2">
                        {serviceBreakdown.map((seg) => (
                          <div key={seg.label} className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: seg.color }}
                              />
                              <span className={`truncate font-medium ${t.heading}`}>{seg.label}</span>
                            </div>
                            <span className={`font-mono tabular-nums font-semibold shrink-0 ${t.muted}`}>
                              {seg.count} ({Math.round(quotes.length > 0 ? seg.pct : 0)}%)
                            </span>
                          </div>
                        ))}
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
                          <p className={`text-sm font-bold font-mono tabular-nums ${t.heading}`}>{tile.value}</p>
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
                            className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? isDark
                                  ? 'text-slate-950'
                                  : 'text-white'
                                : `${t.muted} ${t.pillHover}`
                            }`}
                          >
                            {active && (
                              <motion.div
                                layoutId="overview-filter-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className={`absolute inset-0 rounded-lg ${isDark ? 'bg-white' : 'bg-slate-900'}`}
                              />
                            )}
                            <span className="relative z-10">{f.label}</span>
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
                                    <div className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 border ${isDark ? 'bg-sky-400/15 border-sky-400/20 text-sky-300' : 'bg-sky-50 border-sky-200 text-sky-700'}`}>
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
                                <td className={`py-3.5 px-4 text-xs font-mono tabular-nums whitespace-nowrap ${t.muted}`}>
                                  {item.extra}
                                </td>
                                <td className="py-3.5 px-4 whitespace-nowrap">
                                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${st.pillClass}`}>
                                    {st.icon}
                                    {st.label}
                                  </span>
                                </td>
                                <td className={`py-3.5 px-4 text-xs font-mono tabular-nums whitespace-nowrap ${t.muted}`}>
                                  {formatDate(item.createdAt, true)}
                                </td>
                                <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openItem();
                                    }}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${t.primaryBtn}`}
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
              </motion.div>
            )}

            {/* QUOTES TAB */}
            {activeTab === 'quotes' && (
              <motion.div
                key="tab-quotes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-[1360px] space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className={`text-lg font-bold ${t.heading}`}>Demandes de devis</h2>
                    <p className={`text-xs mt-0.5 ${t.muted}`}>
                      Suivez, mettez à jour et répondez aux demandes clients en direct.
                    </p>
                  </div>

                  <div className={`flex items-center gap-1 p-1 rounded-xl border overflow-x-auto ${t.subSurface}`}>
                    {(
                      [
                        { id: 'all', label: `Tous (${quotes.length})` },
                        { id: 'new', label: `Non traités (${newQuotesCount})` },
                        { id: 'reviewed', label: 'En cours' },
                        { id: 'contacted', label: 'En attente' },
                        { id: 'closed', label: 'Traités' },
                        { id: 'followup', label: 'Relances' },
                      ] as { id: StatusFilter; label: string }[]
                    ).map((f) => {
                      const active = statusFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setStatusFilter(f.id)}
                          className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active ? (isDark ? 'text-slate-950' : 'text-white') : `${t.muted} ${t.pillHover}`
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="quotes-status-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className={`absolute inset-0 rounded-lg ${isDark ? 'bg-white' : 'bg-sky-600'}`}
                            />
                          )}
                          <span className="relative z-10">{f.label}</span>
                        </button>
                      );
                    })}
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
                          className={`px-4 py-2 text-xs rounded-xl transition-colors cursor-pointer ${t.accentBtn}`}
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
                                isSelected ? t.selectedBg : t.rowHover
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <span
                                  className={`font-semibold text-sm truncate ${
                                    isSelected ? t.selectedText : t.heading
                                  }`}
                                >
                                  {quote.name}
                                </span>
                                <span className={`text-[11px] font-mono tabular-nums shrink-0 ${t.muted}`}>
                                  {formatDate(quote.createdAt, true)}
                                </span>
                              </div>
                              <p className={`text-xs font-medium truncate mb-2 ${t.muted}`}>{quote.serviceType}</p>
                              <div className="flex items-center flex-wrap gap-2 text-xs">
                                <span className={`inline-flex items-center gap-1 font-medium ${st.textClass}`}>
                                  {st.icon}
                                  {st.label}
                                </span>
                                <span aria-hidden="true" className={t.muted}>
                                  ·
                                </span>
                                <span className={`truncate font-mono tabular-nums ${t.muted}`}>{quote.budgetRange}</span>
                                {quote.followUpDate && quote.status !== 'closed' && (
                                  <span
                                    className={`inline-flex items-center gap-1 font-mono text-[10px] tabular-nums ml-auto ${
                                      quote.followUpDate <= todayIso ? 'text-amber-400 font-bold' : t.muted
                                    }`}
                                  >
                                    <CalendarClock size={11} />
                                    {quote.followUpDate}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <AnimatePresence mode="wait">
                        {selectedQuote && (
                          <motion.div
                            key={selectedQuote.id}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -6 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                            className="p-6 md:p-7 overflow-y-auto max-h-[680px]"
                          >
                            <div className={`flex flex-wrap items-start justify-between gap-4 pb-6 border-b ${t.divider}`}>
                              <div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <h3 className={`text-xl font-bold ${t.heading}`}>{selectedQuote.name}</h3>
                                  <AnimatePresence mode="wait">
                                    <motion.span
                                      key={selectedQuote.status}
                                      initial={{ opacity: 0, scale: 0.9 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.9 }}
                                      transition={{ duration: 0.16 }}
                                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusMeta(selectedQuote.status).pillClass}`}
                                    >
                                      {statusMeta(selectedQuote.status).icon}
                                      {statusMeta(selectedQuote.status).label}
                                    </motion.span>
                                  </AnimatePresence>
                                </div>
                                <div className={`flex flex-wrap items-center gap-2 text-xs mt-1.5 ${t.muted}`}>
                                  <span>{selectedQuote.email}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">{formatDate(selectedQuote.createdAt)}</span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {selectedQuote.status !== 'reviewed' && selectedQuote.status !== 'closed' && (
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange('quotes', selectedQuote.id, 'reviewed')}
                                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${t.subSurface} ${t.heading} hover:border-amber-400/50`}
                                  >
                                    Prendre en charge
                                  </button>
                                )}
                                {selectedQuote.status !== 'closed' && (
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange('quotes', selectedQuote.id, 'closed')}
                                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                                      isDark
                                        ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200 hover:bg-emerald-500/25'
                                        : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                                    }`}
                                  >
                                    <CheckCircle2 size={13} />
                                    Marquer traité
                                  </button>
                                )}

                                <select
                                  value={selectedQuote.status}
                                  onChange={(e) => handleStatusChange('quotes', selectedQuote.id, e.target.value)}
                                  className={`text-xs font-semibold border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400/50 cursor-pointer ${t.input}`}
                                >
                                  <option value="new" className={t.option}>Non traité</option>
                                  <option value="reviewed" className={t.option}>En cours</option>
                                  <option value="contacted" className={t.option}>En attente de réponse</option>
                                  <option value="closed" className={t.option}>Traité</option>
                                </select>

                                <button
                                  type="button"
                                  onClick={() => handleDownloadQuotePdf(selectedQuote)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${t.subSurface} ${t.heading}`}
                                  title="Télécharger le devis en PDF"
                                >
                                  <FileDown size={14} />
                                  <span>PDF</span>
                                </button>

                                <a
                                  href={`mailto:${selectedQuote.email}?subject=RE: Demande de devis - ${selectedQuote.serviceType}`}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-xl transition-colors whitespace-nowrap ${t.accentBtn}`}
                                >
                                  <Reply size={14} />
                                  Client mail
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
                                  className={`p-2 border rounded-xl transition-colors cursor-pointer ${t.subSurface} ${t.muted} hover:text-rose-400 hover:border-rose-400/40`}
                                  title="Supprimer ce devis"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </div>

                            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-b ${t.divider}`}>
                              <div>
                                <p className={`text-xs font-medium mb-1 ${t.muted}`}>Service demandé</p>
                                <p className={`text-sm font-bold ${t.heading}`}>{selectedQuote.serviceType}</p>
                              </div>
                              <div>
                                <p className={`text-xs font-medium mb-1 ${t.muted}`}>Budget estimatif</p>
                                <p className={`text-sm font-semibold font-mono tabular-nums ${t.heading}`}>
                                  {selectedQuote.budgetRange}
                                </p>
                              </div>
                              <div>
                                <p className={`text-xs font-medium mb-1 ${t.muted}`}>Code suivi / Pièce jointe</p>
                                <p className={`text-xs font-mono tabular-nums ${t.heading}`}>
                                  {selectedQuote.trackingCode || '—'}
                                </p>
                                {selectedQuote.attachmentName && (
                                  <p className={`text-[11px] inline-flex items-center gap-1 mt-0.5 ${t.muted}`}>
                                    <Paperclip size={11} />
                                    <span>{selectedQuote.attachmentName}</span>
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="py-5 space-y-4">
                              {selectedQuote.clientDecision && (
                                <div
                                  className={`rounded-xl border p-3.5 text-xs ${
                                    selectedQuote.clientDecision === 'approved'
                                      ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-200'
                                      : 'bg-amber-500/12 border-amber-400/35 text-amber-200'
                                  }`}
                                >
                                  <p className="font-bold">
                                    Décision client :{' '}
                                    {selectedQuote.clientDecision === 'approved'
                                      ? 'Devis approuvé'
                                      : 'Révision demandée'}
                                    {selectedQuote.clientDecisionAt?.toDate
                                      ? ` · ${formatDate(selectedQuote.clientDecisionAt)}`
                                      : ''}
                                  </p>
                                  {selectedQuote.clientDecisionNote && (
                                    <p className="mt-1 whitespace-pre-wrap opacity-90">
                                      {selectedQuote.clientDecisionNote}
                                    </p>
                                  )}
                                </div>
                              )}
                              <div>
                                <p className={`text-xs font-medium mb-2 ${t.muted}`}>Détails du projet</p>
                                <p
                                  className={`text-sm leading-relaxed whitespace-pre-wrap border rounded-xl p-4 ${t.subSurface} ${t.heading}`}
                                >
                                  {selectedQuote.details}
                                </p>
                              </div>
                            </div>

                            <AdminCrmActions
                              collectionName="quotes"
                              itemId={selectedQuote.id}
                              recipientEmail={selectedQuote.email}
                              recipientName={selectedQuote.name}
                              defaultSubject={`RE: Demande de devis ${selectedQuote.trackingCode ? `[${selectedQuote.trackingCode}] ` : ''}- ${selectedQuote.serviceType}`}
                              trackingCode={selectedQuote.trackingCode}
                              currentStatus={selectedQuote.status}
                              followUpDate={selectedQuote.followUpDate}
                              followUpNote={selectedQuote.followUpNote}
                              adminLastReply={selectedQuote.adminLastReply}
                              adminLastRepliedAt={selectedQuote.adminLastRepliedAt}
                              isDark={isDark}
                              t={t}
                            />

                            <QuoteDiscussion
                              quoteId={selectedQuote.id}
                              currentUserEmail={user.email || ''}
                              isAdmin={true}
                              darkMode={isDark}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* MESSAGES TAB */}
            {activeTab === 'messages' && (
              <motion.div
                key="tab-messages"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-[1360px] space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className={`text-lg font-bold ${t.heading}`}>Messages clients</h2>
                    <p className={`text-xs mt-0.5 ${t.muted}`}>
                      Consultez et traitez les messages envoyés depuis le formulaire de contact.
                    </p>
                  </div>

                  <div className={`flex items-center gap-1 p-1 rounded-xl border overflow-x-auto ${t.subSurface}`}>
                    {(
                      [
                        { id: 'all', label: `Tous (${messages.length})` },
                        { id: 'new', label: `Non traités (${newMessagesCount})` },
                        { id: 'reviewed', label: 'En cours' },
                        { id: 'contacted', label: 'En attente' },
                        { id: 'closed', label: 'Traités' },
                        { id: 'followup', label: 'Relances' },
                      ] as { id: StatusFilter; label: string }[]
                    ).map((f) => {
                      const active = statusFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setStatusFilter(f.id)}
                          className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active ? (isDark ? 'text-slate-950' : 'text-white') : `${t.muted} ${t.pillHover}`
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="messages-status-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className={`absolute inset-0 rounded-lg ${isDark ? 'bg-white' : 'bg-sky-600'}`}
                            />
                          )}
                          <span className="relative z-10">{f.label}</span>
                        </button>
                      );
                    })}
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
                          className={`px-4 py-2 text-xs rounded-xl transition-colors cursor-pointer ${t.accentBtn}`}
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
                                isSelected ? t.selectedBg : t.rowHover
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <span
                                  className={`font-semibold text-sm truncate ${
                                    isSelected ? t.selectedText : t.heading
                                  }`}
                                >
                                  {msg.name}
                                </span>
                                <span className={`text-[11px] font-mono tabular-nums shrink-0 ${t.muted}`}>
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
                                {msg.followUpDate && msg.status !== 'closed' && (
                                  <span
                                    className={`inline-flex items-center gap-1 font-mono text-[10px] tabular-nums ${
                                      msg.followUpDate <= todayIso ? 'text-amber-400 font-bold' : t.muted
                                    }`}
                                  >
                                    <CalendarClock size={11} />
                                    {msg.followUpDate}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <AnimatePresence mode="wait">
                        {selectedMessage && (
                          <motion.div
                            key={selectedMessage.id}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -6 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                            className="p-6 md:p-7 overflow-y-auto max-h-[680px]"
                          >
                            <div className={`flex flex-wrap items-start justify-between gap-4 pb-6 border-b ${t.divider}`}>
                              <div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <h3 className={`text-xl font-bold ${t.heading}`}>{selectedMessage.name}</h3>
                                  <AnimatePresence mode="wait">
                                    <motion.span
                                      key={selectedMessage.status}
                                      initial={{ opacity: 0, scale: 0.9 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.9 }}
                                      transition={{ duration: 0.16 }}
                                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusMeta(selectedMessage.status).pillClass}`}
                                    >
                                      {statusMeta(selectedMessage.status).icon}
                                      {statusMeta(selectedMessage.status).label}
                                    </motion.span>
                                  </AnimatePresence>
                                </div>
                                <div className={`flex flex-wrap items-center gap-2 text-xs mt-1.5 ${t.muted}`}>
                                  <span>{selectedMessage.email}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">{formatDate(selectedMessage.createdAt)}</span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {selectedMessage.status !== 'closed' && (
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange('messages', selectedMessage.id, 'closed')}
                                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                                      isDark
                                        ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200 hover:bg-emerald-500/25'
                                        : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                                    }`}
                                  >
                                    <CheckCircle2 size={13} />
                                    Marquer traité
                                  </button>
                                )}

                                <select
                                  value={selectedMessage.status}
                                  onChange={(e) => handleStatusChange('messages', selectedMessage.id, e.target.value)}
                                  className={`text-xs font-semibold border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400/50 cursor-pointer ${t.input}`}
                                >
                                  <option value="new" className={t.option}>Non traité</option>
                                  <option value="reviewed" className={t.option}>En cours</option>
                                  <option value="contacted" className={t.option}>En attente de réponse</option>
                                  <option value="closed" className={t.option}>Traité</option>
                                </select>

                                <a
                                  href={`mailto:${selectedMessage.email}?subject=RE: ${selectedMessage.subject || 'Votre message'}`}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-xl transition-colors whitespace-nowrap ${t.accentBtn}`}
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
                                  className={`p-2 border rounded-xl transition-colors cursor-pointer ${t.subSurface} ${t.muted} hover:text-rose-400 hover:border-rose-400/40`}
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
                            </div>

                            <AdminCrmActions
                              collectionName="messages"
                              itemId={selectedMessage.id}
                              recipientEmail={selectedMessage.email}
                              recipientName={selectedMessage.name}
                              defaultSubject={`RE: ${selectedMessage.subject || 'Votre message'}`}
                              currentStatus={selectedMessage.status}
                              followUpDate={selectedMessage.followUpDate}
                              followUpNote={selectedMessage.followUpNote}
                              adminLastReply={selectedMessage.adminLastReply}
                              adminLastRepliedAt={selectedMessage.adminLastRepliedAt}
                              isDark={isDark}
                              t={t}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* APPOINTMENTS TAB */}
            {activeTab === 'appointments' && (
              <AdminAppointmentsTab t={{ ...t, surface: t.card }} isDark={isDark} />
            )}

            {/* NEWSLETTER & EMAIL TEMPLATES TAB */}
            {activeTab === 'newsletter' && (
              <AdminEmailStudioTab t={{ ...t, surface: t.card }} isDark={isDark} />
            )}

            {/* WHATSAPP AI & META CLOUD API TAB */}
            {activeTab === 'whatsapp' && (
              <AdminWhatsAppTab t={{ ...t, surface: t.card }} isDark={isDark} />
            )}

            {/* PAGES CMS TAB */}
            {activeTab === 'pages' && (
              <CmsStudio
                selectedPage={selectedPage}
                onSelectPage={setSelectedPage}
                userEmail={user.email || 'infotechprosn@gmail.com'}
                isDark={isDark}
                t={t}
              />
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
