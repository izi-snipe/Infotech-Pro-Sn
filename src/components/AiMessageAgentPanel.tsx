import React, { useState, useEffect, useMemo } from 'react';
import {
  Bot,
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  Send,
  Copy,
  Check,
  AlertTriangle,
  ExternalLink,
  Mail,
  Loader2,
  CalendarCheck2,
  CheckCircle2,
  Video,
  Building2,
  Phone,
  Wrench,
  ShieldCheck,
  X,
} from 'lucide-react';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { auth, db } from '../lib/firebase';
import {
  createWorkspaceCalendarEvent,
  emitAdminNotification,
  sendWorkspaceGmailReply,
  WorkspaceCalendarEvent,
} from '../lib/workspaceAuth';

export interface AgentMessageInput {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  aiReply?: string;
  aiReplySubject?: string;
  appointmentId?: string;
  gmailMessageId?: string;
  gmailThreadId?: string;
}

export interface AgentAppointmentRecord {
  id: string;
  clientName: string;
  clientEmail: string;
  title: string;
  serviceType: string;
  date: string;
  time: string;
  durationMinutes: number;
  meetingType: string;
  location: string;
  notes?: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  sourceMessageId?: string;
  googleEventId?: string;
  googleCalendarLink?: string;
  createdByAi: boolean;
}

export interface AiProposal {
  urgency: string;
  detectedService: string;
  analysisSummary: string;
  suggestedSubject: string;
  replyDraft: string;
  appointment: {
    shouldSchedule: boolean;
    title: string;
    serviceType: string;
    date: string;
    time: string;
    durationMinutes: number;
    meetingType: string;
    location: string;
    notes: string;
  };
}

export type FirestoreOperationType = 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';

export function handleFirestoreError(
  error: unknown,
  operationType: FirestoreOperationType,
  path: string | null
) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface AiMessageAgentPanelProps {
  message: AgentMessageInput;
  existingAppointments: AgentAppointmentRecord[];
  calendarEvents?: WorkspaceCalendarEvent[];
  workspaceToken: string | null;
  onConnectWorkspace: () => Promise<void>;
  isDark: boolean;
  onJumpToAppointments?: () => void;
}

function getNextBusinessDayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().slice(0, 10);
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function AiMessageAgentPanel({
  message,
  existingAppointments,
  calendarEvents = [],
  workspaceToken,
  onConnectWorkspace,
  isDark,
  onJumpToAppointments,
}: AiMessageAgentPanelProps) {
  const [instruction, setInstruction] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sendViaGmail, setSendViaGmail] = useState(true);
  const [syncToCalendar, setSyncToCalendar] = useState(true);
  const [notifyAdminByEmail, setNotifyAdminByEmail] = useState(false);
  const [usedAi, setUsedAi] = useState(false);
  const [showWorkspaceConfirm, setShowWorkspaceConfirm] = useState(false);

  // Proposal state
  const [urgency, setUrgency] = useState<string>('');
  const [detectedService, setDetectedService] = useState<string>('');
  const [analysisSummary, setAnalysisSummary] = useState<string>('');
  const [replySubject, setReplySubject] = useState<string>('');
  const [replyDraft, setReplyDraft] = useState<string>('');

  const [includeAppointment, setIncludeAppointment] = useState<boolean>(true);
  const [aptTitle, setAptTitle] = useState<string>('');
  const [aptService, setAptService] = useState<string>('Support Technique');
  const [aptDate, setAptDate] = useState<string>(getNextBusinessDayIso());
  const [aptTime, setAptTime] = useState<string>('10:00');
  const [aptDuration, setAptDuration] = useState<number>(60);
  const [aptMeetingType, setAptMeetingType] = useState<string>('sur-site');
  const [aptLocation, setAptLocation] = useState<string>('Saly / Petite Côte');
  const [aptNotes, setAptNotes] = useState<string>('');

  const linkedAppointment = useMemo(
    () =>
      existingAppointments.find(
        (a) => a.id === message.appointmentId || a.sourceMessageId === message.id
      ) || null,
    [existingAppointments, message.appointmentId, message.id]
  );

  // Combined slots from Firestore + Google Calendar
  const mergedBusySlots = useMemo(() => {
    const fsSlots = existingAppointments
      .filter((a) => a.status !== 'cancelled' && a.id !== linkedAppointment?.id)
      .map((a) => ({
        date: a.date,
        time: a.time,
        durationMinutes: a.durationMinutes,
        title: a.title,
        status: a.status,
      }));

    const gcSlots = calendarEvents.map((ev) => ({
      date: ev.date,
      time: ev.time,
      durationMinutes: ev.durationMinutes,
      title: `[Google Calendar] ${ev.summary}`,
      status: 'confirmed',
    }));

    return [...fsSlots, ...gcSlots];
  }, [existingAppointments, calendarEvents, linkedAppointment]);

  // Reset form when switching between messages
  useEffect(() => {
    setInstruction('');
    setUrgency('');
    setDetectedService('');
    setAnalysisSummary('');
    setUsedAi(false);
    setShowWorkspaceConfirm(false);
    setReplySubject(message.aiReplySubject || `RE: ${message.subject || 'Votre demande Infotech Pro Sn'}`);
    setReplyDraft(message.aiReply || '');
    setIncludeAppointment(!linkedAppointment);
    setAptTitle(`Rendez-vous — ${message.name}`);
    setAptService(message.subject || 'Conseil & Installation');
    setAptDate(getNextBusinessDayIso());
    setAptTime('10:00');
    setAptDuration(60);
    setAptMeetingType('sur-site');
    setAptLocation('Saly / Petite Côte');
    setAptNotes('');
  }, [message.id, message.aiReply, message.aiReplySubject, message.name, message.subject, linkedAppointment]);

  // Real-time conflict check against BOTH Firestore & Google Calendar
  const conflictingSlot = useMemo(() => {
    if (!includeAppointment || !aptDate || !aptTime) return null;
    const startA = parseMinutes(aptTime);
    if (startA < 0) return null;
    const endA = startA + Number(aptDuration || 60);

    return (
      mergedBusySlots.find((existing) => {
        if (existing.date !== aptDate) return false;
        const startB = parseMinutes(existing.time);
        if (startB < 0) return false;
        const endB = startB + (existing.durationMinutes || 60);
        return startA < endB && endA > startB;
      }) || null
    );
  }, [includeAppointment, aptDate, aptTime, aptDuration, mergedBusySlots]);

  const handleGenerate = async (customInstruction?: string) => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/message-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: {
            id: message.id,
            name: message.name,
            email: message.email,
            subject: message.subject,
            message: message.message,
          },
          existingAppointments: mergedBusySlots,
          instruction: customInstruction !== undefined ? customInstruction : instruction,
          currentDateIso: new Date().toISOString(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de l'analyse IA.");
      }

      const proposal = data as AiProposal;
      setUrgency(proposal.urgency || 'normal');
      setDetectedService(proposal.detectedService || '');
      setAnalysisSummary(proposal.analysisSummary || '');
      setReplySubject(proposal.suggestedSubject || `RE: ${message.subject || 'Votre message'}`);
      setReplyDraft(proposal.replyDraft || '');
      setUsedAi(true);

      if (proposal.appointment && !linkedAppointment) {
        setIncludeAppointment(Boolean(proposal.appointment.shouldSchedule));
        setAptTitle(proposal.appointment.title || `RDV — ${message.name}`);
        setAptService(proposal.appointment.serviceType || proposal.detectedService || 'Consultation IT');
        if (proposal.appointment.date && /^\d{4}-\d{2}-\d{2}$/.test(proposal.appointment.date)) {
          setAptDate(proposal.appointment.date);
        }
        if (proposal.appointment.time && /^\d{2}:\d{2}$/.test(proposal.appointment.time)) {
          setAptTime(proposal.appointment.time);
        }
        setAptDuration(Number(proposal.appointment.durationMinutes) || 60);
        setAptMeetingType(proposal.appointment.meetingType || 'sur-site');
        setAptLocation(proposal.appointment.location || 'Saly / Petite Côte');
        setAptNotes(proposal.appointment.notes || '');
      }

      toast.success('Réponse et créneau vérifié (Calendar + Agenda) générés');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Impossible de joindre l'Agent IA.";
      toast.error(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const willMutateWorkspace = Boolean(
    workspaceToken && (sendViaGmail || (includeAppointment && !linkedAppointment && syncToCalendar))
  );

  const handleRequestSave = () => {
    if (!replyDraft.trim()) {
      toast.error('Veuillez générer ou rédiger une réponse avant d’enregistrer.');
      return;
    }

    if (includeAppointment && !linkedAppointment) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(aptDate) || !/^\d{2}:\d{2}$/.test(aptTime)) {
        toast.error('Format de date ou d’heure invalide.');
        return;
      }
    }

    if (willMutateWorkspace) {
      // Mandatory user confirmation modal before mutating Gmail / Google Calendar
      setShowWorkspaceConfirm(true);
      return;
    }

    void executeSaveReplyAndAppointment();
  };

  const executeSaveReplyAndAppointment = async () => {
    setShowWorkspaceConfirm(false);
    setIsSaving(true);
    try {
      let createdAppointmentId: string | undefined = linkedAppointment?.id;
      let googleEventId: string | undefined;
      let googleCalendarLink: string | undefined;
      let gmailMessageId: string | undefined;
      let gmailThreadId: string | undefined;

      // 1. Create event in Google Calendar if connected & enabled
      if (includeAppointment && !linkedAppointment && workspaceToken && syncToCalendar) {
        const calResult = await createWorkspaceCalendarEvent(workspaceToken, {
          summary: aptTitle.trim() || `RDV — ${message.name}`,
          description: `Client: ${message.name} (${message.email})\nService: ${aptService}\n\n${aptNotes}`.trim(),
          location: aptLocation.trim() || 'Saly / Petite Côte',
          date: aptDate,
          time: aptTime,
          durationMinutes: Math.min(480, Math.max(15, Number(aptDuration) || 60)),
          attendeeEmail: message.email,
        });
        googleEventId = calResult.id;
        googleCalendarLink = calResult.htmlLink || '';
      }

      // 2. Create appointment in Firestore
      if (includeAppointment && !linkedAppointment) {
        const appointmentPayload: Record<string, unknown> = {
          clientName: message.name.slice(0, 160),
          clientEmail: message.email.slice(0, 160),
          title: (aptTitle.trim() || `RDV — ${message.name}`).slice(0, 200),
          serviceType: (aptService.trim() || 'Consultation IT').slice(0, 120),
          date: aptDate,
          time: aptTime,
          durationMinutes: Math.min(480, Math.max(15, Number(aptDuration) || 60)),
          meetingType: (aptMeetingType || 'sur-site').slice(0, 100),
          location: (aptLocation.trim() || 'Saly / Petite Côte').slice(0, 200),
          notes: aptNotes.trim().slice(0, 2000),
          status: googleEventId ? 'confirmed' : 'scheduled',
          sourceMessageId: message.id,
          createdByAi: usedAi,
          createdAt: serverTimestamp(),
        };
        if (googleEventId) {
          appointmentPayload.googleEventId = googleEventId.slice(0, 256);
        }
        if (googleCalendarLink) {
          appointmentPayload.googleCalendarLink = googleCalendarLink.slice(0, 500);
        }

        try {
          const aptRef = await addDoc(collection(db, 'appointments'), appointmentPayload);
          createdAppointmentId = aptRef.id;
        } catch (err) {
          handleFirestoreError(err, 'create', 'appointments');
        }

        await emitAdminNotification({
          type: 'appointment_created',
          title: `Rendez-vous fixé : ${aptTitle.trim() || message.name}`,
          description: `${aptDate} à ${aptTime} (${aptDuration} min) — ${aptLocation}${
            googleEventId ? ' · Synchronisé sur Google Calendar' : ''
          }`,
          relatedId: createdAppointmentId,
          linkUrl: googleCalendarLink,
          accessToken: workspaceToken,
          sendGmailSelfAlert: notifyAdminByEmail,
        });
      }

      // 3. Send reply directly via Gmail API if connected & enabled
      if (workspaceToken && sendViaGmail && message.email) {
        const gmailRes = await sendWorkspaceGmailReply(workspaceToken, {
          to: message.email,
          subject: replySubject.trim() || `RE: ${message.subject}`,
          body: replyDraft.trim(),
          threadId: message.gmailThreadId,
        });
        gmailMessageId = gmailRes.id;
        gmailThreadId = gmailRes.threadId;

        await emitAdminNotification({
          type: 'email_replied',
          title: `E-mail répondu à ${message.name}`,
          description: `Objet : ${replySubject.trim()} · Envoyé via Gmail (${message.email})`,
          relatedId: message.id,
          accessToken: workspaceToken,
          sendGmailSelfAlert: notifyAdminByEmail,
        });
      } else if (message.email) {
        // Fallback / queue mail doc if Gmail token is not connected
        const htmlReply = `
          <div style="font-family:Inter,Arial,sans-serif;color:#0f172a;line-height:1.6;max-width:600px;">
            <p>${escapeHtml(replyDraft.trim()).replace(/\n/g, '<br />')}</p>
            ${
              includeAppointment
                ? `<div style="margin-top:16px;padding:12px 16px;border-radius:10px;background:#f0f9ff;border:1px solid #bae6fd;">
                    <strong>Rendez-vous proposé :</strong><br />
                    ${escapeHtml(aptTitle)} — ${escapeHtml(aptDate)} à ${escapeHtml(aptTime)} (${aptDuration} min)<br />
                    Lieu : ${escapeHtml(aptLocation)}
                  </div>`
                : ''
            }
            <p style="margin-top:20px;font-size:12px;color:#475569;">Infotech Pro Sn · Saly &amp; Mbour · +221 76 695 27 67</p>
          </div>
        `;
        try {
          await addDoc(collection(db, 'mail'), {
            to: message.email.slice(0, 160),
            message: {
              subject: (replySubject.trim() || `RE: ${message.subject}`).slice(0, 300),
              html: htmlReply.slice(0, 20000),
            },
          });
        } catch (err) {
          handleFirestoreError(err, 'create', 'mail');
        }

        await emitAdminNotification({
          type: 'email_replied',
          title: `Réponse enregistrée pour ${message.name}`,
          description: `Objet : ${replySubject.trim()} · Destinataire : ${message.email}`,
          relatedId: message.id,
        });
      }

      // 4. Update message document in Firestore
      const messageUpdatePayload: Record<string, unknown> = {
        aiReply: replyDraft.trim().slice(0, 6000),
        aiReplySubject: replySubject.trim().slice(0, 300),
        aiRepliedAt: serverTimestamp(),
        status: 'contacted',
      };
      if (createdAppointmentId) {
        messageUpdatePayload.appointmentId = createdAppointmentId;
      }
      if (gmailMessageId) {
        messageUpdatePayload.gmailMessageId = gmailMessageId.slice(0, 200);
        messageUpdatePayload.gmailSentAt = serverTimestamp();
      }
      if (gmailThreadId) {
        messageUpdatePayload.gmailThreadId = gmailThreadId.slice(0, 200);
      }

      try {
        await updateDoc(doc(db, 'messages', message.id), messageUpdatePayload);
      } catch (err) {
        handleFirestoreError(err, 'update', `messages/${message.id}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur lors de l'exécution.";
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = async () => {
    if (!replyDraft) return;
    try {
      await navigator.clipboard.writeText(replyDraft);
      setCopied(true);
      toast.success('Réponse copiée');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Impossible de copier dans le presse-papiers');
    }
  };

  const handleConnectClick = async () => {
    setIsConnecting(true);
    try {
      await onConnectWorkspace();
    } finally {
      setIsConnecting(false);
    }
  };

  const surfaceBg = isDark
    ? 'bg-gradient-to-br from-cyan-500/[0.12] via-white/[0.06] to-sky-500/[0.08] border-cyan-400/25'
    : 'bg-gradient-to-br from-cyan-50/90 via-white/85 to-sky-50/90 border-cyan-300/60';
  const innerBox = isDark
    ? 'bg-white/[0.06] border-white/15 text-white'
    : 'bg-white/80 border-slate-200/80 text-slate-900';
  const inputCls = isDark
    ? 'bg-slate-950/50 border-white/15 text-white placeholder:text-slate-400'
    : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400';
  const mutedCls = isDark ? 'text-slate-300/80' : 'text-slate-600';
  const headingCls = isDark ? 'text-white' : 'text-slate-900';

  const urgencyBadgeStyle =
    urgency === 'urgent' || urgency === 'high'
      ? 'bg-rose-500/15 text-rose-500 border-rose-500/30'
      : urgency === 'low'
        ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
        : 'bg-sky-500/15 text-sky-500 border-sky-500/30';

  const mailtoHref = `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(
    replySubject || `RE: ${message.subject || 'Votre message'}`
  )}&body=${encodeURIComponent(replyDraft || '')}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Bonjour ${message.name},\n\n${replyDraft}${
      includeAppointment ? `\n\n📅 Créneau proposé : ${aptDate} à ${aptTime} (${aptLocation})` : ''
    }`
  )}`;

  return (
    <div className={`mt-4 rounded-2xl border p-5 space-y-4 backdrop-blur-xl shadow-sm ${surfaceBg}`}>
      {/* Explicit Confirmation Dialog before mutating Gmail / Google Calendar */}
      {showWorkspaceConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`border rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 ${
              isDark ? 'bg-slate-900 border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-500 flex items-center justify-center shrink-0">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Confirmer les actions Gmail &amp; Calendar</h4>
                  <p className={`text-[11px] ${mutedCls}`}>
                    Vérifiez les opérations à exécuter sur votre compte Google.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowWorkspaceConfirm(false)}
                className={`p-1 rounded-lg ${mutedCls} hover:text-rose-500 cursor-pointer`}
              >
                <X size={16} />
              </button>
            </div>

            <div className={`rounded-xl border p-3.5 space-y-2.5 text-xs ${innerBox}`}>
              {sendViaGmail && (
                <div>
                  <p className="font-bold text-cyan-500 flex items-center gap-1.5">
                    <Mail size={13} />
                    Envoi d’e-mail via Gmail
                  </p>
                  <p className="mt-0.5">
                    Destinataire : <span className="font-semibold">{message.email}</span>
                  </p>
                  <p className={mutedCls}>Objet : {replySubject}</p>
                </div>
              )}

              {includeAppointment && !linkedAppointment && syncToCalendar && (
                <div className={sendViaGmail ? 'pt-2 border-t border-slate-500/15' : ''}>
                  <p className="font-bold text-emerald-500 flex items-center gap-1.5">
                    <CalendarCheck2 size={13} />
                    Création dans Google Calendar (+ invitation)
                  </p>
                  <p className="mt-0.5 font-semibold">{aptTitle}</p>
                  <p className={mutedCls}>
                    {aptDate} à {aptTime} ({aptDuration} min) · {aptLocation}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowWorkspaceConfirm(false)}
                className={`px-4 py-2 text-xs font-semibold rounded-xl border cursor-pointer ${innerBox}`}
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={executeSaveReplyAndAppointment}
                className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 rounded-xl shadow-md cursor-pointer"
              >
                Confirmer et exécuter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-white flex items-center justify-center shadow-md shadow-cyan-500/25 shrink-0">
            <Bot size={18} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className={`text-sm font-bold ${headingCls}`}>
                Agent IA Gmail &amp; Google Calendar
              </h4>
              {workspaceToken ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                  <CheckCircle2 size={10} />
                  Gmail &amp; Calendar connectés
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/30">
                  Workspace hors ligne
                </span>
              )}
              {message.aiReply && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-500 border border-sky-500/30">
                  Déjà répondu
                </span>
              )}
            </div>
            <p className={`text-[11px] ${mutedCls}`}>
              Vérifie vos disponibilités Google Calendar, répond via Gmail et génère une notification.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleGenerate()}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60 text-white text-xs font-semibold shadow-md shadow-blue-500/25 transition-all cursor-pointer whitespace-nowrap"
        >
          {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          <span>{isGenerating ? 'Analyse en cours...' : 'Analyser & Rédiger avec l’IA'}</span>
        </button>
      </div>

      {/* Workspace Connect Prompt if token not yet cached in memory */}
      {!workspaceToken && (
        <div className={`rounded-xl border p-3 flex flex-wrap items-center justify-between gap-3 ${innerBox}`}>
          <p className={`text-xs ${mutedCls}`}>
            Connectez votre compte Google pour lire vos créneaux Google Calendar et envoyer vos réponses directement depuis Gmail.
          </p>
          <button
            type="button"
            onClick={handleConnectClick}
            disabled={isConnecting}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 text-xs font-semibold shadow-xs transition-all cursor-pointer shrink-0"
          >
            <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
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
            <span>{isConnecting ? 'Connexion...' : 'Sign in with Google'}</span>
          </button>
        </div>
      )}

      {/* Linked existing appointment banner */}
      {linkedAppointment && (
        <div className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${innerBox}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <CalendarCheck2 size={18} className="text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <p className={`text-xs font-bold truncate ${headingCls}`}>
                RDV lié : {linkedAppointment.title}
              </p>
              <p className={`text-[11px] ${mutedCls}`}>
                {linkedAppointment.date} à {linkedAppointment.time} · {linkedAppointment.durationMinutes} min ·{' '}
                {linkedAppointment.location}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {linkedAppointment.googleCalendarLink && (
              <a
                href={linkedAppointment.googleCalendarLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500 hover:underline"
              >
                <span>Google Calendar</span>
                <ExternalLink size={12} />
              </a>
            )}
            {onJumpToAppointments && (
              <button
                type="button"
                onClick={onJumpToAppointments}
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-500 hover:text-cyan-400 cursor-pointer"
              >
                <span>Agenda</span>
                <ExternalLink size={12} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Optional admin instruction + quick prompts */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            'Proposer demain matin à Saly',
            'Planifier un appel visio de 30 min',
            'Intervention technique urgente sur site',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setInstruction(preset);
                handleGenerate(preset);
              }}
              disabled={isGenerating}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                isDark
                  ? 'bg-white/[0.06] border-white/15 text-cyan-200 hover:bg-white/[0.12]'
                  : 'bg-white/80 border-cyan-200 text-cyan-800 hover:bg-cyan-50'
              }`}
            >
              + {preset}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Consigne optionnelle pour l’IA (ex: Proposer jeudi 15h pour installation Starlink à Ngaparou)..."
          className={`w-full px-3.5 py-2 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
        />
      </div>

      {/* AI Diagnostics Badges */}
      {(analysisSummary || detectedService || urgency) && (
        <div className={`rounded-xl border p-3 space-y-2 ${innerBox}`}>
          <div className="flex flex-wrap items-center gap-2">
            {urgency && (
              <span
                className={`px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${urgencyBadgeStyle}`}
              >
                Urgence : {urgency}
              </span>
            )}
            {detectedService && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-cyan-500/30 bg-cyan-500/10 text-cyan-500 text-[10px] font-semibold">
                <Wrench size={10} />
                {detectedService}
              </span>
            )}
          </div>
          {analysisSummary && <p className={`text-xs leading-relaxed ${mutedCls}`}>{analysisSummary}</p>}
        </div>
      )}

      {/* Editable Subject & Reply Draft */}
      <div className="space-y-3">
        <div>
          <label className={`block text-[11px] font-semibold mb-1 ${mutedCls}`}>Objet de la réponse</label>
          <input
            type="text"
            value={replySubject}
            onChange={(e) => setReplySubject(e.target.value)}
            className={`w-full px-3.5 py-2 text-xs font-medium rounded-xl border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className={`text-[11px] font-semibold ${mutedCls}`}>
              Réponse proposée au client
            </label>
            {replyDraft && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-500 hover:text-cyan-400 cursor-pointer"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>
            )}
          </div>
          <textarea
            value={replyDraft}
            onChange={(e) => setReplyDraft(e.target.value)}
            rows={5}
            placeholder="Cliquez sur « Analyser & Rédiger avec l’IA » ou saisissez directement votre réponse..."
            className={`w-full px-3.5 py-2.5 text-xs leading-relaxed rounded-xl border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 resize-y ${inputCls}`}
          />
        </div>
      </div>

      {/* Appointment Proposal Section */}
      {!linkedAppointment && (
        <div className={`rounded-xl border p-4 space-y-3 ${innerBox}`}>
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeAppointment}
                onChange={(e) => setIncludeAppointment(e.target.checked)}
                className="w-4 h-4 rounded accent-cyan-500 cursor-pointer"
              />
              <span className={`text-xs font-bold flex items-center gap-1.5 ${headingCls}`}>
                <Calendar size={14} className="text-cyan-500" />
                Planifier ce rendez-vous (Agenda + Google Calendar)
              </span>
            </label>

            {includeAppointment && (
              <span className={`text-[11px] font-semibold tabular-nums ${mutedCls}`}>
                {aptDate} · {aptTime}
              </span>
            )}
          </div>

          {includeAppointment && (
            <div className="space-y-3 pt-1">
              {conflictingSlot && (
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-500 text-[11px] font-medium">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <span>
                    Conflit détecté avec « {conflictingSlot.title} » à {conflictingSlot.time}. Ajustez le créneau.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={`block text-[11px] font-medium mb-1 ${mutedCls}`}>Titre du RDV</label>
                  <input
                    type="text"
                    value={aptTitle}
                    onChange={(e) => setAptTitle(e.target.value)}
                    className={`w-full px-3 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-medium mb-1 ${mutedCls}`}>Service concerné</label>
                  <input
                    type="text"
                    value={aptService}
                    onChange={(e) => setAptService(e.target.value)}
                    className={`w-full px-3 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className={`block text-[11px] font-medium mb-1 ${mutedCls}`}>Date</label>
                  <input
                    type="date"
                    value={aptDate}
                    onChange={(e) => setAptDate(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-medium mb-1 ${mutedCls}`}>Heure</label>
                  <div className="relative">
                    <Clock
                      size={12}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                      type="time"
                      value={aptTime}
                      onChange={(e) => setAptTime(e.target.value)}
                      className={`w-full pl-7 pr-2 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
                    />
                  </div>
                </div>
                <div>
                  <label className={`block text-[11px] font-medium mb-1 ${mutedCls}`}>Durée (min)</label>
                  <select
                    value={aptDuration}
                    onChange={(e) => setAptDuration(Number(e.target.value))}
                    className={`w-full px-2.5 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
                  >
                    <option value={30}>30 min</option>
                    <option value={45}>45 min</option>
                    <option value={60}>1 heure</option>
                    <option value={90}>1h 30</option>
                    <option value={120}>2 heures</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-[11px] font-medium mb-1 ${mutedCls}`}>Format</label>
                  <select
                    value={aptMeetingType}
                    onChange={(e) => setAptMeetingType(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
                  >
                    <option value="sur-site">Sur site (client)</option>
                    <option value="appel-video">Visioconférence</option>
                    <option value="agence-saly">Agence Saly</option>
                    <option value="telephone">Appel téléphonique</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={`flex items-center gap-1 text-[11px] font-medium mb-1 ${mutedCls}`}>
                    {aptMeetingType === 'appel-video' ? (
                      <Video size={11} />
                    ) : aptMeetingType === 'agence-saly' ? (
                      <Building2 size={11} />
                    ) : aptMeetingType === 'telephone' ? (
                      <Phone size={11} />
                    ) : (
                      <MapPin size={11} />
                    )}
                    <span>Lieu / Canal</span>
                  </label>
                  <input
                    type="text"
                    value={aptLocation}
                    onChange={(e) => setAptLocation(e.target.value)}
                    className={`w-full px-3 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-medium mb-1 ${mutedCls}`}>Notes techniques</label>
                  <input
                    type="text"
                    value={aptNotes}
                    onChange={(e) => setAptNotes(e.target.value)}
                    placeholder="Matériel à prévoir, points à vérifier..."
                    className={`w-full px-3 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${inputCls}`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Workspace Dispatch & Notification Options */}
      <div className="space-y-2.5 pt-1">
        {workspaceToken && (
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <label className={`flex items-center gap-2 text-xs cursor-pointer select-none ${mutedCls}`}>
              <input
                type="checkbox"
                checked={sendViaGmail}
                onChange={(e) => setSendViaGmail(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-cyan-500 cursor-pointer"
              />
              <span>Envoyer la réponse via mon Gmail</span>
            </label>

            {includeAppointment && !linkedAppointment && (
              <label className={`flex items-center gap-2 text-xs cursor-pointer select-none ${mutedCls}`}>
                <input
                  type="checkbox"
                  checked={syncToCalendar}
                  onChange={(e) => setSyncToCalendar(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-cyan-500 cursor-pointer"
                />
                <span>Créer dans Google Calendar (+ invitation client)</span>
              </label>
            )}

            <label className={`flex items-center gap-2 text-xs cursor-pointer select-none ${mutedCls}`}>
              <input
                type="checkbox"
                checked={notifyAdminByEmail}
                onChange={(e) => setNotifyAdminByEmail(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-cyan-500 cursor-pointer"
              />
              <span>M’envoyer un récapitulatif par Gmail</span>
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <a
            href={mailtoHref}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
              isDark
                ? 'bg-white/[0.06] border-white/15 text-slate-200 hover:bg-white/[0.12]'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Mail size={13} />
            <span>Client Mail</span>
          </a>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-500 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <ExternalLink size={13} />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleRequestSave}
            disabled={isSaving || !replyDraft.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shadow-md"
          >
            {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            <span>
              {workspaceToken
                ? includeAppointment && !linkedAppointment && syncToCalendar
                  ? 'Envoyer Gmail & Créer RDV Calendar'
                  : 'Envoyer via Gmail & Enregistrer'
                : includeAppointment && !linkedAppointment
                  ? 'Valider réponse & RDV'
                  : 'Enregistrer la réponse'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
