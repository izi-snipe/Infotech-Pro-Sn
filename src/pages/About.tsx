import React from 'react';
import { motion } from 'motion/react';
import { Target, Lightbulb, Users, Award, Shield, Settings, CheckCircle, ArrowRight, Zap, Globe, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import OptimizedImage from '../components/OptimizedImage';

const MotionDiv = motion.div;

const DEFAULT_CONTENT = {
  badge: "À propos d'Infotech Pro Sn",
  title: "Expertise technique,\n<span class=\"text-accent\">engagement local.</span>",
  subtitle: "Infotech Pro Sn est née de la volonté d'offrir un support technique de haut niveau à Saly et Mbour, alliant réactivité internationale et proximité sénégalaise.",
  histoireTitle: "Notre Histoire",
  histoireP1: "Basée au cœur de la Petite Côte, notre agence s'est rapidement imposée comme le partenaire de confiance des particuliers et des professionnels exigeants.",
  histoireP2: "De l'installation de solutions de connectivité par satellite à la sécurisation des espaces par la vidéosurveillance intelligente, nous repoussons les limites du possible pour connecter le Sénégal au reste du monde.",
  mission: "Simplifier la technologie pour nos clients au quotidien.",
  vision: "Devenir le pilier technologique de la Petite Côte.",
  event1Badge: "Présence Internationale",
  event1Title: "GITEX Africa",
  event1Image: "https://gitexafrica.com/images/gitex-africa-logo.svg",
  event1Desc: "Infotech Pro Sn est fière de participer aux événements majeurs de l'innovation technologique en Afrique. Le GITEX Africa nous permet de découvrir les dernières avancées du secteur et de nouer des partenariats stratégiques pour vous offrir les solutions de demain.",
  event1Tag: "Veille technologique & Innovation continue",
  event2Badge: "Partenariat ERP",
  event2Title: "Odoo Show",
  event2Image: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Odoo_logo_rgb.svg",
  event2Desc: "Notre participation active à l'Odoo Show réaffirme notre expertise dans l'intégration de solutions de gestion d'entreprise. Cet événement est l'occasion d'échanger sur les meilleures pratiques et de certifier nos compétences sur la plateforme Odoo.",
  event2Tag: "Expertise certifiée & Solutions de gestion intégrées",
  event3Badge: "Cybersécurité Mondiale",
  event3Title: "GISEC Global",
  event3Image: "https://gisec.ae/images/GisecUpdatedLogo_as.png",
  event3Desc: "Nous participons au salon international de la cybersécurité GISEC pour rester à la pointe des solutions de protection des données et d'infrastructures informatiques. Cet événement incontournable nous permet de renforcer notre pôle sécurité.",
  event3Tag: "Sécurité & Protection des données"
};

export default function About() {
  const content = usePageContent('about', DEFAULT_CONTENT);
  
  const stats = [
    { label: "Interventions", value: "500+", icon: <Zap className="text-orange-500" /> },
    { label: "Clients satisfaits", value: "300+", icon: <Heart className="text-pink-500" /> },
    { label: "Années d'expertise", value: "10+", icon: <Award className="text-accent" /> },
    { label: "Zone couverte", value: "Petite Côte", icon: <Globe className="text-teal" /> },
  ];

  return (
    <main className="pt-24 pb-20 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-teal/5 rounded-full blur-[120px] -z-10" />

      <section className="container">
        {/* Header */}
        <div className="flex flex-col lg:flex-row gap-12 items-end mb-24">
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 px-4 lg:px-0"
          >
            <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">{content.badge}</p>
            <h1 
              className="text-4xl md:text-7xl font-bold text-navy mb-8 leading-tight whitespace-pre-line"
              dangerouslySetInnerHTML={{ __html: content.title }}
            />
            <p className="text-xl text-muted leading-relaxed max-w-2xl">
              {content.subtitle}
            </p>
          </MotionDiv>
          
          <MotionDiv
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex-shrink-0 grid grid-cols-2 gap-4 w-full lg:w-auto"
          >
            {stats.map((stat, i) => (
              <div key={i} className="glass-card !p-6 flex flex-col items-center justify-center text-center">
                <div className="mb-2">{stat.icon}</div>
                <div className="text-2xl font-black text-navy">{stat.value}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </MotionDiv>
        </div>

        {/* Bento Grid - Section 1 */}
        <div className="grid grid-cols-1 md:grid-cols-12 auto-rows-[300px] gap-6 mb-32">
          {/* Main Story Card */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:col-span-8 md:row-span-2 glass-card hover:glass-card-hover p-0 relative overflow-hidden group flex flex-col sm:flex-row"
          >
            <div className="sm:w-1/2 p-8 md:p-12 flex flex-col justify-center relative z-10">
              <h3 className="text-3xl font-bold text-navy mb-6">{content.histoireTitle}</h3>
              <div className="space-y-4 text-lg text-muted leading-relaxed">
                <p>{content.histoireP1}</p>
                <p>{content.histoireP2}</p>
              </div>
            </div>
            <div className="sm:w-1/2 relative min-h-[250px] sm:min-h-full overflow-hidden">
              <OptimizedImage 
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800"
                alt="Notre équipe en action"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent sm:block hidden" />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-transparent sm:hidden block" />
            </div>
          </MotionDiv>

          {/* Mission Card */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="md:col-span-4 md:row-span-1 glass-card hover:glass-card-hover flex flex-col justify-between group"
          >
            <MotionDiv
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col justify-between h-full relative z-10"
            >
              <div className="w-14 h-14 bg-navy text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:bg-accent transition-colors duration-300">
                <Target size={28} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-navy mb-3">Notre Mission</h3>
                <p className="text-base text-muted leading-relaxed font-medium">{content.mission}</p>
              </div>
            </MotionDiv>
            <div className="absolute -bottom-4 -right-4 text-slate-100 opacity-50 group-hover:scale-110 transition-transform duration-500 pointer-events-none">
              <Target size={120} />
            </div>
          </MotionDiv>

          {/* Vision Card */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="md:col-span-4 md:row-span-1 glass-card hover:glass-card-hover flex flex-col justify-between bg-navy text-white group overflow-hidden relative"
          >
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="w-14 h-14 bg-white/10 text-accent rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md">
                <Lightbulb size={28} />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-3 text-white">Notre Vision</h3>
                <p className="text-base text-slate-300 leading-relaxed font-medium">{content.vision}</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
            <div className="absolute -bottom-4 -right-4 text-white/5 opacity-50 group-hover:scale-110 transition-transform duration-500 pointer-events-none">
              <Lightbulb size={120} />
            </div>
          </MotionDiv>
        </div>

        {/* Values Section */}
        <div className="mb-32">
          <div className="flex flex-col items-center mb-16">
            <span className="inline-block py-1.5 px-4 rounded-full bg-accent/10 text-accent font-bold text-sm mb-4 tracking-widest uppercase">
              Nos Valeurs
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-navy tracking-tight text-center">Nos Engagements</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Users size={28} />, title: "Proximité", desc: "Un support local, rapide et toujours à l'écoute de vos besoins spécifiques." },
              { icon: <Shield size={28} />, title: "Fiabilité", desc: "Des solutions technologiques robustes pensées pour durer sur le long terme." },
              { icon: <Award size={28} />, title: "Excellence", desc: "La qualité au cœur de chaque intervention et de chaque ligne de code." },
              { icon: <Settings size={28} />, title: "Innovation", desc: "Toujours à la pointe des dernières technologies pour vous offrir le meilleur." }
            ].map((value, i) => (
              <MotionDiv
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="glass-card hover:glass-card-hover flex flex-col p-8 group border border-slate-200/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-16 h-16 bg-navy/5 text-navy rounded-2xl flex items-center justify-center mb-6 group-hover:bg-accent group-hover:text-white transition-colors duration-300">
                  {value.icon}
                </div>
                <h4 className="text-xl font-bold text-navy mb-3">{value.title}</h4>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">{value.desc}</p>
              </MotionDiv>
            ))}
          </div>
        </div>

        {/* Technological Partners Section */}
        <div className="mb-32">
          <div className="flex flex-col items-center mb-16 text-center">
            <span className="inline-block py-1.5 px-4 rounded-full bg-accent/10 text-accent font-bold text-sm mb-4 tracking-widest uppercase">
              Notre Écosystème
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-navy mb-6 tracking-tight">Partenaires Technologiques</h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed font-medium">
              Nous collaborons avec les leaders de l'industrie pour vous apporter des solutions fiables, performantes et à la pointe de l'innovation.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Starlink", logo: "https://upload.wikimedia.org/wikipedia/commons/a/a8/Starlink_Logo.svg", role: "Connectivité Satellite", desc: "Installation d'équipements pour internet haut débit dans les zones reculées." },
              { name: "Hikvision", logo: "https://upload.wikimedia.org/wikipedia/commons/a/ad/Hikvision_logo.svg", role: "Vidéosurveillance", desc: "Fourniture de caméras et de systèmes de sécurité de haute technologie." },
              { name: "Ubiquiti", logo: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Ubiquiti_Logo_2023.svg", role: "Réseaux & Wi-Fi", desc: "Matériel réseau professionnel pour une couverture Wi-Fi optimale." },
              { name: "Cisco", logo: "https://upload.wikimedia.org/wikipedia/commons/0/08/Cisco_logo_blue_2016.svg", role: "Équipements Réseaux", desc: "Solutions réseaux, routeurs et commutateurs haute performance." },
              { name: "Yeastar", logo: "https://placehold.co/400x150/ffffff/1e293b.png?text=Yeastar&font=montserrat", role: "Téléphonie IP (IPBX)", desc: "Systèmes de communications unifiées et standards téléphoniques VoIP." },
              { name: "Grandstream", logo: "https://placehold.co/400x150/ffffff/1e293b.png?text=Grandstream&font=montserrat", role: "Communications VoIP", desc: "Téléphones IP, passerelles et solutions de visioconférence." },
              { name: "ZKTeco", logo: "https://placehold.co/400x150/ffffff/1e293b.png?text=ZKTeco&font=montserrat", role: "Contrôle d'Accès & Biométrie", desc: "Solutions de pointage, contrôle d'accès et sécurité biométrique." },
              { name: "Odoo", logo: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Odoo_logo_rgb.svg", role: "Logiciels de Gestion", desc: "Déploiement d'ERP complets pour la gestion de votre activité commerciale." }
            ].map((partner, i) => (
              <MotionDiv
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="glass-card flex flex-col justify-between items-center text-center p-8 border border-slate-200/50 hover:border-accent/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="h-24 flex items-center justify-center mb-6 w-full bg-white rounded-xl border border-slate-100 p-4 shadow-sm group-hover:shadow-md transition-shadow">
                  <OptimizedImage src={partner.logo} alt={`Logo ${partner.name}`} className="max-h-full max-w-full object-contain grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300" />
                </div>
                <div>
                  <h4 className="font-bold text-navy mb-2">{partner.name}</h4>
                  <p className="text-xs text-accent font-bold uppercase tracking-wider mb-4">{partner.role}</p>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">{partner.desc}</p>
                </div>
              </MotionDiv>
            ))}
          </div>
        </div>

        {/* Events Section */}
        <div className="mb-32">
          <div className="flex flex-col items-center mb-16 text-center">
            <span className="inline-block py-1.5 px-4 rounded-full bg-accent/10 text-accent font-bold text-sm mb-4 tracking-widest uppercase">
              Notre Rayonnement
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-navy tracking-tight">Événements & Salons</h2>
          </div>
          
          <div className="flex flex-col gap-8">
            <MotionDiv 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl border border-slate-100 p-0 overflow-hidden group flex flex-col md:flex-row shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <div className="md:w-2/5 bg-slate-50 flex items-center justify-center p-12 border-b md:border-b-0 md:border-r border-slate-100 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-accent/5" />
                <OptimizedImage 
                  src={content.event1Image} 
                  alt={content.event1Title} 
                  className="max-w-[200px] w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-500 relative z-10" 
                />
              </div>
              <div className="p-10 md:p-14 flex-1 flex flex-col justify-center bg-white relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 text-accent text-xs font-bold rounded-full mb-6 w-fit">
                  <Globe size={14} />
                  <span>{content.event1Badge}</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-navy mb-4">{content.event1Title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium mb-8 text-lg">
                  {content.event1Desc}
                </p>
                <div className="flex items-center gap-3 text-sm font-bold text-navy">
                  <CheckCircle size={20} className="text-accent" />
                  <span>{content.event1Tag}</span>
                </div>
              </div>
            </MotionDiv>

            <MotionDiv 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl border border-slate-100 p-0 overflow-hidden group flex flex-col md:flex-row shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <div className="md:w-2/5 bg-slate-50 flex items-center justify-center p-12 border-b md:border-b-0 md:border-r border-slate-100 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-accent/5" />
                <OptimizedImage 
                  src={content.event2Image} 
                  alt={content.event2Title} 
                  className="max-w-[200px] w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-500 relative z-10" 
                />
              </div>
              <div className="p-10 md:p-14 flex-1 flex flex-col justify-center bg-white relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 text-accent text-xs font-bold rounded-full mb-6 w-fit">
                  <Globe size={14} />
                  <span>{content.event2Badge}</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-navy mb-4">{content.event2Title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium mb-8 text-lg">
                  {content.event2Desc}
                </p>
                <div className="flex items-center gap-3 text-sm font-bold text-navy">
                  <CheckCircle size={20} className="text-accent" />
                  <span>{content.event2Tag}</span>
                </div>
              </div>
            </MotionDiv>

            <MotionDiv 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl border border-slate-100 p-0 overflow-hidden group flex flex-col md:flex-row shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <div className="md:w-2/5 bg-slate-50 flex items-center justify-center p-12 border-b md:border-b-0 md:border-r border-slate-100 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-accent/5" />
                <OptimizedImage 
                  src={content.event3Image} 
                  alt={content.event3Title} 
                  className="max-w-[200px] w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-500 relative z-10" 
                />
              </div>
              <div className="p-10 md:p-14 flex-1 flex flex-col justify-center bg-white relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 text-accent text-xs font-bold rounded-full mb-6 w-fit">
                  <Globe size={14} />
                  <span>{content.event3Badge}</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-navy mb-4">{content.event3Title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium mb-8 text-lg">
                  {content.event3Desc}
                </p>
                <div className="flex items-center gap-3 text-sm font-bold text-navy">
                  <CheckCircle size={20} className="text-accent" />
                  <span>{content.event3Tag}</span>
                </div>
              </div>
            </MotionDiv>
          </div>
        </div>

        {/* Team / Why us CTA */}
        <MotionDiv 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-navy rounded-3xl p-12 md:p-20 text-white relative overflow-hidden flex flex-col items-center text-center"
        >
          <div className="relative z-10 max-w-3xl">
            <h2 className="text-3xl md:text-5xl font-bold mb-8 leading-tight">
              Prêt à transformer votre espace avec nos solutions innovantes ?
            </h2>
            <div className="flex flex-wrap gap-4 items-center justify-center">
              <Link to="/contact" className="bg-accent text-white px-8 py-4 rounded-xl font-bold hover:bg-accent-deep transition-all flex items-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-1">
                Démarrer un projet <ArrowRight size={20} />
              </Link>
              <Link to="/services" className="bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-xl font-bold hover:bg-white/20 transition-all flex items-center gap-2">
                Voir toutes nos prestations
              </Link>
            </div>
          </div>
          
          {/* Abstract decor */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[100px] translate-x-1/4 -translate-y-1/4 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-teal/10 rounded-full blur-[80px] -translate-x-1/4 translate-y-1/4 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none -translate-x-1/2 -translate-y-1/2" />
        </MotionDiv>
      </section>
    </main>
  );
}
