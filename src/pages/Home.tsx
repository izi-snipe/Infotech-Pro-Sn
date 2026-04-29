import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Satellite, Shield, Code, Settings, Share2, Database, Laptop } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import SEO from '../components/SEO';

const MotionDiv = motion.div;

const DEFAULT_CONTENT = {
  heroBadge: "Expertise Certifiée",
  heroTitle: "L'informatique <br /> sans compromis.",
  heroSubtitle: "Partenaire technique privilégié sur la Petite Côte pour vos installations Starlink, vidéosurveillance, logiciels de gestion et développements Web.",
  starlinkTitle: "Installation Starlink",
  starlinkDesc: "Haut débit par satellite partout, même en zone isolée. Vitesse stable et latence faible.",
  logicielTitle: "Logiciels de Gestion Pro",
  logicielDesc: "Installation et configuration de solutions de gestion sur mesure pour automatiser votre activité : suivi des ventes, gestion des stocks, et comptabilité.",
  videoTitle: "Vidéosurveillance",
  videoDesc: "Accès distant HD sur smartphone pour votre villa ou commerce.",
  webTitle: "Développement Web",
  webDesc: "Applications sur mesure et sites vitrines optimisés SEO.",
  urgentText: "Disponible 24h/7 pour interventions à domicile",
  urgentPhone: "+221 77 776 85 73"
};

