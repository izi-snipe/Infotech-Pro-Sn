import React, { useState } from 'react';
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
    description: "Optimisation couverture et points d'accès",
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
  },
];

interface QuoteSimulatorProps {
  darkMode?: boolean;
}

export default function QuoteSimulator({ darkMode = false }: QuoteSimulatorProps) {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const totalEstimate = selectedServices.reduce((sum, id) => {
    const service = services.find((s) => s.id === id);
    return sum + (service?.basePrice || 0);
  }, 0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  };

  return (
    <div
      className={
        darkMode
          ? 'rounded-[2.25rem] p-8 md:p-12 spatial-glass border border-white/18'
          : 'bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-slate-100'
      }
    >
      <div className="flex items-center gap-4 mb-8">
        <div
          className={
            darkMode
              ? 'w-14 h-14 rounded-2xl bg-white/[0.1] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.32)] text-sky-200 flex items-center justify-center shrink-0'
              : 'w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center text-accent shrink-0'
          }
        >
          <Calculator size={26} />
        </div>
        <div>
          <h3 className={`text-2xl md:text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-navy'}`}>
            Simulateur de Devis
          </h3>
          <p className={`text-sm md:text-base font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Estimez le budget de votre projet instantanément
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {services.map((service) => {
            const isSelected = selectedServices.includes(service.id);
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => toggleService(service.id)}
                className={
                  darkMode
                    ? `text-left p-6 rounded-2xl border transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? 'border-sky-400/70 bg-sky-500/12 shadow-[0_14px_34px_-12px_rgba(56,189,248,0.35)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                      }`
                    : `text-left p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? 'border-accent bg-accent/5 shadow-md'
                          : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                      }`
                }
              >
                <div className="flex justify-between items-start mb-2 gap-3">
                  <h4
                    className={`font-bold text-lg ${
                      darkMode
                        ? isSelected
                          ? 'text-sky-300'
                          : 'text-white'
                        : isSelected
                          ? 'text-accent'
                          : 'text-navy'
                    }`}
                  >
                    {service.name}
                  </h4>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-sky-500 border-sky-400 text-white'
                        : darkMode
                          ? 'border-white/20 text-transparent'
                          : 'border-slate-300 text-transparent'
                    }`}
                  >
                    <Check size={14} strokeWidth={3} />
                  </div>
                </div>
                <p className={`text-sm mb-4 min-h-[2.5rem] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {service.description}
                </p>
                <p className={`text-xs font-semibold tabular-nums ${darkMode ? 'text-slate-400' : 'text-slate-700'}`}>
                  À partir de{' '}
                  <span className={`font-bold ${darkMode ? 'text-white' : 'text-navy'}`}>
                    {formatPrice(service.basePrice)}
                  </span>
                </p>
              </button>
            );
          })}
        </div>

        <div
          className={
            darkMode
              ? 'rounded-3xl p-8 flex flex-col justify-between text-white relative overflow-hidden bg-gradient-to-br from-[#0e1b38] via-[#0b152c] to-[#081c2c] border border-sky-400/25 shadow-2xl'
              : 'bg-navy rounded-3xl p-8 flex flex-col justify-between text-white shadow-2xl relative overflow-hidden'
          }
        >
          <div className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 bg-sky-500/20 rounded-full blur-[80px]" />

          <div className="relative z-10">
            <p className="text-sky-300 font-semibold mb-2 uppercase tracking-[0.16em] text-xs">
              Estimation Globale
            </p>
            <div className="text-3xl md:text-4xl font-bold text-white mb-4 tabular-nums tracking-tight">
              {formatPrice(totalEstimate)}
            </div>
            <p className="text-slate-300/80 text-xs leading-relaxed mb-8">
              * Ce montant est purement indicatif. Un devis final sera établi après analyse détaillée de vos besoins et contraintes sur site.
            </p>
          </div>

          <div className="relative z-10">
            <Link
              to="/contact"
              className="w-full bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-2 transition-all group shadow-lg shadow-blue-600/25 whitespace-nowrap"
            >
              <span>Demander un devis précis</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            {selectedServices.length > 0 && (
              <p className="text-center text-xs text-slate-400 mt-4 tabular-nums">
                {selectedServices.length} prestation(s) sélectionnée(s)
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
