import React, { useEffect, useState } from 'react';
import { CalendarClock, Mail, Save, Send } from 'lucide-react';
import { collection, doc, getDocs, serverTimestamp, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { auth, db } from '../../lib/firebase';
import { sendAdminReplyEmail } from '../../lib/apiUtils';
import { DEFAULT_EMAIL_TEMPLATES, EmailTemplateItem } from '../../lib/contentDefaults';

interface ThemeTokens {
  subSurface: string;
  heading: string;
  body: string;
  muted: string;
  input: string;
  divider: string;
  accentBtn: string;
}

interface AdminCrmActionsProps {
  collectionName: 'quotes' | 'messages';
  itemId: string;
  recipientEmail: string;
  recipientName: string;
  defaultSubject: string;
  trackingCode?: string;
  currentStatus: string;
  followUpDate?: string;
  followUpNote?: string;
  adminLastReply?: string;
  adminLastRepliedAt?: { toDate?: () => Date } | string | null;
  isDark: boolean;
  t: ThemeTokens;
  onStatusSync?: (newStatus: string) => void;
}

function formatReplyTimestamp(val: AdminCrmActionsProps['adminLastRepliedAt']): string {
  if (!val) return '';
  if (typeof val === 'string') {
    const parsed = new Date(val);
    return Number.isNaN(parsed.getTime()) ? '' : parsed.toLocaleString('fr-FR');
  }
  if (typeof val === 'object' && typeof val.toDate === 'function') {
    return val.toDate().toLocaleString('fr-FR');
  }
  return '';
}

export function mapAdminStatusToTracking(status: string): 'new' | 'reviewing' | 'contacted' | 'completed' {
  if (status === 'reviewed' || status === 'reviewing') return 'reviewing';
  if (status === 'contacted') return 'contacted';
  if (status === 'closed' || status === 'completed') return 'completed';
  return 'new';
}

export default function AdminCrmActions({
  collectionName,
  itemId,
  recipientEmail,
  recipientName,
  defaultSubject,
  trackingCode,
  currentStatus,
  followUpDate,
  followUpNote,
  adminLastReply,
  adminLastRepliedAt,
  isDark,
  t,
  onStatusSync,
}: AdminCrmActionsProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replySubject, setReplySubject] = useState(defaultSubject);
  const [replyBody, setReplyBody] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);

  const [reminderDate, setReminderDate] = useState(followUpDate || '');
  const [reminderNote, setReminderNote] = useState(followUpNote || '');
  const [savingReminder, setSavingReminder] = useState(false);
  const [quickTemplates, setQuickTemplates] = useState<Omit<EmailTemplateItem, 'id' | 'updatedAt'>[]>(
    DEFAULT_EMAIL_TEMPLATES
  );

  useEffect(() => {
    let active = true;
    getDocs(collection(db, 'email_templates'))
      .then((snap) => {
        if (!active || snap.empty) return;
        setQuickTemplates(
          snap.docs.map((d) => d.data() as Omit<EmailTemplateItem, 'id' | 'updatedAt'>)
        );
      })
      .catch(() => {
        // fallback to defaults
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setReplySubject(defaultSubject);
    setReplyBody('');
    setFallbackMailto(null);
    setReminderDate(followUpDate || '');
    setReminderNote(followUpNote || '');
  }, [itemId, defaultSubject, followUpDate, followUpNote]);

  const handleSendDirectReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedBody = replyBody.trim();
    const trimmedSubject = replySubject.trim();
    if (!trimmedBody || !trimmedSubject) return;

    const currentUser = auth.currentUser;
    if (!currentUser) {
      toast.error('Session expirée. Veuillez vous reconnecter.');
      return;
    }

    setSendingReply(true);
    setFallbackMailto(null);
    try {
      const idToken = await currentUser.getIdToken();
      const result = await sendAdminReplyEmail({
        idToken,
        to: recipientEmail,
        clientName: recipientName,
        subject: trimmedSubject,
        message: trimmedBody,
        trackingCode,
      });

      const nextStatus = currentStatus === 'closed' ? 'closed' : 'contacted';
      await updateDoc(doc(db, collectionName, itemId), {
        adminLastReply: trimmedBody.slice(0, 2000),
        adminLastRepliedAt: serverTimestamp(),
        status: nextStatus,
      });

      if (collectionName === 'quotes' && trackingCode) {
        try {
          await updateDoc(doc(db, 'quote_tracking', trackingCode), {
            status: mapAdminStatusToTracking(nextStatus),
            publicNote: trimmedBody.slice(0, 600),
            updatedAt: serverTimestamp(),
          });
        } catch (trackErr) {
          console.error('Could not sync publicNote to quote_tracking:', trackErr);
        }
      }

      if (onStatusSync) onStatusSync(nextStatus);

      if (result.delivered) {
        toast.success(`Réponse envoyée par email à ${recipientName}`);
        setReplyBody('');
        setReplyOpen(false);
      } else {
        const mailto = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(trimmedSubject)}&body=${encodeURIComponent(trimmedBody)}`;
        setFallbackMailto(mailto);
        toast(
          result.reason === 'api_unavailable'
            ? 'Réponse enregistrée sur le suivi. Backend /api non actif sur cet hébergement : utilisez le bouton mailto ci-dessous.'
            : result.reason === 'smtp_unconfigured'
              ? 'Réponse enregistrée sur le suivi. SMTP non configuré : utilisez le lien email ci-dessous.'
              : 'Réponse enregistrée sur le suivi, mais le relais email a échoué.'
        );
      }
    } catch (err) {
      console.error('Direct reply error:', err);
      toast.error("Erreur lors de l'envoi de la réponse.");
    } finally {
      setSendingReply(false);
    }
  };

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingReminder(true);
    try {
      await updateDoc(doc(db, collectionName, itemId), {
        followUpDate: reminderDate.trim(),
        followUpNote: reminderNote.trim().slice(0, 500),
      });
      toast.success(reminderDate ? 'Rappel de relance enregistré' : 'Rappel effacé');
    } catch (err) {
      console.error('Save reminder error:', err);
      toast.error("Impossible d'enregistrer le rappel");
    } finally {
      setSavingReminder(false);
    }
  };

  const lastReplyDate = formatReplyTimestamp(adminLastRepliedAt);

  return (
    <div className={`space-y-4 py-5 border-t ${t.divider}`}>
      {/* Direct Email Reply Section */}
      <div className={`rounded-xl border p-4 space-y-3 ${t.subSurface}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mail size={15} className="text-sky-400" />
            <h4 className={`text-xs font-bold uppercase tracking-wider ${t.heading}`}>
              Réponse directe par email
            </h4>
          </div>
          <button
            type="button"
            onClick={() => setReplyOpen((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${t.accentBtn}`}
          >
            {replyOpen ? 'Fermer' : 'Rédiger une réponse'}
          </button>
        </div>

        {adminLastReply && (
          <div
            className={`rounded-lg border p-3 text-xs space-y-1 ${
              isDark
                ? 'bg-sky-500/10 border-sky-400/20 text-slate-200'
                : 'bg-sky-50 border-sky-200 text-slate-700'
            }`}
          >
            <p className={`font-semibold text-[11px] ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
              Dernière réponse {lastReplyDate ? `· ${lastReplyDate}` : ''}
            </p>
            <p className="whitespace-pre-wrap leading-relaxed">{adminLastReply}</p>
          </div>
        )}

        {fallbackMailto && (
          <div className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
            <span className={isDark ? 'text-amber-200' : 'text-amber-800'}>
              Envoi serveur SMTP non configuré : ouvrir dans votre messagerie ?
            </span>
            <a
              href={fallbackMailto}
              className="font-bold underline text-amber-300"
            >
              Ouvrir mailto
            </a>
          </div>
        )}

        {replyOpen && (
          <form onSubmit={handleSendDirectReply} className="space-y-3 pt-1">
            <div className="flex flex-wrap gap-1.5">
              {quickTemplates
                .filter((tpl) => tpl.category !== 'newsletter')
                .slice(0, 4)
                .map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setReplySubject(tpl.subject);
                      setReplyBody(tpl.body);
                    }}
                    className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold cursor-pointer ${t.subSurface} ${t.body}`}
                  >
                    + {tpl.name}
                  </button>
                ))}
            </div>
            <input
              type="text"
              value={replySubject}
              onChange={(e) => setReplySubject(e.target.value)}
              required
              placeholder="Objet de l'email"
              className={`w-full px-3 py-2 text-xs border rounded-lg outline-none focus:ring-2 focus:ring-sky-400/50 ${t.input}`}
            />
            <textarea
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              required
              rows={4}
              placeholder={`Bonjour ${recipientName}, ...`}
              className={`w-full px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-sky-400/50 resize-y ${t.input}`}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-[11px] ${t.muted}`}>
                {trackingCode
                  ? `Cette note sera aussi visible sur le suivi client (${trackingCode}).`
                  : `Destinataire : ${recipientEmail}`}
              </p>
              <button
                type="submit"
                disabled={sendingReply || !replyBody.trim()}
                className={`px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer ${t.accentBtn}`}
              >
                <Send size={13} />
                <span>{sendingReply ? 'Envoi...' : 'Envoyer & enregistrer'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Follow-up Reminder Section */}
      <form onSubmit={handleSaveReminder} className={`rounded-xl border p-4 space-y-3 ${t.subSurface}`}>
        <div className="flex items-center gap-2">
          <CalendarClock size={15} className="text-amber-400" />
          <h4 className={`text-xs font-bold uppercase tracking-wider ${t.heading}`}>
            Rappel de relance commerciale
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2.5">
          <input
            type="date"
            value={reminderDate}
            onChange={(e) => setReminderDate(e.target.value)}
            className={`px-3 py-2 text-xs border rounded-lg outline-none focus:ring-2 focus:ring-sky-400/50 tabular-nums ${t.input}`}
          />
          <input
            type="text"
            value={reminderNote}
            onChange={(e) => setReminderNote(e.target.value)}
            placeholder="Note interne (ex: Relancer après visite technique)"
            className={`px-3 py-2 text-xs border rounded-lg outline-none focus:ring-2 focus:ring-sky-400/50 ${t.input}`}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          {followUpDate ? (
            <button
              type="button"
              onClick={() => {
                setReminderDate('');
                setReminderNote('');
              }}
              className={`text-[11px] underline cursor-pointer ${t.muted}`}
            >
              Effacer le rappel
            </button>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={savingReminder}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer ${t.subSurface} ${t.heading}`}
          >
            <Save size={13} />
            <span>{savingReminder ? 'Sauvegarde...' : 'Enregistrer le rappel'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
