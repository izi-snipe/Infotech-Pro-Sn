import React, { useState } from 'react';
import {
  Globe,
  Mail,
  MapPin,
  Monitor,
  Phone,
  Plus,
  Satellite,
  Shield,
  Smartphone,
  Star,
} from 'lucide-react';
import {
  CMS_MODULES,
  CmsFaqItem,
  CmsModuleSlug,
  CmsProjectItem,
  CmsSeoData,
  CmsSimulatorItem,
  CmsTestimonialItem,
  DEFAULT_FAQS,
  DEFAULT_PROJECTS,
  DEFAULT_SIMULATOR_ITEMS,
  DEFAULT_TESTIMONIALS,
  resolveCmsImage,
  splitSafeMultiline,
} from '../../lib/cmsConfig';
import starlinkVillaImg from '../../assets/images/starlink_coastal_villa_1794800663084.jpg';
import cctvSecurityImg from '../../assets/images/cctv_smart_security_1796113213339.jpg';
import engineeringStudioImg from '../../assets/images/engineering_team_studio_1794800667828.jpg';
import broadcastStudioImg from '../../assets/images/broadcast_studio_conference_1794799351862.jpg';
import oceanicBackdropImg from '../../assets/images/oceanic_glass_backdrop_1796490682538.jpg';

interface CmsPreviewPaneProps {
  slug: CmsModuleSlug;
  data: Record<string, string>;
  seo: CmsSeoData;
  isSeoMode: boolean;
  isDark: boolean;
  previewSource: 'draft' | 'published';
  onChangePreviewSource: (source: 'draft' | 'published') => void;
  hasPublishedDiff: boolean;
}

