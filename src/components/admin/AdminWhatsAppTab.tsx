import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MessageSquare,
  RefreshCw,
  Save,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { auth, db } from '../../lib/firebase';
import {
  fetchAdminWhatsAppConversations,
  fetchWhatsAppStatus,
  sendAdminWhatsAppMessage,
  simulateAdminWhatsAppAi,
  type WhatsAppChatResponse,
  type WhatsAppConversationLog,
  type WhatsAppLang,
  type WhatsAppStatusResponse,
} from '../../lib/apiUtils';

interface ThemeTokens {
  surface: string;
  subSurface: string;
  heading: string;
  body: string;
  muted: string;
  input: string;
  divider: string;
  accentBtn: string;
}

interface WhatsAppSettingsState {
  autoReplyEnabled: boolean;
  autoBookCalendar: boolean;
  languagesEnabled: string;
  businessHours: string;
  pricingGuide: string;
  welcomeMessage: string;
  reminderLeadHours: number;
  followUpDelayHours: number;
}

const DEFAULT_SETTINGS: WhatsAppSettingsState = {
  autoReplyEnabled: true,
  autoBookCalendar: false,
  languagesEnabled: 'fr,en,wo',
  businessHours: 'Lun–Sam 08:30–19:00 (GMT)',
  pricingGuide:
    'Starlink pose: 50 000 FCFA | Pack 4 caméras 4K: 200 000 FCFA | Wi-Fi Mesh: 100 000 FCFA/zone | IPBX: 250 000 FCFA | ERP/POS: 250 000 FCFA | Site Web: 300 000 FCFA',
  welcomeMessage:
    'Bonjour ! Décrivez votre besoin (Starlink, CCTV, Wi-Fi, IPBX, ERP ou streaming) pour une estimation immédiate.',
  reminderLeadHours: 24,
  followUpDelayHours: 48,
};

function formatFcfa(amount: number): string {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}

