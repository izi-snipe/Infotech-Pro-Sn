import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type AppLang = 'fr' | 'en';

const STORAGE_KEY = 'infotech_lang';

const TRANSLATIONS: Record<AppLang, Record<string, string>> = {
  fr: {
    // Navigation
    'nav.home': 'Accueil',
    'nav.services': 'Services',
    'nav.booking': 'Rendez-vous',
    'nav.about': 'À Propos',
    'nav.streaming': 'Streaming',
    'nav.contact': 'Contact',
    'nav.track': 'Suivi',
    'nav.quoteCta': 'Devis gratuit',
    'nav.admin': 'Administration',
    'nav.menuOpen': 'Ouvrir le menu',
    'nav.menuClose': 'Fermer le menu',

    // Promo / Countdown banner defaults
    'promo.live': 'En direct',
    'promo.countdownPrefix': 'Offre spéciale',
    'promo.defaultBadge': 'Offre de saison · Petite Côte',
    'promo.defaultTitle': 'Audit réseau & Starlink offert pour tout nouveau projet pro',
    'promo.defaultSubtitle': 'Valable à Saly, Mbour, Somone et Dakar sur demande de devis.',
    'promo.defaultCta': 'En profiter',
    'promo.celebrate': 'Célébrer',
    'promo.days': 'Jours',
    'promo.hours': 'Heures',
    'promo.minutes': 'Min',
    'promo.seconds': 'Sec',
    'promo.expired': 'Offre clôturée',
    'promo.pauseAnim': "Mettre en pause l'animation",
    'promo.playAnim': "Relancer l'animation",

    // Home UI chrome
    'home.quoteBtn': 'Demander un devis',
    'home.servicesBtn': 'Découvrir nos services',
    'home.trackBtn': 'Suivre mon devis',
    'home.expertiseBadge': 'Domaines d’expertise',
    'home.expertiseTitle': 'Solutions techniques complètes',
    'home.learnMore': 'Explorer',
    'home.simulatorBadge': 'Estimation Rapide',
    'home.simulatorTitle': 'Calculez votre budget en quelques clics',
    'home.testimonialsBadge': 'Retours Clients',
    'home.testimonialsTitle': 'Ils nous font confiance sur la Petite Côte',
    'home.urgentCta': 'Appeler maintenant',
    'home.urgentWhatsapp': 'WhatsApp direct',

    // Services UI chrome
    'services.catalogueBadge': 'Catalogue complet',
    'services.catalogueTitle': 'Solutions & Tarifs indicatifs',
    'services.requestBtn': 'Demander un devis',

    // Quote simulator
    'sim.title': 'Simulateur de Devis',
    'sim.subtitle': 'Estimez le budget de votre projet instantanément',
    'sim.from': 'À partir de',
    'sim.unit': 'Unité',
    'sim.qty': 'Qté',
    'sim.estimateLabel': 'Estimation Globale',
    'sim.disclaimer':
      '* Ce montant est purement indicatif. Un devis final sera établi après analyse détaillée de vos besoins et contraintes sur site.',
    'sim.ctaRequest': 'Demander un devis précis',
    'sim.ctaPdf': 'Télécharger le devis PDF',
    'sim.pdfEmpty': 'Sélectionnez au moins une prestation pour générer le PDF.',
    'sim.pdfSuccess': 'Estimation PDF téléchargée',
    'sim.selectedCount': 'prestation(s) sélectionnée(s)',
    'sim.clearAll': 'Tout effacer',

    // Footer
    'footer.newsletterTitle': 'Newsletter technique',
    'footer.subscribe': "S'inscrire",
    'footer.subscribing': 'Envoi...',
    'footer.colNav': 'Navigation',
    'footer.colSolutions': 'Solutions',
    'footer.colClient': 'Espace Client',
    'footer.colSocial': 'Réseaux',
    'footer.trackLink': 'Suivre mon devis',
    'footer.quoteLink': 'Simuler un devis',
    'footer.adminLink': 'Espace Admin',
    'footer.rights': 'Tous droits réservés.',

    // Contact page
    'contact.tabMessage': 'Message rapide',
    'contact.tabQuote': 'Demande de Devis',
    'contact.directCall': 'Appel direct',
    'contact.whatsapp': 'WhatsApp',
    'contact.email': 'Email',
    'contact.location': 'Localisation',
    'contact.attachmentLabel': 'Pièce jointe (optionnel — PDF, DOC, DOCX, JPG, PNG, max 7 Mo)',
    'contact.attachmentBtn': 'Joindre un fichier',
    'contact.attachmentRemove': 'Retirer',
    'contact.attachmentTooBig': 'Fichier trop volumineux (max 7 Mo).',
    'contact.attachmentInvalidType': 'Format non pris en charge (PDF, DOC, DOCX, JPG, PNG, WEBP).',
    'contact.submitQuote': 'Envoyer la demande de devis',
    'contact.submitMsg': 'Envoyer le message',
    'contact.sending': 'Envoi en cours...',
    'contact.trackingCreatedTitle': 'Demande enregistrée avec succès',
    'contact.trackingCreatedDesc':
      'Conservez votre code de suivi pour consulter l’avancement de votre devis à tout moment.',
    'contact.trackingCopy': 'Copier le code',
    'contact.trackingCopied': 'Code copié',
    'contact.trackingOpen': 'Suivre mon devis',
    'contact.newRequest': 'Envoyer une autre demande',
    'contact.attachmentFallbackNote':
      'Votre demande a été enregistrée et transmise par email. Note : le serveur de messagerie ne supportait pas le fichier binaire ; pensez à le joindre sur WhatsApp si besoin.',

    // Track Quote Portal (/suivi)
    'track.badge': 'Espace Client',
    'track.title': 'Suivi de votre devis',
    'track.subtitle':
      'Consultez l’avancement de votre demande en temps réel avec votre code de suivi ou votre compte Google.',
    'track.tabCode': 'Code de suivi',
    'track.tabAccount': 'Mes demandes (Google)',
    'track.codeLabel': 'Code de suivi (format IP-XXXX-XXXX)',
    'track.codePlaceholder': 'Ex : IP-A4F8-9C2E',
    'track.searchBtn': 'Rechercher',
    'track.searching': 'Recherche...',
    'track.notFound': 'Aucun devis trouvé pour ce code. Vérifiez la saisie et réessayez.',
    'track.invalidFormat': 'Format invalide. Utilisez un code du type IP-XXXX-XXXX.',
    'track.status.new': 'Nouvelle demande',
    'track.status.reviewing': 'En cours d’étude',
    'track.status.contacted': 'Devis envoyé / Contacté',
    'track.status.completed': 'Finalisé',
    'track.status.rejected': 'Clôturé / Refusé',
    'track.latestNote': 'Dernière mise à jour de l’équipe',
    'track.noNote': 'Notre équipe étudie votre demande et vous répondra rapidement.',
    'track.service': 'Prestation',
    'track.budget': 'Budget estimé',
    'track.createdAt': 'Reçu le',
    'track.updatedAt': 'Mis à jour',
    'track.loginTitle': 'Connectez-vous pour voir vos demandes',
    'track.loginDesc':
      'Accédez à l’historique complet de vos devis et échangez directement avec notre équipe technique.',
    'track.loginBtn': 'Continuer avec Google',
    'track.logoutBtn': 'Déconnexion',
    'track.noAccountQuotes': 'Aucune demande de devis associée à cette adresse email.',
    'track.needHelp': 'Une question urgente ?',
    'track.contactTeam': 'Contacter l’équipe',
    'track.downloadPdf': 'Télécharger le PDF',
    'track.approveBtn': 'Approuver ce devis',
    'track.revisionBtn': 'Demander une révision',
    'track.decisionTitle': 'Validation client',
    'track.decisionNotePlaceholder': 'Commentaire ou ajustement souhaité (optionnel)',
    'track.decisionApproved': 'Devis approuvé',
    'track.decisionRevision': 'Révision demandée',
    'track.decisionSignInHint': 'Connectez-vous avec votre compte Google associé à ce devis pour l’approuver en ligne.',
  },
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.services': 'Services',
    'nav.booking': 'Book Audit',
    'nav.about': 'About',
    'nav.streaming': 'Streaming',
    'nav.contact': 'Contact',
    'nav.track': 'Track',
    'nav.quoteCta': 'Free quote',
    'nav.admin': 'Admin',
    'nav.menuOpen': 'Open menu',
    'nav.menuClose': 'Close menu',

    // Promo / Countdown banner defaults
    'promo.live': 'Live',
    'promo.countdownPrefix': 'Special offer',
    'promo.defaultBadge': 'Seasonal Offer · Petite Côte',
    'promo.defaultTitle': 'Complimentary Starlink & network audit for business projects',
    'promo.defaultSubtitle': 'Available across Saly, Mbour, Somone, and Dakar on every quote request.',
    'promo.defaultCta': 'Claim offer',
    'promo.celebrate': 'Celebrate',
    'promo.days': 'Days',
    'promo.hours': 'Hours',
    'promo.minutes': 'Min',
    'promo.seconds': 'Sec',
    'promo.expired': 'Offer ended',
    'promo.pauseAnim': 'Pause animation',
    'promo.playAnim': 'Resume animation',

    // Home UI chrome
    'home.quoteBtn': 'Request a quote',
    'home.servicesBtn': 'Explore services',
    'home.trackBtn': 'Track my quote',
    'home.expertiseBadge': 'Core Expertise',
    'home.expertiseTitle': 'Complete technical solutions',
    'home.learnMore': 'Explore',
    'home.simulatorBadge': 'Instant Estimate',
    'home.simulatorTitle': 'Estimate your project budget in seconds',
    'home.testimonialsBadge': 'Client Reviews',
    'home.testimonialsTitle': 'Trusted across the Petite Côte',
    'home.urgentCta': 'Call now',
    'home.urgentWhatsapp': 'WhatsApp direct',

    // Services UI chrome
    'services.catalogueBadge': 'Full Catalogue',
    'services.catalogueTitle': 'Solutions & Indicative Pricing',
    'services.requestBtn': 'Request a quote',

    // Quote simulator
    'sim.title': 'Quote Simulator',
    'sim.subtitle': 'Estimate your project budget instantly',
    'sim.from': 'Starting at',
    'sim.unit': 'Unit',
    'sim.qty': 'Qty',
    'sim.estimateLabel': 'Total Estimate',
    'sim.disclaimer':
      '* This amount is indicative only. A final quotation will be issued after reviewing your technical requirements on site.',
    'sim.ctaRequest': 'Request a precise quote',
    'sim.ctaPdf': 'Download PDF estimate',
    'sim.pdfEmpty': 'Select at least one service to generate a PDF estimate.',
    'sim.pdfSuccess': 'PDF estimate downloaded',
    'sim.selectedCount': 'service(s) selected',
    'sim.clearAll': 'Clear all',

    // Footer
    'footer.newsletterTitle': 'Tech newsletter',
    'footer.subscribe': 'Subscribe',
    'footer.subscribing': 'Sending...',
    'footer.colNav': 'Navigation',
    'footer.colSolutions': 'Solutions',
    'footer.colClient': 'Client Portal',
    'footer.colSocial': 'Social',
    'footer.trackLink': 'Track my quote',
    'footer.quoteLink': 'Quote simulator',
    'footer.adminLink': 'Admin Panel',
    'footer.rights': 'All rights reserved.',

    // Contact page
    'contact.tabMessage': 'Quick message',
    'contact.tabQuote': 'Quote Request',
    'contact.directCall': 'Direct call',
    'contact.whatsapp': 'WhatsApp',
    'contact.email': 'Email',
    'contact.location': 'Location',
    'contact.attachmentLabel': 'Attachment (optional — PDF, DOC, DOCX, JPG, PNG, max 7 MB)',
    'contact.attachmentBtn': 'Attach a file',
    'contact.attachmentRemove': 'Remove',
    'contact.attachmentTooBig': 'File too large (max 7 MB).',
    'contact.attachmentInvalidType': 'Unsupported file type (PDF, DOC, DOCX, JPG, PNG, WEBP).',
    'contact.submitQuote': 'Submit quote request',
    'contact.submitMsg': 'Send message',
    'contact.sending': 'Sending...',
    'contact.trackingCreatedTitle': 'Request submitted successfully',
    'contact.trackingCreatedDesc':
      'Save your tracking code to check your quote progress anytime.',
    'contact.trackingCopy': 'Copy code',
    'contact.trackingCopied': 'Code copied',
    'contact.trackingOpen': 'Track my quote',
    'contact.newRequest': 'Send another request',
    'contact.attachmentFallbackNote':
      'Your request was saved and emailed. Note: the fallback email relay could not forward the binary attachment; feel free to share it via WhatsApp if needed.',

    // Track Quote Portal (/suivi)
    'track.badge': 'Client Portal',
    'track.title': 'Track your quote',
    'track.subtitle':
      'Check your request status in real time with your tracking code or Google account.',
    'track.tabCode': 'Tracking code',
    'track.tabAccount': 'My requests (Google)',
    'track.codeLabel': 'Tracking code (IP-XXXX-XXXX format)',
    'track.codePlaceholder': 'e.g. IP-A4F8-9C2E',
    'track.searchBtn': 'Search',
    'track.searching': 'Searching...',
    'track.notFound': 'No quote found for this code. Please double-check and try again.',
    'track.invalidFormat': 'Invalid format. Please enter a code like IP-XXXX-XXXX.',
    'track.status.new': 'New request',
    'track.status.reviewing': 'Under review',
    'track.status.contacted': 'Quote sent / Contacted',
    'track.status.completed': 'Completed',
    'track.status.rejected': 'Closed / Declined',
    'track.latestNote': 'Latest team update',
    'track.noNote': 'Our engineering team is reviewing your request and will get back to you shortly.',
    'track.service': 'Service',
    'track.budget': 'Estimated budget',
    'track.createdAt': 'Received',
    'track.updatedAt': 'Updated',
    'track.loginTitle': 'Sign in to view your requests',
    'track.loginDesc':
      'Access your full quote history and message our engineering team directly.',
    'track.loginBtn': 'Continue with Google',
    'track.logoutBtn': 'Sign out',
    'track.noAccountQuotes': 'No quote requests found for this email address.',
    'track.needHelp': 'Urgent question?',
    'track.contactTeam': 'Contact team',
    'track.downloadPdf': 'Download PDF',
    'track.approveBtn': 'Approve quote',
    'track.revisionBtn': 'Request revision',
    'track.decisionTitle': 'Client decision',
    'track.decisionNotePlaceholder': 'Optional note or requested adjustment',
    'track.decisionApproved': 'Quote approved',
    'track.decisionRevision': 'Revision requested',
    'track.decisionSignInHint': 'Sign in with the Google account linked to this quote to approve or request changes online.',
  },
};

interface I18nContextValue {
  lang: AppLang;
  setLang: (lang: AppLang) => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'fr',
  setLang: () => undefined,
  toggleLang: () => undefined,
  t: (key: string) => TRANSLATIONS.fr[key] || key,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLang>(() => {
    if (typeof window === 'undefined') return 'fr';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'fr') return saved;
    } catch {
      // ignore storage errors
    }
    return 'fr';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback((next: AppLang) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'fr' ? 'en' : 'fr'));
  }, []);

  const t = useCallback(
    (key: string) => TRANSLATIONS[lang][key] || TRANSLATIONS.fr[key] || key,
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, toggleLang, t }),
    [lang, setLang, toggleLang, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