function parseList<T>(raw: string | undefined, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export default function CmsPreviewPane({
  slug,
  data,
  seo,
  isSeoMode,
  isDark,
  previewSource,
  onChangePreviewSource,
  hasPublishedDiff,
}: CmsPreviewPaneProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const mod = CMS_MODULES[slug];

  const showSeoPreview = isSeoMode || slug === 'seo_global';

  const serTitle =
    slug === 'seo_global'
      ? data.defaultTitle || 'Infotech Pro Sn - Expertise Informatique Petite Côte'
      : `${seo.title || mod.title} | Infotech Pro Sn`;
  const serDesc =
    slug === 'seo_global'
      ? data.defaultDescription || ''
      : seo.description || mod.description;
  const serImage = resolveCmsImage(
    slug === 'seo_global' ? data.defaultOgImage : seo.ogImage,
    starlinkVillaImg
  );

  const faqs = parseList<CmsFaqItem>(data.faqsJson, DEFAULT_FAQS).filter((f) => f.visible);
  const testimonials = parseList<CmsTestimonialItem>(
    data.testimonialsJson,
    DEFAULT_TESTIMONIALS
  ).filter((t) => t.visible);
  const projects = parseList<CmsProjectItem>(data.projectsJson, DEFAULT_PROJECTS).filter(
    (p) => p.visible
  );
  const simulatorItems = parseList<CmsSimulatorItem>(
    data.simulatorItemsJson,
    DEFAULT_SIMULATOR_ITEMS
  ).filter((s) => s.visible);

  return (
    <div
      className={`rounded-2xl border overflow-hidden flex flex-col h-full ${
        isDark ? 'bg-[#08101f]/90 border-white/14' : 'bg-slate-50/90 border-slate-200'
      }`}
    >
      {/* Preview Toolbar */}
      <div
        className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${
          isDark ? 'border-white/12 bg-white/[0.03]' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`text-xs font-semibold truncate ${
              isDark ? 'text-slate-200' : 'text-slate-800'
            }`}
          >
            Aperçu en direct · {mod.route}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {hasPublishedDiff && (
            <div
              className={`p-0.5 rounded-lg border flex items-center gap-0.5 text-[11px] font-semibold ${
                isDark ? 'bg-black/25 border-white/12' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => onChangePreviewSource('draft')}
                className={`px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  previewSource === 'draft'
                    ? isDark
                      ? 'bg-white text-slate-950'
                      : 'bg-slate-900 text-white'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-slate-600'
                }`}
              >
                Édition
              </button>
              <button
                type="button"
                onClick={() => onChangePreviewSource('published')}
                className={`px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  previewSource === 'published'
                    ? isDark
                      ? 'bg-white text-slate-950'
                      : 'bg-slate-900 text-white'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-slate-600'
                }`}
              >
                En ligne
              </button>
            </div>
          )}

          <div
            className={`p-0.5 rounded-lg border flex items-center gap-0.5 ${
              isDark ? 'bg-black/25 border-white/12' : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              aria-label="Aperçu Bureau"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewport === 'desktop'
                  ? isDark
                    ? 'bg-white text-slate-950'
                    : 'bg-slate-900 text-white'
                  : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Monitor size={13} />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              aria-label="Aperçu Mobile"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewport === 'mobile'
                  ? isDark
                    ? 'bg-white text-slate-950'
                    : 'bg-slate-900 text-white'
                  : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Smartphone size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="p-4 sm:p-5 overflow-y-auto flex-1 max-h-[720px] flex justify-center">
        <div
          className={`w-full transition-all duration-200 rounded-2xl overflow-hidden border border-white/15 bg-[#070f20] text-slate-100 shadow-lg ${
            viewport === 'mobile' ? 'max-w-[360px]' : 'max-w-full'
          }`}
        >
          {showSeoPreview ? (
            <div className="p-5 sm:p-6 space-y-6 bg-white text-slate-900">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Aperçu Résultat Google (SERP)
                </p>
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Globe size={13} className="text-sky-600 shrink-0" />
                    <span className="truncate font-mono">
                      {(data.baseUrl || 'https://infotechpro.sn').replace(/\/+$/, '')}
                      {mod.route === '/' ? '' : mod.route}
                    </span>
                  </div>
                  <p className="text-lg font-medium text-[#1a0dab] leading-snug line-clamp-2">
                    {serTitle}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {serDesc}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Aperçu Carte de Partage Social (OpenGraph)
                </p>
                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 max-w-md">
                  <div className="aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                    <img
                      src={serImage}
                      alt={serTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 space-y-1 bg-white">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      infotechpro.sn
                    </p>
                    <p className="text-sm font-bold text-slate-900 line-clamp-1">{serTitle}</p>
                    <p className="text-xs text-slate-600 line-clamp-2">{serDesc}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 sm:p-6 space-y-6">
              {slug === 'home' && (
                <>
                  <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-300">
                      {data.heroBadge}
                    </p>
                    <h3 className="text-2xl font-extrabold text-white leading-tight">
                      {splitSafeMultiline(data.heroTitle).map((line, i) => (
                        <React.Fragment key={i}>
                          {line}
                          {i < splitSafeMultiline(data.heroTitle).length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{data.heroSubtitle}</p>
                  </div>

                  <div className={`grid gap-3 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
                    {[
                      {
                        icon: <Satellite size={15} />,
                        title: data.starlinkTitle,
                        desc: data.starlinkDesc,
                        img: resolveCmsImage(data.starlinkImage, starlinkVillaImg),
                      },
                      {
                        icon: <Shield size={15} />,
                        title: data.videoTitle,
                        desc: data.videoDesc,
                        img: resolveCmsImage(data.videoImage, cctvSecurityImg),
                      },
                      {
                        icon: <Globe size={15} />,
                        title: data.logicielTitle,
                        desc: data.logicielDesc,
                        img: resolveCmsImage(data.logicielImage, engineeringStudioImg),
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        className="rounded-xl overflow-hidden border border-white/15 bg-white/[0.04] flex flex-col"
                      >
                        <div className="h-24 w-full overflow-hidden relative bg-slate-900">
                          <img
                            src={card.img}
                            alt={card.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover opacity-80"
                          />
                        </div>
                        <div className="p-3 space-y-1">
                          <div className="flex items-center gap-1.5 text-sky-300 text-xs font-bold">
                            {card.icon}
                            <span className="text-white truncate">{card.title}</span>
                          </div>
                          <p className="text-[11px] text-slate-300/85 line-clamp-3 leading-relaxed">
                            {card.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {data.promoEnabled !== 'false' && (
                    <div className="rounded-xl border border-sky-400/25 bg-sky-500/10 p-3.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-200">
                          {data.promoBadge || 'Offre de saison'} · {data.promoMode === 'countdown' ? 'Compte à rebours' : 'Bannière'}
                        </p>
                        <p className="text-xs font-bold text-white truncate">{data.promoTitle}</p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white text-slate-950 font-bold text-[11px] shrink-0">
                        {data.promoCtaLabel || 'En profiter'}
                      </span>
                    </div>
                  )}

                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{data.urgentText}</p>
                      <p className="text-[11px] text-slate-300">{data.projectsBadge} · {data.projectsTitle}</p>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-full bg-emerald-400 text-slate-950 font-bold text-xs tabular-nums">
                      {data.urgentPhone}
                    </span>
                  </div>
                </>
              )}

              {slug === 'services' && (
                <>
                  <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-300">
                      {data.badge}
                    </p>
                    <h3 className="text-2xl font-bold text-white">{data.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{data.subtitle}</p>
                  </div>

                  <div className={`grid gap-3 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {[1, 2, 3, 4].map((num) => (
                      <div key={num} className="rounded-xl border border-white/15 bg-white/[0.04] p-3.5 space-y-1">
                        <span className="text-[10px] font-mono text-sky-300 tabular-nums">0{num}</span>
                        <h4 className="text-sm font-bold text-white">{data[`box${num}Title`]}</h4>
                        <p className="text-xs text-slate-300/85 leading-relaxed">
                          {data[`box${num}Desc`]}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="text-center pt-2">
                    <p className="text-[10px] uppercase tracking-wider text-sky-300 font-semibold">
                      {data.faqBadge}
                    </p>
                    <p className="text-base font-bold text-white">{data.faqTitle}</p>
                  </div>
                </>
              )}

              {slug === 'about' && (
                <>
                  <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-300">
                      {data.badge}
                    </p>
                    <h3 className="text-2xl font-bold text-white">
                      {splitSafeMultiline(data.title).map((line, i) => (
                        <React.Fragment key={i}>
                          <span className={i === 1 ? 'text-sky-400' : ''}>{line}</span>
                          {i < splitSafeMultiline(data.title).length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{data.subtitle}</p>
                    <div className={`grid gap-2 pt-2 ${viewport === 'mobile' ? 'grid-cols-2' : 'grid-cols-4'}`}>
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="rounded-lg bg-white/[0.05] border border-white/10 p-2.5">
                          <p className="text-sm font-bold text-white tabular-nums">
                            {data[`stat${n}Value`]}
                          </p>
                          <p className="text-[10px] text-slate-300">{data[`stat${n}Label`]}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                    <div className="sm:col-span-2 space-y-1.5">
                      <h4 className="text-sm font-bold text-white">{data.histoireTitle}</h4>
                      <p className="text-xs text-slate-300 line-clamp-2">{data.histoireP1}</p>
                      <p className="text-[11px] text-sky-300">Mission : {data.mission}</p>
                    </div>
                    <img
                      src={resolveCmsImage(data.storyImage, engineeringStudioImg)}
                      alt={data.histoireTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-24 object-cover rounded-lg border border-white/15"
                    />
                  </div>
                </>
              )}

              {slug === 'streaming' && (
                <>
                  <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-300">
                      {data.badge}
                    </p>
                    <h3 className="text-2xl font-bold text-white">{data.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{data.subtitle}</p>
                  </div>

                  <div className="rounded-xl border border-white/15 bg-white/[0.04] overflow-hidden grid grid-cols-1 sm:grid-cols-2">
                    <div className="p-4 space-y-2">
                      <h4 className="text-base font-bold text-white">{data.heroTitle}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">{data.heroDesc}</p>
                    </div>
                    <img
                      src={resolveCmsImage(data.studioImage, broadcastStudioImg)}
                      alt={data.heroTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-36 object-cover"
                    />
                  </div>
                </>
              )}

              {slug === 'contact' && (
                <>
                  <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-300">
                      {data.badge}
                    </p>
                    <h3 className="text-2xl font-bold text-white">{data.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{data.subtitle}</p>
                  </div>

                  <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 space-y-3 text-xs">
                    <div className="flex items-center gap-2.5 text-white font-semibold tabular-nums">
                      <Phone size={14} className="text-sky-300" />
                      <span>{data.phoneDisplay}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-200">
                      <Mail size={14} className="text-sky-300" />
                      <span>{data.emailDisplay}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-200">
                      <MapPin size={14} className="text-teal-300" />
                      <span>{data.addressDisplay}</span>
                    </div>
                    <div className="pt-2 border-t border-white/10">
                      <p className="font-bold text-white mb-1">{data.interventionTitle}</p>
                      <p className="text-slate-300 leading-relaxed">{data.interventionDesc}</p>
                    </div>
                  </div>
                </>
              )}

              {slug === 'footer' && (
                <div className="relative rounded-2xl overflow-hidden border border-white/15 p-5 space-y-4">
                  <img
                    src={resolveCmsImage(data.backdropImage, oceanicBackdropImg)}
                    alt="Fond pied de page"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-35"
                  />
                  <div className="relative z-10 space-y-4">
                    <p className="text-sm font-bold text-white">{data.brandName}</p>
                    <h4 className="text-xl font-extrabold text-white leading-snug">
                      {splitSafeMultiline(data.headline).map((line, i) => (
                        <React.Fragment key={i}>
                          {line}
                          {i < splitSafeMultiline(data.headline).length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </h4>
                    <div className="rounded-full bg-white/[0.12] border border-white/25 p-1 flex items-center justify-between gap-2 max-w-sm">
                      <span className="px-3 text-xs text-slate-300 truncate">
                        {data.emailPlaceholder}
                      </span>
                      <span className="px-3 py-1.5 rounded-full bg-[#050811] text-white text-[11px] font-bold">
                        S&apos;inscrire
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">{data.newsletterNote}</p>
                    <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                      <span>{data.locationLabel}</span>
                      <span className="tabular-nums">{data.phoneDisplay}</span>
                    </div>
                  </div>
                </div>
              )}

              {slug === 'dynamic_blocks' && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold text-sky-300 mb-2">
                      Questions visibles ({faqs.length})
                    </p>
                    <div className="space-y-2">
                      {faqs.map((f, idx) => (
                        <div key={f.id} className="rounded-xl border border-white/12 bg-white/[0.04] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                            className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-white flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span>{f.question}</span>
                            <Plus
                              size={14}
                              className={`shrink-0 transition-transform ${
                                openFaqIdx === idx ? 'rotate-45' : ''
                              }`}
                            />
                          </button>
                          {openFaqIdx === idx && (
                            <p className="px-3.5 pb-3 text-[11px] text-slate-300 leading-relaxed">
                              {f.answer}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-sky-300 mb-2">
                      Avis clients visibles ({testimonials.length})
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {testimonials.slice(0, 2).map((tItem) => (
                        <div key={tItem.id} className="rounded-xl border border-white/12 bg-white/[0.04] p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white">{tItem.name}</span>
                            <div className="flex gap-0.5 text-amber-300">
                              {[0, 1, 2, 3, 4].map((s) => (
                                <Star key={s} size={11} fill="currentColor" />
                              ))}
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-300 line-clamp-2">&ldquo;{tItem.content}&rdquo;</p>
                          <p className="text-[10px] font-mono text-teal-300">{tItem.outcome}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-sky-300 mb-2">
                      Projets visibles ({projects.length})
                    </p>
                    <div className={`grid gap-2.5 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                      {projects.slice(0, 2).map((proj) => (
                        <div key={proj.id} className="rounded-xl border border-white/12 bg-white/[0.04] overflow-hidden">
                          <img
                            src={resolveCmsImage(proj.image, starlinkVillaImg)}
                            alt={proj.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-20 object-cover"
                          />
                          <div className="p-2.5 space-y-1">
                            <p className="text-[10px] text-sky-300 font-semibold">{proj.category}</p>
                            <p className="text-xs font-bold text-white line-clamp-1">{proj.title}</p>
                            <p className="text-[10px] font-mono text-slate-300 tabular-nums">
                              {proj.metricLabel} : {proj.metricValue}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-sky-300 mb-2">
                      Tarifs simulateur visibles ({simulatorItems.length})
                    </p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {simulatorItems.slice(0, 6).map((svc) => (
                        <div
                          key={svc.id}
                          className="rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-white truncate">{svc.name}</p>
                            <p className="text-[10px] text-slate-400 truncate">{svc.unit}</p>
                          </div>
                          <span className="font-mono font-bold text-sky-200 tabular-nums shrink-0">
                            {new Intl.NumberFormat('fr-FR').format(svc.basePrice)} FCFA
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
