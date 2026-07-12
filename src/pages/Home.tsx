import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Satellite, Shield, Code, Settings, Share2, Database, Laptop, CheckCircle, Wifi, MonitorPlay, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import SEO from '../components/SEO';
import OptimizedImage from '../components/OptimizedImage';

const MotionDiv = motion.div;

const DEFAULT_CONTENT = {
  heroBadge: "Expertise Certifiée",
  heroTitle: "L'informatique <br /> sans compromis.",
  heroSubtitle: "Partenaire technique privilégié sur la Petite Côte pour vos installations Starlink, vidéosurveillance, logiciels de gestion et développements Web.",
  starlinkTitle: "Installation Starlink",
  starlinkDesc: "Haut débit par satellite partout, même en zone isolée. Vitesse stable et latence faible pour un confort optimal.",
  logicielTitle: "Logiciels & Web",
  logicielDesc: "Solutions sur mesure pour automatiser votre activité : suivi des ventes, gestion des stocks, comptabilité et sites internet.",
  videoTitle: "Vidéosurveillance",
  videoDesc: "Caméras HD et accès distant sécurisé sur smartphone pour votre villa, hôtel ou commerce.",
  urgentText: "Besoin d'une intervention rapide ?",
  urgentPhone: "+221 76 695 27 67"
};

