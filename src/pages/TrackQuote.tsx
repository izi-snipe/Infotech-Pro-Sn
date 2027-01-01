import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  FileDown,
  FileSearch,
  LogIn,
  LogOut,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  ThumbsUp,
  User as UserIcon,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import toast from 'react-hot-toast';
import { auth, db } from '../lib/firebase';
import { dispatchOwnerEmailAlert } from '../lib/apiUtils';
import { downloadQuotePdf } from '../lib/pdfQuote';
import { useI18n } from '../lib/i18n';
import PageBackdrop from '../components/PageBackdrop';
import QuoteDiscussion from '../components/QuoteDiscussion';

type QuoteStatus = 'new' | 'reviewing' | 'contacted' | 'completed' | 'rejected';

interface TrackingRecord {
  trackingCode: string;
  quoteId?: string;
  clientFirstName?: string;
  serviceType: string;
  budgetRange?: string;
  status: QuoteStatus;
  publicNote?: string;
  clientDecision?: 'approved' | 'revision_requested';
  clientDecisionNote?: string;
  clientDecisionAt?: { toDate?: () => Date };
  createdAt?: { toDate?: () => Date };
  updatedAt?: { toDate?: () => Date };
}

interface ClientQuoteRecord {
  id: string;
  trackingCode?: string;
  name: string;
  email: string;
  serviceType: string;
  budgetRange: string;
  estimatedTotalFcfa?: number;
  details: string;
  status: QuoteStatus;
  adminLastReply?: string;
  attachmentName?: string;
  clientDecision?: 'approved' | 'revision_requested';
  clientDecisionNote?: string;
  clientDecisionAt?: { toDate?: () => Date };
  createdAt?: { toDate?: () => Date };
}

const PROGRESS_STEPS: QuoteStatus[] = ['new', 'reviewing', 'contacted', 'completed'];

