import React from 'react';
import { motion } from 'motion/react';
import { Video, Camera, Film, Cast, MonitorPlay, Presentation, Mic, Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import OptimizedImage from '../components/OptimizedImage';

const MotionDiv = motion.div;

const DEFAULT_CONTENT = {
  badge: "Entreprise & Événementiel",
  title: "Captation & Live Streaming",
  subtitle: "Nous proposons des solutions professionnelles sur-mesure pour la couverture de vos événements. De la captation d'image à la diffusion en direct, en passant par le montage vidéo et la visioconférence.",
  heroTitle: "Qualité Broadcast pour vos événements",
  heroDesc: "Faites rayonner votre entreprise à l'international grâce à une diffusion en direct stable et professionnelle sur les plateformes de votre choix."
};

export default function Streaming() {
  const content = usePageContent('streaming', DEFAULT_CONTENT);

  return (
    <main className="pt-24 pb-20">
      <div className="container">
        {/* Header Section */}
        <div className="flex flex-col items-center text-center mb-16 px-4">
          <span className="inline-block py-1.5 px-4 rounded-full bg-accent/10 text-accent font-bold text-sm mb-6 tracking-widest uppercase border border-accent/20">
            {content.badge}
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold text-navy mb-6 tracking-tight">
            {content.title}
          </h1>
          <p className="text-lg md:text-xl text-slate-500 max-w-3xl mx-auto leading-relaxed font-medium">
            {content.subtitle}
          </p>
        </div>

        {/* Hero Image / Video Placeholder */}
        <MotionDiv
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-[2.5rem] overflow-hidden shadow-2xl mb-24 max-w-6xl mx-auto group"
        >
          <div className="aspect-[16/9] md:aspect-[21/9] bg-navy flex items-center justify-center relative">
            <OptimizedImage 
              src="https://images.unsplash.com/photo-1522869635100-9f4c5e86af0c?auto=format&fit=crop&w=1600&q=80" 
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-70 group-hover:scale-105 transition-all duration-1000" 
              alt="Régie vidéo et équipement de streaming"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/50 to-transparent"></div>
            
            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
              <span className="px-4 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full text-xs font-bold uppercase tracking-wider mb-6 inline-block">
                Régie & Diffusion
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">{content.heroTitle}</h2>
              <p className="text-slate-300 md:text-xl max-w-3xl font-medium leading-relaxed">{content.heroDesc}</p>
            </div>
          </div>
        </MotionDiv>

        {/* Services Grid */}
        <div className="mb-32">
          <div className="flex flex-col items-center mb-16 text-center">
            <span className="inline-block py-1.5 px-4 rounded-full bg-slate-100 text-slate-600 font-bold text-sm mb-4 tracking-widest uppercase">
              Savoir-Faire
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-navy tracking-tight">Nos Services de Production</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Camera size={32} />,
                title: "Captation Vidéo Multicaméra",
                desc: "Couverture de galas, séminaires et conférences avec plusieurs angles de vue pour une production dynamique et professionnelle.",
                color: "text-accent",
                bg: "bg-accent/10"
              },
              {
                icon: <Cast size={32} />,
                title: "Live Streaming",
                desc: "Diffusion en direct fluide et stable vers YouTube, Facebook, LinkedIn ou vos plateformes privées avec habillage graphique.",
                color: "text-teal",
                bg: "bg-teal/10"
              },
              {
                icon: <Presentation size={32} />,
                title: "Visioconférence & Hybride",
                desc: "Mise en relation fluide pour vos réunions d'entreprise complexes, avec intégration d'intervenants distants en haute définition.",
                color: "text-blue-500",
                bg: "bg-blue-500/10"
              },
              {
                icon: <Film size={32} />,
                title: "Montage & Post-Production",
                desc: "Création de teasers, aftermovies, et montage institutionnel pour mettre en valeur votre image de marque après l'événement.",
                color: "text-purple-500",
                bg: "bg-purple-500/10"
              },
              {
                icon: <Mic size={32} />,
                title: "Sonorisation Professionnelle",
                desc: "Prise de son impeccable avec micros sans fil, de table ou cravate pour garantir un message clair et audible pour tous.",
                color: "text-orange-500",
                bg: "bg-orange-500/10"
              },
              {
                icon: <MonitorPlay size={32} />,
                title: "Écrans & Éclairage",
                desc: "Location et installation d'écrans géants, éclairage de scène et matériel de pointe pour sublimer vos espaces.",
                color: "text-rose-500",
                bg: "bg-rose-500/10"
              }
            ].map((service, i) => (
              <MotionDiv 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 hover:border-slate-200 transition-all duration-300 group flex flex-col items-start gap-5"
              >
                <div className={`w-16 h-16 rounded-2xl ${service.bg} ${service.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  {service.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-navy mb-3">{service.title}</h3>
                  <p className="text-slate-500 leading-relaxed font-medium">
                    {service.desc}
                  </p>
                </div>
              </MotionDiv>
            ))}
          </div>
        </div>

        {/* Use Cases Section */}
        <div className="bg-white rounded-[2.5rem] mb-32 overflow-hidden border border-slate-100 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-10 md:p-16 lg:p-20 flex flex-col justify-center">
              <span className="inline-block py-1.5 px-4 rounded-full bg-teal/10 text-teal font-bold text-xs mb-6 tracking-widest uppercase w-fit">
                Secteurs & Adaptabilité
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-navy mb-10 leading-tight">À qui s'adressent nos solutions de diffusion ?</h2>
              <ul className="space-y-8">
                {[
                  { title: "Grandes Entreprises & Institutions", text: "Assemblées générales, communications internes, lancements de produits." },
                  { title: "Événementiel & Spectacles", text: "Festivals, concerts, rencontres culturelles et sportives." },
                  { title: "Éducation & Formation", text: "Cours magistraux en direct, webinaires, E-learning professionnel." }
                ].map((item, i) => (
                  <li key={i} className="flex gap-5 group">
                    <div className="w-12 h-12 rounded-full bg-navy/5 flex items-center justify-center shrink-0 mt-1 group-hover:bg-accent group-hover:text-white transition-colors duration-300 text-navy">
                      <Users size={20} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-navy mb-1">{item.title}</h4>
                      <p className="text-slate-500 font-medium leading-relaxed">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-navy min-h-[400px] lg:min-h-full relative overflow-hidden group">
              <OptimizedImage 
                src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80" 
                alt="Conférence entreprise" 
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy/60 to-transparent"></div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <MotionDiv 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-navy rounded-[2.5rem] p-12 md:p-20 text-center relative overflow-hidden flex flex-col items-center shadow-2xl"
        >
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/20 rounded-full filter blur-[120px] pointer-events-none translate-x-1/4 -translate-y-1/4"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal/20 rounded-full filter blur-[100px] pointer-events-none -translate-x-1/4 translate-y-1/4"></div>
          
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">Prêt à digitaliser votre prochain événement ?</h2>
            <p className="text-white/80 mb-10 text-lg md:text-xl font-medium max-w-2xl mx-auto">
              Contactez notre équipe de techniciens audiovisuels pour obtenir un accompagnement et un devis personnalisé selon la taille et les besoins de votre projet.
            </p>
            <div className="flex justify-center">
              <Link to="/contact">
                <button className="bg-accent hover:bg-accent-deep text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
                  Obtenir un devis gratuit <ArrowRight size={20} />
                </button>
              </Link>
            </div>
          </div>
        </MotionDiv>
      </div>
    </main>
  );
}
