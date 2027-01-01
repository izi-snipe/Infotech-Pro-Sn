import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDynamicCmsBlocks } from '../hooks/usePageContent';
import { resolveCmsImage } from '../lib/cmsConfig';
import Tilt3DCard from './Tilt3DCard';
import starlinkVillaImg from '../assets/images/starlink_coastal_villa_1794800663084.jpg';

interface ProjectsShowcaseProps {
  badge?: string;
  title?: string;
}

export default function ProjectsShowcase({
  badge = 'Réalisations Récentes',
  title = 'Déploiements sur le terrain',
}: ProjectsShowcaseProps) {
  const { projects } = useDynamicCmsBlocks();
  const visibleProjects = projects.filter((p) => p.visible);

  if (visibleProjects.length === 0) return null;

  return (
    <section className="relative z-10 py-20 md:py-26 border-t border-white/[0.1] overflow-hidden">
      <div className="container relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sky-300 font-semibold text-xs uppercase tracking-[0.18em] mb-3">
              {badge}
            </p>
            <h2
              className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h2>
          </div>

          <Link
            to="/contact?tab=devis"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full spatial-glass-subtle border border-white/20 text-white hover:bg-white/[0.14] font-semibold text-sm group whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Démarrer un projet similaire</span>
            <ArrowRight
              size={16}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleProjects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24) }}
            >
              <Tilt3DCard
                innerClassName="!p-0 h-full overflow-hidden"
                glowColor="rgba(56, 189, 248, 0.18)"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 h-full min-h-[260px]">
                  <div className="sm:col-span-5 relative min-h-[200px] sm:min-h-full overflow-hidden">
                    <img
                      src={resolveCmsImage(project.image, starlinkVillaImg)}
                      alt={project.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060a14]/90 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-[#091224]/90" />
                  </div>

                  <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300 mb-2">
                        <span className="truncate">{project.category}</span>
                        {project.location && (
                          <span className="inline-flex items-center gap-1 text-slate-300/80 shrink-0 normal-case tracking-normal font-medium">
                            <MapPin size={12} className="text-teal-300" />
                            {project.location}
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl font-bold text-white tracking-tight leading-snug mb-2">
                        {project.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed">
                        {project.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/12 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-slate-400 font-semibold">
                          Client
                        </p>
                        <p className="text-xs font-semibold text-white truncate">
                          {project.client}
                        </p>
                      </div>

                      {project.metricValue && (
                        <div className="text-right shrink-0">
                          <p className="text-[10px] uppercase tracking-[0.14em] text-teal-300/90 font-semibold">
                            {project.metricLabel || 'Résultat'}
                          </p>
                          <p className="text-sm font-mono font-bold text-white tabular-nums">
                            {project.metricValue}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
