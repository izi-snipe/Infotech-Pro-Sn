import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calculator, Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const services = [
  {
    id: 'starlink_install',
    name: 'Installation Starlink',
    description: 'Pose et configuration de votre kit',
    basePrice: 50000,
  },
  {
    id: 'cctv',
    name: 'Vidéosurveillance (CCTV)',
    description: 'Système complet (Base 4 caméras)',
    basePrice: 200000,
  },
  {
    id: 'ipbx',
    name: 'Téléphonie IP (IPBX)',
    description: 'Standard téléphonique et configuration',
    basePrice: 250000,
  },
  {
    id: 'network',
    name: 'Câblage Réseau & Wi-Fi',
    description: 'Optimisation couverture et points d\'accès',
    basePrice: 100000,
  },
  {
    id: 'software',
    name: 'Logiciel de Gestion',
    description: 'Caisse, stock, facturation',
    basePrice: 250000,
  },
  {
    id: 'website',
    name: 'Création Site Web',
    description: 'Site vitrine professionnel',
    basePrice: 300000,
  }
];

export default function QuoteSimulator() {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const toggleService = (id: string) => {
    setSelectedServices(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const totalEstimate = selectedServices.reduce((sum, id) => {
    const service = services.find(s => s.id === id);
    return sum + (service?.basePrice || 0);
  }, 0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-slate-100">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center text-accent">
          <Calculator size={28} />
        </div>
        <div>
          <h3 className="text-2xl md:text-3xl font-bold text-navy">Simulateur de Devis</h3>
          <p className="text-slate-500 font-medium">Estimez le budget de votre projet instantanément</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {services.map((service) => {
            const isSelected = selectedServices.includes(service.id);
            return (
              <button
                key={service.id}
                onClick={() => toggleService(service.id)}
                className={`text-left p-6 rounded-2xl border-2 transition-all duration-300 ${
                  isSelected 
                    ? 'border-accent bg-accent/5 shadow-md' 
                    : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className={`font-bold text-lg ${isSelected ? 'text-accent' : 'text-navy'}`}>
                    {service.name}
                  </h4>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                    isSelected ? 'bg-accent border-accent text-white' : 'border-slate-300 text-transparent'
                  }`}>
                    <Check size={14} strokeWidth={3} />
                  </div>
                </div>
                <p className="text-sm text-slate-500 mb-4 h-10">{service.description}</p>
                <p className="text-sm font-bold text-slate-700">
                  À partir de <span className="text-navy">{formatPrice(service.basePrice)}</span>
                </p>
              </button>
            );
          })}
        </div>

        <div className="bg-navy rounded-3xl p-8 flex flex-col justify-between text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-accent rounded-full blur-[80px] opacity-20"></div>
          
          <div className="relative z-10">
            <p className="text-slate-300 font-medium mb-2 uppercase tracking-wider text-sm">Estimation Globale</p>
            <div className="text-4xl md:text-5xl font-black text-white mb-4">
              {formatPrice(totalEstimate)}
            </div>
            <p className="text-slate-400 text-sm mb-8">
              * Ce montant est purement indicatif. Un devis final sera établi après analyse détaillée de vos besoins et contraintes sur site.
            </p>
          </div>

          <div className="relative z-10">
            <Link 
              to="/contact" 
              className="w-full bg-accent hover:bg-accent-deep text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 transition-all group"
            >
              Demander un devis précis
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            {selectedServices.length > 0 && (
              <p className="text-center text-xs text-slate-400 mt-4">
                {selectedServices.length} prestation(s) sélectionnée(s)
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
