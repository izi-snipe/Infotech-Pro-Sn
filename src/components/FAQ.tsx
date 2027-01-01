import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import { useDynamicCmsBlocks } from '../hooks/usePageContent';

interface FAQProps {
  darkMode?: boolean;
}

export default function FAQ({ darkMode = false }: FAQProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { faqs } = useDynamicCmsBlocks();
  const visibleFaqs = faqs.filter((item) => item.visible);

  if (visibleFaqs.length === 0) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {visibleFaqs.map((faq, index) => (
        <motion.div
          key={faq.id || index}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: index * 0.08 }}
          className={
            darkMode
              ? 'rounded-2xl spatial-glass-subtle border border-white/18 overflow-hidden transition-colors hover:border-white/30'
              : 'glass-card hover:glass-card-hover !p-0 overflow-hidden'
          }
        >
          <button
            type="button"
            onClick={() => setActiveIndex(activeIndex === index ? null : index)}
            className="w-full text-left px-7 py-6 flex justify-between items-center gap-4 group cursor-pointer"
          >
            <span
              className={`font-bold text-base md:text-lg transition-colors ${
                darkMode
                  ? 'text-white group-hover:text-sky-400'
                  : 'text-navy group-hover:text-accent'
              }`}
            >
              {faq.question}
            </span>
            <Plus
              className={`shrink-0 transition-transform duration-300 ${
                darkMode ? 'text-sky-400' : 'text-accent'
              } ${activeIndex === index ? 'rotate-45' : ''}`}
              size={22}
            />
          </button>
          <AnimatePresence>
            {activeIndex === index && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div
                  className={`px-7 pb-6 text-sm md:text-base leading-relaxed ${
                    darkMode ? 'text-slate-300/90' : 'text-muted'
                  }`}
                >
                  {faq.answer}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}
