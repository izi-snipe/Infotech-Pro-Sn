import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileDown,
  Loader2,
  Phone,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '../lib/firebase';
import {
  dispatchOwnerEmailAlert,
  generateTrackingCode,
  sendWhatsAppWidgetMessage,
  type WhatsAppLang,
  type WhatsAppSuggestedItem,
} from '../lib/apiUtils';
import { downloadQuotePdf } from '../lib/pdfQuote';

interface WidgetMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface QualificationState {
  detectedService: string;
  location: string;
  estimatedBudgetFcfa: number;
  qualificationSummary: string;
  needsHumanAttention: boolean;
  escalationReason: string;
  suggestedItems: WhatsAppSuggestedItem[];
}

const BUSINESS_PHONE = '221766952767';
const DISPLAY_PHONE = '+221766952767';

const WIDGET_COPY: Record<
  WhatsAppLang,
  {
    subtitle: string;
    welcome: string;
    placeholder: string;
    sendLabel: string;
    quickPrompts: string[];
    estimateTitle: string;
    indicativeNote: string;
    pdfBtn: string;
    saveBtn: string;
    whatsappBtn: string;
    auditBtn: string;
    escalationBadge: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    phonePlaceholder: string;
    submitQuote: string;
    savedTitle: string;
    trackLink: string;
    resetTitle: string;
  }
> = {
  fr: {
    subtitle: 'Qualification & Devis instantané',
    welcome:
      'Bonjour ! Je suis l’assistant Infotech Pro Sn (Saly / Mbour / Dakar). Décrivez votre besoin (Starlink, caméras 4K, Wi-Fi, IPBX, ERP ou streaming) pour obtenir une estimation immédiate.',
    placeholder: 'Ex: Starlink + Wi-Fi pour ma villa à Saly...',
    sendLabel: 'Envoyer',
    quickPrompts: [
      'Devis Starlink villa à Saly',
      'Pack 4 caméras 4K CCTV',
      'Wi-Fi Mesh pour hôtel',
      'Streaming live conférence',
    ],
    estimateTitle: 'Estimation indicative IA',
    indicativeNote: 'Tarif indicatif HT, confirmé après visite technique.',
    pdfBtn: 'PDF',
    saveBtn: 'Enregistrer le devis',
    whatsappBtn: 'Continuer sur WhatsApp',
    auditBtn: 'Audit sur site',
    escalationBadge: 'Escalade vers un ingénieur activée',
    namePlaceholder: 'Votre nom complet',
    emailPlaceholder: 'Votre e-mail',
    phonePlaceholder: 'WhatsApp / Tél. (optionnel)',
    submitQuote: 'Créer mon dossier de devis',
    savedTitle: 'Dossier enregistré',
    trackLink: 'Suivre mon devis',
    resetTitle: 'Nouvelle conversation',
  },
  en: {
    subtitle: 'Instant Lead Qualification & Quote',
    welcome:
      'Hello! I am the Infotech Pro Sn advisor (Saly / Mbour / Dakar). Tell me what you need (Starlink, 4K CCTV, Wi-Fi, IPBX, ERP or live streaming) for an instant estimate.',
    placeholder: 'Ex: Starlink + Wi-Fi for my villa in Saly...',
    sendLabel: 'Send',
    quickPrompts: [
      'Starlink quote for villa in Saly',
      '4-camera 4K CCTV package',
      'Mesh Wi-Fi for boutique hotel',
      'Live event streaming quote',
    ],
    estimateTitle: 'Instant AI Estimate',
    indicativeNote: 'Indicative excl. tax, confirmed after site survey.',
    pdfBtn: 'PDF',
    saveBtn: 'Save Quote Request',
    whatsappBtn: 'Continue on WhatsApp',
    auditBtn: 'Book Site Audit',
    escalationBadge: 'Escalated to human engineer',
    namePlaceholder: 'Full name',
    emailPlaceholder: 'Email address',
    phonePlaceholder: 'WhatsApp / Phone (optional)',
    submitQuote: 'Create Quote Request',
    savedTitle: 'Quote Request Saved',
    trackLink: 'Track Quote',
    resetTitle: 'Reset conversation',
  },
  wo: {
    subtitle: 'Ndimbal ak Devis ci saasi',
    welcome:
      'Asalaam maalekum ! Maa ngi ci Infotech Pro Sn (Saly / Mbour / Dakar). Wax ma li nga soxla (Starlink, caméra 4K, Wi-Fi, IPBX, logiciel walla streaming) ma jox la devis ci saasi.',
    placeholder: 'Misaal: Starlink ci sama kër Saly...',
    sendLabel: 'Yónnee',
    quickPrompts: [
      'Devis Starlink ci Saly',
      '4 caméra 4K CCTV',
      'Wi-Fi bu baax ci hôtel',
      'Audit technique ci kër',
    ],
    estimateTitle: 'Devis bu gaaw (IA)',
    indicativeNote: 'Njàg bi dina gën a leer bu ñu seetee bérab bi.',
    pdfBtn: 'PDF',
    saveBtn: 'Denc devis bi',
    whatsappBtn: 'Wéy ci WhatsApp',
    auditBtn: 'Rendez-vous',
    escalationBadge: 'Ingénieur dina la jokkool',
    namePlaceholder: 'Sa tur bu mat',
    emailPlaceholder: 'Sa e-mail',
    phonePlaceholder: 'WhatsApp / Téléphone',
    submitQuote: 'Yónnee sama devis',
    savedTitle: 'Devis bi denc nañu ko',
    trackLink: 'Topp devis bi',
    resetTitle: 'Tambaliwaat',
  },
};

