import React from 'react';
import { motion } from 'motion/react';
import { Shield, Settings, Database, Laptop, Network } from 'lucide-react';
import FAQ from '../components/FAQ';
import { usePageContent } from '../hooks/usePageContent';
import SEO from '../components/SEO';
import OptimizedImage from '../components/OptimizedImage';
import QuoteSimulator from '../components/QuoteSimulator';

const MotionDiv = motion.div;

const DEFAULT_CONTENT = {
  badge: "Prestations",
  title: "Des prestations complètes",
  subtitle: "Découvrez nos solutions technologiques de pointe et notre offre complète d'assistance pour vous accompagner au quotidien.",
  box1Title: "Logiciels de Gestion",
  box1Desc: "Solutions complètes pour les hôtels, restaurants, quincailleries et commerces.",
  box2Title: "Installation Starlink",
  box2Desc: "Connexion internet haut débit par satellite pour les zones reculées.",
  box3Title: "Vidéosurveillance (CCTV)",
  box3Desc: "Systèmes de sécurité intelligents avec accès distant sécurisé.",
  box4Title: "Développement Web",
  box4Desc: "Création d'applications sur mesure et sites vitrines optimisés SEO."
};

const detailedServices = [
  {
    title: "Maintenance informatique",
    image: "https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&w=1200&q=80",
    items: [
      "Entretien et dépannage de postes de travail",
      "Correction de pannes et optimisation système",
      "Installation et mise à jour de logiciels",
      "Support sur site ou à distance"
    ]
  },
  {
    title: "Réseaux et administration",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
    items: [
      "Création de réseaux internes",
      "Administration et organisation des accès",
      "Connexion de postes et équipements",
      "Stabilité et sécurisation de l'infrastructure"
    ]
  },
  {
    title: "Gestion de données et sécurité",
    image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80",
    items: [
      "Organisation et protection des données",
      "Sauvegarde et récupération",
      "Bonnes pratiques de sécurité",
      "Accompagnement pour limiter les incidents"
    ]
  },
  {
    title: "Logiciels et équipements",
    image: "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80",
    items: [
      "Création de supports visuels et infographie",
      "Vente de licences et logiciels professionnels",
      "Vente de produits informatiques et accessoires",
      "Conseils d'achat selon vos besoins"
    ]
  },
  {
    title: "Téléphonie IP (IPBX & PABX)",
    image: "https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=1200&q=80",
    items: [
      "Installation de standards téléphoniques IPBX et PABX",
      "Configuration de la téléphonie sur IP (VoIP)",
      "Câblage téléphonique et interconnexion de sites",
      "Maintenance et gestion de parc téléphonique"
    ]
  }
];

export default function Services() {
  const content = usePageContent('services', DEFAULT_CONTENT);

  return (
    <main className="pt-24 pb-20">
      <SEO 
        title="Solutions Informatiques & Installations - Starlink, Réseaux, Logiciels | Infotech Pro Sn" 
        description="Expert en installation de kit Starlink, vidéosurveillance CCTV, systèmes réseaux complets et développement de logiciels sur mesure à Saly au Sénégal."
        keywords="téléphonie IP, IPBX, PABX, assistance informatique, logiciels de gestion, Starlink, CCTV, vidéosurveillance, réseau, développement web, informatique, Saly, Sénégal, installation"
        schema={JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          "itemListElement": [
            {
              "@type": "Service",
              "position": 1,
              "name": "Installation Starlink",
              "description": "Installation complète de votre matériel Starlink pour un internet satellite haut débit performant, peu importe votre localisation.",
              "provider": {
                "@type": "LocalBusiness",
                "name": "Infotech Pro Sn"
              }
            },
            {
              "@type": "Service",
              "position": 2,
              "name": "Vidéosurveillance (CCTV)",
              "description": "Sécurisez vos locaux professionnels ou votre domicile avec nos systèmes de vidéosurveillance modernes et visualisables sur smartphone.",
              "provider": {
                "@type": "LocalBusiness",
                "name": "Infotech Pro Sn"
              }
            },
            {
              "@type": "Service",
              "position": 3,
              "name": "Logiciels de Gestion & Web",
              "description": "Développement et installation de logiciels de gestion (ERP, Caisse) et création de sites web ou d'applications sur mesure.",
              "provider": {
                "@type": "LocalBusiness",
                "name": "Infotech Pro Sn"
              }
            }
          ]
        })}
      />
      <div className="container">
        {/* Page Header */}
        <div className="text-center mb-20 px-4">
          <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">{content.badge}</p>
          <h1 className="text-4xl md:text-6xl font-bold text-navy mb-6">
            {content.title}
          </h1>
          <p className="text-lg text-muted max-w-3xl mx-auto leading-relaxed">
            {content.subtitle}
          </p>
        </div>

        {/* Highlighted Services */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-32">
          {[
            { icon: "🏪", title: content.box1Title, desc: content.box1Desc },
            { icon: "📡", title: content.box2Title, desc: content.box2Desc },
            { icon: "📹", title: content.box3Title, desc: content.box3Desc },
            { icon: "💻", title: content.box4Title, desc: content.box4Desc }
          ].map((service, i) => (
            <MotionDiv
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -10, scale: 1.02 }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="glass-card hover:glass-card-hover text-center cursor-pointer shadow-sm hover:shadow-xl transition-shadow"
            >
              <div className="text-5xl mb-6">{service.icon}</div>
              <h3 className="text-lg font-bold text-navy mb-3">{service.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{service.desc}</p>
            </MotionDiv>
          ))}
        </div>

        {/* Global Expertise Grid */}
        <div className="mb-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-navy">Tous nos domaines d'intervention</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {detailedServices.map((service, i) => (
              <MotionDiv
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                whileHover={{ y: -8, scale: 1.01 }}
                transition={{ duration: 0.5 }}
                className="group glass-card hover:glass-card-hover !p-0 overflow-hidden flex flex-col md:flex-row cursor-pointer shadow-sm hover:shadow-xl transition-shadow"
              >
                <div className="md:w-1/3 h-48 md:h-full relative overflow-hidden">
                  <OptimizedImage 
                    src={service.image} 
                    alt={service.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                  <div className="absolute inset-0 bg-navy/20 group-hover:bg-transparent transition-colors" />
                </div>
                <div className="p-8 md:w-2/3">
                  <h3 className="text-xl font-bold text-navy mb-6">{service.title}</h3>
                  <ul className="space-y-3">
                    {service.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-3 text-sm text-muted">
                        <span className="text-accent mt-1">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </MotionDiv>
            ))}
          </div>
        </div>

        {/* Quote Simulator Section */}
        <div className="mb-32">
          <QuoteSimulator />
        </div>

        {/* FAQ Section */}
        <div className="mb-32">
          <div className="text-center mb-16">
            <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">FAQ</p>
            <h2 className="text-3xl md:text-4xl font-bold text-navy">Foire aux questions</h2>
          </div>
          <FAQ />
        </div>
      </div>
    </main>
  );
}