export default function TrackQuote() {
  const { lang, t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'code' | 'account'>('code');

  // Code lookup state
  const [codeInput, setCodeInput] = useState(searchParams.get('code') || '');
  const [isSearching, setIsSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [trackingResult, setTrackingResult] = useState<TrackingRecord | null>(null);

  // Account state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [accountQuotes, setAccountQuotes] = useState<ClientQuoteRecord[]>([]);
  const [quotesLoading, setQuotesLoading] = useState(false);
  const [expandedQuoteId, setExpandedQuoteId] = useState<string | null>(null);
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});
  const [submittingDecisionId, setSubmittingDecisionId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user?.email) {
      setAccountQuotes([]);
      return;
    }
    setQuotesLoading(true);
    const q = query(
      collection(db, 'quotes'),
      where('email', '==', user.email),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClientQuoteRecord, 'id'>),
        }));
        setAccountQuotes(rows);
        if (rows.length > 0 && !expandedQuoteId) {
          setExpandedQuoteId(rows[0].id);
        }
        setQuotesLoading(false);
      },
      (err) => {
        console.error('Error loading client quotes:', err);
        setQuotesLoading(false);
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  const runLookup = async (rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    setLookupError(null);
    setTrackingResult(null);

    if (!/^IP-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized)) {
      setLookupError(t('track.invalidFormat'));
      return;
    }

    setIsSearching(true);
    try {
      const snap = await getDoc(doc(db, 'quote_tracking', normalized));
      if (!snap.exists()) {
        setLookupError(t('track.notFound'));
        return;
      }
      setTrackingResult(snap.data() as TrackingRecord);
      setSearchParams({ code: normalized }, { replace: true });
    } catch (err) {
      console.error('Tracking lookup error:', err);
      setLookupError(t('track.notFound'));
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const initialCode = searchParams.get('code');
    if (initialCode && /^IP-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(initialCode.trim())) {
      setCodeInput(initialCode.trim().toUpperCase());
      void runLookup(initialCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error('Google sign-in failed:', err);
      toast.error(
        lang === 'en' ? 'Unable to sign in with Google.' : 'Connexion Google impossible.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleDownloadTrackingPdf = (rec: TrackingRecord) => {
    downloadQuotePdf({
      lang,
      mode: 'quote',
      referenceCode: rec.trackingCode,
      issuedAt: rec.createdAt?.toDate ? rec.createdAt.toDate() : new Date(),
      clientName: rec.clientFirstName || 'Client',
      budgetLabel: rec.budgetRange,
      items: [
        {
          name: rec.serviceType,
          description: rec.publicNote || t('track.noNote'),
          quantity: 1,
          unitPrice: 0,
        },
      ],
      notes: rec.clientDecision
        ? `${t('track.decisionTitle')}: ${
            rec.clientDecision === 'approved'
              ? t('track.decisionApproved')
              : t('track.decisionRevision')
          }${rec.clientDecisionNote ? ` — ${rec.clientDecisionNote}` : ''}`
        : undefined,
    });
    toast.success(lang === 'en' ? 'PDF downloaded' : 'PDF téléchargé');
  };

  const handleDownloadAccountQuotePdf = (qItem: ClientQuoteRecord) => {
    downloadQuotePdf({
      lang,
      mode: 'quote',
      referenceCode: qItem.trackingCode || qItem.id.slice(0, 8).toUpperCase(),
      issuedAt: qItem.createdAt?.toDate ? qItem.createdAt.toDate() : new Date(),
      clientName: qItem.name,
      clientEmail: qItem.email,
      budgetLabel: qItem.budgetRange,
      totalAmount:
        typeof qItem.estimatedTotalFcfa === 'number' && qItem.estimatedTotalFcfa > 0
          ? qItem.estimatedTotalFcfa
          : undefined,
      items: [
        {
          name: qItem.serviceType,
          description: qItem.details.slice(0, 260),
          quantity: 1,
          unitPrice:
            typeof qItem.estimatedTotalFcfa === 'number' && qItem.estimatedTotalFcfa > 0
              ? qItem.estimatedTotalFcfa
              : 0,
        },
      ],
      notes: [qItem.details, qItem.adminLastReply ? `Note équipe: ${qItem.adminLastReply}` : '']
        .filter(Boolean)
        .join('\n\n'),
    });
    toast.success(lang === 'en' ? 'PDF downloaded' : 'PDF téléchargé');
  };

  const handleClientDecision = async (
    qItem: ClientQuoteRecord,
    decision: 'approved' | 'revision_requested'
  ) => {
    const note = (decisionNotes[qItem.id] || '').trim().slice(0, 1000);
    setSubmittingDecisionId(qItem.id);
    try {
      await updateDoc(doc(db, 'quotes', qItem.id), {
        clientDecision: decision,
        clientDecisionNote: note,
        clientDecisionAt: serverTimestamp(),
      });

      if (qItem.trackingCode) {
        try {
          await updateDoc(doc(db, 'quote_tracking', qItem.trackingCode), {
            clientDecision: decision,
            clientDecisionNote: note,
            clientDecisionAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (syncErr) {
          console.error('Could not sync clientDecision to quote_tracking:', syncErr);
        }
      }

      await dispatchOwnerEmailAlert({
        kind: 'quote_comment',
        name: qItem.name,
        email: qItem.email,
        trackingCode: qItem.trackingCode,
        serviceType: qItem.serviceType,
        subject:
          decision === 'approved'
            ? `Devis APPROUVÉ par ${qItem.name}`
            : `Révision demandée par ${qItem.name}`,
        content: [
          `Décision client : ${decision === 'approved' ? 'Devis approuvé' : 'Révision demandée'}`,
          `Service : ${qItem.serviceType}`,
          qItem.trackingCode ? `Code suivi : ${qItem.trackingCode}` : '',
          note ? `Commentaire client : ${note}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      });

      toast.success(
        decision === 'approved'
          ? t('track.decisionApproved')
          : t('track.decisionRevision')
      );
      setDecisionNotes((prev) => ({ ...prev, [qItem.id]: '' }));
    } catch (err) {
      console.error('Client decision update failed:', err);
      toast.error(
        lang === 'en'
          ? 'Could not record your decision. Please try again.'
          : 'Impossible d’enregistrer votre décision pour le moment.'
      );
    } finally {
      setSubmittingDecisionId(null);
    }
  };

  const formatDate = (ts?: { toDate?: () => Date }) => {
    if (!ts?.toDate) return '—';
    return ts.toDate().toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const statusColorClass = (status: QuoteStatus) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200';
      case 'contacted':
        return 'bg-sky-500/15 border-sky-400/30 text-sky-200';
      case 'reviewing':
        return 'bg-amber-500/15 border-amber-400/30 text-amber-200';
      case 'rejected':
        return 'bg-rose-500/15 border-rose-400/30 text-rose-200';
      default:
        return 'bg-white/[0.08] border-white/20 text-slate-100';
    }
  };

  const getStepIndex = (status: QuoteStatus) => {
    if (status === 'rejected') return -1;
    return PROGRESS_STEPS.indexOf(status);
  };

  return (
    <main className="relative page-glass-backdrop text-slate-100 -mt-24 overflow-x-clip min-h-screen">
      <PageBackdrop />

      <div className="relative z-10 container pt-32 md:pt-36 pb-24 max-w-4xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2.5 text-sky-300 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
            <span className="w-7 h-[2px] bg-gradient-to-r from-sky-400 to-teal-400" />
            <span>{t('track.badge')}</span>
            <span className="w-7 h-[2px] bg-gradient-to-r from-teal-400 to-sky-400" />
          </div>
          <h1
            className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4"
            style={{ textWrap: 'balance' }}
          >
            {t('track.title')}
          </h1>
          <p className="text-base md:text-lg text-slate-200/85 max-w-2xl mx-auto leading-relaxed">
            {t('track.subtitle')}
          </p>
        </div>

        <div className="rounded-[2rem] spatial-glass border border-white/20 p-6 sm:p-9">
          {/* Segmented Tab Switcher */}
          <div className="flex gap-1.5 mb-8 p-1.5 rounded-full bg-black/25 border border-white/15 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`flex-1 py-2.5 px-4 text-xs sm:text-sm font-semibold rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                activeTab === 'code'
                  ? 'bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd] text-slate-950 shadow-sm'
                  : 'text-slate-200 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <FileSearch size={15} />
              <span>{t('track.tabCode')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className={`flex-1 py-2.5 px-4 text-xs sm:text-sm font-semibold rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                activeTab === 'account'
                  ? 'bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd] text-slate-950 shadow-sm'
                  : 'text-slate-200 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <UserIcon size={15} />
              <span>{t('track.tabAccount')}</span>
            </button>
          </div>

          {activeTab === 'code' ? (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runLookup(codeInput);
                }}
                className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
              >
                <div className="flex-1">
                  <label htmlFor="tracking-code-input" className="sr-only">
                    {t('track.codeLabel')}
                  </label>
                  <input
                    id="tracking-code-input"
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    placeholder={t('track.codePlaceholder')}
                    className="w-full px-4 py-3.5 bg-white/[0.07] border border-white/20 rounded-xl text-white placeholder:text-slate-400 font-mono tracking-wider uppercase focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching || !codeInput.trim()}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-b from-white via-[#f7f8fa] to-[#e4eaf2] hover:to-white text-slate-950 font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Search size={16} />
                  <span>{isSearching ? t('track.searching') : t('track.searchBtn')}</span>
                </button>
              </form>

              {lookupError && (
                <div className="max-w-xl mx-auto rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 text-center">
                  {lookupError}
                </div>
              )}

              {trackingResult && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-white/15 bg-white/[0.04] p-6 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-sky-300 tabular-nums">
                        {trackingResult.trackingCode}
                      </p>
                      <h2 className="text-xl font-bold text-white mt-0.5">
                        {trackingResult.serviceType}
                        {trackingResult.clientFirstName ? ` · ${trackingResult.clientFirstName}` : ''}
                      </h2>
                    </div>
                    <span
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${statusColorClass(
                        trackingResult.status
                      )}`}
                    >
                      {t(`track.status.${trackingResult.status}`)}
                    </span>
                  </div>

                  {/* Stepper Progress */}
                  {trackingResult.status !== 'rejected' && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      {PROGRESS_STEPS.map((step, idx) => {
                        const activeIdx = getStepIndex(trackingResult.status);
                        const done = idx <= activeIdx;
                        return (
                          <div
                            key={step}
                            className={`rounded-xl border p-3 transition-colors ${
                              done
                                ? 'border-sky-400/45 bg-sky-500/12 text-white'
                                : 'border-white/10 bg-white/[0.02] text-slate-400'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              {done ? (
                                <CheckCircle2 size={15} className="text-sky-300 shrink-0" />
                              ) : (
                                <Clock size={15} className="text-slate-500 shrink-0" />
                              )}
                              <span className="text-[10px] font-mono tabular-nums opacity-80">
                                0{idx + 1}
                              </span>
                            </div>
                            <p className="text-xs font-semibold leading-snug">
                              {t(`track.status.${step}`)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Details Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 pt-4 text-sm">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-0.5">
                        {t('track.budget')}
                      </p>
                      <p className="font-semibold text-white tabular-nums">
                        {trackingResult.budgetRange || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-0.5">
                        {t('track.createdAt')}
                      </p>
                      <p className="font-semibold text-white tabular-nums">
                        {formatDate(trackingResult.createdAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-0.5">
                        {t('track.updatedAt')}
                      </p>
                      <p className="font-semibold text-white tabular-nums">
                        {formatDate(trackingResult.updatedAt)}
                      </p>
                    </div>
                  </div>

                  {/* Team Note */}
                  <div className="rounded-xl border border-sky-400/20 bg-sky-500/8 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300 mb-1.5 flex items-center gap-1.5">
                      <MessageSquare size={13} />
                      <span>{t('track.latestNote')}</span>
                    </p>
                    <p className="text-sm text-slate-100 leading-relaxed whitespace-pre-wrap">
                      {trackingResult.publicNote?.trim() || t('track.noNote')}
                    </p>
                  </div>

                  {/* Client Decision Status & PDF Download */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <div className="flex flex-wrap items-center gap-2">
                      {trackingResult.clientDecision && (
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 ${
                            trackingResult.clientDecision === 'approved'
                              ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                              : 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                          }`}
                        >
                          {trackingResult.clientDecision === 'approved' ? (
                            <ThumbsUp size={12} />
                          ) : (
                            <RefreshCw size={12} />
                          )}
                          {trackingResult.clientDecision === 'approved'
                            ? t('track.decisionApproved')
                            : t('track.decisionRevision')}
                          {trackingResult.clientDecisionAt?.toDate
                            ? ` · ${formatDate(trackingResult.clientDecisionAt)}`
                            : ''}
                        </span>
                      )}
                      {!trackingResult.clientDecision && (
                        <span className="text-[11px] text-slate-400">
                          {t('track.decisionSignInHint')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadTrackingPdf(trackingResult)}
                        className="px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/18 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileDown size={14} />
                        <span>{t('track.downloadPdf')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('account')}
                        className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-200 text-xs font-semibold cursor-pointer"
                      >
                        {t('track.tabAccount')}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          ) : authLoading ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-2 border-white/20 border-t-sky-300 rounded-full animate-spin" />
            </div>
          ) : !user ? (
            <div className="py-10 text-center max-w-md mx-auto space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-white/[0.08] border border-white/18 text-sky-200 flex items-center justify-center">
                <ShieldCheck size={26} />
              </div>
              <h2 className="text-xl font-bold text-white">{t('track.loginTitle')}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{t('track.loginDesc')}</p>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="px-6 py-3 rounded-full bg-gradient-to-b from-white via-[#f7f8fa] to-[#e4eaf2] text-slate-950 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <LogIn size={16} />
                <span>{t('track.loginBtn')}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
                <div className="text-sm">
                  <span className="text-slate-400">Connecté : </span>
                  <span className="font-semibold text-white">{user.email}</span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-3.5 py-1.5 rounded-lg border border-white/18 bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut size={13} />
                  <span>{t('track.logoutBtn')}</span>
                </button>
              </div>

              {quotesLoading ? (
                <div className="py-10 flex justify-center">
                  <div className="w-7 h-7 border-2 border-white/20 border-t-sky-300 rounded-full animate-spin" />
                </div>
              ) : accountQuotes.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-slate-300 text-sm">{t('track.noAccountQuotes')}</p>
                  <Link
                    to="/contact?tab=devis"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold"
                  >
                    {t('home.quoteBtn')}
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {accountQuotes.map((qItem) => {
                    const isExpanded = expandedQuoteId === qItem.id;
                    return (
                      <div
                        key={qItem.id}
                        className="rounded-2xl border border-white/15 bg-white/[0.04] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedQuoteId(isExpanded ? null : qItem.id)}
                          className="w-full p-5 text-left flex flex-wrap items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-mono text-sky-300 tabular-nums">
                              {qItem.trackingCode || `#${qItem.id.slice(0, 6)}`} ·{' '}
                              {formatDate(qItem.createdAt)}
                            </p>
                            <h3 className="text-base font-bold text-white truncate">
                              {qItem.serviceType}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="text-xs font-semibold text-slate-300 tabular-nums">
                              {qItem.budgetRange}
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold border ${statusColorClass(
                                qItem.status
                              )}`}
                            >
                              {t(`track.status.${qItem.status}`)}
                            </span>
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="px-5 pb-5 border-t border-white/10 pt-4 space-y-4">
                            <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                              {qItem.details}
                            </p>
                            {qItem.adminLastReply && (
                              <div className="rounded-xl border border-sky-400/20 bg-sky-500/8 p-3.5 text-sm">
                                <p className="text-[11px] uppercase tracking-wider font-semibold text-sky-300 mb-1">
                                  {t('track.latestNote')}
                                </p>
                                <p className="text-slate-100 whitespace-pre-wrap">
                                  {qItem.adminLastReply}
                                </p>
                              </div>
                            )}

                            {/* PDF Download & Online Client Approval / Revision Request */}
                            <div className="rounded-xl border border-white/15 bg-white/[0.03] p-4 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-bold uppercase tracking-wider text-sky-200">
                                  {t('track.decisionTitle')}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => handleDownloadAccountQuotePdf(qItem)}
                                  className="px-3.5 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/18 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <FileDown size={13} />
                                  <span>{t('track.downloadPdf')}</span>
                                </button>
                              </div>

                              {qItem.clientDecision && (
                                <div
                                  className={`rounded-lg border px-3 py-2 text-xs ${
                                    qItem.clientDecision === 'approved'
                                      ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-200'
                                      : 'bg-amber-500/12 border-amber-400/35 text-amber-200'
                                  }`}
                                >
                                  <p className="font-bold">
                                    {qItem.clientDecision === 'approved'
                                      ? t('track.decisionApproved')
                                      : t('track.decisionRevision')}
                                    {qItem.clientDecisionAt?.toDate
                                      ? ` · ${formatDate(qItem.clientDecisionAt)}`
                                      : ''}
                                  </p>
                                  {qItem.clientDecisionNote && (
                                    <p className="mt-1 opacity-90 whitespace-pre-wrap">
                                      {qItem.clientDecisionNote}
                                    </p>
                                  )}
                                </div>
                              )}

                              <textarea
                                rows={2}
                                value={decisionNotes[qItem.id] || ''}
                                onChange={(e) =>
                                  setDecisionNotes((prev) => ({
                                    ...prev,
                                    [qItem.id]: e.target.value,
                                  }))
                                }
                                placeholder={t('track.decisionNotePlaceholder')}
                                className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/15 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400/60 resize-none"
                              />

                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  disabled={submittingDecisionId === qItem.id}
                                  onClick={() => handleClientDecision(qItem, 'approved')}
                                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                                >
                                  <ThumbsUp size={13} />
                                  <span>{t('track.approveBtn')}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={submittingDecisionId === qItem.id}
                                  onClick={() =>
                                    handleClientDecision(qItem, 'revision_requested')
                                  }
                                  className="px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                                >
                                  <RefreshCw size={13} />
                                  <span>{t('track.revisionBtn')}</span>
                                </button>
                              </div>
                            </div>

                            {user.email && (
                              <QuoteDiscussion
                                quoteId={qItem.id}
                                currentUserEmail={user.email}
                                isAdmin={false}
                                darkMode={true}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Help Footer */}
          <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <span>{t('track.needHelp')}</span>
            <Link to="/contact" className="font-semibold text-sky-300 hover:text-sky-200">
              {t('track.contactTeam')} →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
