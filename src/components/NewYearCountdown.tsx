import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Pause, Play, Sparkles, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import { CMS_MODULES } from '../lib/cmsConfig';
import { useI18n } from '../lib/i18n';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function getTimeLeft(endDateIso: string): TimeLeft {
  const parsed = Date.parse(endDateIso);
  const targetMs = Number.isFinite(parsed) ? parsed : new Date(new Date().getFullYear() + 1, 0, 1).getTime();
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  radius: number;
  color: string;
}

const SPARK_COLORS = [
  'rgba(253, 224, 138, 1)',
  'rgba(125, 211, 252, 1)',
  'rgba(94, 234, 212, 1)',
  'rgba(255, 255, 255, 1)',
];

function AnimatedDigit({ value, label }: { value: string; label: string }) {
  return (
    <div className="px-3 sm:px-3.5 py-1.5 flex flex-col items-center justify-center text-center min-w-[56px]">
      <div className="relative h-7 w-full flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 12, opacity: 0, filter: 'blur(2px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -12, opacity: 0, filter: 'blur(2px)' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="font-mono text-xl sm:text-2xl font-extrabold text-white tabular-nums tracking-tight block leading-none"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-200/80 leading-none">
        {label}
      </span>
    </div>
  );
}

export default function NewYearCountdown() {
  const homeContent = usePageContent('home', CMS_MODULES.home.defaultContent);
  const { lang, t } = useI18n();

  const isEnabled = homeContent.promoEnabled !== 'false';
  const mode = homeContent.promoMode === 'countdown' ? 'countdown' : 'banner';
  const endDateIso = homeContent.promoEndDate || '2027-03-31T23:59';

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(endDateIso));
  const [animActive, setAnimActive] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return mode === 'countdown';
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    if (!isEnabled || mode !== 'countdown') return;
    setTimeLeft(getTimeLeft(endDateIso));
    const id = window.setInterval(() => {
      setTimeLeft(getTimeLeft(endDateIso));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isEnabled, mode, endDateIso]);

  const spawnBurst = (cx?: number, cy?: number, count = 18) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth || 1020;
    const h = canvas.clientHeight || 90;
    const originX = cx ?? w * (0.15 + Math.random() * 0.7);
    const originY = cy ?? h * (0.25 + Math.random() * 0.5);
    const paletteColor = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 0.9 + Math.random() * 2.0;
      particlesRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 0.95,
        decay: 0.015 + Math.random() * 0.015,
        radius: 1.1 + Math.random() * 1.4,
        color: i % 4 === 0 ? 'rgba(255,255,255,0.95)' : paletteColor,
      });
    }
  };

  useEffect(() => {
    if (!isEnabled || mode !== 'countdown') return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let resizeRaf = 0;
    let lastBurst = 0;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const ro = new ResizeObserver(() => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(syncSize);
    });
    ro.observe(container);

    const render = (now: number) => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (animActive && now - lastBurst > 2200) {
        lastBurst = now;
        spawnBurst(undefined, undefined, 16);
      }

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha > 0.02) {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          next.push(p);
        }
      }
      ctx.globalAlpha = 1;
      particlesRef.current = next;
      rafId = window.requestAnimationFrame(render);
    };

    if (animActive) {
      spawnBurst(container.clientWidth * 0.62, container.clientHeight * 0.5, 20);
    }
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      ro.disconnect();
    };
  }, [isEnabled, mode, animActive]);

  if (!isEnabled) return null;

  const isDefaultTitle =
    !homeContent.promoTitle ||
    homeContent.promoTitle === CMS_MODULES.home.defaultContent.promoTitle;
  const isDefaultBadge =
    !homeContent.promoBadge ||
    homeContent.promoBadge === CMS_MODULES.home.defaultContent.promoBadge;
  const isDefaultSubtitle =
    !homeContent.promoSubtitle ||
    homeContent.promoSubtitle === CMS_MODULES.home.defaultContent.promoSubtitle;
  const isDefaultCta =
    !homeContent.promoCtaLabel ||
    homeContent.promoCtaLabel === CMS_MODULES.home.defaultContent.promoCtaLabel;

  const badge = lang === 'en' && isDefaultBadge ? t('promo.defaultBadge') : homeContent.promoBadge || t('promo.defaultBadge');
  const title = lang === 'en' && isDefaultTitle ? t('promo.defaultTitle') : homeContent.promoTitle || t('promo.defaultTitle');
  const subtitle = lang === 'en' && isDefaultSubtitle ? t('promo.defaultSubtitle') : homeContent.promoSubtitle || '';
  const ctaLabel = lang === 'en' && isDefaultCta ? t('promo.defaultCta') : homeContent.promoCtaLabel || t('promo.defaultCta');
  const rawCtaLink = (homeContent.promoCtaLink || '/contact?tab=devis').trim();
  const safeCtaLink = rawCtaLink.startsWith('/') ? rawCtaLink : '/contact?tab=devis';

  const pad = (n: number) => String(n).padStart(2, '0');

  const handleTriggerBurst = () => {
    if (!animActive) setAnimActive(true);
    const el = containerRef.current;
    if (!el) return;
    spawnBurst(el.clientWidth * 0.25, el.clientHeight * 0.45, 22);
    spawnBurst(el.clientWidth * 0.65, el.clientHeight * 0.5, 24);
  };

  return (
    <section className="relative z-10 py-6 md:py-8 border-t border-white/[0.08]">
      <div className="container">
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[1040px] mx-auto rounded-[1.5rem] spatial-glass border border-white/20 px-5 sm:px-6 py-4 flex items-center overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 right-1/4 w-56 h-32 rounded-full bg-amber-300/12 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-1/5 w-56 h-32 rounded-full bg-sky-400/14 blur-2xl"
          />

          {mode === 'countdown' && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-0"
            />
          )}

          <div className="relative z-10 w-full flex flex-col lg:flex-row items-center justify-between gap-4 lg:gap-6">
            <div className="min-w-0 text-center lg:text-left flex items-start gap-3.5">
              <div className="hidden sm:flex w-10 h-10 rounded-xl bg-white/[0.08] border border-white/18 text-sky-200 items-center justify-center shrink-0 mt-0.5">
                <Tag size={17} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center justify-center lg:justify-start gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200/90 leading-none mb-1.5">
                  <span>{badge}</span>
                  {mode === 'countdown' && !timeLeft.expired && (
                    <>
                      <span className="text-white/30" aria-hidden="true">·</span>
                      <span className="text-sky-200">{t('promo.live')}</span>
                    </>
                  )}
                </div>
                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-slate-300/85 mt-0.5 line-clamp-1">{subtitle}</p>
                )}
              </div>
            </div>

            {mode === 'countdown' && (
              <div className="rounded-xl bg-[#071122]/60 backdrop-blur-xl border border-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] overflow-hidden shrink-0">
                {timeLeft.expired ? (
                  <div className="px-5 py-2.5 text-xs font-semibold text-amber-200 uppercase tracking-wider">
                    {t('promo.expired')}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 divide-x divide-white/12">
                    <AnimatedDigit value={pad(timeLeft.days)} label={t('promo.days')} />
                    <AnimatedDigit value={pad(timeLeft.hours)} label={t('promo.hours')} />
                    <AnimatedDigit value={pad(timeLeft.minutes)} label={t('promo.minutes')} />
                    <AnimatedDigit value={pad(timeLeft.seconds)} label={t('promo.seconds')} />
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to={safeCtaLink}
                className="inline-flex items-center gap-1.5 px-4 py-2 h-9 rounded-full bg-gradient-to-b from-white via-[#f7f8fa] to-[#e4eaf2] hover:to-white text-slate-950 font-bold text-xs shadow-[0_8px_20px_-6px_rgba(255,255,255,0.3)] transition-transform hover:-translate-y-0.5 whitespace-nowrap"
              >
                <span>{ctaLabel}</span>
                <ArrowRight size={13} />
              </Link>

              {mode === 'countdown' && (
                <>
                  <button
                    type="button"
                    onClick={handleTriggerBurst}
                    className="inline-flex items-center gap-1.5 px-3 py-2 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 text-amber-200 font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Sparkles size={13} />
                    <span>{t('promo.celebrate')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnimActive((v) => !v)}
                    aria-label={animActive ? t('promo.pauseAnim') : t('promo.playAnim')}
                    className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 text-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    {animActive ? <Pause size={13} /> : <Play size={13} />}
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