export default function Home() {
  const content = usePageContent('home', DEFAULT_CONTENT);

  return (
    <main className="pb-20 pt-8">
      <SEO 
        title="Installation Starlink, Vidéosurveillance & Dev Web - Saly, Sénégal | Infotech Pro Sn" 
        description="Infotech Pro Sn est votre partenaire informatique à Saly Portudal, sur la Petite Côte (Sénégal). Installations Starlink, caméras, réseaux et développement web."
        keywords="téléphonie IP, IPBX, PABX, informatique, assistance informatique, Starlink, CCTV, caméras de sécurité, vidéosurveillance, réseau Wi-Fi, développement web, logiciels de gestion, Saly, Sénégal"
        schema={JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "name": "Infotech Pro Sn",
          "image": "https://infotechpro.sn/logo.png",
          "@id": "https://infotechpro.sn",
          "url": "https://infotechpro.sn",
          "telephone": "+221766952767",
          "email": "infotechprosn@gmail.com",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Quartier Saly",
            "addressLocality": "Saly Portudal",
            "addressRegion": "Thiès",
            "addressCountry": "SN"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": 14.4449,
            "longitude": -17.0252
          },
          "openingHoursSpecification": {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday"
            ],
            "opens": "00:00",
            "closes": "23:59"
          },
          "description": "Expert informatique à Saly Portudal : Starlink, Videsurveillance, Développement Web et Réseau."
        })}
      />

      {/* Hero Section */}
      <section className="container mb-24">
        <MotionDiv 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-navy rounded-[2.5rem] overflow-hidden relative min-h-[85vh] flex items-center shadow-2xl"
        >
          {/* Background image with overlay */}
          <div className="absolute inset-0 z-0">
            <OptimizedImage 
              src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=2000"
              alt="Background technology"
              className="w-full h-full object-cover opacity-30 mix-blend-overlay"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/40"></div>
          </div>
          
          <div className="relative z-10 p-8 md:p-16 lg:p-24 max-w-4xl">
             <MotionDiv
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ delay: 0.2 }}
             >
               <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-accent/20 text-accent font-bold text-sm mb-8 tracking-wider uppercase border border-accent/30">
                 <Shield size={16} />
                 {content.heroBadge}
               </span>
             </MotionDiv>
             
             <h1 
               className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-8 leading-[1.05] tracking-tight" 
               dangerouslySetInnerHTML={{ __html: content.heroTitle }}
             />
             <p className="text-slate-300 text-lg md:text-2xl leading-relaxed mb-12 max-w-2xl font-medium">
               {content.heroSubtitle}
             </p>
             <div className="flex flex-col sm:flex-row gap-4">
               <Link to="/services" className="bg-accent text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-accent-deep transition-all flex items-center justify-center gap-2 group">
                 Découvrir nos services 
                 <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
               </Link>
               <Link to="/contact" className="bg-white/5 backdrop-blur-md border border-white/10 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center">
                 Demander un devis
               </Link>
             </div>
          </div>
        </MotionDiv>
      </section>

      {/* Services Section */}
      <section className="container mb-24">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div className="max-w-3xl">
            <h2 className="text-4xl md:text-5xl font-bold text-navy mb-4 tracking-tight">Nos Domaines d'Expertise</h2>
            <p className="text-muted text-lg md:text-xl font-medium">Des solutions complètes pour votre transformation numérique et la sécurité de vos infrastructures sur la Petite Côte.</p>
          </div>
          <Link to="/services" className="shrink-0 text-accent font-bold hover:text-accent-deep flex items-center gap-2 group text-lg">
            Voir tous les services <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Starlink */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group rounded-3xl overflow-hidden relative h-[450px] flex flex-col justify-end p-8 shadow-sm hover:shadow-xl transition-all duration-500"
          >
             <OptimizedImage 
                src="https://images.unsplash.com/photo-1614315584501-447a16f2c00a?auto=format&fit=crop&q=80&w=800" 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                alt="Installation Starlink" 
             />
             <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-transparent"></div>
             <div className="relative z-10">
               <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-accent/30">
                 <Satellite size={28} />
               </div>
               <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">{content.starlinkTitle}</h3>
               <p className="text-slate-200 line-clamp-2 mb-6 font-medium">{content.starlinkDesc}</p>
               <Link to="/services" className="text-accent font-bold flex items-center gap-2 group-hover:gap-3 transition-all">
                 Détails de l'offre <ArrowRight size={16} />
               </Link>
             </div>
          </MotionDiv>

          {/* Card 2: Vidéosurveillance */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="group rounded-3xl overflow-hidden relative h-[450px] flex flex-col justify-end p-8 shadow-sm hover:shadow-xl transition-all duration-500"
          >
             <OptimizedImage 
                src="https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=800" 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                alt="Vidéosurveillance et Sécurité" 
             />
             <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-transparent"></div>
             <div className="relative z-10">
               <div className="w-14 h-14 bg-teal rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-teal/30">
                 <Shield size={28} />
               </div>
               <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">{content.videoTitle}</h3>
               <p className="text-slate-200 line-clamp-2 mb-6 font-medium">{content.videoDesc}</p>
               <Link to="/services" className="text-teal font-bold flex items-center gap-2 group-hover:gap-3 transition-all">
                 Nos installations <ArrowRight size={16} />
               </Link>
             </div>
          </MotionDiv>

          {/* Card 3: Logiciels & Web */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="group rounded-3xl overflow-hidden relative h-[450px] flex flex-col justify-end p-8 shadow-sm hover:shadow-xl transition-all duration-500"
          >
             <OptimizedImage 
                src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800" 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                alt="Logiciels de gestion et Développement Web" 
             />
             <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-transparent"></div>
             <div className="relative z-10">
               <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-blue-500/30">
                 <Code size={28} />
               </div>
               <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">{content.logicielTitle}</h3>
               <p className="text-slate-200 line-clamp-2 mb-6 font-medium">{content.logicielDesc}</p>
               <Link to="/services" className="text-blue-400 font-bold flex items-center gap-2 group-hover:gap-3 transition-all">
                 Voir les solutions <ArrowRight size={16} />
               </Link>
             </div>
          </MotionDiv>
        </div>
      </section>

      {/* Emergency CTA */}
      <section className="container mb-32">
        <MotionDiv 
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-accent/5 border border-accent/20 rounded-[2.5rem] p-8 md:p-12 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start lg:items-center gap-6 text-center sm:text-left">
            <div className="w-24 h-24 bg-accent rounded-full flex items-center justify-center text-white shrink-0 shadow-xl shadow-accent/30 relative">
              <div className="absolute inset-0 bg-accent rounded-full animate-ping opacity-20"></div>
              <MessageSquare size={40} />
            </div>
            <div>
              <h3 className="text-3xl md:text-4xl font-black text-navy mb-3">{content.urgentText}</h3>
              <p className="text-slate-600 text-lg font-medium max-w-xl">Notre équipe technique est prête à intervenir rapidement à domicile ou en entreprise sur Saly, Mbour et la Somone.</p>
            </div>
          </div>
          <a 
            href="https://wa.me/221766952767" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="shrink-0 bg-[#25D366] text-white px-10 py-5 rounded-2xl font-black text-xl md:text-2xl hover:bg-[#20bd5a] hover:scale-105 transition-all flex items-center gap-4 shadow-lg shadow-green-500/20"
          >
             <svg className="w-8 h-8 fill-current" viewBox="0 0 32 32">
               <path d="M16.05 2.05c-7.7 0-13.9 6.2-13.9 13.9 0 2.46.64 4.86 1.85 6.98L2 29.95l7.18-1.88c2.05 1.1 4.38 1.68 6.82 1.68 7.68 0 13.9-6.2 13.9-13.9S23.75 2.05 16.05 2.05z"></path>
             </svg>
             {content.urgentPhone}
          </a>
        </MotionDiv>
      </section>

      {/* Testimonials Section */}
      <section className="container mb-24">
        <div className="text-center mb-16">
          <span className="inline-block py-1 px-3 rounded-full bg-slate-100 text-slate-600 font-bold text-sm mb-4 tracking-widest uppercase">
            Avis Clients
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-navy mb-6 tracking-tight">Ils nous font confiance</h2>
          <p className="text-muted max-w-2xl mx-auto text-xl font-medium">Découvrez les retours d'expérience de nos clients sur la Petite Côte.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Amadou Diallo",
              role: "4 avis",
              content: "L'installation Starlink s'est déroulée de manière très professionnelle. Une équipe réactive et compétente. Je recommande vivement pour toutes les zones isolées.",
              rating: 5,
              time: "il y a 2 mois"
            },
            {
              name: "Marie Ndiaye",
              role: "2 avis",
              content: "Notre réseau Wi-Fi était une catastrophe. Infotech Pro a tout refait à neuf et installé des caméras de sécurité de haute qualité. Le service après-vente est exceptionnel.",
              rating: 5,
              time: "il y a 3 semaines"
            },
            {
              name: "Jean-Pierre T.",
              role: "1 avis",
              content: "Infotech Pro a développé notre site web e-commerce de A à Z. Un travail soigné, dans les délais, et une vraie écoute de nos besoins. Bravo à toute l'équipe.",
              rating: 5,
              time: "il y a 4 mois"
            }
          ].map((testimonial, i) => (
            <MotionDiv
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-xl transition-shadow"
            >
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-xl shrink-0">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-lg">{testimonial.name}</h4>
                    <p className="text-sm text-slate-500 font-medium">{testimonial.role}</p>
                  </div>
                  <div className="ml-auto w-8 h-8 shrink-0 opacity-100">
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  </div>
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <svg key={j} className={`w-5 h-5 ${j < testimonial.rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm font-medium text-slate-400">{testimonial.time}</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-lg font-medium italic">"{testimonial.content}"</p>
              </div>
            </MotionDiv>
          ))}
        </div>

        <MotionDiv 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <a
            href="https://share.google/mBZSnGU9KPdJBFxaI"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-white border border-slate-200 text-slate-800 hover:border-accent hover:text-accent hover:shadow-xl font-bold py-5 px-10 rounded-2xl transition-all text-lg group"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true" focusable="false">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Voir tous nos avis sur Google
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform ml-2" />
          </a>
        </MotionDiv>
      </section>
    </main>
  );
}

