import React from 'react';
import { motion } from 'motion/react';
import { Target, Lightbulb, Users, Award, Shield, Settings, CheckCircle, ArrowRight, Zap, Globe, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import SEO from '../components/SEO';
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
  vision: "Devenir le pilier technologique de la Petite Côte."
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
      <SEO 
        title="À Propos - Agence Informatique Saly, Sénégal | Infotech Pro Sn" 
        description="Infotech Pro Sn est née de la volonté d'offrir un support technique de haut niveau à Saly et Mbour : Starlink, CCTV, Réseau et Développement sur mesure."
        keywords="à propos, Infotech Pro Sn, Saly, Mbour, Sénégal, informatique, Starlink, vidéosurveillance, réseau"
        schema={JSON.stringify({
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "name": "À Propos de Infotech Pro Sn",
          "description": "L'expertise informatique de proximité au Sénégal sur la Petite Côte.",
          "mainEntity": {
            "@type": "Organization",
            "name": "Infotech Pro Sn",
            "url": "https://infotechpro.sn",
            "logo": "https://infotechpro.sn/logo.png",
            "foundingLocation": "Saly Portudal, Sénégal",
            "description": "Prestataire de services informatiques et télécoms"
          }
        })}
      />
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
        <div className="grid grid-cols-1 md:grid-cols-12 auto-rows-[280px] gap-6 mb-32">
          {/* Main Story Card */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:col-span-8 md:row-span-2 glass-card hover:glass-card-hover flex flex-col justify-center bg-navy/5 relative overflow-hidden group"
          >
            <div className="relative z-10">
              <h3 className="text-3xl font-bold text-navy mb-6">{content.histoireTitle}</h3>
              <div className="space-y-4 text-lg text-muted leading-relaxed">
                <p>{content.histoireP1}</p>
                <p>{content.histoireP2}</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
          </MotionDiv>

          {/* Mission Card */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="md:col-span-4 md:row-span-1 glass-card hover:glass-card-hover flex flex-col justify-between"
          >
            <div className="w-12 h-12 bg-accent/10 text-accent rounded-xl flex items-center justify-center">
              <Target size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-navy mb-2">Notre Mission</h3>
              <p className="text-sm text-muted leading-relaxed font-medium">{content.mission}</p>
            </div>
          </MotionDiv>

          {/* Vision Card */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="md:col-span-4 md:row-span-1 glass-card hover:glass-card-hover flex flex-col justify-between"
          >
            <div className="w-12 h-12 bg-teal/10 text-teal rounded-xl flex items-center justify-center">
              <Lightbulb size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-navy mb-2">Notre Vision</h3>
              <p className="text-sm text-muted leading-relaxed font-medium">{content.vision}</p>
            </div>
          </MotionDiv>
        </div>

        {/* Values Section */}
        <div className="mb-32">
          <div className="flex items-center gap-4 mb-16">
            <div className="h-px bg-slate-200 flex-grow" />
            <h2 className="text-3xl font-bold text-navy shrink-0">Nos Engagements</h2>
            <div className="h-px bg-slate-200 flex-grow" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: <Users size={24} />, title: "Proximité", desc: "Un support local, rapide et à l'écoute." },
              { icon: <Shield size={24} />, title: "Fiabilité", desc: "Des solutions robustes sur le long terme." },
              { icon: <Award size={24} />, title: "Excellence", desc: "La qualité au cœur de chaque intervention." },
              { icon: <Settings size={24} />, title: "Innovation", desc: "Toujours à la pointe des technologies." }
            ].map((value, i) => (
              <MotionDiv
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="glass-card hover:glass-card-hover text-center !p-10"
              >
                <div className="w-14 h-14 bg-slate-100 text-navy rounded-2xl flex items-center justify-center mx-auto mb-6">
                  {value.icon}
                </div>
                <h4 className="text-lg font-bold text-navy mb-3">{value.title}</h4>
                <p className="text-sm text-muted font-medium leading-relaxed">{value.desc}</p>
              </MotionDiv>
            ))}
          </div>
        </div>

        {/* Technological Partners Section */}
        <div className="mb-32">
          <div className="text-center mb-16">
            <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">Notre Écosystème</p>
            <h2 className="text-3xl md:text-5xl font-bold text-navy mb-6">Partenaires Technologiques</h2>
            <p className="text-muted max-w-2xl mx-auto text-lg leading-relaxed">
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
              { name: "Odoo", logo: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Odoo_logo_rgb.svg", role: "Logiciels de Gestion", desc: "Déploiement d'ERP complets pour la gestion de votre activité commerciale." }
            ].map((partner, i) => (
              <MotionDiv
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="glass-card flex flex-col justify-between items-center text-center p-8 border hover:border-accent/30 transition-all group"
              >
                <div className="h-20 flex items-center justify-center mb-6 w-full bg-white rounded-xl border border-slate-100 p-4 shadow-sm group-hover:shadow transition-shadow">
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
          <div className="flex items-center gap-4 mb-16">
            <div className="h-px bg-slate-200 flex-grow" />
            <h2 className="text-3xl font-bold text-navy shrink-0">Événements & Salons</h2>
            <div className="h-px bg-slate-200 flex-grow" />
          </div>

          <div className="flex flex-col gap-8">
            <MotionDiv 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card bg-navy/5 border-none p-0 overflow-hidden group flex flex-col md:flex-row shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <div className="md:w-2/5 md:bg-white flex items-center justify-center p-12 border-b md:border-b-0 md:border-r border-slate-100/50">
                <OptimizedImage 
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/GITEX_logo.svg/512px-GITEX_logo.svg.png" 
                  alt="GITEX Africa Logo" 
                  className="max-w-[200px] w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-500" 
                />
              </div>
              <div className="p-10 md:p-12 flex-1 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 text-accent text-xs font-bold rounded-full mb-4 w-fit">
                  <Globe size={14} />
                  <span>Présence Internationale</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-navy mb-4">GITEX Africa</h3>
                <p className="text-muted leading-relaxed font-medium mb-6">
                  Infotech Pro Sn est fière de participer aux événements majeurs de l'innovation technologique en Afrique. Le GITEX Africa nous permet de découvrir les dernières avancées du secteur et de nouer des partenariats stratégiques pour vous offrir les solutions de demain.
                </p>
                <div className="flex items-center gap-3 text-sm font-bold text-navy">
                  <CheckCircle size={18} className="text-accent" />
                  <span>Veille technologique & Innovation continue</span>
                </div>
              </div>
            </MotionDiv>

            <MotionDiv 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card bg-navy/5 border-none p-0 overflow-hidden group flex flex-col md:flex-row shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <div className="md:w-2/5 md:bg-white flex items-center justify-center p-12 border-b md:border-b-0 md:border-r border-slate-100/50">
                <OptimizedImage 
                  src="https://upload.wikimedia.org/wikipedia/commons/4/4d/Odoo_logo_rgb.svg" 
                  alt="Odoo Show Logo" 
                  className="max-w-[200px] w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-500" 
                />
              </div>
              <div className="p-10 md:p-12 flex-1 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 text-accent text-xs font-bold rounded-full mb-4 w-fit">
                  <Globe size={14} />
                  <span>Partenariat ERP</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-navy mb-4">Odoo Show</h3>
                <p className="text-muted leading-relaxed font-medium mb-6">
                  Notre participation active à l'Odoo Show réaffirme notre expertise dans l'intégration de solutions de gestion d'entreprise. Cet événement est l'occasion d'échanger sur les meilleures pratiques et de certifier nos compétences sur la plateforme Odoo.
                </p>
                <div className="flex items-center gap-3 text-sm font-bold text-navy">
                  <CheckCircle size={18} className="text-accent" />
                  <span>Expertise certifiée & Solutions de gestion intégrées</span>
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
          className="bg-navy rounded-[2rem] p-12 md:p-20 text-white relative overflow-hidden"
        >
          <div className="relative z-10 max-w-3xl">
            <h2 className="text-3xl md:text-5xl font-bold mb-8 italic leading-tight">
              Prêt à transformer votre espace avec nos solutions innovantes ?
            </h2>
            <div className="flex flex-wrap gap-6 items-center">
              <Link to="/contact" className="bg-accent text-white px-8 py-4 rounded-xl font-bold hover:bg-accent-deep transition-all flex items-center gap-2">
                Démarrer un projet <ArrowRight size={20} />
              </Link>
              <Link to="/services" className="text-white/70 hover:text-white font-bold transition-colors">
                Voir toutes nos prestations &rarr;
              </Link>
            </div>
          </div>
          
          {/* Abstract decor */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[100px] translate-x-1/4 -translate-y-1/4" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-teal/10 rounded-full blur-[80px] -translate-x-1/4 translate-y-1/4" />
        </MotionDiv>
      </section>
    </main>
  );
}
