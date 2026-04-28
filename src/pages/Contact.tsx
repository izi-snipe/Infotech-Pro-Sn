import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Phone, MapPin, Send, CheckCircle, FileText, MessageSquare, Paperclip, ChevronDown } from 'lucide-react';

const MotionDiv = motion.div;

export default function Contact() {
  const [activeTab, setActiveTab] = useState<'contact' | 'devis'>('contact');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState("Nous vous répondrons dans les plus brefs délais.");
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    
    // Simulate EmailJS sending
    setTimeout(() => {
      setStatus('success');
      setStatusMessage("Merci ! Votre demande a bien été envoyée à Infotech Pro Sn. (Simulation)");
      if (activeTab === 'contact' && formRef.current) formRef.current.reset();
      if (activeTab === 'devis' && devisFormRef.current) {
        devisFormRef.current.reset();
        setFileName(null);
      }
      
      setTimeout(() => {
        setStatus('idle');
        setStatusMessage("Nous vous répondrons dans les plus brefs délais.");
      }, 5000);
    }, 2000);
  };

    /* 
    // REAL EMAILJS IMPLEMENTATION (Ready to be uncommented by user)
    import emailjs from '@emailjs/browser';
    emailjs.sendForm('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', e.currentTarget, 'YOUR_PUBLIC_KEY')
      .then(() => {
        setStatus('success');
        setStatusMessage("Merci ! Votre message a été envoyé avec succès.");
        formRef.current?.reset();
      })
      .catch((err) => {
        setStatus('error');
        setStatusMessage("Désolé, une erreur est survenue lors de l'envoi.");
        console.error(err);
      });
    */

  return (
    <div className="pt-24 pb-20">
      <div className="container">
        <div className="text-center mb-16">
          <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">Contact</p>
          <h1 className="text-4xl md:text-6xl font-bold text-navy mb-6">Parlons de votre projet</h1>
          <p className="text-lg text-muted max-w-2xl mx-auto leading-relaxed">
            Besoin d'un dépannage urgent, d'une installation réseau ou d'un site web ? Notre équipe est à votre écoute.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
          {/* Contact Info */}
          <div className="lg:col-span-2 space-y-8">
            <MotionDiv
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card hover:glass-card-hover"
            >
              <h3 className="text-2xl font-bold text-navy mb-8">Nos coordonnées</h3>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                    <Phone size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">Téléphone & WhatsApp</p>
                    <p className="font-bold text-navy">+221 77 776 85 73</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                    <Mail size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">Email professionnel</p>
                    <p className="font-bold text-navy">contact@infotechprosn.com</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">Localisation</p>
                    <p className="font-bold text-navy">Mbour / Saly, Sénégal</p>
                  </div>
                </div>
              </div>
            </MotionDiv>

            <div className="glass-card hover:glass-card-hover bg-navy text-white overflow-hidden relative group">
              <div className="absolute inset-0 bg-accent/10 group-hover:bg-accent/20 transition-colors" />
              <div className="relative z-10">
                <h4 className="font-bold mb-4">Intervention à domicile</h4>
                <p className="text-sm text-white/70 leading-relaxed">
                  Nous couvrons Saly, Mbour, Ngaparou, Somone et la Petite Côte. Possibilité de déplacement sur Dakar pour les projets d'envergure.
                </p>
              </div>
            </div>
          </div>

          {/* Form Area */}
          <div className="lg:col-span-3">
            <MotionDiv
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card hover:glass-card-hover overflow-hidden"
            >
              {/* Tabs Toggle */}
              <div className="flex gap-2 mb-8 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                <button 
                  onClick={() => setActiveTab('contact')}
                  className={`flex-1 py-3 px-4 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'contact' ? 'bg-white text-navy shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-navy hover:bg-white/50'}`}
                >
                  <MessageSquare size={18} /> Message Rapide
                </button>
                <button 
                  onClick={() => setActiveTab('devis')}
                  className={`flex-1 py-3 px-4 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'devis' ? 'bg-white text-navy shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-navy hover:bg-white/50'}`}
                >
                  <FileText size={18} /> Demande de Devis
                </button>
              </div>

              <div className="relative">
                <AnimatePresence mode="wait">
                  {activeTab === 'contact' ? (
                    <motion.form 
                      key="contact-form"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2 }}
                      ref={formRef} 
                      onSubmit={handleSubmit} 
                      className="space-y-6"
                    >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-navy ml-1">Votre Nom</label>
                      <input 
                        type="text" 
                        name="user_name"
                        required
                        placeholder="Jean Dupont"
                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-navy ml-1">Votre Email</label>
                      <input 
                        type="email" 
                        name="user_email"
                        required
                        placeholder="jean@exemple.com"
                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-navy ml-1">Type de besoin</label>
                    <input 
                      type="text" 
                      name="user_subject"
                      required
                      placeholder="Starlink, CCTV, Réseau, Développement Web..."
                      className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-navy ml-1">Message</label>
                    <textarea 
                      name="message"
                      required
                      rows={5}
                      placeholder="Détails de votre projet ou du problème rencontré..."
                      className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all resize-none"
                    ></textarea>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-3 transition-all ${
                        status === 'success' ? 'bg-teal' : 'bg-accent hover:shadow-lg hover:shadow-accent/30 active:scale-[0.98]'
                      }`}
                    >
                      {status === 'sending' ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : status === 'success' ? (
                        <>Message envoyé ! <CheckCircle size={20} /></>
                      ) : (
                        <>Envoyer le message <Send size={20} /></>
                      )}
                    </button>
                    <p className={`mt-4 text-center text-sm font-medium ${status === 'success' ? 'text-teal' : 'text-muted'}`}>
                      {statusMessage}
                    </p>
                  </div>
                </motion.form>
              ) : (
                <motion.form 
                  key="devis-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  ref={devisFormRef} 
                  onSubmit={handleSubmit} 
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-navy ml-1">Nom / Entreprise</label>
                      <input 
                        type="text" 
                        name="company_name"
                        required
                        placeholder="Société ou Nom COMPLET"
                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-navy ml-1">Email professionnel</label>
                      <input 
                        type="email" 
                        name="user_email"
                        required
                        placeholder="email@exemple.com"
                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 relative">
                      <label className="text-sm font-bold text-navy ml-1">Service Démandé</label>
                      <div className="relative">
                        <select 
                          name="service_type"
                          required
                          className="w-full pl-5 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all appearance-none cursor-pointer"
                        >
                          <option value="">Sélectionnez un service...</option>
                          <option value="Logiciel">Logiciel de Gestion (ERP, POS)</option>
                          <option value="Starlink">Installation Starlink</option>
                          <option value="CCTV">Vidéosurveillance & Sécurité</option>
                          <option value="Web">Développement Web / E-commerce</option>
                          <option value="Reseau">Installation Réseau (Wi-Fi, Câblage)</option>
                          <option value="Autre">Autre projet technologique</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
                      </div>
                    </div>
                    <div className="space-y-2 relative">
                      <label className="text-sm font-bold text-navy ml-1">Budget Estimatif (FCFA)</label>
                      <div className="relative">
                        <select 
                          name="budget_range"
                          className="w-full pl-5 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all appearance-none cursor-pointer"
                        >
                          <option value="Non défini">À définir après analyse</option>
                          <option value="< 500k">Moins de 500.000 FCFA</option>
                          <option value="500k - 2M">500.000 - 2.000.000 FCFA</option>
                          <option value="2M - 5M">2.000.000 - 5.000.000 FCFA</option>
                          <option value="> 5M">Plus de 5.000.000 FCFA</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-navy ml-1">Détails du Projet</label>
                    <textarea 
                      name="project_details"
                      required
                      rows={5}
                      placeholder="Décrivez vos besoins spécifiques, les délais souhaités, les contraintes..."
                      className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all resize-none"
                    ></textarea>
                  </div>

                  {/* File Upload Area */}
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-navy ml-1">Document ou Cahier des charges (Optionnel)</label>
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100/50 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Paperclip className="w-8 h-8 mb-3 text-slate-400" />
                        <p className="mb-2 text-sm text-slate-500">
                          {fileName ? (
                            <span className="font-bold text-navy">{fileName}</span>
                          ) : (
                            <><span className="font-bold text-accent">Cliquez pour importer</span> ou glissez-déposez</>
                          )}
                        </p>
                        <p className="text-xs text-slate-400">PDF, DOCX, ou Images (Max. 10MB)</p>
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
                      className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-3 transition-all ${
                        status === 'success' ? 'bg-teal' : 'bg-accent hover:shadow-lg hover:shadow-accent/30 active:scale-[0.98]'
                      }`}
                    >
                      {status === 'sending' ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : status === 'success' ? (
                        <>Demande envoyée ! <CheckCircle size={20} /></>
                      ) : (
                        <>Demander un devis gratuit <FileText size={20} /></>
                      )}
                    </button>
                    <p className={`mt-4 text-center text-sm font-medium ${status === 'success' ? 'text-teal' : 'text-muted'}`}>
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
      </div>
    </div>
  );
}
