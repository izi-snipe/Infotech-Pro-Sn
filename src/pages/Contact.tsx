import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle,
  FileText,
  MessageSquare,
  Paperclip,
  ChevronDown,
} from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import PageBackdrop from '../components/PageBackdrop';
import ParallaxCarouselStage from '../components/ParallaxCarouselStage';
import { notifyOwnerByEmail } from '../lib/apiUtils';

const MotionDiv = motion.div;

export default function Contact() {
  const [activeTab, setActiveTab] = useState<'contact' | 'devis'>('contact');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState(
    'Nous vous répondrons dans les plus brefs délais.'
  );
  const [fileName, setFileName] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const devisFormRef = useRef<HTMLFormElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');

    try {
      const formData = new FormData(e.currentTarget as HTMLFormElement);

      const collectionName = activeTab === 'contact' ? 'messages' : 'quotes';
      let payload: Record<string, unknown> = {
        createdAt: serverTimestamp(),
        status: 'new',
      };

      if (activeTab === 'contact') {
        payload = {
          ...payload,
          name: (formData.get('user_name') as string) || '',
          email: (formData.get('user_email') as string) || '',
          subject: (formData.get('user_subject') as string) || '',
          message: (formData.get('message') as string) || '',
        };
      } else {
        payload = {
          ...payload,
          name: (formData.get('company_name') as string) || '',
          email: (formData.get('user_email') as string) || '',
          serviceType: (formData.get('service_type') as string) || '',
          budgetRange: (formData.get('budget_range') as string) || 'Non défini',
          details: (formData.get('project_details') as string) || '',
        };
      }

      try {
        await addDoc(collection(db, collectionName), payload);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new Error(`Erreur lors de la sauvegarde: ${msg}`);
      }

      try {
        await addDoc(collection(db, 'mail'), {
          to: 'infotechprosn@gmail.com',
          message: {
            subject:
              activeTab === 'contact'
                ? `Nouveau message de ${payload.name}`
                : `Nouvelle demande de devis de ${payload.name}`,
            html:
              activeTab === 'contact'
                ? `<p>Nouveau message de <b>${payload.name}</b> (${payload.email})</p><p>Sujet: ${payload.subject}</p><p>Message: ${payload.message}</p>`
                : `<p>Nouvelle demande de devis de <b>${payload.name}</b> (${payload.email})</p><p>Service: ${payload.serviceType}</p><p>Budget: ${payload.budgetRange}</p><p>Détails: ${payload.details}</p>`,
          },
        });
      } catch (err) {
        console.error('Error saving mail', err);
      }

      // Envoi prioritaire côté serveur (SMTP / Gmail)
      const serverMail = await notifyOwnerByEmail({
        kind: activeTab === 'contact' ? 'message' : 'quote',
        name: String(payload.name || ''),
        email: String(payload.email || ''),
        subject: activeTab === 'contact' ? String(payload.subject || '') : undefined,
        serviceType: activeTab === 'devis' ? String(payload.serviceType || '') : undefined,
        budgetRange: activeTab === 'devis' ? String(payload.budgetRange || '') : undefined,
        content: String(
          activeTab === 'contact' ? payload.message || '' : payload.details || ''
        ),
      });

      if (!serverMail.delivered) {
        try {
          await fetch('https://formsubmit.co/ajax/infotechprosn@gmail.com', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              _subject:
                activeTab === 'contact'
                  ? `Nouvelle notification INFOTECH PRO SN : Message de ${payload.name}`
                  : `Nouvelle notification INFOTECH PRO SN : Devis de ${payload.name}`,
              Nom: payload.name,
              Email: payload.email,
              Sujet: payload.subject || 'Demande de devis',
              Service: payload.serviceType || 'Non spécifié',
              Budget: payload.budgetRange || 'Non spécifié',
              Message: payload.message || payload.details || '',
              _template: 'box',
            }),
          });
        } catch (err) {
          console.error('Erreur avec FormSubmit:', err);
        }
      }

      setStatus('success');
      setStatusMessage('Merci ! Votre demande a bien été transmise.');
      toast.success('Merci ! Votre demande a bien été reçue.');

      if (activeTab === 'contact' && formRef.current) formRef.current.reset();
      if (activeTab === 'devis' && devisFormRef.current) {
        devisFormRef.current.reset();
        setFileName(null);
      }

      setTimeout(() => {
        setStatus('idle');
        setStatusMessage('Nous vous répondrons dans les plus brefs délais.');
      }, 5000);
    } catch (error) {
      console.error(error);
      setStatus('error');
      const errorMessage = error instanceof Error ? error.message : String(error);
      toast.error("Erreur lors de l'envoi : " + errorMessage);
      setTimeout(() => setStatus('idle'), 10000);
    }
  };

  return (
    <main className="relative page-glass-backdrop text-slate-100 -mt-24 overflow-x-clip">
      <PageBackdrop />

      <div className="relative z-10 container pt-32 md:pt-36 pb-24">
        {/* Hero Header + Parallax Carousel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-16">
          <div className="lg:col-span-5 text-left">
            <div className="inline-flex items-center gap-2.5 text-sky-300 font-semibold text-xs uppercase tracking-[0.18em] mb-4">
              <span className="w-7 h-[2px] bg-gradient-to-r from-sky-400 to-teal-400" />
              <span>Contact &amp; Devis</span>
            </div>
            <h1
              className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-white tracking-tight leading-[1.08] mb-5"
              style={{ textWrap: 'balance' }}
            >
              Parlons de votre projet
            </h1>
            <p className="text-base md:text-lg text-slate-200/85 leading-relaxed">
              Basée à <strong className="text-white">Mbour et Saly</strong> sur la Petite Côte du Sénégal, notre équipe intervient rapidement pour vos besoins en informatique, réseau, vidéosurveillance et développement web.
            </p>
          </div>

          <div className="lg:col-span-7">
            <ParallaxCarouselStage
              variant="contact"
              heightClassName="h-[360px] sm:h-[420px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10 items-start mb-12">
          {/* Contact Info Glass Cards */}
          <div className="lg:col-span-2 space-y-6">
            <MotionDiv
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-[2rem] spatial-glass border border-white/20 p-7 sm:p-8"
            >
              <h2 className="text-2xl font-bold text-white mb-7 tracking-tight">
                Nos coordonnées
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.1] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] flex items-center justify-center text-sky-200 shrink-0">
                    <Phone size={22} />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-300/80 mb-1">
                      Téléphone &amp; WhatsApp
                    </p>
                    <a
                      href="tel:+221766952767"
                      className="font-bold text-white hover:text-sky-200 transition-colors text-lg tabular-nums"
                    >
                      +221 76 695 27 67
                    </a>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <a
                    href="tel:+221766952767"
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] text-white font-semibold text-sm transition-colors"
                  >
                    <Phone size={16} />
                    <span>Appeler</span>
                  </a>
                  <a
                    href="https://wa.me/221766952767?text=Bonjour%20Infotech%20Pro%20Sn%2C%20j'ai%20besoin%20d'une%20assistance."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-b from-[#34e378] to-[#22c55e] hover:to-[#28d86b] text-slate-950 font-bold text-sm shadow-[0_10px_24px_-6px_rgba(37,211,102,0.4),inset_0_1px_0_rgba(255,255,255,0.5)] transition-transform hover:-translate-y-0.5"
                  >
                    <svg viewBox="0 0 32 32" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                      <path d="M16.05 2.05c-7.7 0-13.9 6.2-13.9 13.9 0 2.46.64 4.86 1.85 6.98L2 29.95l7.18-1.88c2.05 1.1 4.38 1.68 6.82 1.68 7.68 0 13.9-6.2 13.9-13.9S23.75 2.05 16.05 2.05z" />
                    </svg>
                    <span>WhatsApp</span>
                  </a>
                </div>

                <div className="flex gap-4 pt-2 border-t border-white/12">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.1] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] flex items-center justify-center text-sky-200 shrink-0">
                    <Mail size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wider text-slate-300/80 mb-1">
                      Email professionnel
                    </p>
                    <a
                      href="mailto:infotechprosn@gmail.com"
                      className="font-semibold text-white hover:text-sky-200 transition-colors break-all"
                    >
                      infotechprosn@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.1] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] flex items-center justify-center text-teal-200 shrink-0">
                    <MapPin size={22} />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-300/80 mb-1">
                      Localisation
                    </p>
                    <address className="font-semibold text-white not-italic">
                      Mbour / Saly, Sénégal
                    </address>
                  </div>
                </div>
              </div>
            </MotionDiv>

            <div className="rounded-[2rem] spatial-glass-subtle border border-white/18 p-7 sm:p-8 relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="font-bold text-white text-lg mb-3">
                  Intervention sur site
                </h3>
                <p className="text-sm text-slate-200/85 leading-relaxed">
                  Nous couvrons <strong className="text-white">Saly, Mbour, Ngaparou, Somone</strong> et toute la Petite Côte. Possibilité de déplacement sur Dakar pour les projets d&apos;envergure ou d&apos;urgence.
                </p>
              </div>
            </div>
          </div>

          {/* Frosted Glass Form Area */}
          <div className="lg:col-span-3">
            <MotionDiv
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[2rem] spatial-glass border border-white/20 p-7 sm:p-9 overflow-hidden"
            >
              {/* Segmented Tabs Toggle */}
              <div className="flex gap-1.5 mb-8 p-1.5 rounded-full bg-black/25 border border-white/15 shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]">
                <button
                  type="button"
                  onClick={() => setActiveTab('contact')}
                  className={`flex-1 py-2.5 px-4 text-sm font-semibold rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    activeTab === 'contact'
                      ? 'bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd] text-slate-950 shadow-[0_6px_18px_rgba(255,248,238,0.28)]'
                      : 'text-slate-200 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  <MessageSquare size={16} />
                  <span>Message Rapide</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('devis')}
                  className={`flex-1 py-2.5 px-4 text-sm font-semibold rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    activeTab === 'devis'
                      ? 'bg-gradient-to-b from-white via-[#f7f7f9] to-[#ebe5dd] text-slate-950 shadow-[0_6px_18px_rgba(255,248,238,0.28)]'
                      : 'text-slate-200 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  <FileText size={16} />
                  <span>Demande de Devis</span>
                </button>
              </div>

              <div className="relative">
                <AnimatePresence mode="wait">
                  {activeTab === 'contact' ? (
                    <motion.form
                      key="contact-form"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      transition={{ duration: 0.2 }}
                      ref={formRef}
                      onSubmit={handleSubmit}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                            Votre Nom
                          </label>
                          <input
                            type="text"
                            name="user_name"
                            required
                            placeholder="Jean Dupont"
                            className="w-full px-4 py-3 bg-white/[0.07] border border-white/18 rounded-xl text-white placeholder:text-slate-400 focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                            Votre Email
                          </label>
                          <input
                            type="email"
                            name="user_email"
                            required
                            placeholder="jean@exemple.com"
                            className="w-full px-4 py-3 bg-white/[0.07] border border-white/18 rounded-xl text-white placeholder:text-slate-400 focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none transition-all"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                          Type de besoin
                        </label>
                        <input
                          type="text"
                          name="user_subject"
                          required
                          placeholder="Starlink, CCTV, Réseau, Développement Web..."
                          className="w-full px-4 py-3 bg-white/[0.07] border border-white/18 rounded-xl text-white placeholder:text-slate-400 focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                          Message
                        </label>
                        <textarea
                          name="message"
                          required
                          rows={5}
                          placeholder="Détails de votre projet ou du problème rencontré..."
                          className="w-full px-4 py-3 bg-white/[0.07] border border-white/18 rounded-xl text-white placeholder:text-slate-400 focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none transition-all resize-none"
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={status === 'sending'}
                          className={`w-full py-4 rounded-full font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                            status === 'success'
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-gradient-to-b from-white via-[#f7f8fa] to-[#e4eaf2] hover:to-white text-slate-950 shadow-[0_14px_30px_-8px_rgba(255,255,255,0.32)] active:scale-[0.98]'
                          }`}
                        >
                          {status === 'sending' ? (
                            <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
                          ) : status === 'success' ? (
                            <>
                              <span>Message envoyé !</span>
                              <CheckCircle size={18} />
                            </>
                          ) : (
                            <>
                              <span>Envoyer le message</span>
                              <Send size={18} />
                            </>
                          )}
                        </button>
                        <p
                          className={`mt-4 text-center text-sm font-medium ${
                            status === 'success' ? 'text-emerald-300' : 'text-slate-300/80'
                          }`}
                        >
                          {statusMessage}
                        </p>
                      </div>
                    </motion.form>
                  ) : (
                    <motion.form
                      key="devis-form"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.2 }}
                      ref={devisFormRef}
                      onSubmit={handleSubmit}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                            Nom / Entreprise
                          </label>
                          <input
                            type="text"
                            name="company_name"
                            required
                            placeholder="Société ou Nom complet"
                            className="w-full px-4 py-3 bg-white/[0.07] border border-white/18 rounded-xl text-white placeholder:text-slate-400 focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                            Email professionnel
                          </label>
                          <input
                            type="email"
                            name="user_email"
                            required
                            placeholder="email@exemple.com"
                            className="w-full px-4 py-3 bg-white/[0.07] border border-white/18 rounded-xl text-white placeholder:text-slate-400 focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none transition-all"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2 relative">
                          <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                            Service Demandé
                          </label>
                          <div className="relative">
                            <select
                              name="service_type"
                              required
                              className="w-full pl-4 pr-11 py-3 bg-[#0c1a32] border border-white/18 rounded-xl text-white focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none transition-all appearance-none cursor-pointer"
                            >
                              <option value="">Sélectionnez un service...</option>
                              <option value="Logiciel">Logiciel de Gestion (ERP, POS)</option>
                              <option value="Starlink">Installation Starlink</option>
                              <option value="CCTV">Vidéosurveillance &amp; Sécurité</option>
                              <option value="Web">Développement Web / E-commerce</option>
                              <option value="Reseau">Installation Réseau (Wi-Fi, Câblage)</option>
                              <option value="Autres">Autres services IT</option>
                              <option value="Autre">Autre projet technologique</option>
                            </select>
                            <ChevronDown
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none"
                              size={18}
                            />
                          </div>
                        </div>

                        <div className="space-y-2 relative">
                          <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                            Budget Estimatif (FCFA)
                          </label>
                          <div className="relative">
                            <select
                              name="budget_range"
                              className="w-full pl-4 pr-11 py-3 bg-[#0c1a32] border border-white/18 rounded-xl text-white focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none transition-all appearance-none cursor-pointer"
                            >
                              <option value="Non défini">À définir après analyse</option>
                              <option value="< 500k">Moins de 500.000 FCFA</option>
                              <option value="500k - 2M">500.000 - 2.000.000 FCFA</option>
                              <option value="2M - 5M">2.000.000 - 5.000.000 FCFA</option>
                              <option value="> 5M">Plus de 5.000.000 FCFA</option>
                            </select>
                            <ChevronDown
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none"
                              size={18}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                          Détails du Projet
                        </label>
                        <textarea
                          name="project_details"
                          required
                          rows={5}
                          placeholder="Décrivez vos besoins spécifiques, les délais souhaités, les contraintes..."
                          className="w-full px-4 py-3 bg-white/[0.07] border border-white/18 rounded-xl text-white placeholder:text-slate-400 focus:ring-2 focus:ring-sky-400/60 focus:border-sky-300/60 outline-none transition-all resize-none"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs uppercase tracking-wider font-semibold text-slate-200 ml-1">
                          Document ou Cahier des charges (Optionnel)
                        </label>
                        <label className="flex flex-col items-center justify-center w-full h-28 border border-dashed border-white/25 rounded-2xl cursor-pointer bg-white/[0.04] hover:bg-white/[0.08] transition-colors">
                          <div className="flex flex-col items-center justify-center py-4">
                            <Paperclip className="w-6 h-6 mb-2 text-sky-300" />
                            <p className="mb-1 text-sm text-slate-200">
                              {fileName ? (
                                <span className="font-bold text-white">{fileName}</span>
                              ) : (
                                <>
                                  <span className="font-semibold text-sky-300">
                                    Cliquez pour importer
                                  </span>{' '}
                                  ou glissez-déposez
                                </>
                              )}
                            </p>
                            <p className="text-xs text-slate-400">
                              PDF, DOCX, ou Images (Max. 10MB)
                            </p>
                          </div>
                          <input
                            type="file"
                            name="attachment"
                            className="hidden"
                            onChange={handleFileChange}
                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                          />
                        </label>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={status === 'sending'}
                          className={`w-full py-4 rounded-full font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                            status === 'success'
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-gradient-to-b from-white via-[#f7f8fa] to-[#e4eaf2] hover:to-white text-slate-950 shadow-[0_14px_30px_-8px_rgba(255,255,255,0.32)] active:scale-[0.98]'
                          }`}
                        >
                          {status === 'sending' ? (
                            <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
                          ) : status === 'success' ? (
                            <>
                              <span>Demande envoyée !</span>
                              <CheckCircle size={18} />
                            </>
                          ) : (
                            <>
                              <span>Demander un devis gratuit</span>
                              <FileText size={18} />
                            </>
                          )}
                        </button>
                        <p
                          className={`mt-4 text-center text-sm font-medium ${
                            status === 'success' ? 'text-emerald-300' : 'text-slate-300/80'
                          }`}
                        >
                          {statusMessage}
                        </p>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </MotionDiv>
          </div>
        </div>

        {/* Localisation Map Glass Container */}
        <MotionDiv
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.12 }}
          className="mt-6 rounded-[2rem] p-3 md:p-4 spatial-glass border border-white/20 relative overflow-hidden"
        >
          <div className="absolute top-7 left-7 z-10 hidden md:block">
            <div className="bg-[#091224]/82 backdrop-blur-xl border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] p-5 rounded-2xl">
              <h3 className="font-bold text-white flex items-center gap-2 mb-1.5">
                <MapPin className="text-sky-300" size={18} />
                <span>Notre Zone d&apos;Intervention</span>
              </h3>
              <p className="text-sm text-slate-200/85 max-w-xs leading-relaxed">
                Nous sommes principalement actifs sur <strong className="text-white">Mbour</strong> et <strong className="text-white">Saly Portudal</strong> avec des interventions rapides garanties.
              </p>
            </div>
          </div>

          <div className="w-full h-[380px] md:h-[460px] rounded-[1.5rem] overflow-hidden relative bg-[#081222]">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15456.969742460835!2d-17.02534571861756!3d14.430933758362627!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xec172f3b60fb45b%3A0xe7a5c68ae7015560!2sSaly%20Portudal!5e0!3m2!1sfr!2ssn!4v1716301323382!5m2!1sfr!2ssn"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 w-full h-full contrast-110"
              title="Plan d'accès Infotech Pro Sn à Saly, Mbour, Sénégal"
            />
          </div>
        </MotionDiv>
      </div>
    </main>
  );
}
