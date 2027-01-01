import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calculator,
  Eye,
  EyeOff,
  HelpCircle,
  MessageSquareQuote,
  FolderKanban,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CmsFaqItem,
  CmsProjectItem,
  CmsSimulatorItem,
  CmsTestimonialItem,
  DEFAULT_FAQS,
  DEFAULT_PROJECTS,
  DEFAULT_SIMULATOR_ITEMS,
  DEFAULT_TESTIMONIALS,
} from '../../lib/cmsConfig';
import CmsMediaPicker from './CmsMediaPicker';

type DynamicSectionTab = 'faqs' | 'testimonials' | 'projects' | 'tarifs';

interface CmsDynamicBlocksEditorProps {
  content: Record<string, string>;
  onChangeField: (key: string, val: string) => void;
  isDark: boolean;
  inputClassName: string;
  headingClassName: string;
  mutedClassName: string;
  subSurfaceClassName: string;
  dividerClassName: string;
}

function safeParseList<T>(raw: string | undefined, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export default function CmsDynamicBlocksEditor({
  content,
  onChangeField,
  isDark,
  inputClassName,
  headingClassName,
  mutedClassName,
  subSurfaceClassName,
  dividerClassName,
}: CmsDynamicBlocksEditorProps) {
  const [subTab, setSubTab] = useState<DynamicSectionTab>('faqs');

  const faqs = safeParseList<CmsFaqItem>(content.faqsJson, DEFAULT_FAQS);
  const testimonials = safeParseList<CmsTestimonialItem>(
    content.testimonialsJson,
    DEFAULT_TESTIMONIALS
  );
  const projects = safeParseList<CmsProjectItem>(content.projectsJson, DEFAULT_PROJECTS);
  const simulatorItems = safeParseList<CmsSimulatorItem>(
    content.simulatorItemsJson,
    DEFAULT_SIMULATOR_ITEMS
  );

  const updateFaqs = (next: CmsFaqItem[]) => onChangeField('faqsJson', JSON.stringify(next));
  const updateTestimonials = (next: CmsTestimonialItem[]) =>
    onChangeField('testimonialsJson', JSON.stringify(next));
  const updateProjects = (next: CmsProjectItem[]) =>
    onChangeField('projectsJson', JSON.stringify(next));
  const updateSimulatorItems = (next: CmsSimulatorItem[]) =>
    onChangeField('simulatorItemsJson', JSON.stringify(next));

  const moveItem = <T,>(list: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return list;
    const copy = [...list];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    return copy;
  };

  const tabButtonCls = (active: boolean) =>
    `flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
      active
        ? isDark
          ? 'bg-white text-slate-950 shadow-sm'
          : 'bg-slate-900 text-white shadow-sm'
        : isDark
          ? 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          : 'text-slate-600 hover:text-slate-900 hover:bg-white'
    }`;

  return (
    <div className="space-y-5">
      <div
        className={`p-1 rounded-xl border grid grid-cols-2 sm:grid-cols-4 gap-1 ${
          isDark ? 'bg-white/[0.04] border-white/12' : 'bg-slate-100/90 border-slate-200'
        }`}
      >
        <button type="button" onClick={() => setSubTab('faqs')} className={tabButtonCls(subTab === 'faqs')}>
          <HelpCircle size={14} />
          <span className="tabular-nums">FAQ ({faqs.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('testimonials')}
          className={tabButtonCls(subTab === 'testimonials')}
        >
          <MessageSquareQuote size={14} />
          <span className="tabular-nums">Avis ({testimonials.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('projects')}
          className={tabButtonCls(subTab === 'projects')}
        >
          <FolderKanban size={14} />
          <span className="tabular-nums">Projets ({projects.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('tarifs')}
          className={tabButtonCls(subTab === 'tarifs')}
        >
          <Calculator size={14} />
          <span className="tabular-nums">Tarifs ({simulatorItems.length})</span>
        </button>
      </div>

      {subTab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className={`text-xs ${mutedClassName}`}>
              Questions affichées sur la page Services.
            </p>
            <button
              type="button"
              onClick={() =>
                updateFaqs([
                  ...faqs,
                  {
                    id: `faq-${Date.now()}`,
                    question: 'Nouvelle question client ?',
                    answer: 'Réponse claire et concise de votre équipe technique.',
                    visible: true,
                  },
                ])
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${subSurfaceClassName} ${headingClassName}`}
            >
              <Plus size={14} />
              <span>Ajouter une question</span>
            </button>
          </div>

          <div className={`border rounded-xl divide-y ${dividerClassName} ${isDark ? 'border-white/12' : 'border-slate-200'}`}>
            {faqs.map((faq, idx) => (
              <div key={faq.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-mono tabular-nums ${mutedClassName}`}>
                    Question {String(idx + 1).padStart(2, '0')} · {faq.visible ? 'Visible' : 'Masquée'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateFaqs(moveItem(faqs, idx, -1))}
                      disabled={idx === 0}
                      aria-label="Monter"
                      className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${subSurfaceClassName}`}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateFaqs(moveItem(faqs, idx, 1))}
                      disabled={idx === faqs.length - 1}
                      aria-label="Descendre"
                      className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${subSurfaceClassName}`}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateFaqs(
                          faqs.map((item, i) =>
                            i === idx ? { ...item, visible: !item.visible } : item
                          )
                        )
                      }
                      aria-label={faq.visible ? 'Masquer' : 'Afficher'}
                      className={`p-1.5 rounded-lg cursor-pointer ${subSurfaceClassName}`}
                    >
                      {faq.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateFaqs(faqs.filter((_, i) => i !== idx))}
                      aria-label="Supprimer"
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) =>
                    updateFaqs(
                      faqs.map((item, i) =>
                        i === idx ? { ...item, question: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Question"
                  className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                />

                <textarea
                  value={faq.answer}
                  onChange={(e) =>
                    updateFaqs(
                      faqs.map((item, i) =>
                        i === idx ? { ...item, answer: e.target.value } : item
                      )
                    )
                  }
                  rows={2}
                  placeholder="Réponse"
                  className={`w-full px-3.5 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 resize-y ${inputClassName}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'testimonials' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className={`text-xs ${mutedClassName}`}>
              Avis clients affichés dans le carrousel de la page d&apos;accueil.
            </p>
            <button
              type="button"
              onClick={() =>
                updateTestimonials([
                  ...testimonials,
                  {
                    id: `avis-${Date.now()}`,
                    name: 'Nouveau Client',
                    role: '1 avis · Saly',
                    service: 'Installation Starlink & Réseau',
                    outcome: 'Déploiement livré en 24h',
                    time: 'Récent',
                    content: 'Intervention rapide, propre et parfaitement configurée.',
                    visible: true,
                  },
                ])
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${subSurfaceClassName} ${headingClassName}`}
            >
              <Plus size={14} />
              <span>Ajouter un avis</span>
            </button>
          </div>

          <div className={`border rounded-xl divide-y ${dividerClassName} ${isDark ? 'border-white/12' : 'border-slate-200'}`}>
            {testimonials.map((item, idx) => (
              <div key={item.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-mono tabular-nums ${mutedClassName}`}>
                    Avis {String(idx + 1).padStart(2, '0')} · {item.visible ? 'Visible' : 'Masqué'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateTestimonials(moveItem(testimonials, idx, -1))}
                      disabled={idx === 0}
                      className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${subSurfaceClassName}`}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateTestimonials(moveItem(testimonials, idx, 1))}
                      disabled={idx === testimonials.length - 1}
                      className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${subSurfaceClassName}`}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateTestimonials(
                          testimonials.map((t, i) =>
                            i === idx ? { ...t, visible: !t.visible } : t
                          )
                        )
                      }
                      className={`p-1.5 rounded-lg cursor-pointer ${subSurfaceClassName}`}
                    >
                      {item.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateTestimonials(testimonials.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      updateTestimonials(
                        testimonials.map((t, i) =>
                          i === idx ? { ...t, name: e.target.value } : t
                        )
                      )
                    }
                    placeholder="Nom du client"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <input
                    type="text"
                    value={item.role}
                    onChange={(e) =>
                      updateTestimonials(
                        testimonials.map((t, i) =>
                          i === idx ? { ...t, role: e.target.value } : t
                        )
                      )
                    }
                    placeholder="Ex: 3 avis · Saly"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <input
                    type="text"
                    value={item.service}
                    onChange={(e) =>
                      updateTestimonials(
                        testimonials.map((t, i) =>
                          i === idx ? { ...t, service: e.target.value } : t
                        )
                      )
                    }
                    placeholder="Service réalisé"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <input
                    type="text"
                    value={item.outcome}
                    onChange={(e) =>
                      updateTestimonials(
                        testimonials.map((t, i) =>
                          i === idx ? { ...t, outcome: e.target.value } : t
                        )
                      )
                    }
                    placeholder="Résultat vérifié"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                </div>

                <textarea
                  value={item.content}
                  onChange={(e) =>
                    updateTestimonials(
                      testimonials.map((t, i) =>
                        i === idx ? { ...t, content: e.target.value } : t
                      )
                    )
                  }
                  rows={2}
                  placeholder="Citation du client"
                  className={`w-full px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 resize-y ${inputClassName}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'projects' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className={`text-xs ${mutedClassName}`}>
              Projets et déploiements mis en avant dans la vitrine Réalisations.
            </p>
            <button
              type="button"
              onClick={() =>
                updateProjects([
                  ...projects,
                  {
                    id: `proj-${Date.now()}`,
                    title: 'Nouveau Projet Technique',
                    category: 'Infrastructure & Réseau',
                    client: 'Entreprise Locale',
                    location: 'Saly Portudal',
                    summary: 'Déploiement complet avec garantie de continuité de service.',
                    metricLabel: 'Performance',
                    metricValue: '99.9%',
                    image: 'asset:techhub',
                    visible: true,
                  },
                ])
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${subSurfaceClassName} ${headingClassName}`}
            >
              <Plus size={14} />
              <span>Ajouter un projet</span>
            </button>
          </div>

          <div className={`border rounded-xl divide-y ${dividerClassName} ${isDark ? 'border-white/12' : 'border-slate-200'}`}>
            {projects.map((proj, idx) => (
              <div key={proj.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-mono tabular-nums ${mutedClassName}`}>
                    Projet {String(idx + 1).padStart(2, '0')} · {proj.visible ? 'Visible' : 'Masqué'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateProjects(moveItem(projects, idx, -1))}
                      disabled={idx === 0}
                      className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${subSurfaceClassName}`}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateProjects(moveItem(projects, idx, 1))}
                      disabled={idx === projects.length - 1}
                      className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${subSurfaceClassName}`}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateProjects(
                          projects.map((p, i) =>
                            i === idx ? { ...p, visible: !p.visible } : p
                          )
                        )
                      }
                      className={`p-1.5 rounded-lg cursor-pointer ${subSurfaceClassName}`}
                    >
                      {proj.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateProjects(projects.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={proj.title}
                    onChange={(e) =>
                      updateProjects(
                        projects.map((p, i) =>
                          i === idx ? { ...p, title: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Titre du projet"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <input
                    type="text"
                    value={proj.category}
                    onChange={(e) =>
                      updateProjects(
                        projects.map((p, i) =>
                          i === idx ? { ...p, category: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Catégorie"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <input
                    type="text"
                    value={proj.client}
                    onChange={(e) =>
                      updateProjects(
                        projects.map((p, i) =>
                          i === idx ? { ...p, client: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Client / Secteur"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <input
                    type="text"
                    value={proj.location}
                    onChange={(e) =>
                      updateProjects(
                        projects.map((p, i) =>
                          i === idx ? { ...p, location: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Localisation"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <input
                    type="text"
                    value={proj.metricLabel}
                    onChange={(e) =>
                      updateProjects(
                        projects.map((p, i) =>
                          i === idx ? { ...p, metricLabel: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Libellé résultat (ex: Débit mesuré)"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <input
                    type="text"
                    value={proj.metricValue}
                    onChange={(e) =>
                      updateProjects(
                        projects.map((p, i) =>
                          i === idx ? { ...p, metricValue: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Valeur (ex: 265 Mbps)"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                </div>

                <textarea
                  value={proj.summary}
                  onChange={(e) =>
                    updateProjects(
                      projects.map((p, i) =>
                        i === idx ? { ...p, summary: e.target.value } : p
                      )
                    )
                  }
                  rows={2}
                  placeholder="Résumé technique de la réalisation"
                  className={`w-full px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 resize-y ${inputClassName}`}
                />

                <CmsMediaPicker
                  label="Visuel du projet"
                  value={proj.image}
                  onChange={(val) =>
                    updateProjects(
                      projects.map((p, i) => (i === idx ? { ...p, image: val } : p))
                    )
                  }
                  isDark={isDark}
                  inputClassName={inputClassName}
                  headingClassName={headingClassName}
                  mutedClassName={mutedClassName}
                  subSurfaceClassName={subSurfaceClassName}
                />
              </div>
            ))}
          </div>
        </div>
      )}
      {subTab === 'tarifs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className={`text-xs ${mutedClassName}`}>
              Prestations et tarifs unitaires FCFA affichés dans le simulateur de devis public et le PDF.
            </p>
            <button
              type="button"
              onClick={() =>
                updateSimulatorItems([
                  ...simulatorItems,
                  {
                    id: `svc-${Date.now()}`,
                    name: 'Nouvelle prestation',
                    description: 'Description concise de la prestation technique',
                    unit: 'unité',
                    basePrice: 100000,
                    serviceCategory: 'Autres',
                    visible: true,
                  },
                ])
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${subSurfaceClassName} ${headingClassName}`}
            >
              <Plus size={14} />
              <span>Ajouter un tarif</span>
            </button>
          </div>

          <div className={`border rounded-xl divide-y ${dividerClassName} ${isDark ? 'border-white/12' : 'border-slate-200'}`}>
            {simulatorItems.map((svc, idx) => (
              <div key={svc.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-mono tabular-nums ${mutedClassName}`}>
                    Ligne {String(idx + 1).padStart(2, '0')} · {svc.visible ? 'Visible' : 'Masquée'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateSimulatorItems(moveItem(simulatorItems, idx, -1))}
                      disabled={idx === 0}
                      className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${subSurfaceClassName}`}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSimulatorItems(moveItem(simulatorItems, idx, 1))}
                      disabled={idx === simulatorItems.length - 1}
                      className={`p-1.5 rounded-lg disabled:opacity-30 cursor-pointer ${subSurfaceClassName}`}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSimulatorItems(
                          simulatorItems.map((item, i) =>
                            i === idx ? { ...item, visible: !item.visible } : item
                          )
                        )
                      }
                      className={`p-1.5 rounded-lg cursor-pointer ${subSurfaceClassName}`}
                    >
                      {svc.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSimulatorItems(simulatorItems.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={svc.name}
                    onChange={(e) =>
                      updateSimulatorItems(
                        simulatorItems.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Nom du service"
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={svc.basePrice}
                      onChange={(e) =>
                        updateSimulatorItems(
                          simulatorItems.map((item, i) =>
                            i === idx
                              ? { ...item, basePrice: Math.max(0, Number(e.target.value) || 0) }
                              : item
                          )
                        )
                      }
                      placeholder="Prix FCFA"
                      className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 tabular-nums ${inputClassName}`}
                    />
                    <input
                      type="text"
                      value={svc.unit}
                      onChange={(e) =>
                        updateSimulatorItems(
                          simulatorItems.map((item, i) =>
                            i === idx ? { ...item, unit: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Unité (kit, pack...)"
                      className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={svc.description}
                    onChange={(e) =>
                      updateSimulatorItems(
                        simulatorItems.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Courte description"
                    className={`sm:col-span-2 px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  />
                  <select
                    value={svc.serviceCategory || 'Autres'}
                    onChange={(e) =>
                      updateSimulatorItems(
                        simulatorItems.map((item, i) =>
                          i === idx ? { ...item, serviceCategory: e.target.value } : item
                        )
                      )
                    }
                    className={`px-3 py-2 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-sky-400/40 ${inputClassName}`}
                  >
                    <option value="Starlink" className={isDark ? 'bg-[#0b1326] text-white' : 'bg-white text-slate-900'}>Starlink</option>
                    <option value="CCTV" className={isDark ? 'bg-[#0b1326] text-white' : 'bg-white text-slate-900'}>CCTV</option>
                    <option value="Reseau" className={isDark ? 'bg-[#0b1326] text-white' : 'bg-white text-slate-900'}>Réseau / IPBX</option>
                    <option value="Logiciel" className={isDark ? 'bg-[#0b1326] text-white' : 'bg-white text-slate-900'}>Logiciel</option>
                    <option value="Web" className={isDark ? 'bg-[#0b1326] text-white' : 'bg-white text-slate-900'}>Web</option>
                    <option value="Autres" className={isDark ? 'bg-[#0b1326] text-white' : 'bg-white text-slate-900'}>Autres</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
