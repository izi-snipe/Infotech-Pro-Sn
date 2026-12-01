import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';

interface Tilt3DCardProps {
  key?: React.Key;
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  glowColor?: string;
  delay?: number;
}

export default function Tilt3DCard({
  children,
  className = '',
  innerClassName = '',
  glowColor = 'rgba(56, 189, 248, 0.18)',
  delay = 0,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [6.5, -6.5]);
  const rotateY = useTransform(smoothX, [0, 1], [-6.5, 6.5]);
  const spotlight = useMotionTemplate`radial-gradient(460px circle at ${spotX}% ${spotY}%, ${glowColor}, transparent 68%)`;
  const edgeGlint = useMotionTemplate`radial-gradient(320px circle at ${spotX}% ${spotY}%, rgba(255, 255, 255, 0.22), transparent 65%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px);
    mouseY.set(py);
    spotX.set(px * 100);
    spotY.set(py * 100);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1200 }}
      className={`group ${className}`}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative h-full rounded-[1.85rem] spatial-glass border border-white/[0.17] p-7 md:p-8 overflow-hidden transition-colors duration-300 hover:border-white/30 ${innerClassName}`}
      >
        {/* Top specular glass lip */}
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />
        {/* Soft diagonal refraction sheen */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-sky-400/[0.03]" />
        {/* Cursor-tracking volumetric radial glow */}
        <motion.div
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
        {/* Subtle cursor specular glint */}
        <motion.div
          style={{ background: edgeGlint }}
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-35 transition-opacity duration-300 mix-blend-overlay"
        />
        <div
          className="relative z-10 h-full flex flex-col justify-between"
          style={{ transform: 'translateZ(22px)' }}
        >
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}
