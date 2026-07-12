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
  urgentPhone: "+221 76 695 27 67"
};

export default function Home() {
  const content = usePageContent('home', DEFAULT_CONTENT);

  return (
    <main className="pb-20 pt-10">
      <SEO 
        title="Installation Starlink, Vidéosurveillance & Dev Web - Saly, Sénégal | Infotech Pro Sn" 
        description="Infotech Pro Sn est votre partenaire informatique à Saly Portudal, sur la Petite Côte (Sénégal). Installations Starlink, caméras, réseaux et développement web."
        keywords="informatique, assistance informatique, Starlink, CCTV, caméras de sécurité, vidéosurveillance, réseau Wi-Fi, développement web, logiciels de gestion, Saly, Sénégal"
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
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg shrink-0">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">{testimonial.name}</h4>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-slate-500">{testimonial.role}</p>
                    </div>
                  </div>
                  <div className="ml-auto w-6 h-6 shrink-0 opacity-80">
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <svg key={j} className={`w-4 h-4 ${j < testimonial.rating ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-xs text-slate-500">{testimonial.time}</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-sm">"{testimonial.content}"</p>
              </div>
            </MotionDiv>
          ))}
        </div>

        <MotionDiv 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <a
            href="https://share.google/mBZSnGU9KPdJBFxaI"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-white border border-slate-200 text-slate-800 hover:border-accent hover:text-accent hover:shadow-lg font-bold py-4 px-8 rounded-full transition-all"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true" focusable="false">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Voir tous nos avis sur Google
          </a>
        </MotionDiv>
      </section>
    </main>
  );
}
