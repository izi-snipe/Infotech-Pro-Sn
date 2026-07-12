import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Phone, MapPin, Send, CheckCircle, FileText, MessageSquare, Paperclip, ChevronDown } from 'lucide-react';

import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');

    try {
      const formData = new FormData(e.currentTarget as HTMLFormElement);
      
      let collectionName = activeTab === 'contact' ? 'messages' : 'quotes';
      let payload: any = {
        createdAt: serverTimestamp(),
        status: 'new'
      };

      if (activeTab === 'contact') {
        payload = {
          ...payload,
          name: formData.get('user_name') as string || '',
          email: formData.get('user_email') as string || '',
          subject: formData.get('user_subject') as string || '',
          message: formData.get('message') as string || '',
        };
      } else {
        payload = {
          ...payload,
          name: formData.get('company_name') as string || '',
          email: formData.get('user_email') as string || '',
          serviceType: formData.get('service_type') as string || '',
          budgetRange: (formData.get('budget_range') as string) || 'Non défini',
          details: formData.get('project_details') as string || '',
        };
        // NOTE: File upload requires Firebase Storage. 
        // For now, we only upload the text. Let's inform the user via UI or just handle text for this version.
      }

      try {
        await addDoc(collection(db, collectionName), payload);
      } catch (err: any) {
        console.error("Error saving to collection", err);
        throw new Error(`Erreur lors de la sauvegarde: ${err.message}`);
      }
      
      // Envoi de l'email via l'extension Firebase Trigger Email (si activée)
      try {
        await addDoc(collection(db, 'mail'), {
          to: 'infotechprosn@gmail.com',
          message: {
            subject: activeTab === 'contact' ? `Nouveau message de ${payload.name}` : `Nouvelle demande de devis de ${payload.name}`,
            html: activeTab === 'contact' 
              ? `<p>Nouveau message de <b>${payload.name}</b> (${payload.email})</p><p>Sujet: ${payload.subject}</p><p>Message: ${payload.message}</p>`
              : `<p>Nouvelle demande de devis de <b>${payload.name}</b> (${payload.email})</p><p>Service: ${payload.serviceType}</p><p>Budget: ${payload.budgetRange}</p><p>Détails: ${payload.details}</p>`,
          }
        });
      } catch(err: any) {
        console.error("Error saving mail", err);
        // On ne bloque pas l'utilisateur si seul le mail échoue
      }

      // Envoi d'une alerte email directement via FormSubmit sans backend
      try {
        await fetch("https://formsubmit.co/ajax/infotechprosn@gmail.com", {
          method: "POST",
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            _subject: activeTab === 'contact' ? `Nouvelle notification INFOTECH PRO SN : Message de ${payload.name}` : `Nouvelle notification INFOTECH PRO SN : Devis de ${payload.name}`,
            Nom: payload.name,
            Email: payload.email,
            Sujet: payload.subject || 'Demande de devis',
            Service: payload.serviceType || 'Non spécifié',
            Budget: payload.budgetRange || 'Non spécifié',
            Message: payload.message || payload.details || '',
            _template: 'box'
          })
        });
      } catch(err) {
        console.error("Erreur avec FormSubmit:", err);
      }
      
      setStatus('success');
      toast.success("Merci ! Votre demande a bien été reçue.");
      
      if (activeTab === 'contact' && formRef.current) formRef.current.reset();
      if (activeTab === 'devis' && devisFormRef.current) {
        devisFormRef.current.reset();
        setFileName(null);
      }
      
      setTimeout(() => {
        setStatus('idle');
      }, 5000);
      
    } catch (error) {
      console.error(error);
      setStatus('error');
      const errorMessage = error instanceof Error ? error.message : String(error);
      toast.error("Erreur lors de l'envoi : " + errorMessage);
      setTimeout(() => setStatus('idle'), 10000);
    }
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
    <main className="pt-24 pb-20">
      <SEO 
        title="Contact & Localisation - Informatique Saly, Thiès, Mbour | Infotech Pro Sn" 
        description="Contactez Infotech Pro Sn pour un dépannage informatique, une installation Starlink ou un devis web à Saly, Mbour, Somone, Ngaparou et sur toute la Petite Côte."
        keywords="contact, devis informatique, Saly, Mbour, dépannage informatique, installation Starlink, Sénégal"
        schema={JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ContactPage",
          "name": "Contact Infotech Pro Sn",
          "description": "Formulaire de contact et demande de devis informatique sur la Petite Côte (Sénégal).",
          "mainEntity": {
            "@type": "LocalBusiness",
            "name": "Infotech Pro Sn",
            "telephone": "+221766952767",
            "email": "infotechprosn@gmail.com",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "Quartier Saly",
              "addressLocality": "Saly Portudal",
              "addressRegion": "Thiès",
              "addressCountry": "SN"
            },
            "contactPoint": {
              "@type": "ContactPoint",
              "contactType": "customer service",
              "telephone": "+221766952767",
              "email": "infotechprosn@gmail.com",
              "availableLanguage": "French"
            }
          }
        })}
      />
      <div className="container">
        <div className="text-center mb-16">
          <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">Contact</p>
          <h1 className="text-4xl md:text-6xl font-bold text-navy mb-6">Parlons de votre projet</h1>
          <p className="text-lg text-muted max-w-2xl mx-auto leading-relaxed">
            Basée à <b>Mbour et Saly</b> sur la Petite Côte du Sénégal, notre équipe intervient rapidement pour vos besoins en informatique, réseau, et web.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start mb-16">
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
                    <a href="tel:+221766952767" className="font-bold text-navy hover:text-accent transition-colors text-lg">+221 76 695 27 67</a>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <a 
                    href="tel:+221766952767" 
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-navy text-white rounded-xl font-bold hover:bg-navy/90 transition-all active:scale-95 shadow-lg shadow-navy/20"
                  >
                    <Phone size={18} />
                    Appeler
                  </a>
                  <a 
                    href="https://wa.me/221766952767?text=Bonjour%20Infotech%20Pro%20Sn%2C%20j'ai%20besoin%20d'une%20assistance." 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#25D366] text-white rounded-xl font-bold hover:bg-[#20b958] transition-all active:scale-95 shadow-lg shadow-green-500/20"
                  >
                    <svg viewBox="0 0 32 32" className="w-5 h-5 fill-current">
                      <path d="M16.05 2.05c-7.7 0-13.9 6.2-13.9 13.9 0 2.46.64 4.86 1.85 6.98L2 29.95l7.18-1.88c2.05 1.1 4.38 1.68 6.82 1.68 7.68 0 13.9-6.2 13.9-13.9S23.75 2.05 16.05 2.05zm0 25.53c-2.07 0-4.1-.55-5.88-1.6l-.42-.25-4.37 1.15 1.17-4.26-.28-.44c-1.15-1.83-1.75-3.95-1.75-6.13 0-6.35 5.17-11.52 11.53-11.52s11.52 5.17 11.52 11.52-5.17 11.52-11.52 11.52zm6.32-8.6c-.35-.17-2.05-1.02-2.37-1.13-.32-.12-.55-.17-.78.18-.23.35-.9 1.13-1.1 1.37-.2.23-.4.27-.75.1-2.13-.97-3.63-2.18-5.07-4.67-.18-.32.02-.48.18-.67.15-.17.35-.4.53-.6.17-.2.23-.35.35-.58.12-.23.05-.44-.03-.62-.1-.17-.78-1.88-1.07-2.57-.28-.68-.57-.58-.78-.58h-.67c-.23 0-.62.08-.95.45-.32.35-1.25 1.22-1.25 2.97s1.28 3.45 1.45 3.68c.18.23 2.5 3.82 6.07 5.37 2.45 1.07 3.42 1.15 4.57 1.05 1.3-.12 2.05-.83 2.33-1.65.28-.82.28-1.52.2-1.67-.1-.13-.35-.22-.7-.4z"/>
                    </svg>
                    WhatsApp
                  </a>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                    <Mail size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">Email professionnel</p>
                    <a href="mailto:infotechprosn@gmail.com" className="font-bold text-navy hover:text-accent transition-colors">infotechprosn@gmail.com</a>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">Localisation</p>
                    <address className="font-bold text-navy not-italic">Mbour / Saly, Sénégal</address>
                  </div>
                </div>
              </div>
            </MotionDiv>

            <div className="glass-card hover:glass-card-hover bg-navy text-white overflow-hidden relative group">
              <div className="absolute inset-0 bg-accent/10 group-hover:bg-accent/20 transition-colors" />
              <div className="relative z-10">
                <h4 className="font-bold mb-4">Intervention sur site</h4>
                <p className="text-sm text-white/70 leading-relaxed">
                  Nous couvrons <b>Saly, Mbour, Ngaparou, Somone</b> et toute la Petite Côte. Possibilité de déplacement sur Dakar pour les projets d'envergure ou d'urgence.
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
                          <option value="Gitex">Gitex</option>
                          <option value="Autres">Autres services IT</option>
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

        {/* Localisation Map Section */}
        <MotionDiv
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="mt-6 bg-white rounded-3xl p-3 md:p-5 shadow-xl border border-slate-100 relative overflow-hidden"
        >
          <div className="absolute top-8 left-8 z-10 hidden md:block">
            <div className="bg-white/95 backdrop-blur shadow-lg p-5 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-navy flex items-center gap-2 mb-2">
                <MapPin className="text-accent" size={20} />
                Notre Zone d'Intervention
              </h4>
              <p className="text-sm text-slate-600 max-w-xs">
                Nous sommes principalement actifs sur la zone de <b>Mbour</b> et <b>Saly Portudal</b> avec des interventions rapides garanties.
              </p>
            </div>
          </div>
          
          <div className="w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden relative bg-slate-100">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15456.969742460835!2d-17.02534571861756!3d14.430933758362627!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xec172f3b60fb45b%3A0xe7a5c68ae7015560!2sSaly%20Portudal!5e0!3m2!1sfr!2ssn!4v1716301323382!5m2!1sfr!2ssn" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 w-full h-full grayscale-[20%] contrast-125"
              title="Plan d'accès Infotech Pro Sn à Saly, Mbour, Sénégal"
            ></iframe>
          </div>
        </MotionDiv>
      </div>
    </main>
  );
}