export default function Home() {
  const content = usePageContent('home', DEFAULT_CONTENT);

  return (
    <main className="pb-20 pt-10">
      <SEO 
        title="Accueil | Infotech Pro Sn" 
        description="Partenaire technique privilégié sur la Petite Côte pour vos installations Starlink, vidéosurveillance, logiciels de gestion et développements Web."
      />
      {/* Bento Grid Content */}
      <section className="container">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[600px]">
          
          {/* Main Hero Card - Spans 8 cols */}
          <MotionDiv 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="md:col-span-8 bg-navy rounded-3xl p-12 flex flex-col justify-center text-white relative overflow-hidden"
          >
            <div className="relative z-10">
              <span className="bg-white/10 text-white/80 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-6 inline-block">
                {content.heroBadge}
              </span>
              <h2 
                className="text-4xl md:text-6xl font-bold mb-6 leading-[1.1] tracking-tight"
                dangerouslySetInnerHTML={{ __html: content.heroTitle }}
              />
              <p className="text-slate-300 max-w-md text-lg leading-relaxed mb-8">
                {content.heroSubtitle}
              </p>
              <Link to="/services" className="inline-flex items-center gap-2 bg-accent text-white px-6 py-3 rounded-xl font-bold hover:bg-accent-deep transition-all">
                Nos prestations <ArrowRight size={20} />
              </Link>
            </div>
            {/* Abstract decor */}
            <div className="absolute top-[-20%] right-[-10%] w-80 h-80 bg-accent rounded-full blur-[100px] opacity-20 animate-pulse" />
          </MotionDiv>

          {/* Featured Card: Starlink - Spans 4 cols */}
          <MotionDiv
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="md:col-span-4 glass-card hover:glass-card-hover flex flex-col justify-between group"
          >
            <div className="flex justify-between items-start">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-4xl group-hover:scale-110 transition-transform">📡</div>
              <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-2 py-1 rounded">EN VOGUE</span>
            </div>
            <div className="mt-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-3">{content.starlinkTitle}</h3>
              <p className="text-slate-500 leading-relaxed">{content.starlinkDesc}</p>
            </div>
            <Link to="/services" className="w-full mt-8 py-3 rounded-xl border border-slate-200 text-sm font-bold text-center hover:bg-slate-50 transition-colors">
              Détails techniques &rarr;
            </Link>
          </MotionDiv>

          {/* Logiciel de gestion - Spans 8 cols */}
          <MotionDiv 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="md:col-span-8 glass-card hover:glass-card-hover flex flex-col md:flex-row items-center gap-8 bg-slate-50 relative overflow-hidden group"
          >
            <div className="flex-1 relative z-10 w-full">
              <span className="bg-teal/10 text-teal px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                Nouveau Service
              </span>
              <h3 className="text-3xl font-bold text-navy mb-4">{content.logicielTitle}</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                {content.logicielDesc}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {['Hôtels', 'Restaurants', 'Quincailleries', 'Boutiques & Commerces'].map(tag => (
                  <div key={tag} className="flex items-center gap-2 text-sm font-bold text-navy">
                    <span className="text-accent">✓</span> {tag}
                  </div>
                ))}
              </div>
            </div>
            <div className="hidden md:flex w-40 h-40 bg-teal/10 rounded-full items-center justify-center relative shrink-0 group-hover:scale-105 transition-transform">
              <div className="text-6xl">📊</div>
              <div className="absolute -bottom-2 -right-2 bg-white p-2 rounded-xl shadow-lg text-2xl">🏪</div>
              <div className="absolute -top-2 -left-2 bg-white p-2 rounded-xl shadow-lg text-2xl">🏨</div>
            </div>
             {/* Decor */}
             <div className="absolute top-0 right-0 w-64 h-64 bg-teal/5 rounded-full blur-[80px] group-hover:bg-teal/10 transition-colors" />
          </MotionDiv>

          {/* Vidéosurveillance - Spans 4 max -> wait col-span-4 */}
          <MotionDiv 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="md:col-span-4 bg-teal rounded-3xl p-10 text-white flex flex-col justify-between"
          >
            <div className="text-5xl">📹</div>
            <div className="mt-8">
              <h3 className="text-2xl font-bold mb-3">{content.videoTitle}</h3>
              <p className="text-teal-50/80 mb-6 font-medium">{content.videoDesc}</p>
              <ul className="text-sm space-y-2 opacity-90 font-medium">
                <li className="flex items-center gap-2">• Vision nocturne haute résolution</li>
                <li className="flex items-center gap-2">• Détection intelligente par IA</li>
              </ul>
            </div>
          </MotionDiv>

          {/* Web Dev - Spans 6 cols */}
          <MotionDiv 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="md:col-span-6 glass-card hover:glass-card-hover flex flex-col items-center justify-center text-center group"
          >
            <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">💻</div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">{content.webTitle}</h3>
            <p className="text-slate-500 mb-6 leading-relaxed">{content.webDesc}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {['REACT', 'PHP', 'SEO'].map(tag => (
                <span key={tag} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold tracking-wider">{tag}</span>
              ))}
            </div>
          </MotionDiv>

          {/* Emergency CTA - Spans 6 cols */}
          <MotionDiv 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="md:col-span-6 glass-card hover:glass-card-hover border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center"
          >
            <div className="w-16 h-16 bg-[#25D366] rounded-full flex items-center justify-center text-white text-3xl shadow-lg shadow-green-100 mb-6">
              <svg className="w-8 h-8 fill-current" viewBox="0 0 32 32">
                <path d="M16.05 2.05c-7.7 0-13.9 6.2-13.9 13.9 0 2.46.64 4.86 1.85 6.98L2 29.95l7.18-1.88c2.05 1.1 4.38 1.68 6.82 1.68 7.68 0 13.9-6.2 13.9-13.9S23.75 2.05 16.05 2.05z"></path>
              </svg>
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">{content.urgentText}</p>
            <p className="text-2xl md:text-3xl font-black text-slate-900 mb-2">{content.urgentPhone}</p>
            <span className="text-xs text-slate-500 font-medium">Disponible 24h/7 pour interventions à domicile</span>
          </MotionDiv>

        </div>
      </section>

      {/* Testimonials Section */}
      <section className="container mt-32">
        <div className="text-center mb-16">
          <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">Témoignages</p>
          <h2 className="text-3xl md:text-5xl font-bold text-navy mb-6">Ils nous font confiance</h2>
          <p className="text-muted max-w-2xl mx-auto text-lg">Retours d'expérience de nos clients sur la Petite Côte.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Amadou Diallo",
              role: "Propriétaire de Villa, Saly",
              content: "L'installation Starlink s'est déroulée de manière très professionnelle. Une équipe réactive et compétente. Je recommande vivement pour toutes les zones isolées.",
              rating: 5
            },
            {
              name: "Marie Ndiaye",
              role: "Gérante d'hôtel, Mbour",
              content: "Notre réseau Wi-Fi était une catastrophe. Infotech Pro a tout refait à neuf et installé des caméras de sécurité de haute qualité. Le service après-vente est exceptionnel.",
              rating: 5
            },
            {
              name: "Jean-Pierre T.",
              role: "Entrepreneur, Somone",
              content: "Infotech Pro a développé notre site web e-commerce de A à Z. Un travail soigné, dans les délais, et une vraie écoute de nos besoins. Bravo à toute l'équipe.",
              rating: 5
            }
          ].map((testimonial, i) => (
            <MotionDiv
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="glass-card hover:glass-card-hover flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-1 mb-6">
                  {Array.from({ length: testimonial.rating }).map((_, j) => (
                    <span key={j} className="text-yellow-400 text-xl">★</span>
                  ))}
                </div>
                <p className="text-slate-600 leading-relaxed mb-8 italic">"{testimonial.content}"</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-navy font-bold text-lg">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-navy">{testimonial.name}</h4>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{testimonial.role}</p>
                </div>
              </div>
            </MotionDiv>
          ))}
        </div>
      </section>
    </main>
  );
}
