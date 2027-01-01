import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Check, FileDown, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useDynamicCmsBlocks } from '../hooks/usePageContent';
import { downloadQuotePdf } from '../lib/pdfQuote';
import { useI18n } from '../lib/i18n';

interface QuoteSimulatorProps {
  darkMode?: boolean;
}

export default function QuoteSimulator({ darkMode = false }: QuoteSimulatorProps) {
  const { simulatorItems } = useDynamicCmsBlocks();
  const { lang, t } = useI18n();
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const visibleServices = useMemo(
    () => simulatorItems.filter((item) => item.visible),
    [simulatorItems]
  );

  const toggleService = (id: string) => {
    setQuantities((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = 1;
      }
      return next;
    });
  };

  const adjustQty = (id: string, delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setQuantities((prev) => {
      const current = prev[id] || 0;
      const updated = Math.min(50, Math.max(0, current + delta));
      const next = { ...prev };
      if (updated === 0) {
        delete next[id];
      } else {
        next[id] = updated;
      }
      return next;
    });
  };

  const selectedEntries = useMemo(
    () =>
      visibleServices
        .filter((s) => (quantities[s.id] || 0) > 0)
        .map((service) => ({ service, quantity: quantities[service.id] })),
    [visibleServices, quantities]
  );

  const totalEstimate = useMemo(
    () => selectedEntries.reduce((sum, entry) => sum + entry.service.basePrice * entry.quantity, 0),
    [selectedEntries]
  );

  const formatPrice = (price: number) =>
    `${new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'fr-FR').format(price)} FCFA`;

  const handleDownloadPdf = () => {
    if (selectedEntries.length === 0) {
      toast.error(t('sim.pdfEmpty'));
      return;
    }
    downloadQuotePdf({
      lang,
      mode: 'estimate',
      items: selectedEntries.map(({ service, quantity }) => ({
        name: service.name,
        description: service.description,
        unit: service.unit,
        quantity,
        unitPrice: service.basePrice,
      })),
      totalAmount: totalEstimate,
      notes:
        lang === 'en'
          ? 'Selection configured via the online quote simulator.'
          : 'Sélection configurée via le simulateur de devis en ligne.',
    });
    toast.success(t('sim.pdfSuccess'));
  };

  const contactHref = useMemo(() => {
    const params = new URLSearchParams({ tab: 'devis' });
    if (selectedEntries.length > 0) {
      const firstCategory = selectedEntries[0].service.serviceCategory || 'Autres';
      params.set('service', selectedEntries.length === 1 ? firstCategory : 'Autres');
      const budgetBucket =
        totalEstimate < 500000
          ? '< 500k'
          : totalEstimate <= 2000000
            ? '500k - 2M'
            : totalEstimate <= 5000000
              ? '2M - 5M'
              : '> 5M';
      params.set('budget', budgetBucket);
      params.set(
        'details',
        `${lang === 'en' ? 'Services selected via simulator' : 'Prestations sélectionnées via le simulateur'} :\n${selectedEntries
          .map(
            ({ service, quantity }) =>
              `- ${service.name} x${quantity} (${formatPrice(service.basePrice * quantity)})`
          )
          .join('\n')}\n${lang === 'en' ? 'Indicative total' : 'Estimation indicative'} : ${formatPrice(totalEstimate)}.`
      );
    }
    return `/contact?${params.toString()}`;
  }, [selectedEntries, totalEstimate, lang]);

  return (
    <div
      className={
        darkMode
          ? 'rounded-[2.25rem] p-8 md:p-12 spatial-glass border border-white/18'
          : 'bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-slate-100'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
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
              {t('sim.title')}
            </h3>
            <p className={`text-sm md:text-base font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {t('sim.subtitle')}
            </p>
          </div>
        </div>

        {selectedEntries.length > 0 && (
          <button
            type="button"
            onClick={() => setQuantities({})}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              darkMode
                ? 'border-white/15 text-slate-300 hover:bg-white/[0.08]'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t('sim.clearAll')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visibleServices.map((service) => {
            const qty = quantities[service.id] || 0;
            const isSelected = qty > 0;
            return (
              <div
                key={service.id}
                role="button"
                tabIndex={0}
                onClick={() => toggleService(service.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleService(service.id);
                  }
                }}
                className={
                  darkMode
                    ? `text-left p-6 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-sky-400/70 bg-sky-500/12 shadow-[0_14px_34px_-12px_rgba(56,189,248,0.35)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                      }`
                    : `text-left p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-accent bg-accent/5 shadow-md'
                          : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                      }`
                }
              >
                <div>
                  <div className="flex justify-between items-start mb-2 gap-3">
                    <h4
                      className={`font-bold text-lg leading-snug ${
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
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <p className={`text-xs font-semibold tabular-nums ${darkMode ? 'text-slate-400' : 'text-slate-700'}`}>
                    {t('sim.from')}{' '}
                    <span className={`font-bold ${darkMode ? 'text-white' : 'text-navy'}`}>
                      {formatPrice(service.basePrice)}
                    </span>
                    {service.unit && (
                      <span className="opacity-70"> / {service.unit}</span>
                    )}
                  </p>

                  {isSelected && (
                    <div
                      className={`flex items-center gap-1 rounded-lg border p-0.5 ${
                        darkMode
                          ? 'bg-[#071122]/80 border-white/20 text-white'
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={(e) => adjustQty(service.id, -1, e)}
                        aria-label="Decrease quantity"
                        className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-white/10 cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-6 text-center text-xs font-mono font-bold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => adjustQty(service.id, 1, e)}
                        aria-label="Increase quantity"
                        className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-white/10 cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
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
              {t('sim.estimateLabel')}
            </p>
            <div className="text-3xl md:text-4xl font-bold text-white mb-4 tabular-nums tracking-tight">
              {formatPrice(totalEstimate)}
            </div>

            {selectedEntries.length > 0 && (
              <div className="mb-5 space-y-1.5 border-t border-white/12 pt-4">
                {selectedEntries.map(({ service, quantity }) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between gap-2 text-xs text-slate-200"
                  >
                    <span className="truncate">
                      {service.name}{' '}
                      <span className="text-sky-300 font-mono tabular-nums">x{quantity}</span>
                    </span>
                    <span className="font-mono tabular-nums shrink-0 text-white">
                      {formatPrice(service.basePrice * quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-slate-300/80 text-xs leading-relaxed mb-8">{t('sim.disclaimer')}</p>
          </div>

          <div className="relative z-10 space-y-2.5">
            <Link
              to={contactHref}
              className="w-full bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-semibold py-3.5 px-5 rounded-xl flex items-center justify-center gap-2 transition-all group shadow-lg shadow-blue-600/25 whitespace-nowrap text-sm"
            >
              <span>{t('sim.ctaRequest')}</span>
              <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={selectedEntries.length === 0}
              className="w-full bg-white/[0.08] hover:bg-white/[0.15] disabled:opacity-45 disabled:cursor-not-allowed border border-white/20 text-white font-semibold py-3 px-5 rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer text-sm"
            >
              <FileDown size={16} />
              <span>{t('sim.ctaPdf')}</span>
            </button>

            {selectedEntries.length > 0 && (
              <p className="text-center text-xs text-slate-400 pt-1 tabular-nums">
                {selectedEntries.length} {t('sim.selectedCount')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
