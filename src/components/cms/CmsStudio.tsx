import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';
import {
  ChevronDown,
  Eye,
  ExternalLink,
  FileEdit,
  Globe,
  History,
  Layers,
  RotateCcw,
  Save,
  Send,
  X,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import {
  CMS_MODULES,
  CmsModuleSlug,
  CmsSeoData,
} from '../../lib/cmsConfig';
import CmsMediaPicker from './CmsMediaPicker';
import CmsDynamicBlocksEditor from './CmsDynamicBlocksEditor';
import CmsPreviewPane from './CmsPreviewPane';

interface ThemeTokens {
  card: string;
  subSurface: string;
  heading: string;
  body: string;
  muted: string;
  input: string;
  divider: string;
  pillHover: string;
  accentBtn: string;
}

interface CmsRevisionItem {
  id: string;
  slug: string;
  content: string;
  seo?: Partial<CmsSeoData>;
  note?: string;
  action: 'publish' | 'restore' | 'snapshot';
  authorEmail: string;
  createdAt?: { toDate?: () => Date };
}

interface CmsStudioProps {
  selectedPage: CmsModuleSlug;
  onSelectPage: (slug: CmsModuleSlug) => void;
  userEmail: string;
  isDark: boolean;
  t: ThemeTokens;
}

const EMPTY_SEO: CmsSeoData = {
  title: '',
  description: '',
  keywords: '',
  ogImage: '',
};

export default function CmsStudio({
  selectedPage,
  onSelectPage,
  userEmail,
  isDark,
  t,
}: CmsStudioProps) {
  const mod = CMS_MODULES[selectedPage];
  const defaultSeo = mod.defaultSeo || EMPTY_SEO;

  const [publishedData, setPublishedData] = useState<Record<string, string>>(mod.defaultContent);
  const [publishedSeo, setPublishedSeo] = useState<CmsSeoData>(defaultSeo);

  const [draftData, setDraftData] = useState<Record<string, string>>(mod.defaultContent);
  const [draftSeo, setDraftSeo] = useState<CmsSeoData>(defaultSeo);

  const [savedDraftData, setSavedDraftData] = useState<Record<string, string> | null>(null);
  const [savedDraftSeo, setSavedDraftSeo] = useState<CmsSeoData | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const [editorMode, setEditorMode] = useState<'content' | 'seo'>('content');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [previewSource, setPreviewSource] = useState<'draft' | 'published'>('draft');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [historyOpen, setHistoryOpen] = useState(false);
  const [revisions, setRevisions] = useState<CmsRevisionItem[]>([]);

  useEffect(() => {
    const firstSectionId = mod.sections[0]?.id;
    setOpenSections(firstSectionId ? { [firstSectionId]: true } : {});
    setEditorMode('content');
    setPreviewSource('draft');
  }, [selectedPage, mod.sections]);

  useEffect(() => {
    setIsLoading(true);
    let pubLoaded = false;
    let draftLoaded = false;

    const markSettled = () => {
      if (pubLoaded && draftLoaded) setIsLoading(false);
    };

    const unsubPub = onSnapshot(
      doc(db, 'pages', selectedPage),
      (snap) => {
        let nextData = mod.defaultContent;
        let nextSeo = mod.defaultSeo || EMPTY_SEO;

        if (snap.exists()) {
          const docData = snap.data();
          if (docData.content && typeof docData.content === 'string') {
            try {
              nextData = { ...mod.defaultContent, ...JSON.parse(docData.content) };
            } catch {
              nextData = mod.defaultContent;
            }
          }
          if (docData.seo && typeof docData.seo === 'object') {
            nextSeo = {
              ...(mod.defaultSeo || EMPTY_SEO),
              ...(docData.seo as Partial<CmsSeoData>),
            };
          }
        }

        setPublishedData(nextData);
        setPublishedSeo(nextSeo);
        if (!pubLoaded) {
          pubLoaded = true;
          if (!savedDraftData) {
            setDraftData(nextData);
            setDraftSeo(nextSeo);
          }
          markSettled();
        }
      },
      (err) => {
        console.error('CMS load published error:', err);
        pubLoaded = true;
        markSettled();
        if ((err as { code?: string })?.code === 'permission-denied') {
          toast.error('Permissions Firestore insuffisantes pour lire cette page.');
        }
      }
    );

    const unsubDraft = onSnapshot(
      doc(db, 'pages', selectedPage, 'drafts', 'current'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          let parsedDraft = mod.defaultContent;
          if (d.content && typeof d.content === 'string') {
            try {
              parsedDraft = { ...mod.defaultContent, ...JSON.parse(d.content) };
            } catch {
              parsedDraft = mod.defaultContent;
            }
          }
          const parsedSeo: CmsSeoData = {
            ...(mod.defaultSeo || EMPTY_SEO),
            ...((d.seo as Partial<CmsSeoData>) || {}),
          };
          setSavedDraftData(parsedDraft);
          setSavedDraftSeo(parsedSeo);
          if (!draftLoaded) {
            setDraftData(parsedDraft);
            setDraftSeo(parsedSeo);
          }
        } else {
          setSavedDraftData(null);
          setSavedDraftSeo(null);
        }
        draftLoaded = true;
        markSettled();
      },
      (err) => {
        console.error('CMS load draft error:', err);
        draftLoaded = true;
        markSettled();
      }
    );

    const revQuery = query(
      collection(db, 'pages', selectedPage, 'revisions'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsubRev = onSnapshot(
      revQuery,
      (snap) => {
        setRevisions(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CmsRevisionItem, 'id'>) }))
        );
      },
      (err) => {
        console.error('CMS revisions error:', err);
      }
    );

    return () => {
      unsubPub();
      unsubDraft();
      unsubRev();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPage]);

  const hasLocalUnsavedEdits = useMemo(() => {
    const baselineData = savedDraftData || publishedData;
    const baselineSeo = savedDraftSeo || publishedSeo;
    return (
      JSON.stringify(draftData) !== JSON.stringify(baselineData) ||
      JSON.stringify(draftSeo) !== JSON.stringify(baselineSeo)
    );
  }, [draftData, draftSeo, savedDraftData, savedDraftSeo, publishedData, publishedSeo]);

  const hasUnpublishedChanges = useMemo(() => {
    return (
      JSON.stringify(draftData) !== JSON.stringify(publishedData) ||
      JSON.stringify(draftSeo) !== JSON.stringify(publishedSeo)
    );
  }, [draftData, draftSeo, publishedData, publishedSeo]);

  const handleFieldChange = (key: string, value: string) => {
    setDraftData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSeoChange = (key: keyof CmsSeoData, value: string) => {
    setDraftSeo((prev) => ({ ...prev, [key]: value }));
  };

  const saveDraft = async () => {
    setIsSavingDraft(true);
    try {
      const payload: Record<string, unknown> = {
        slug: selectedPage,
        content: JSON.stringify(draftData),
        authorEmail: userEmail.slice(0, 160),
        updatedAt: serverTimestamp(),
      };
      if (mod.supportsSeo) {
        payload.seo = {
          title: draftSeo.title.slice(0, 160),
          description: draftSeo.description.slice(0, 320),
          keywords: draftSeo.keywords.slice(0, 1000),
          ogImage: draftSeo.ogImage.slice(0, 500),
        };
      }
      await setDoc(doc(db, 'pages', selectedPage, 'drafts', 'current'), payload);
      setSavedDraftData(draftData);
      setSavedDraftSeo(draftSeo);
      toast.success('Brouillon enregistré en toute sécurité');
    } catch (err) {
      console.error('Save draft error:', err);
      toast.error("Impossible d'enregistrer le brouillon");
    } finally {
      setIsSavingDraft(false);
    }
  };

  const publishPage = async (action: 'publish' | 'restore' = 'publish', note?: string) => {
    setIsPublishing(true);
    try {
      const contentStr = JSON.stringify(draftData);
      const seoPayload = mod.supportsSeo
        ? {
            title: draftSeo.title.slice(0, 160),
            description: draftSeo.description.slice(0, 320),
            keywords: draftSeo.keywords.slice(0, 1000),
            ogImage: draftSeo.ogImage.slice(0, 500),
          }
        : undefined;

      const pagePayload: Record<string, unknown> = {
        title: mod.title,
        slug: selectedPage,
        content: contentStr,
        updatedAt: serverTimestamp(),
      };
      if (seoPayload) pagePayload.seo = seoPayload;

      await setDoc(doc(db, 'pages', selectedPage), pagePayload);

      const revisionPayload: Record<string, unknown> = {
        slug: selectedPage,
        content: contentStr,
        action,
        note: (note || (action === 'restore' ? 'Restauration depuis historique' : 'Publication directe')).slice(0, 240),
        authorEmail: (userEmail || 'infotechprosn@gmail.com').slice(0, 160),
        createdAt: serverTimestamp(),
      };
      if (seoPayload) revisionPayload.seo = seoPayload;

      await addDoc(collection(db, 'pages', selectedPage, 'revisions'), revisionPayload);

      // Keep draft aligned with newly published state
      const draftSyncPayload: Record<string, unknown> = {
        slug: selectedPage,
        content: contentStr,
        authorEmail: userEmail.slice(0, 160),
        updatedAt: serverTimestamp(),
      };
      if (seoPayload) draftSyncPayload.seo = seoPayload;
      await setDoc(doc(db, 'pages', selectedPage, 'drafts', 'current'), draftSyncPayload);

      setPublishedData(draftData);
      setPublishedSeo(draftSeo);
      setSavedDraftData(draftData);
      setSavedDraftSeo(draftSeo);
      toast.success('Page publiée et version archivée');
    } catch (err) {
      console.error('Publish error:', err);
      toast.error('Erreur lors de la publication');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleRestoreRevision = async (rev: CmsRevisionItem) => {
    try {
      const restoredData = { ...mod.defaultContent, ...JSON.parse(rev.content || '{}') };
      const restoredSeo: CmsSeoData = {
        ...(mod.defaultSeo || EMPTY_SEO),
        ...(rev.seo || {}),
      };
      setDraftData(restoredData);
      setDraftSeo(restoredSeo);
      setHistoryOpen(false);
      toast.success('Version chargée dans le brouillon. Cliquez sur Publier pour la mettre en ligne.');
    } catch {
      toast.error('Impossible de lire cette version archivée.');
    }
  };

  const resetToDefaults = () => {
    setDraftData(mod.defaultContent);
    setDraftSeo(mod.defaultSeo || EMPTY_SEO);
    toast('Valeurs par défaut chargées dans le brouillon');
  };

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  const titleLen = draftSeo.title.trim().length;
  const descLen = draftSeo.description.trim().length;

  return (
    <motion.div
      key="tab-pages"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-[1440px] space-y-5"
    >
      {/* Top Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
            <span className={`font-semibold ${t.heading}`}>{mod.title}</span>
            <span className={t.muted} aria-hidden="true">·</span>
            <span className={`font-mono tabular-nums ${t.muted}`}>{mod.route}</span>
            <span className={t.muted} aria-hidden="true">·</span>
            <span
              className={`font-medium ${
                hasLocalUnsavedEdits
                  ? 'text-amber-500'
                  : hasUnpublishedChanges
                    ? 'text-sky-500'
                    : 'text-emerald-500'
              }`}
            >
              {hasLocalUnsavedEdits
                ? 'Modifications non enregistrées'
                : hasUnpublishedChanges
                  ? 'Brouillon en attente de publication'
                  : 'Version en ligne à jour'}
            </span>
          </div>
          <p className={`text-xs ${t.muted}`}>{mod.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${t.subSurface} ${t.heading}`}
          >
            <History size={14} />
            <span className="tabular-nums">Historique ({revisions.length})</span>
          </button>

          <Link
            to={mod.route}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors flex items-center gap-1.5 whitespace-nowrap ${t.subSurface} ${t.heading}`}
          >
            <ExternalLink size={14} />
            <span>Voir le site</span>
          </Link>

          <button
            type="button"
            onClick={resetToDefaults}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${t.subSurface} ${t.muted} ${t.pillHover}`}
          >
            <RotateCcw size={14} />
            <span>Par défaut</span>
          </button>

          <button
            type="button"
            onClick={saveDraft}
            disabled={isSavingDraft || isLoading}
            className={`px-3.5 py-2 text-xs font-semibold disabled:opacity-50 rounded-xl border transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${t.subSurface} ${t.heading}`}
          >
            <Save size={14} />
            <span>{isSavingDraft ? 'Enregistrement...' : 'Enregistrer brouillon'}</span>
          </button>

          <button
            type="button"
            onClick={() => publishPage('publish')}
            disabled={isPublishing || isLoading}
            className={`px-4 py-2 text-xs disabled:opacity-50 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${t.accentBtn}`}
          >
            <Send size={14} />
            <span>{isPublishing ? 'Publication...' : 'Publier'}</span>
          </button>
        </div>
      </div>

      {/* Horizontal Module Selector Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(Object.keys(CMS_MODULES) as CmsModuleSlug[]).map((slug) => {
          const item = CMS_MODULES[slug];
          const isActive = selectedPage === slug;
          return (
            <button
              key={slug}
              type="button"
              onClick={() => onSelectPage(slug)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? isDark
                    ? 'bg-white text-slate-950 border-white shadow-sm'
                    : 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : `${t.subSurface} ${t.body} ${t.pillHover}`
              }`}
            >
              {item.shortTitle}
            </button>
          );
        })}
      </div>

      {/* Mobile Pane Switcher */}
      <div className="flex xl:hidden items-center gap-1 p-1 rounded-xl border border-slate-200/60 dark:border-white/12">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'editor'
              ? isDark
                ? 'bg-white text-slate-950'
                : 'bg-slate-900 text-white'
              : t.muted
          }`}
        >
          <FileEdit size={14} />
          <span>Éditeur</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'preview'
              ? isDark
                ? 'bg-white text-slate-950'
                : 'bg-slate-900 text-white'
              : t.muted
          }`}
        >
          <Eye size={14} />
          <span>Aperçu en direct</span>
        </button>
      </div>

      {/* Split-Screen Workspace: Left Editor + Right Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT PANE: Structured Editor */}
        <div
          className={`xl:col-span-6 border rounded-2xl overflow-hidden ${t.card} ${
            mobilePane === 'preview' ? 'hidden xl:block' : 'block'
          }`}
        >
          {mod.supportsSeo && (
            <div className={`px-5 py-3 border-b flex items-center gap-2 ${t.divider}`}>
              <button
                type="button"
                onClick={() => setEditorMode('content')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  editorMode === 'content'
                    ? isDark
                      ? 'bg-white text-slate-950'
                      : 'bg-slate-900 text-white'
                    : `${t.muted} ${t.pillHover}`
                }`}
              >
                <Layers size={13} />
                <span>Contenu par sections</span>
              </button>
              <button
                type="button"
                onClick={() => setEditorMode('seo')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  editorMode === 'seo'
                    ? isDark
                      ? 'bg-white text-slate-950'
                      : 'bg-slate-900 text-white'
                    : `${t.muted} ${t.pillHover}`
                }`}
              >
                <Globe size={13} />
                <span>Référencement SEO</span>
              </button>
            </div>
          )}

          <div className="p-5 sm:p-6 max-h-[720px] overflow-y-auto">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className={`h-14 rounded-xl animate-pulse ${t.subSurface}`} />
                ))}
              </div>
            ) : selectedPage === 'dynamic_blocks' ? (
              <CmsDynamicBlocksEditor
                content={draftData}
                onChangeField={handleFieldChange}
                isDark={isDark}
                inputClassName={t.input}
                headingClassName={t.heading}
                mutedClassName={t.muted}
                subSurfaceClassName={t.subSurface}
                dividerClassName={t.divider}
              />
            ) : editorMode === 'seo' && mod.supportsSeo ? (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className={`text-xs font-semibold ${t.heading}`}>
                      Titre Google (Balise Title)
                    </label>
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        titleLen >= 30 && titleLen <= 60
                          ? 'text-emerald-500'
                          : titleLen > 60
                            ? 'text-amber-500'
                            : t.muted
                      }`}
                    >
                      {titleLen} / 60 car. · {titleLen >= 30 && titleLen <= 60 ? 'Optimal' : titleLen > 60 ? 'Long' : 'Court'}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={draftSeo.title}
                    onChange={(e) => handleSeoChange('title', e.target.value)}
                    className={`w-full px-3.5 py-2.5 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${t.input}`}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className={`text-xs font-semibold ${t.heading}`}>
                      Méta Description
                    </label>
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        descLen >= 120 && descLen <= 160
                          ? 'text-emerald-500'
                          : descLen > 160
                            ? 'text-amber-500'
                            : t.muted
                      }`}
                    >
                      {descLen} / 160 car. · {descLen >= 120 && descLen <= 160 ? 'Optimal' : descLen > 160 ? 'Tronqué' : 'Court'}
                    </span>
                  </div>
                  <textarea
                    value={draftSeo.description}
                    onChange={(e) => handleSeoChange('description', e.target.value)}
                    rows={3}
                    className={`w-full px-3.5 py-2.5 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 resize-y ${t.input}`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={`block text-xs font-semibold ${t.heading}`}>
                    Mots-clés (séparés par des virgules)
                  </label>
                  <textarea
                    value={draftSeo.keywords}
                    onChange={(e) => handleSeoChange('keywords', e.target.value)}
                    rows={2}
                    className={`w-full px-3.5 py-2.5 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 resize-y ${t.input}`}
                  />
                </div>

                <CmsMediaPicker
                  label="Image de partage social (OpenGraph / Twitter)"
                  value={draftSeo.ogImage}
                  onChange={(val) => handleSeoChange('ogImage', val)}
                  isDark={isDark}
                  inputClassName={t.input}
                  headingClassName={t.heading}
                  mutedClassName={t.muted}
                  subSurfaceClassName={t.subSurface}
                />
              </div>
            ) : (
              <div className={`divide-y ${t.divider} border rounded-xl ${isDark ? 'border-white/12' : 'border-slate-200'}`}>
                {mod.sections.map((section) => {
                  const isOpen = Boolean(openSections[section.id]);
                  return (
                    <div key={section.id}>
                      <button
                        type="button"
                        onClick={() => toggleSection(section.id)}
                        className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                          isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <h3 className={`text-sm font-bold ${t.heading}`}>{section.title}</h3>
                          <p className={`text-xs mt-0.5 ${t.muted}`}>{section.description}</p>
                        </div>
                        <ChevronDown
                          size={16}
                          className={`shrink-0 transition-transform ${t.muted} ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-5 pt-2 space-y-4">
                          {section.fields.map((field) => {
                            const val = draftData[field.key] ?? '';
                            if (field.type === 'image') {
                              return (
                                <div key={field.key}>
                                  <CmsMediaPicker
                                    label={field.label}
                                    value={val}
                                    onChange={(nextVal) => handleFieldChange(field.key, nextVal)}
                                    isDark={isDark}
                                    inputClassName={t.input}
                                    headingClassName={t.heading}
                                    mutedClassName={t.muted}
                                    subSurfaceClassName={t.subSurface}
                                  />
                                </div>
                              );
                            }

                            return (
                              <div key={field.key} className="space-y-1.5">
                                <label className={`block text-xs font-semibold ${t.heading}`}>
                                  {field.label}
                                </label>
                                {field.type === 'select' ? (
                                  <select
                                    value={val}
                                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                    className={`w-full px-3.5 py-2.5 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${t.input}`}
                                  >
                                    {(field.options || []).map((opt) => (
                                      <option key={opt.value} value={opt.value} className={isDark ? 'bg-[#0b1326] text-white' : 'bg-white text-slate-900'}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                ) : field.type === 'textarea' ? (
                                  <textarea
                                    value={val}
                                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                    rows={3}
                                    placeholder={field.placeholder}
                                    className={`w-full px-3.5 py-2.5 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 resize-y ${t.input}`}
                                  />
                                ) : (
                                  <input
                                    type={
                                      field.type === 'email'
                                        ? 'email'
                                        : field.type === 'url'
                                          ? 'url'
                                          : 'text'
                                    }
                                    value={val}
                                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                    placeholder={field.placeholder}
                                    className={`w-full px-3.5 py-2.5 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${t.input}`}
                                  />
                                )}
                                {field.helper && (
                                  <p className={`text-[11px] ${t.muted}`}>{field.helper}</p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Real-Time Visual Preview */}
        <div
          className={`xl:col-span-6 ${
            mobilePane === 'editor' ? 'hidden xl:block' : 'block'
          }`}
        >
          <CmsPreviewPane
            slug={selectedPage}
            data={previewSource === 'draft' ? draftData : publishedData}
            seo={previewSource === 'draft' ? draftSeo : publishedSeo}
            isSeoMode={editorMode === 'seo'}
            isDark={isDark}
            previewSource={previewSource}
            onChangePreviewSource={setPreviewSource}
            hasPublishedDiff={hasUnpublishedChanges}
          />
        </div>
      </div>

      {/* Revision History Modal */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-xl rounded-2xl border overflow-hidden shadow-2xl ${
              isDark ? 'bg-[#0b1326] border-white/18 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${t.divider}`}>
              <div>
                <h3 className="text-base font-bold">Historique des versions · {mod.title}</h3>
                <p className={`text-xs mt-0.5 ${t.muted}`}>
                  Chargez une ancienne version publiée dans votre brouillon avant de republier.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Fermer"
                className={`p-2 rounded-lg cursor-pointer ${t.subSurface}`}
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 max-h-[420px] overflow-y-auto divide-y divide-slate-200/20">
              {revisions.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className={`text-sm font-medium ${t.heading}`}>
                    Aucune révision archivée pour ce module
                  </p>
                  <p className={`text-xs ${t.muted}`}>
                    Cliquez sur « Publier » pour créer automatiquement le premier point de restauration.
                  </p>
                </div>
              ) : (
                revisions.map((rev, idx) => {
                  const dateLabel = rev.createdAt?.toDate
                    ? format(rev.createdAt.toDate(), 'dd MMM yyyy · HH:mm', { locale: fr })
                    : 'Horodatage en cours';
                  return (
                    <div key={rev.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {rev.note || 'Publication CMS'} {idx === 0 ? '· Dernière' : ''}
                        </p>
                        <p className={`text-xs font-mono tabular-nums mt-0.5 ${t.muted}`}>
                          {dateLabel} · {rev.authorEmail}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRestoreRevision(rev)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${t.subSurface} ${t.heading}`}
                      >
                        Restaurer en brouillon
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
