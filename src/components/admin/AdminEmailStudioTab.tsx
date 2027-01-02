import React, { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Download,
  FileText,
  Mail,
  Plus,
  Save,
  Send,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import toast from 'react-hot-toast';
import { auth, db } from '../../lib/firebase';
import { sendNewsletterBroadcast } from '../../lib/apiUtils';
import { DEFAULT_EMAIL_TEMPLATES, EmailTemplateItem } from '../../lib/contentDefaults';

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

interface SubscriberRow {
  id: string;
  email: string;
  name?: string;
  source: string;
  status: 'active' | 'unsubscribed';
  createdAt?: { toDate?: () => Date };
}

export default function AdminEmailStudioTab({ t, isDark }: { t: ThemeTokens; isDark: boolean }) {
  const [subTab, setSubTab] = useState<'composer' | 'subscribers' | 'templates'>('composer');
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [templates, setTemplates] = useState<EmailTemplateItem[]>([]);

  // Composer state
  const [campaignSubject, setCampaignSubject] = useState('');
  const [campaignBody, setCampaignBody] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Réserver un audit gratuit');
  const [ctaUrl, setCtaUrl] = useState('https://infotechpro.sn/rendez-vous');
  const [sending, setSending] = useState(false);
  const [broadcastFallback, setBroadcastFallback] = useState<'api_unavailable' | 'smtp_unconfigured' | null>(null);

  // Subscriber add form
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');

  // Template editor state
  const [editingTplId, setEditingTplId] = useState<string | null>(null);
  const [tplName, setTplName] = useState('');
  const [tplCategory, setTplCategory] = useState<EmailTemplateItem['category']>('reply');
  const [tplSubject, setTplSubject] = useState('');
  const [tplBody, setTplBody] = useState('');
  const [savingTpl, setSavingTpl] = useState(false);

  useEffect(() => {
    const unsubSubs = onSnapshot(
      query(collection(db, 'newsletter_subscribers'), orderBy('createdAt', 'desc')),
      (snap) => {
        setSubscribers(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SubscriberRow, 'id'>) }))
        );
      },
      (err) => console.error('Subscribers listener error:', err)
    );
    const unsubTpls = onSnapshot(
      query(collection(db, 'email_templates'), orderBy('updatedAt', 'desc')),
      (snap) => {
        setTemplates(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EmailTemplateItem, 'id'>) }))
        );
      },
      (err) => console.error('Templates listener error:', err)
    );
    return () => {
      unsubSubs();
      unsubTpls();
    };
  }, []);

  const activeSubscribers = useMemo(
    () => subscribers.filter((s) => s.status === 'active'),
    [subscribers]
  );

  const handleApplyTemplate = (tpl: EmailTemplateItem) => {
    setCampaignSubject(tpl.subject);
    setCampaignBody(tpl.body);
    toast.success(`Modèle « ${tpl.name} » chargé`);
  };

  const handleSendCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeSubscribers.length === 0) {
      toast.error('Ajoutez au moins un abonné actif avant d’envoyer.');
      return;
    }
    if (!campaignSubject.trim() || !campaignBody.trim()) {
      toast.error('Objet et contenu requis.');
      return;
    }
    const user = auth.currentUser;
    if (!user) {
      toast.error('Session expirée. Veuillez vous reconnecter.');
      return;
    }

    setSending(true);
    setBroadcastFallback(null);
    try {
      const idToken = await user.getIdToken();
      const result = await sendNewsletterBroadcast({
        idToken,
        recipients: activeSubscribers.map((s) => s.email),
        subject: campaignSubject.trim(),
        body: campaignBody.trim(),
        ctaLabel: ctaLabel.trim() || undefined,
        ctaUrl: ctaUrl.trim() || undefined,
      });

      if (result.sent > 0) {
        toast.success(
          `Campagne envoyée : ${result.sent}/${result.total} livré(s)${
            result.failed > 0 ? ` (${result.failed} échec(s))` : ''
          }`
        );
      } else if (result.reason === 'api_unavailable') {
        setBroadcastFallback('api_unavailable');
        toast.error(
          'Backend /api non actif sur cet hébergement. Utilisez l’envoi via messagerie (Cci) ci-dessous ou l’URL Cloud Run.'
        );
      } else if (result.reason === 'smtp_unconfigured') {
        setBroadcastFallback('smtp_unconfigured');
        toast.error('SMTP/Resend non configuré sur le serveur. Utilisez l’envoi via messagerie (Cci) ci-dessous.');
      } else {
        toast.error(result.error || 'Échec de la diffusion.');
      }
    } finally {
      setSending(false);
    }
  };

  const handleCopyRecipients = async () => {
    const list = activeSubscribers.map((s) => s.email).join(', ');
    try {
      await navigator.clipboard.writeText(list);
      toast.success('Liste des destinataires copiée');
    } catch {
      toast.error('Impossible de copier automatiquement');
    }
  };

  const buildBccMailtoHref = () => {
    const bcc = activeSubscribers.map((s) => s.email).join(',');
    const bodyWithCta = [
      campaignBody.trim(),
      ctaLabel.trim() && ctaUrl.trim() ? `\n${ctaLabel.trim()}: ${ctaUrl.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `mailto:?bcc=${encodeURIComponent(bcc)}&subject=${encodeURIComponent(
      campaignSubject.trim()
    )}&body=${encodeURIComponent(bodyWithCta)}`;
  };

  const handleAddSubscriber = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error('Adresse e-mail invalide.');
      return;
    }
    if (subscribers.some((s) => s.email.toLowerCase() === cleanEmail)) {
      toast.error('Cet e-mail est déjà dans la liste.');
      return;
    }
    try {
      await addDoc(collection(db, 'newsletter_subscribers'), {
        email: cleanEmail.slice(0, 180),
        name: newName.trim().slice(0, 120),
        source: 'admin',
        status: 'active',
        createdAt: serverTimestamp(),
      });
      setNewEmail('');
      setNewName('');
      toast.success('Abonné ajouté');
    } catch {
      toast.error('Impossible d’ajouter cet abonné');
    }
  };

  const handleExportCsv = () => {
    const csvCell = (val: string) => {
      const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = [
      ['Email', 'Nom', 'Source', 'Statut'].join(','),
      ...subscribers.map((s) =>
        [csvCell(s.email), csvCell(s.name || ''), csvCell(s.source), csvCell(s.status)].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abonnes-infotech-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplSubject.trim() || !tplBody.trim()) {
      toast.error('Nom, objet et corps requis.');
      return;
    }
    setSavingTpl(true);
    try {
      const payload = {
        name: tplName.trim().slice(0, 120),
        category: tplCategory,
        subject: tplSubject.trim().slice(0, 240),
        body: tplBody.trim().slice(0, 12000),
        updatedAt: serverTimestamp(),
      };
      if (editingTplId) {
        await updateDoc(doc(db, 'email_templates', editingTplId), payload);
        toast.success('Modèle mis à jour');
      } else {
        await addDoc(collection(db, 'email_templates',), payload);
        toast.success('Modèle créé');
      }
      setEditingTplId(null);
      setTplName('');
      setTplSubject('');
      setTplBody('');
    } catch {
      toast.error('Impossible d’enregistrer le modèle');
    } finally {
      setSavingTpl(false);
    }
  };

  const handleSeedTemplates = async () => {
    try {
      for (const tpl of DEFAULT_EMAIL_TEMPLATES) {
        await addDoc(collection(db, 'email_templates'), {
          ...tpl,
          updatedAt: serverTimestamp(),
        });
      }
      toast.success('4 modèles prêts à l’emploi importés');
    } catch {
      toast.error('Erreur lors de l’importation');
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${t.surface}`}>
        <div>
          <h2 className={`text-lg font-extrabold flex items-center gap-2 ${t.heading}`}>
            <Mail size={18} className="text-sky-400" />
            Newsletter & Modèles d’emails
          </h2>
          <p className={`text-xs mt-0.5 ${t.muted}`}>
            {activeSubscribers.length} abonné(s) actif(s) · {templates.length} modèle(s) enregistré(s)
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'composer', label: 'Composer', icon: Send },
            { id: 'subscribers', label: `Abonnés (${subscribers.length})`, icon: Users },
            { id: 'templates', label: `Modèles (${templates.length})`, icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id as 'composer' | 'subscribers' | 'templates')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  subTab === item.id
                    ? isDark
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-slate-900 text-white'
                    : `${t.subSurface} ${t.body}`
                }`}
              >
                <Icon size={13} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Composer */}
      {subTab === 'composer' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSendCampaign} className={`xl:col-span-8 rounded-2xl border p-6 space-y-4 ${t.surface}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className={`text-sm font-extrabold uppercase tracking-wider ${t.heading}`}>
                Nouvelle campagne
              </h3>
              <span className={`text-xs font-semibold ${t.muted}`}>
                Destinataires actifs : <strong className="text-sky-400">{activeSubscribers.length}</strong> (max 100/envoi)
              </span>
            </div>

            {templates.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className={`px-3 py-1.5 rounded-full border text-[11px] font-semibold cursor-pointer ${t.subSurface} ${t.body}`}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>
            )}

            <input
              type="text"
              required
              value={campaignSubject}
              onChange={(e) => setCampaignSubject(e.target.value)}
              placeholder="Objet de la newsletter *"
              className={`w-full px-3.5 py-2.5 text-sm rounded-lg border outline-none ${t.input}`}
            />

            <textarea
              rows={9}
              required
              value={campaignBody}
              onChange={(e) => setCampaignBody(e.target.value)}
              placeholder="Rédigez votre message ou chargez un modèle..."
              className={`w-full px-3.5 py-3 text-sm rounded-lg border outline-none resize-y ${t.input}`}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Texte du bouton CTA (optionnel)"
                className={`px-3 py-2 text-xs rounded-lg border outline-none ${t.input}`}
              />
              <input
                type="url"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="https://..."
                className={`px-3 py-2 text-xs rounded-lg border outline-none ${t.input}`}
              />
            </div>

            {broadcastFallback && (
              <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 space-y-3 text-xs">
                <p className={isDark ? 'text-amber-200 font-medium' : 'text-amber-900 font-medium'}>
                  {broadcastFallback === 'api_unavailable'
                    ? "L'envoi direct serveur (/api/*) n'est pas disponible sur cet hébergement statique. Utilisez l'URL Cloud Run complète ou envoyez immédiatement depuis votre messagerie :"
                    : 'SMTP/Resend non configuré sur le serveur. Vous pouvez envoyer immédiatement depuis votre messagerie :'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildBccMailtoHref()}
                    className="px-3.5 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold inline-flex items-center gap-1.5"
                  >
                    <Mail size={13} />
                    Ouvrir en Cci (BCC)
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyRecipients}
                    className={`px-3.5 py-2 rounded-lg border font-semibold inline-flex items-center gap-1.5 cursor-pointer ${t.subSurface} ${t.heading}`}
                  >
                    <Copy size={13} />
                    Copier les e-mails
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={sending || activeSubscribers.length === 0}
                className={`px-5 py-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 ${t.accentBtn}`}
              >
                <Send size={14} />
                {sending
                  ? 'Diffusion en cours...'
                  : `Envoyer à ${activeSubscribers.length} abonné(s)`}
              </button>
            </div>
          </form>

          {/* Live Preview */}
          <div className={`xl:col-span-4 rounded-2xl border p-5 space-y-3 ${t.surface}`}>
            <p className={`text-[11px] font-bold uppercase tracking-wider ${t.muted}`}>
              Aperçu email
            </p>
            <div className="rounded-xl overflow-hidden border border-sky-400/20 bg-[#071226] text-slate-200">
              <div className="bg-gradient-to-br from-[#0b2244] to-[#0d3a66] p-4 border-b border-sky-400/20">
                <p className="text-[10px] uppercase tracking-widest text-sky-300 font-bold">
                  Infotech Pro Sn · Newsletter
                </p>
                <p className="text-sm font-bold text-white mt-1">
                  {campaignSubject || 'Objet de votre campagne'}
                </p>
              </div>
              <div className="p-4 space-y-3 text-xs leading-relaxed">
                <p className="whitespace-pre-wrap text-slate-200">
                  {campaignBody || 'Votre contenu apparaîtra ici en toute sécurité (HTML échappé).'}
                </p>
                {ctaLabel && ctaUrl && (
                  <span className="inline-block px-4 py-2 rounded-full bg-sky-400 text-slate-950 font-bold text-[11px]">
                    {ctaLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subscribers */}
      {subTab === 'subscribers' && (
        <div className="space-y-4">
          <form onSubmit={handleAddSubscriber} className={`rounded-2xl border p-4 flex flex-wrap gap-2.5 items-center ${t.surface}`}>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Ajouter un e-mail *"
              className={`flex-1 min-w-[200px] px-3 py-2 text-xs rounded-lg border outline-none ${t.input}`}
            />
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nom (optionnel)"
              className={`w-44 px-3 py-2 text-xs rounded-lg border outline-none ${t.input}`}
            />
            <button
              type="submit"
              className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${t.accentBtn}`}
            >
              <Plus size={13} /> Ajouter
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${t.subSurface} ${t.heading}`}
            >
              <Download size={13} /> CSV
            </button>
          </form>

          <div className={`rounded-2xl border overflow-hidden ${t.surface}`}>
            {subscribers.length === 0 ? (
              <p className={`p-8 text-center text-xs ${t.muted}`}>
                Aucun abonné enregistré pour le moment. Les inscriptions du pied de page arriveront ici automatiquement.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className={`border-b ${t.divider} ${t.muted}`}>
                    <tr>
                      <th className="text-left p-3.5">Email</th>
                      <th className="text-left p-3.5">Nom</th>
                      <th className="text-left p-3.5">Source</th>
                      <th className="text-left p-3.5">Statut</th>
                      <th className="text-right p-3.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscribers.map((sub) => (
                      <tr key={sub.id} className={`border-b last:border-b-0 ${t.divider}`}>
                        <td className={`p-3.5 font-semibold ${t.heading}`}>{sub.email}</td>
                        <td className={`p-3.5 ${t.body}`}>{sub.name || '—'}</td>
                        <td className={`p-3.5 ${t.muted}`}>{sub.source}</td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await updateDoc(doc(db, 'newsletter_subscribers', sub.id), {
                                status: sub.status === 'active' ? 'unsubscribed' : 'active',
                              });
                            }}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                              sub.status === 'active'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-slate-500/20 text-slate-300'
                            }`}
                          >
                            {sub.status === 'active' ? 'Actif' : 'Désinscrit'}
                          </button>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteDoc(doc(db, 'newsletter_subscribers', sub.id));
                              toast.success('Abonné supprimé');
                            }}
                            className="p-1.5 rounded-md text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Templates */}
      {subTab === 'templates' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 space-y-3">
            {templates.length === 0 && (
              <div className={`rounded-2xl border p-6 text-center space-y-3 ${t.surface}`}>
                <p className={`text-xs ${t.muted}`}>
                  Importez 4 modèles professionnels (devis, relance, audit, newsletter).
                </p>
                <button
                  type="button"
                  onClick={handleSeedTemplates}
                  className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${t.subSurface} ${t.heading}`}
                >
                  <Sparkles size={13} className="text-sky-400" />
                  Importer les modèles par défaut
                </button>
              </div>
            )}

            {templates.map((tpl) => (
              <div key={tpl.id} className={`rounded-xl border p-4 space-y-2 ${t.surface}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={`text-sm font-bold ${t.heading}`}>{tpl.name}</p>
                    <p className={`text-[11px] uppercase tracking-wider text-sky-400 font-semibold`}>
                      {tpl.category}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTplId(tpl.id);
                        setTplName(tpl.name);
                        setTplCategory(tpl.category);
                        setTplSubject(tpl.subject);
                        setTplBody(tpl.body);
                      }}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${t.subSurface} ${t.body}`}
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDoc(doc(db, 'email_templates', tpl.id));
                        toast.success('Modèle supprimé');
                      }}
                      className="p-1.5 rounded-md text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <p className={`text-xs truncate ${t.muted}`}>{tpl.subject}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSaveTemplate} className={`xl:col-span-7 rounded-2xl border p-6 space-y-3.5 ${t.surface}`}>
            <h3 className={`text-sm font-extrabold uppercase tracking-wider ${t.heading}`}>
              {editingTplId ? 'Modifier le modèle' : 'Créer un modèle réutilisable'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="Nom interne (ex: Relance Starlink) *"
                className={`px-3 py-2 text-xs rounded-lg border outline-none ${t.input}`}
              />
              <select
                value={tplCategory}
                onChange={(e) => setTplCategory(e.target.value as EmailTemplateItem['category'])}
                className={`px-3 py-2 text-xs rounded-lg border outline-none ${t.input}`}
              >
                <option value="reply">Réponse client</option>
                <option value="quote">Devis</option>
                <option value="appointment">Rendez-vous</option>
                <option value="newsletter">Newsletter</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={tplSubject}
              onChange={(e) => setTplSubject(e.target.value)}
              placeholder="Objet par défaut *"
              className={`w-full px-3 py-2 text-xs rounded-lg border outline-none ${t.input}`}
            />
            <textarea
              rows={7}
              required
              value={tplBody}
              onChange={(e) => setTplBody(e.target.value)}
              placeholder="Texte du modèle *"
              className={`w-full px-3 py-2.5 text-xs rounded-lg border outline-none resize-y ${t.input}`}
            />
            <div className="flex justify-end gap-2">
              {editingTplId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTplId(null);
                    setTplName('');
                    setTplSubject('');
                    setTplBody('');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs border cursor-pointer ${t.subSurface} ${t.body}`}
                >
                  Annuler
                </button>
              )}
              <button
                type="submit"
                disabled={savingTpl}
                className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${t.accentBtn}`}
              >
                <Save size={13} />
                {savingTpl ? 'Enregistrement...' : 'Enregistrer le modèle'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