export default function AdminWhatsAppTab({ t, isDark }: { t: ThemeTokens; isDark: boolean }) {
  const [subTab, setSubTab] = useState<'conversations' | 'simulator' | 'settings'>('conversations');
  const [status, setStatus] = useState<WhatsAppStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const [conversations, setConversations] = useState<WhatsAppConversationLog[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(false);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);

  // Manual reply state
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  // Direct manual send state (when no conversation selected)
  const [manualPhone, setManualPhone] = useState('');

  // Simulator state
  const [simLang, setSimLang] = useState<WhatsAppLang>('fr');
  const [simInput, setSimInput] = useState(
    'Bonjour, je veux installer Starlink et 4 caméras 4K pour ma villa à Saly.'
  );
  const [simRunning, setSimRunning] = useState(false);
  const [simResult, setSimResult] = useState<WhatsAppChatResponse | null>(null);
  const [simHistory, setSimHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);

  // Settings state (persisted in Firestore whatsapp_settings/default)
  const [settings, setSettings] = useState<WhatsAppSettingsState>(DEFAULT_SETTINGS);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const webhookCallbackUrl = useMemo(() => {
    if (typeof window === 'undefined') return '/api/whatsapp/webhook';
    return `${window.location.origin}/api/whatsapp/webhook`;
  }, []);

  const selectedConv = useMemo(
    () => conversations.find((c) => c.id === selectedConvId) || conversations[0] || null,
    [conversations, selectedConvId]
  );

  const getToken = async () => {
    const user = auth.currentUser;
    if (!user) throw new Error('Session administrateur expirée.');
    return user.getIdToken();
  };

  const refreshData = useCallback(async () => {
    setLoadingStatus(true);
    setLoadingConvs(true);
    try {
      const idToken = await getToken();
      const [statusRes, convRes] = await Promise.all([
        fetchWhatsAppStatus(idToken),
        fetchAdminWhatsAppConversations(idToken),
      ]);
      setStatus(statusRes);
      if (convRes.ok) {
        setConversations(convRes.conversations);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur de chargement WhatsApp.');
    } finally {
      setLoadingStatus(false);
      setLoadingConvs(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      setLoadingSettings(true);
      try {
        const snap = await getDoc(doc(db, 'whatsapp_settings', 'default'));
        if (active && snap.exists()) {
          const data = snap.data() as Partial<WhatsAppSettingsState>;
          setSettings({
            autoReplyEnabled: Boolean(data.autoReplyEnabled ?? DEFAULT_SETTINGS.autoReplyEnabled),
            autoBookCalendar: Boolean(data.autoBookCalendar ?? DEFAULT_SETTINGS.autoBookCalendar),
            languagesEnabled: String(data.languagesEnabled || DEFAULT_SETTINGS.languagesEnabled),
            businessHours: String(data.businessHours || DEFAULT_SETTINGS.businessHours),
            pricingGuide: String(data.pricingGuide || DEFAULT_SETTINGS.pricingGuide),
            welcomeMessage: String(data.welcomeMessage || DEFAULT_SETTINGS.welcomeMessage),
            reminderLeadHours: Number(data.reminderLeadHours || DEFAULT_SETTINGS.reminderLeadHours),
            followUpDelayHours: Number(data.followUpDelayHours || DEFAULT_SETTINGS.followUpDelayHours),
          });
        }
      } catch (err) {
        console.error('Failed to load whatsapp_settings:', err);
      } finally {
        if (active) setLoadingSettings(false);
      }
    };
    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookCallbackUrl);
      toast.success('URL du webhook copiée');
    } catch {
      toast.error('Impossible de copier automatiquement.');
    }
  };

  const handleSendManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetPhone =
      selectedConv && selectedConv.contactPhone !== 'web-widget' && selectedConv.contactPhone !== 'simulator'
        ? selectedConv.contactPhone
        : manualPhone.trim();
    const cleanText = replyText.trim();
    if (!targetPhone || !cleanText) {
      toast.error('Numéro WhatsApp et message requis.');
      return;
    }

    setSendingReply(true);
    try {
      const idToken = await getToken();
      const res = await sendAdminWhatsAppMessage({
        idToken,
        to: targetPhone,
        text: cleanText,
        contactName: selectedConv?.contactName,
        language: selectedConv?.language || 'fr',
      });
      if (!res.ok) {
        toast.error(res.error || 'Échec de l’envoi WhatsApp.');
        return;
      }
      toast.success('Message WhatsApp envoyé via Meta Cloud API');
      setReplyText('');
      await refreshData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l’envoi.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleRunSimulator = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = simInput.trim();
    if (!text || simRunning) return;
    setSimRunning(true);
    try {
      const idToken = await getToken();
      const res = await simulateAdminWhatsAppAi({
        idToken,
        message: text,
        language: simLang,
        history: simHistory,
        pricingGuide: settings.pricingGuide,
        sessionId: 'sim_admin_console',
      });
      setSimResult(res);
      if (!res.ok || !res.reply) {
        toast.error(res.error || 'Erreur Gemini.');
        return;
      }
      setSimHistory((prev) => [
        ...prev.slice(-8),
        { role: 'user', text },
        { role: 'assistant', text: res.reply! },
      ]);
      await refreshData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur simulation.');
    } finally {
      setSimRunning(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'whatsapp_settings', 'default'), {
        autoReplyEnabled: Boolean(settings.autoReplyEnabled),
        autoBookCalendar: Boolean(settings.autoBookCalendar),
        languagesEnabled: settings.languagesEnabled.trim().slice(0, 100) || 'fr,en,wo',
        businessHours: settings.businessHours.trim().slice(0, 160) || DEFAULT_SETTINGS.businessHours,
        pricingGuide: settings.pricingGuide.trim().slice(0, 4000),
        welcomeMessage: settings.welcomeMessage.trim().slice(0, 1000),
        reminderLeadHours: Math.max(1, Math.min(72, Math.round(Number(settings.reminderLeadHours) || 24))),
        followUpDelayHours: Math.max(1, Math.min(168, Math.round(Number(settings.followUpDelayHours) || 48))),
        updatedAt: serverTimestamp(),
      });
      toast.success('Paramètres WhatsApp enregistrés');
    } catch (err) {
      console.error('Save whatsapp_settings failed:', err);
      toast.error('Impossible d’enregistrer les paramètres.');
    } finally {
      setSavingSettings(false);
    }
  };

  const statusPill = (ok: boolean, label: string) => (
    <div
      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
        ok
          ? isDark
            ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
            : 'border-emerald-300 bg-emerald-50 text-emerald-800'
          : isDark
            ? 'border-amber-400/25 bg-amber-500/10 text-amber-200'
            : 'border-amber-300 bg-amber-50 text-amber-800'
      }`}
    >
      {ok ? <CheckCircle2 size={14} className="shrink-0" /> : <XCircle size={14} className="shrink-0" />}
      <span className="truncate">{label}</span>
    </div>
  );

  const selectedPhoneDigits =
    selectedConv && selectedConv.contactPhone !== 'web-widget' && selectedConv.contactPhone !== 'simulator'
      ? selectedConv.contactPhone.replace(/\D+/g, '')
      : manualPhone.replace(/\D+/g, '');

  return (
    <div className="space-y-6">
      {/* Meta Cloud API & Gemini Readiness Header */}
      <div className={`rounded-3xl p-5 sm:p-6 ${t.surface}`}>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <h3 className={`text-base font-semibold flex items-center gap-2 ${t.heading}`}>
              <ShieldCheck size={18} className="text-emerald-400" />
              Intégration Meta WhatsApp Cloud API &amp; Gemini IA
            </h3>
            <p className={`text-xs mt-1 ${t.muted}`}>
              Configurez vos clés privées dans <strong>Settings → Secrets</strong> (aucune clé n’est stockée dans le navigateur).
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={loadingStatus}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${t.subSurface} ${t.body} hover:opacity-90`}
          >
            <RefreshCw size={13} className={loadingStatus ? 'animate-spin' : ''} />
            Actualiser
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
          {statusPill(Boolean(status?.geminiConfigured), 'GEMINI_API_KEY (IA)')}
          {statusPill(Boolean(status?.metaConfigured), 'Meta Token & Phone ID')}
          {statusPill(Boolean(status?.verifyTokenConfigured), 'WHATSAPP_VERIFY_TOKEN')}
          {statusPill(Boolean(status?.appSecretConfigured), 'WHATSAPP_APP_SECRET (HMAC)')}
        </div>

        <div className={`rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 ${t.subSurface}`}>
          <div className="min-w-0">
            <p className={`text-[11px] uppercase tracking-wider font-semibold ${t.muted}`}>
              URL Webhook Meta (GET / POST)
            </p>
            <p className={`text-xs font-mono truncate ${t.heading}`}>{webhookCallbackUrl}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyWebhook()}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${t.accentBtn}`}
          >
            <Copy size={12} /> Copier
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'conversations', label: `Conversations (${conversations.length})`, icon: <MessageSquare size={14} /> },
            { id: 'simulator', label: 'Testeur IA Gemini', icon: <Sparkles size={14} /> },
            { id: 'settings', label: 'Paramètres & Tarifs', icon: <Settings size={14} /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              subTab === tab.id ? t.accentBtn : `${t.subSurface} ${t.body} hover:opacity-90`
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* CONVERSATIONS SUB-TAB */}
      {subTab === 'conversations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Conversation list */}
          <div className={`lg:col-span-5 rounded-3xl p-4 space-y-2.5 max-h-[540px] overflow-y-auto ${t.surface}`}>
            <div className="flex items-center justify-between px-1 pb-1">
              <p className={`text-xs font-semibold uppercase tracking-wider ${t.muted}`}>
                Flux récents (Webhook &amp; Widget)
              </p>
              {loadingConvs && <Loader2 size={14} className="animate-spin text-sky-400" />}
            </div>

            {conversations.length === 0 ? (
              <div className={`rounded-2xl p-6 text-center text-xs ${t.subSurface} ${t.muted}`}>
                Aucune conversation active dans la session serveur. Testez le widget flottant ou le testeur IA ci-dessus.
              </div>
            ) : (
              conversations.map((conv) => {
                const isSelected = selectedConv?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setSelectedConvId(conv.id)}
                    className={`w-full text-left rounded-2xl p-3.5 transition border ${
                      isSelected
                        ? isDark
                          ? 'border-sky-400/50 bg-sky-500/12'
                          : 'border-sky-400 bg-sky-50'
                        : isDark
                          ? 'border-white/8 bg-white/[0.02] hover:bg-white/[0.05]'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`text-sm font-semibold truncate ${t.heading}`}>{conv.contactName}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                          conv.status === 'escalated'
                            ? 'bg-amber-500/20 text-amber-300'
                            : conv.status === 'qualified'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-sky-500/20 text-sky-300'
                        }`}
                      >
                        {conv.status === 'escalated'
                          ? 'Escalade'
                          : conv.status === 'qualified'
                            ? 'Qualifié'
                            : conv.channel === 'web_widget'
                              ? 'Widget'
                              : conv.channel === 'simulator'
                                ? 'Test'
                                : 'WhatsApp'}
                      </span>
                    </div>
                    <p className={`text-xs truncate ${t.muted}`}>
                      {conv.detectedService || conv.contactPhone}
                      {conv.estimatedBudgetFcfa > 0 ? ` · ${formatFcfa(conv.estimatedBudgetFcfa)}` : ''}
                    </p>
                    <p className={`text-[11px] truncate mt-1 ${t.body}`}>{conv.lastMessagePreview}</p>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail & manual reply */}
          <div className={`lg:col-span-7 rounded-3xl p-5 flex flex-col gap-4 ${t.surface}`}>
            {selectedConv ? (
              <>
                <div className={`flex flex-wrap items-start justify-between gap-2 pb-3 border-b ${t.divider}`}>
                  <div>
                    <h4 className={`text-base font-semibold ${t.heading}`}>{selectedConv.contactName}</h4>
                    <p className={`text-xs ${t.muted}`}>
                      {selectedConv.contactPhone} · Langue : {selectedConv.language.toUpperCase()}
                      {selectedConv.location ? ` · ${selectedConv.location}` : ''}
                    </p>
                  </div>
                  {selectedConv.estimatedBudgetFcfa > 0 && (
                    <span className="text-sm font-bold text-emerald-400">
                      {formatFcfa(selectedConv.estimatedBudgetFcfa)}
                    </span>
                  )}
                </div>

                {selectedConv.needsHumanAttention && (
                  <div className="rounded-xl bg-amber-500/12 border border-amber-400/30 p-3 flex items-start gap-2 text-xs text-amber-200">
                    <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                    <span>
                      <strong>Escalade recommandée :</strong>{' '}
                      {selectedConv.escalationReason || 'Demande d’intervention humaine'}
                    </span>
                  </div>
                )}

                {selectedConv.qualificationSummary && (
                  <div className={`rounded-xl p-3 text-xs ${t.subSurface} ${t.body}`}>
                    <strong className={t.heading}>Résumé IA :</strong> {selectedConv.qualificationSummary}
                  </div>
                )}

                <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {selectedConv.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.sender === 'client' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                          m.sender === 'client'
                            ? `${t.subSurface} ${t.body}`
                            : m.sender === 'admin'
                              ? 'bg-emerald-600 text-white'
                              : isDark
                                ? 'bg-sky-500/20 border border-sky-400/30 text-sky-100'
                                : 'bg-sky-100 text-sky-950'
                        }`}
                      >
                        <p className="text-[10px] opacity-75 mb-0.5 font-semibold">
                          {m.sender === 'client'
                            ? 'Client'
                            : m.sender === 'admin'
                              ? 'Admin (manuel)'
                              : 'Assistant IA'}
                          {m.deliveryStatus === 'failed' ? ' · Échec Meta' : ''}
                        </p>
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className={`text-xs ${t.muted}`}>
                Sélectionnez une conversation ou envoyez un message direct via Meta Cloud API ci-dessous.
              </div>
            )}

            {/* Manual outbound send */}
            <form onSubmit={handleSendManual} className={`space-y-2.5 pt-3 border-t ${t.divider}`}>
              {(!selectedConv ||
                selectedConv.contactPhone === 'web-widget' ||
                selectedConv.contactPhone === 'simulator') && (
                <input
                  type="tel"
                  value={manualPhone}
                  onChange={(e) => setManualPhone(e.target.value)}
                  placeholder="Numéro WhatsApp international (ex: 221771234567)"
                  className={`w-full rounded-xl px-3.5 py-2 text-xs ${t.input}`}
                />
              )}
              <textarea
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Répondre manuellement sur WhatsApp..."
                className={`w-full rounded-xl px-3.5 py-2 text-xs resize-none ${t.input}`}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                {selectedPhoneDigits.length >= 7 ? (
                  <a
                    href={`https://wa.me/${selectedPhoneDigits}?text=${encodeURIComponent(replyText || 'Bonjour Infotech Pro Sn,')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:underline"
                  >
                    Ouvrir dans WhatsApp Web <ExternalLink size={12} />
                  </a>
                ) : (
                  <span className={`text-[11px] ${t.muted}`}>
                    Envoi API Meta (requiert WHATSAPP_ACCESS_TOKEN)
                  </span>
                )}
                <button
                  type="submit"
                  disabled={sendingReply || !replyText.trim() || !status?.metaConfigured}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-50 ${t.accentBtn}`}
                >
                  {sendingReply ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                  Envoyer via Meta API
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SIMULATOR SUB-TAB */}
      {subTab === 'simulator' && (
        <div className={`rounded-3xl p-5 sm:p-6 space-y-4 ${t.surface}`}>
          <div>
            <h4 className={`text-sm font-semibold ${t.heading}`}>
              Tester la qualification IA réelle (Gemini)
            </h4>
            <p className={`text-xs mt-0.5 ${t.muted}`}>
              Envoie un vrai message au modèle Gemini avec votre grille tarifaire actuelle pour vérifier le devis JSON et la détection d’escalade.
            </p>
          </div>

          <form onSubmit={handleRunSimulator} className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['fr', 'en', 'wo'] as WhatsAppLang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSimLang(code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase ${
                    simLang === code ? t.accentBtn : `${t.subSurface} ${t.body}`
                  }`}
                >
                  {code}
                </button>
              ))}
              {simHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSimHistory([]);
                    setSimResult(null);
                  }}
                  className={`text-xs ml-auto underline ${t.muted}`}
                >
                  Réinitialiser la session test
                </button>
              )}
            </div>
            <textarea
              rows={3}
              value={simInput}
              onChange={(e) => setSimInput(e.target.value)}
              className={`w-full rounded-2xl px-4 py-3 text-sm ${t.input}`}
            />
            <button
              type="submit"
              disabled={simRunning || !simInput.trim()}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50 ${t.accentBtn}`}
            >
              {simRunning ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              Exécuter la qualification Gemini
            </button>
          </form>

          {simResult && (
            <div className={`rounded-2xl p-4 space-y-3 ${t.subSurface}`}>
              {!simResult.ok ? (
                <p className="text-xs text-amber-300">{simResult.error}</p>
              ) : (
                <>
                  <p className={`text-sm whitespace-pre-wrap ${t.heading}`}>{simResult.reply}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-2 border-t border-white/10">
                    <div>
                      <span className={`block text-[10px] uppercase ${t.muted}`}>Langue</span>
                      <span className={`font-semibold ${t.heading}`}>
                        {(simResult.language || 'fr').toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <span className={`block text-[10px] uppercase ${t.muted}`}>Service</span>
                      <span className={`font-semibold ${t.heading}`}>
                        {simResult.detectedService || '—'}
                      </span>
                    </div>
                    <div>
                      <span className={`block text-[10px] uppercase ${t.muted}`}>Zone</span>
                      <span className={`font-semibold ${t.heading}`}>{simResult.location || '—'}</span>
                    </div>
                    <div>
                      <span className={`block text-[10px] uppercase ${t.muted}`}>Estimation</span>
                      <span className="font-bold text-emerald-400">
                        {simResult.estimatedBudgetFcfa
                          ? formatFcfa(simResult.estimatedBudgetFcfa)
                          : 'Sur devis'}
                      </span>
                    </div>
                  </div>
                  {simResult.needsHumanAttention && (
                    <p className="text-xs text-amber-300">
                      ⚠ Escalade activée : {simResult.escalationReason}
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* SETTINGS SUB-TAB */}
      {subTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className={`rounded-3xl p-5 sm:p-6 space-y-4 ${t.surface}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className={`text-sm font-semibold ${t.heading}`}>
                Paramètres WhatsApp IA (Firestore)
              </h4>
              <p className={`text-xs mt-0.5 ${t.muted}`}>
                Sauvegardé dans <code className="font-mono">whatsapp_settings/default</code>.
              </p>
            </div>
            {loadingSettings && <Loader2 size={15} className="animate-spin text-sky-400" />}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className={`flex items-center justify-between rounded-2xl p-3.5 cursor-pointer ${t.subSurface}`}>
              <span className={`text-xs font-semibold ${t.heading}`}>Réponse IA automatique</span>
              <input
                type="checkbox"
                checked={settings.autoReplyEnabled}
                onChange={(e) => setSettings((s) => ({ ...s, autoReplyEnabled: e.target.checked }))}
                className="w-4 h-4 accent-sky-400"
              />
            </label>
            <label className={`flex items-center justify-between rounded-2xl p-3.5 cursor-pointer ${t.subSurface}`}>
              <span className={`text-xs font-semibold ${t.heading}`}>Auto-pré-réservation agenda</span>
              <input
                type="checkbox"
                checked={settings.autoBookCalendar}
                onChange={(e) => setSettings((s) => ({ ...s, autoBookCalendar: e.target.checked }))}
                className="w-4 h-4 accent-sky-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-medium mb-1 ${t.muted}`}>Langues actives</label>
              <input
                type="text"
                value={settings.languagesEnabled}
                onChange={(e) => setSettings((s) => ({ ...s, languagesEnabled: e.target.value }))}
                className={`w-full rounded-xl px-3.5 py-2 text-xs ${t.input}`}
              />
            </div>
            <div>
              <label className={`block text-xs font-medium mb-1 ${t.muted}`}>Horaires d’ouverture</label>
              <input
                type="text"
                value={settings.businessHours}
                onChange={(e) => setSettings((s) => ({ ...s, businessHours: e.target.value }))}
                className={`w-full rounded-xl px-3.5 py-2 text-xs ${t.input}`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs font-medium mb-1 ${t.muted}`}>Message d’accueil</label>
            <textarea
              rows={2}
              value={settings.welcomeMessage}
              onChange={(e) => setSettings((s) => ({ ...s, welcomeMessage: e.target.value }))}
              className={`w-full rounded-xl px-3.5 py-2 text-xs ${t.input}`}
            />
          </div>

          <div>
            <label className={`block text-xs font-medium mb-1 ${t.muted}`}>
              Guide tarifaire transmis à l’IA (FCFA)
            </label>
            <textarea
              rows={3}
              value={settings.pricingGuide}
              onChange={(e) => setSettings((s) => ({ ...s, pricingGuide: e.target.value }))}
              className={`w-full rounded-xl px-3.5 py-2 text-xs ${t.input}`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-medium mb-1 ${t.muted}`}>Rappel RDV (heures avant)</label>
              <input
                type="number"
                min={1}
                max={72}
                value={settings.reminderLeadHours}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, reminderLeadHours: Number(e.target.value) }))
                }
                className={`w-full rounded-xl px-3.5 py-2 text-xs ${t.input}`}
              />
            </div>
            <div>
              <label className={`block text-xs font-medium mb-1 ${t.muted}`}>Relance prospect (heures)</label>
              <input
                type="number"
                min={1}
                max={168}
                value={settings.followUpDelayHours}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, followUpDelayHours: Number(e.target.value) }))
                }
                className={`w-full rounded-xl px-3.5 py-2 text-xs ${t.input}`}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50 ${t.accentBtn}`}
            >
              {savingSettings ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Enregistrer les paramètres
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
