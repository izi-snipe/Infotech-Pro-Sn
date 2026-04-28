import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "Starlink : Fournissez-vous le kit ou dois-je l'acheter ?",
    answer: "Nous pouvons nous occuper de tout ! Soit nous vous accompagnons dans la commande en ligne sur le site officiel pour qu'il soit livré chez vous (Saly, Mbour, Dakar), soit nous venons l'installer et le configurer si vous l'avez déjà reçu."
  },
  {
    question: "CCTV : Ai-je besoin d'Internet pour les caméras ?",
    answer: "L'enregistrement en local (sur disque dur) fonctionne sans Internet. Cependant, si vous souhaitez visionner vos caméras en direct depuis votre smartphone lors de vos déplacements à l'étranger, une connexion Internet sur place est indispensable."
  },
  {
    question: "Interventions : Vous déplacez-vous en dehors de Saly et Mbour ?",
    answer: "Oui, bien que Saly et Mbour soient notre zone principale, nous intervenons également dans d'autres zones (Somone, Ngaparou, Popenguine, et Dakar) selon l'ampleur du projet."
  }
];

export default function FAQ() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {faqs.map((faq, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="glass-card hover:glass-card-hover !p-0 overflow-hidden"
        >
          <button
            onClick={() => setActiveIndex(activeIndex === index ? null : index)}
            className="w-full text-left px-8 py-6 flex justify-between items-center group"
          >
            <span className="font-bold text-navy text-lg group-hover:text-accent transition-colors">
              {faq.question}
            </span>
            <Plus 
              className={`text-accent transition-transform duration-300 ${activeIndex === index ? 'rotate-45' : ''}`} 
              size={24} 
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
                <div className="px-8 pb-6 text-muted leading-relaxed">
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
