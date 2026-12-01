import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TimeLeft {
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isNewYearWeek: boolean;
}

function getNewYearTimeLeft(): TimeLeft {
  const now = new Date();
  const currentYear = now.getFullYear();
  const isJanFirstWeek = now.getMonth() === 0 && now.getDate() <= 7;
  const targetYear = isJanFirstWeek ? currentYear : currentYear + 1;
  const targetDate = new Date(targetYear, 0, 1, 0, 0, 0, 0);
  const diff = Math.max(0, targetDate.getTime() - now.getTime());

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    targetYear,
    days,
    hours,
    minutes,
    seconds,
    isNewYearWeek: isJanFirstWeek,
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
  'rgba(253, 224, 138, 1)', // warm champagne gold
  'rgba(125, 211, 252, 1)', // oceanic sky
  'rgba(94, 234, 212, 1)',  // lagoon teal
  'rgba(255, 255, 255, 1)', // crisp pearl
];

function AnimatedDigit({ value, label }: { value: string; label: string }) {
  return (
    <div className="px-3 sm:px-5 py-5 sm:py-6 flex flex-col items-center justify-center text-center">
      <div className="relative h-11 sm:h-14 w-full flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 16, opacity: 0, filter: 'blur(3px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -16, opacity: 0, filter: 'blur(3px)' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="font-mono text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-white tabular-nums tracking-tight block leading-none"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-200/80">
        {label}
      </span>
    </div>
  );
}

export default function NewYearCountdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getNewYearTimeLeft());
  const [animActive, setAnimActive] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);

  // Live 1s countdown ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(getNewYearTimeLeft());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const spawnBurst = (cx?: number, cy?: number, count = 26) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 280;
    const originX = cx ?? w * (0.2 + Math.random() * 0.6);
    const originY = cy ?? h * (0.2 + Math.random() * 0.5);
    const paletteColor = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 1.1 + Math.random() * 2.6;
      particlesRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 0.95,
        decay: 0.012 + Math.random() * 0.014,
        radius: 1.2 + Math.random() * 1.8,
        color: i % 4 === 0 ? 'rgba(255,255,255,0.95)' : paletteColor,
      });
    }
  };

  // Ambient & interactive particle animation loop
  useEffect(() => {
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

      if (animActive && now - lastBurst > 1750) {
        lastBurst = now;
        spawnBurst(undefined, undefined, 22);
      }

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.028; // gentle gravity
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
      spawnBurst(container.clientWidth * 0.72, container.clientHeight * 0.35, 28);
    }
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      ro.disconnect();
    };
  }, [animActive]);

  const pad = (n: number) => String(n).padStart(2, '0');

  const handleTriggerBurst = () => {
    if (!animActive) setAnimActive(true);
    const el = containerRef.current;
    if (!el) return;
    spawnBurst(el.clientWidth * 0.3, el.clientHeight * 0.32, 30);
    spawnBurst(el.clientWidth * 0.72, el.clientHeight * 0.42, 34);
  };

  return (
    <section className="relative z-10 py-10 md:py-14 border-t border-white/[0.08]">
      <div className="container">
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-[2rem] spatial-glass border border-white/20 p-6 sm:p-8 lg:p-10 overflow-hidden"
        >
          {/* Top specular glass highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
          />

          {/* Subtle champagne-gold & lagoon radial ambience */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-1/4 w-72 h-72 rounded-full bg-amber-300/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/5 w-72 h-72 rounded-full bg-sky-400/12 blur-3xl"
          />

          {/* Interactive Celebration Particle Canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-0"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Editorial Left Side */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-amber-200/90">
                <span>Nouvel An {timeLeft.targetYear}</span>
                <span className="text-white/30" aria-hidden="true">·</span>
                <span className="text-sky-200">Compte à rebours en direct</span>
              </div>

              <h2
                className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-white tracking-tight leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                {timeLeft.isNewYearWeek
                  ? `Bonne Année ${timeLeft.targetYear} avec Infotech Pro Sn`
                  : `Cap sur ${timeLeft.targetYear}, votre réseau prêt dès le 1er jour.`}
              </h2>

              <p className="text-sm sm:text-base text-slate-200/85 leading-relaxed">
                Anticipez vos installations Starlink, votre vidéosurveillance et vos outils de gestion avant le passage à la nouvelle année.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-gradient-to-b from-white via-[#f7f8fa] to-[#e4eaf2] hover:to-white text-slate-950 font-bold text-xs sm:text-sm shadow-[0_12px_28px_-8px_rgba(255,255,255,0.32)] transition-transform hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <span>Planifier un projet {timeLeft.targetYear}</span>
                  <ArrowRight size={15} />
                </Link>

                <button
                  type="button"
                  onClick={handleTriggerBurst}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 text-amber-200 font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Sparkles size={14} />
                  <span>Célébrer</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAnimActive((v) => !v)}
                  aria-label={animActive ? "Mettre en pause l'animation" : "Relancer l'animation"}
                  className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 text-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  {animActive ? <Pause size={14} /> : <Play size={14} />}
                </button>
              </div>
            </div>

            {/* Right Animated Frosted Glass Counter */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-[#071122]/55 backdrop-blur-xl border border-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/12 overflow-hidden">
                <AnimatedDigit value={pad(timeLeft.days)} label="Jours" />
                <AnimatedDigit value={pad(timeLeft.hours)} label="Heures" />
                <AnimatedDigit value={pad(timeLeft.minutes)} label="Minutes" />
                <AnimatedDigit value={pad(timeLeft.seconds)} label="Secondes" />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-300/80">
                <span className="font-mono tabular-nums">
                  Échéance : 01 Janvier {timeLeft.targetYear} · 00:00:00
                </span>
                <span className="text-sky-200/85">
                  Saly · Mbour · Petite Côte
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