function formatFcfa(amount: number): string {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}

export default function WhatsAppButton() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<WhatsAppLang>('fr');
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<WidgetMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [qualification, setQualification] = useState<QualificationState | null>(null);

  // Save quote mini-form state
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [savingQuote, setSavingQuote] = useState(false);
  const [savedCode, setSavedCode] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const copy = WIDGET_COPY[lang];

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = setTimeout(() => inputRef.current?.focus(), 180);
      return () => clearTimeout(timer);
    }
  }, [open, messages.length, loading, showSaveForm, savedCode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const prefilledWhatsAppUrl = useMemo(() => {
    const parts: string[] = [
      lang === 'en'
        ? "Hello Infotech Pro Sn, I'd like to discuss my project:"
        : lang === 'wo'
          ? 'Asalaam maalekum Infotech Pro Sn, bëgg naa jokkoo ci sama projet :'
          : "Bonjour Infotech Pro Sn, je souhaite concrétiser cette demande :",
    ];
    if (qualification?.detectedService) {
      parts.push(`• Service : ${qualification.detectedService}`);
    }
    if (qualification?.location) {
      parts.push(`• Zone : ${qualification.location}`);
    }
    if (qualification && qualification.estimatedBudgetFcfa > 0) {
      parts.push(`• Estimation IA : ${formatFcfa(qualification.estimatedBudgetFcfa)}`);
    }
    if (savedCode) {
      parts.push(`• Réf. devis : ${savedCode}`);
    }
    if (qualification?.qualificationSummary) {
      parts.push(qualification.qualificationSummary);
    } else if (messages.length > 0) {
      const lastUser = [...messages].reverse().find((m) => m.role === 'user');
      if (lastUser) parts.push(lastUser.text.slice(0, 300));
    }
    return `https://wa.me/${BUSINESS_PHONE}?text=${encodeURIComponent(parts.join('\n'))}`;
  }, [lang, qualification, messages, savedCode]);

  const handleReset = () => {
    setSessionId(undefined);
    setMessages([]);
    setInput('');
    setErrorMsg(null);
    setQualification(null);
    setShowSaveForm(false);
    setSavedCode(null);
  };

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const historySnapshot = messages.slice(-10).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const userMsg: WidgetMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setErrorMsg(null);
    setLoading(true);

    const res = await sendWhatsAppWidgetMessage({
      sessionId,
      message: text,
      language: lang,
      history: historySnapshot,
    });

    setLoading(false);

    if (!res.ok || !res.reply) {
      setErrorMsg(
        res.error ||
          'Assistant momentanément indisponible. Vous pouvez continuer directement sur WhatsApp.'
      );
      return;
    }

    if (res.sessionId) setSessionId(res.sessionId);
    if (res.language === 'fr' || res.language === 'en' || res.language === 'wo') {
      setLang(res.language);
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: res.reply!,
      },
    ]);

    const hasQualData =
      Boolean(res.detectedService) ||
      Boolean(res.location) ||
      Number(res.estimatedBudgetFcfa || 0) > 0 ||
      Boolean(res.suggestedItems && res.suggestedItems.length > 0) ||
      Boolean(res.needsHumanAttention);

    if (hasQualData) {
      setQualification((prev) => ({
        detectedService: res.detectedService || prev?.detectedService || '',
        location: res.location || prev?.location || '',
        estimatedBudgetFcfa:
          Number(res.estimatedBudgetFcfa || 0) > 0
            ? Number(res.estimatedBudgetFcfa)
            : prev?.estimatedBudgetFcfa || 0,
        qualificationSummary: res.qualificationSummary || prev?.qualificationSummary || '',
        needsHumanAttention: Boolean(res.needsHumanAttention || prev?.needsHumanAttention),
        escalationReason: res.escalationReason || prev?.escalationReason || '',
        suggestedItems:
          res.suggestedItems && res.suggestedItems.length > 0
            ? res.suggestedItems
            : prev?.suggestedItems || [],
      }));
    }
  };

  const handleDownloadPdf = () => {
    if (!qualification) return;
    const items =
      qualification.suggestedItems.length > 0
        ? qualification.suggestedItems
        : [
            {
              name: qualification.detectedService || 'Prestation Infotech Pro Sn',
              quantity: 1,
              unitPrice: qualification.estimatedBudgetFcfa || 0,
            },
          ];

    downloadQuotePdf({
      referenceCode: savedCode || undefined,
      lang: lang === 'en' ? 'en' : 'fr',
      mode: 'estimate',
      clientName: leadName.trim() || undefined,
      clientEmail: leadEmail.trim() || undefined,
      clientPhone: leadPhone.trim() || undefined,
      budgetLabel:
        qualification.estimatedBudgetFcfa > 0
          ? formatFcfa(qualification.estimatedBudgetFcfa)
          : undefined,
      notes: [
        qualification.location ? `Zone : ${qualification.location}` : '',
        qualification.qualificationSummary || '',
      ]
        .filter(Boolean)
        .join('\n'),
      items,
      totalAmount: qualification.estimatedBudgetFcfa || undefined,
    });
    toast.success(lang === 'en' ? 'Estimate PDF downloaded' : 'Estimation PDF téléchargée');
  };

  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qualification || savingQuote) return;
    const cleanName = leadName.trim();
    const cleanEmail = leadEmail.trim().toLowerCase();
    const cleanPhone = leadPhone.trim();

    if (!cleanName || cleanName.length < 2) {
      toast.error(lang === 'en' ? 'Please enter your name.' : 'Veuillez saisir votre nom.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error(lang === 'en' ? 'Please enter a valid email.' : 'Adresse e-mail invalide.');
      return;
    }

    setSavingQuote(true);
    try {
      const trackingCode = generateTrackingCode();
      const serviceType = (qualification.detectedService || 'Devis WhatsApp IA').slice(0, 180);
      const budgetRange =
        qualification.estimatedBudgetFcfa > 0
          ? `~${formatFcfa(qualification.estimatedBudgetFcfa)}`
          : 'Sur étude';

      const transcriptSnippet = messages
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'Client' : 'IA'}: ${m.text}`)
        .join('\n');

      const details = [
        '[Source : Widget WhatsApp IA]',
        cleanPhone ? `Téléphone / WhatsApp : ${cleanPhone}` : '',
        qualification.location ? `Zone : ${qualification.location}` : '',
        qualification.qualificationSummary ? `Résumé : ${qualification.qualificationSummary}` : '',
        qualification.suggestedItems.length > 0
          ? `Postes estimés : ${qualification.suggestedItems
              .map(
                (i) =>
                  `${i.quantity}x ${i.name}${i.unitPrice > 0 ? ` (${formatFcfa(i.unitPrice)})` : ''}`
              )
              .join(', ')}`
          : '',
        '',
        transcriptSnippet,
      ]
        .filter((line) => line !== undefined)
        .join('\n')
        .slice(0, 4900);

      const quoteRef = await addDoc(collection(db, 'quotes'), {
        name: cleanName.slice(0, 180),
        email: cleanEmail.slice(0, 180),
        serviceType,
        budgetRange: budgetRange.slice(0, 100),
        details,
        trackingCode,
        ...(qualification.estimatedBudgetFcfa > 0
          ? { estimatedTotalFcfa: Math.min(500_000_000, Math.round(qualification.estimatedBudgetFcfa)) }
          : {}),
        status: 'new',
        createdAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'quote_tracking', trackingCode), {
        trackingCode,
        quoteId: quoteRef.id,
        clientFirstName: cleanName.split(' ')[0].slice(0, 70),
        serviceType,
        budgetRange: budgetRange.slice(0, 100),
        status: 'new',
        publicNote: 'Demande qualifiée via l’assistant WhatsApp IA. Notre équipe vous recontacte rapidement.',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      void dispatchOwnerEmailAlert({
        kind: 'quote',
        name: cleanName,
        email: cleanEmail,
        serviceType,
        budgetRange,
        trackingCode,
        content: details,
      });

      setSavedCode(trackingCode);
      setShowSaveForm(false);
      toast.success(
        lang === 'en' ? `Quote saved (${trackingCode})` : `Devis enregistré (${trackingCode})`
      );
    } catch (err) {
      console.error('Widget quote save error:', err);
      toast.error(
        lang === 'en'
          ? 'Could not save quote. Please continue on WhatsApp.'
          : "Impossible d'enregistrer le devis. Utilisez le bouton WhatsApp."
      );
    } finally {
      setSavingQuote(false);
    }
  };

  const hasEstimateCard =
    qualification &&
    (qualification.detectedService ||
      qualification.estimatedBudgetFcfa > 0 ||
      qualification.suggestedItems.length > 0 ||
      qualification.needsHumanAttention);

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Assistant WhatsApp IA Infotech Pro Sn"
            className="w-[min(92vw,395px)] h-[min(78vh,610px)] flex flex-col rounded-3xl overflow-hidden border border-sky-400/25 bg-[#061226]/95 backdrop-blur-2xl shadow-[0_24px_80px_-16px_rgba(2,132,199,0.5)] text-slate-100"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-[#0b2547] via-[#0c3158] to-[#0b3f4e] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-[#25D366] text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 shrink-0">
                  <svg viewBox="0 0 32 32" className="w-5 h-5 fill-current">
                    <path d="M16.05 2.05c-7.7 0-13.9 6.2-13.9 13.9 0 2.46.64 4.86 1.85 6.98L2 29.95l7.18-1.88c2.05 1.1 4.38 1.68 6.82 1.68 7.68 0 13.9-6.2 13.9-13.9S23.75 2.05 16.05 2.05zm0 25.53c-2.07 0-4.1-.55-5.88-1.6l-.42-.25-4.37 1.15 1.17-4.26-.28-.44c-1.15-1.83-1.75-3.95-1.75-6.13 0-6.35 5.17-11.52 11.53-11.52s11.52 5.17 11.52 11.52-5.17 11.52-11.52 11.52zm6.32-8.6c-.35-.17-2.05-1.02-2.37-1.13-.32-.12-.55-.17-.78.18-.23.35-.9 1.13-1.1 1.37-.2.23-.4.27-.75.1-2.13-.97-3.63-2.18-5.07-4.67-.18-.32.02-.48.18-.67.15-.17.35-.4.53-.6.17-.2.23-.35.35-.58.12-.23.05-.44-.03-.62-.1-.17-.78-1.88-1.07-2.57-.28-.68-.57-.58-.78-.58h-.67c-.23 0-.62.08-.95.45-.32.35-1.25 1.22-1.25 2.97s1.28 3.45 1.45 3.68c.18.23 2.5 3.82 6.07 5.37 2.45 1.07 3.42 1.15 4.57 1.05 1.3-.12 2.05-.83 2.33-1.65.28-.82.28-1.52.2-1.67-.1-.13-.35-.22-.7-.4z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate flex items-center gap-1.5">
                    Infotech Pro Sn
                    <Sparkles size={12} className="text-sky-300 shrink-0" />
                  </p>
                  <p className="text-[11px] text-sky-200/85 truncate">{copy.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <div className="flex rounded-lg bg-white/10 p-0.5 text-[10px] font-semibold">
                  {(['fr', 'en', 'wo'] as WhatsAppLang[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`px-1.5 py-0.5 rounded-md uppercase transition ${
                        lang === code ? 'bg-sky-400 text-slate-950' : 'text-slate-200 hover:text-white'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    title={copy.resetTitle}
                    className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fermer"
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.08),transparent_55%)]">
              {/* Welcome bubble */}
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white/8 border border-white/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-100">
                {copy.welcome}
              </div>

              {/* Quick starter chips */}
              {messages.length === 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {copy.quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void handleSend(prompt)}
                      className="text-left text-[11.5px] font-medium px-2.5 py-1.5 rounded-xl bg-sky-500/12 hover:bg-sky-500/22 border border-sky-400/25 text-sky-200 transition"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Conversation turns */}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'rounded-tr-sm bg-[#1f8a52] text-white shadow-md shadow-emerald-950/30'
                        : 'rounded-tl-sm bg-white/8 border border-white/10 text-slate-100'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Typing state */}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-tl-sm bg-white/8 border border-white/10 px-3.5 py-2.5 flex items-center gap-2 text-xs text-sky-200">
                    <Loader2 size={14} className="animate-spin" />
                    <span>{lang === 'en' ? 'Analyzing your request…' : lang === 'wo' ? 'Mangi seet…' : 'Qualification en cours…'}</span>
                  </div>
                </div>
              )}

              {/* Error banner */}
              {errorMsg && (
                <div className="rounded-xl bg-amber-500/12 border border-amber-400/30 p-3 text-xs text-amber-100 space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={14} className="text-amber-300 shrink-0 mt-0.5" />
                    <p>{errorMsg}</p>
                  </div>
                  <a
                    href={prefilledWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-semibold"
                  >
                    {copy.whatsappBtn} <ExternalLink size={12} />
                  </a>
                </div>
              )}

              {/* Qualified Estimate Card */}
              {hasEstimateCard && qualification && (
                <div className="rounded-2xl bg-gradient-to-br from-sky-500/12 to-teal-500/10 border border-sky-400/30 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10.5px] uppercase tracking-wider font-bold text-sky-300">
                        {copy.estimateTitle}
                      </p>
                      <p className="text-sm font-semibold text-white">
                        {qualification.detectedService || 'Projet IT'}
                        {qualification.location ? ` · ${qualification.location}` : ''}
                      </p>
                    </div>
                    {qualification.estimatedBudgetFcfa > 0 && (
                      <span className="text-sm font-bold text-emerald-300 whitespace-nowrap">
                        {formatFcfa(qualification.estimatedBudgetFcfa)}
                      </span>
                    )}
                  </div>

                  {qualification.needsHumanAttention && (
                    <div className="text-[11px] px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-200">
                      {copy.escalationBadge}
                      {qualification.escalationReason ? ` — ${qualification.escalationReason}` : ''}
                    </div>
                  )}

                  {qualification.suggestedItems.length > 0 && (
                    <ul className="space-y-1 text-[11.5px] text-slate-200 border-t border-white/10 pt-2">
                      {qualification.suggestedItems.map((item, idx) => (
                        <li key={`${item.name}-${idx}`} className="flex justify-between gap-2">
                          <span className="truncate">
                            {item.quantity}× {item.name}
                          </span>
                          <span className="text-slate-300 whitespace-nowrap">
                            {item.unitPrice > 0
                              ? formatFcfa(item.quantity * item.unitPrice)
                              : lang === 'en'
                                ? 'On quote'
                                : 'Sur devis'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <p className="text-[10.5px] text-slate-400">{copy.indicativeNote}</p>

                  {/* Saved Confirmation */}
                  {savedCode ? (
                    <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-2.5 text-xs space-y-1.5">
                      <div className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                        <CheckCircle2 size={14} />
                        {copy.savedTitle} : <span className="font-mono">{savedCode}</span>
                      </div>
                      <Link
                        to={`/suivi?code=${encodeURIComponent(savedCode)}`}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 underline underline-offset-2"
                      >
                        {copy.trackLink} <ExternalLink size={11} />
                      </Link>
                    </div>
                  ) : showSaveForm ? (
                    <form onSubmit={handleSaveQuote} className="space-y-2 pt-1 border-t border-white/10">
                      <input
                        type="text"
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder={copy.namePlaceholder}
                        className="w-full rounded-xl bg-slate-950/60 border border-white/15 px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
                      />
                      <input
                        type="email"
                        required
                        value={leadEmail}
                        onChange={(e) => setLeadEmail(e.target.value)}
                        placeholder={copy.emailPlaceholder}
                        className="w-full rounded-xl bg-slate-950/60 border border-white/15 px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
                      />
                      <input
                        type="tel"
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        placeholder={copy.phonePlaceholder}
                        className="w-full rounded-xl bg-slate-950/60 border border-white/15 px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          disabled={savingQuote}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold py-2 transition disabled:opacity-60"
                        >
                          {savingQuote ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                          {copy.submitQuote}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowSaveForm(false)}
                          className="px-2.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs text-slate-300"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-[11.5px] font-semibold py-2 transition"
                      >
                        <FileDown size={13} />
                        {copy.pdfBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowSaveForm(true)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-[11.5px] font-bold py-2 transition"
                      >
                        <Save size={13} />
                        {copy.saveBtn}
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                    <a
                      href={prefilledWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-300 hover:text-emerald-200"
                    >
                      {copy.whatsappBtn} <ExternalLink size={11} />
                    </a>
                    <Link
                      to="/rendez-vous"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200"
                    >
                      <Calendar size={11} />
                      {copy.auditBtn}
                    </Link>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSend();
              }}
              className="px-3 py-2.5 border-t border-white/10 bg-[#050e1e]/95 flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={copy.placeholder}
                disabled={loading}
                maxLength={1000}
                className="flex-1 rounded-full bg-white/8 border border-white/15 px-3.5 py-2 text-[13px] text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400/70 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label={copy.sendLabel}
                className="w-9 h-9 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center shrink-0 transition disabled:opacity-45 disabled:hover:bg-[#25D366]"
              >
                {loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating launcher buttons */}
      <div className="flex flex-col items-end gap-3">
        {!open && (
          <a
            href={`tel:${DISPLAY_PHONE}`}
            className="w-12 h-12 sm:w-13 sm:h-13 bg-navy text-white rounded-full flex items-center justify-center shadow-xl shadow-navy/30 transition-transform hover:scale-105 active:scale-95"
            aria-label="Appeler maintenant"
            title="Appeler Infotech Pro Sn"
          >
            <Phone size={20} />
          </a>
        )}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className={`relative w-13 h-13 sm:w-14 sm:h-14 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-xl shadow-green-500/35 transition-transform hover:scale-105 active:scale-95 ${
            open ? '' : 'animate-pulse-whatsapp'
          }`}
          aria-label={open ? "Fermer l'assistant WhatsApp" : "Ouvrir l'assistant WhatsApp IA"}
          title="Devis instantané & WhatsApp IA"
        >
          {open ? (
            <X size={24} />
          ) : (
            <>
              <svg viewBox="0 0 32 32" className="w-7 h-7 fill-current">
                <path d="M16.05 2.05c-7.7 0-13.9 6.2-13.9 13.9 0 2.46.64 4.86 1.85 6.98L2 29.95l7.18-1.88c2.05 1.1 4.38 1.68 6.82 1.68 7.68 0 13.9-6.2 13.9-13.9S23.75 2.05 16.05 2.05zm0 25.53c-2.07 0-4.1-.55-5.88-1.6l-.42-.25-4.37 1.15 1.17-4.26-.28-.44c-1.15-1.83-1.75-3.95-1.75-6.13 0-6.35 5.17-11.52 11.53-11.52s11.52 5.17 11.52 11.52-5.17 11.52-11.52 11.52zm6.32-8.6c-.35-.17-2.05-1.02-2.37-1.13-.32-.12-.55-.17-.78.18-.23.35-.9 1.13-1.1 1.37-.2.23-.4.27-.75.1-2.13-.97-3.63-2.18-5.07-4.67-.18-.32.02-.48.18-.67.15-.17.35-.4.53-.6.17-.2.23-.35.35-.58.12-.23.05-.44-.03-.62-.1-.17-.78-1.88-1.07-2.57-.28-.68-.57-.58-.78-.58h-.67c-.23 0-.62.08-.95.45-.32.35-1.25 1.22-1.25 2.97s1.28 3.45 1.45 3.68c.18.23 2.5 3.82 6.07 5.37 2.45 1.07 3.42 1.15 4.57 1.05 1.3-.12 2.05-.83 2.33-1.65.28-.82.28-1.52.2-1.67-.1-.13-.35-.22-.7-.4z" />
              </svg>
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shadow-md border border-white">
                <Sparkles size={11} />
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
