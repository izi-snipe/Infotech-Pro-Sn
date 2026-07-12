import React from 'react';
import { motion } from 'motion/react';
import { Video, Camera, Film, Cast, MonitorPlay, Presentation, Mic, Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import SEO from '../components/SEO';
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
      <SEO 
        title="Streaming Live & Événementiel - Dakar, Saly, Mbour | Infotech Pro Sn" 
        description="Captation vidéo, live streaming multi-caméras, montage et solutions de visioconférence professionnelle pour vos événements au Sénégal."
        keywords="streaming, live streaming, événementiel, captation vidéo, montage vidéo, visioconférence, Dakar, Saly, Mbour, Sénégal"
        schema={JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          "name": "Streaming & Événementiel",
          "description": "Captation vidéo, live streaming, montage technique et solutions de visioconférence pour vos événements.",
          "provider": {
            "@type": "LocalBusiness",
            "name": "Infotech Pro Sn",
            "address": {
              "@type": "PostalAddress",
              "addressLocality": "Saly",
              "addressCountry": "SN"
            }
          }
        })}
      />
      <div className="container">
        {/* Header Section */}
        <div className="text-center mb-16 px-4">
          <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">{content.badge}</p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-navy mb-6">
            {content.title}
          </h1>
          <p className="text-lg text-muted max-w-3xl mx-auto leading-relaxed">
            {content.subtitle}
          </p>
        </div>

        {/* Hero Image / Video Placeholder */}
        <MotionDiv
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white mb-24 max-w-5xl mx-auto"
        >
          <div className="aspect-[21/9] bg-navy flex items-center justify-center relative">
            <OptimizedImage 
              src="https://images.unsplash.com/photo-1522869635100-9f4c5e86af0c?auto=format&fit=crop&w=1600&q=80" 
              className="absolute inset-0 w-full h-full object-cover opacity-70" 
              alt="Régie vidéo et équipement de streaming"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent"></div>
            
            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
              <span className="px-4 py-1.5 bg-accent text-white rounded-full text-xs font-bold uppercase tracking-wider mb-4 inline-block shadow-lg">
                Régie & Diffusion
              </span>
              <h2 className="text-2xl md:text-4xl font-bold text-white mb-2">{content.heroTitle}</h2>
              <p className="text-white/80 md:text-lg max-w-2xl font-medium">{content.heroDesc}</p>
            </div>
          </div>
        </MotionDiv>

        {/* Services Grid */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-navy">Nos Services de Production</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <Camera size={28} />,
                title: "Captation Vidéo Multicaméra",
                desc: "Couverture de galas, séminaires et conférences avec plusieurs angles de vue pour une production dynamique.",
                color: "text-accent",
                bg: "bg-accent/10"
              },
              {
                icon: <Cast size={28} />,
                title: "Live Streaming Platform",
                desc: "Diffusion en direct vers YouTube, Facebook, LinkedIn ou vos plateformes privées avec habillage graphique.",
                color: "text-teal",
                bg: "bg-teal/10"
              },
              {
                icon: <Presentation size={28} />,
                title: "Visioconférence & Hybride",
                desc: "Mise en relation fluide pour vos réunions d'entreprise complexes, avec intégration d'intervenants distants.",
                color: "text-blue-500",
                bg: "bg-blue-500/10"
              },
              {
                icon: <Film size={28} />,
                title: "Montage & Post-Production",
                desc: "Création de teasers, aftermovies, et montage institutionnel pour mettre en valeur votre image de marque.",
                color: "text-purple-500",
                bg: "bg-purple-500/10"
              },
              {
                icon: <Mic size={28} />,
                title: "Sonorisation Pro",
                desc: "Prise de son impeccable avec micros sans fil, de table ou cravate pour garantir un message clair.",
                color: "text-orange-500",
                bg: "bg-orange-500/10"
              },
              {
                icon: <MonitorPlay size={28} />,
                title: "Studios & Équipements",
                desc: "Location et installation d'écrans géants, éclairage et matériel de pointe pour vos salles de réunion.",
                color: "text-rose-500",
                bg: "bg-rose-500/10"
              }
            ].map((service, i) => (
              <MotionDiv 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card hover:glass-card-hover border p-8 flex flex-col items-start gap-4 transition-all"
              >
                <div className={`w-14 h-14 rounded-2xl ${service.bg} ${service.color} flex items-center justify-center`}>
                  {service.icon}
                </div>
                <h3 className="text-xl font-bold text-navy">{service.title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium">
                  {service.desc}
                </p>
              </MotionDiv>
            ))}
          </div>
        </div>

        {/* Use Cases Section */}
        <div className="glass-card mb-24 overflow-hidden border">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-8 md:p-12 flex flex-col justify-center">
              <h3 className="text-accent font-bold uppercase tracking-widest text-sm mb-4">Secteurs & Adaptabilité</h3>
              <h2 className="text-3xl font-bold text-navy mb-6">À qui s'adressent nos solutions de diffusion ?</h2>
              <ul className="space-y-6">
                {[
                  { title: "Grandes Entreprises & Institutions", text: "Assemblées générales, communications internes, lancements de produits." },
                  { title: "Événementiel & Spectacles", text: "Festivals, concerts, rencontres culturelles et sportives." },
                  { title: "Éducation & Formation", text: "Cours magistraux en direct, webinaires, E-learning professionnel." }
                ].map((item, i) => (
                  <li key={i} className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-navy/5 flex items-center justify-center shrink-0 mt-1">
                      <Users size={16} className="text-navy" />
                    </div>
                    <div>
                      <h4 className="font-bold text-navy">{item.title}</h4>
                      <p className="text-slate-500 text-sm font-medium mt-1">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-slate-100 min-h-[300px] lg:min-h-full relative">
              <OptimizedImage 
                src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80" 
                alt="Conférence entreprise" 
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* CTA */}
        <MotionDiv 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-navy rounded-3xl p-8 md:p-16 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent rounded-full filter blur-[100px] opacity-30 mix-blend-screen"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal rounded-full filter blur-[100px] opacity-20 mix-blend-screen"></div>
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Prêt à digitaliser votre prochain événement ?</h2>
            <p className="text-white/80 mb-10 text-lg">
              Contactez notre équipe de techniciens audiovisuels pour obtenir un devis personnalisé selon la taille et les besoins de votre projet.
            </p>
            <Link to="/contact">
              <button className="bg-accent hover:bg-white hover:text-navy text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 mx-auto transition-all shadow-lg hover:shadow-xl active:scale-95">
                Demander un Devis <ArrowRight size={20} />
              </button>
            </Link>
          </div>
        </MotionDiv>
      </div>
    </main>
  );
}
