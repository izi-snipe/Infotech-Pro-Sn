import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, updateDoc, doc, deleteDoc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Clock, CheckCircle, Phone, XCircle, Trash2, Mail, Briefcase, FileText, Layers, Save, Edit3, Shield } from 'lucide-react';

import QuoteDiscussion from '../components/QuoteDiscussion';

const PAGES_CONFIG: Record<string, { title: string, defaultContent: Record<string, string> }> = {
  'home': {
    title: 'Accueil',
    defaultContent: {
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
    }
  },
  'about': {
    title: 'À Propos',
    defaultContent: {
      badge: "À propos d'Infotech Pro Sn",
      title: "Expertise technique, engagement local.",
      subtitle: "Infotech Pro Sn est née de la volonté d'offrir un support technique de haut niveau à Saly et Mbour, alliant réactivité internationale et proximité sénégalaise.",
      histoireTitle: "Notre Histoire",
      histoireP1: "Basée au cœur de la Petite Côte, notre agence s'est rapidement imposée comme le partenaire de confiance des particuliers et des professionnels exigeants.",
      histoireP2: "De l'installation de solutions de connectivité par satellite à la sécurisation des espaces par la vidéosurveillance intelligente, nous repoussons les limites du possible.",
      mission: "Simplifier la technologie pour nos clients au quotidien.",
      vision: "Devenir le pilier technologique de la Petite Côte.",
      event1Badge: "Présence Internationale",
      event1Title: "GITEX Africa",
      event1Image: "https://gitexafrica.com/images/gitex-africa-logo.svg",
      event1Desc: "Infotech Pro Sn est fière de participer aux événements majeurs de l'innovation technologique en Afrique. Le GITEX Africa nous permet de découvrir les dernières avancées du secteur et de nouer des partenariats stratégiques pour vous offrir les solutions de demain.",
      event1Tag: "Veille technologique & Innovation continue",
      event2Badge: "Partenariat ERP",
      event2Title: "Odoo Show",
      event2Image: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Odoo_logo_rgb.svg",
      event2Desc: "Notre participation active à l'Odoo Show réaffirme notre expertise dans l'intégration de solutions de gestion d'entreprise. Cet événement est l'occasion d'échanger sur les meilleures pratiques et de certifier nos compétences sur la plateforme Odoo.",
      event2Tag: "Expertise certifiée & Solutions de gestion intégrées",
      event3Badge: "Cybersécurité Mondiale",
      event3Title: "GISEC Global",
      event3Image: "https://gisec.ae/images/GisecUpdatedLogo_as.png",
      event3Desc: "Nous participons au salon international de la cybersécurité GISEC pour rester à la pointe des solutions de protection des données et d'infrastructures informatiques. Cet événement incontournable nous permet de renforcer notre pôle sécurité.",
      event3Tag: "Sécurité & Protection des données"
    }
  },
  'services': {
    title: 'Services',
    defaultContent: {
      badge: "Nos Services",
      title: "L'expertise technique à votre service.",
      subtitle: "Nous couvrons l'ensemble de vos besoins technologiques. De l'infrastructure réseau à la création de votre identité numérique.",
    }
  },
  'streaming': {
    title: 'Streaming & Média',
    defaultContent: {
      badge: "Entreprise & Événementiel",
      title: "Captation & Live Streaming",
      subtitle: "Nous proposons des solutions professionnelles sur-mesure pour la couverture de vos événements. De la captation d'image à la diffusion en direct, en passant par le montage vidéo et la visioconférence.",
      heroTitle: "Qualité Broadcast pour vos événements",
      heroDesc: "Faites rayonner votre entreprise à l'international grâce à une diffusion en direct stable et professionnelle sur les plateformes de votre choix."
    }
  }
};

export default function Admin() {
  const [user, setUser] = useState(auth.currentUser);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'quotes' | 'messages' | 'pages'>('quotes');
  const [error, setError] = useState('');

  // CMS State
  const [selectedPage, setSelectedPage] = useState<string>('home');
  const [pageData, setPageData] = useState<Record<string, string>>({});
  const [isSavingPage, setIsSavingPage] = useState(false);
  const [pageSaveMessage, setPageSaveMessage] = useState('');

  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged(setUser);
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    const qQuotes = query(collection(db, 'quotes'), orderBy('createdAt', 'desc'));
    const unsubQuotes = onSnapshot(qQuotes, (snapshot) => {
      setQuotes(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error(err);
      setError("Erreur de chargement ou permissions insuffisantes.");
    });

    const qMessages = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
    const unsubMessages = onSnapshot(qMessages, (snapshot) => {
      setMessages(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubQuotes();
      unsubMessages();
    };
  }, [user]);

  // Load selected page data when tab changes
  useEffect(() => {
    if (!user || activeTab !== 'pages') return;
    
    const loadPage = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'pages', selectedPage));
        if (docSnap.exists() && docSnap.data().content) {
          try {
            const parsed = JSON.parse(docSnap.data().content);
            setPageData({ ...PAGES_CONFIG[selectedPage].defaultContent, ...parsed });
          } catch(e) {
            setPageData(PAGES_CONFIG[selectedPage].defaultContent);
          }
        } else {
          setPageData(PAGES_CONFIG[selectedPage].defaultContent);
        }
      } catch (err) {
        console.error(err);
        setPageData(PAGES_CONFIG[selectedPage].defaultContent);
      }
    };
    loadPage();
  }, [user, activeTab, selectedPage]);

  const handleLogin = async () => {
    try {
      setError('');
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error(err);
      setError(`Erreur de connexion : ${err.message}. Avez-vous autorisé ce nom de domaine dans Firebase Authentication ?`);
    }
  };

  const handleStatusChange = async (collectionName: string, id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, collectionName, id), { status: newStatus });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (collectionName: string, id: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ceci ?")) return;
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (err) {
      console.error(err);
    }
  };

  const handlePageFieldChange = (key: string, value: string) => {
    setPageData(prev => ({ ...prev, [key]: value }));
  };

  const savePage = async () => {
    setIsSavingPage(true);
    setPageSaveMessage('');
    try {
      const payload = {
        title: PAGES_CONFIG[selectedPage].title,
        slug: selectedPage,
        content: JSON.stringify(pageData),
        updatedAt: serverTimestamp()
      };
      await setDoc(doc(db, 'pages', selectedPage), payload);
      setPageSaveMessage("Modifications enregistrées !");
      setTimeout(() => setPageSaveMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setPageSaveMessage("Erreur lors de l'enregistrement.");
    } finally {
      setIsSavingPage(false);
    }
  };

  if (!user) {
    return (
      <main className="pt-32 pb-20 min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white p-10 rounded-2xl shadow-lg max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-navy mb-4">Espace Admin</h1>
          <p className="text-slate-500 mb-8">Connectez-vous pour gérer le site.</p>
          {error && <p className="text-red-500 mb-4 font-medium text-sm">{error}</p>}
          <button 
            onClick={handleLogin}
            className="w-full bg-navy hover:bg-navy/90 text-white font-bold py-3 px-6 rounded-xl transition-all flex justify-center items-center gap-3"
          >
            Connexion Google
          </button>
        </div>
      </main>
    );
  }

  const ADMIN_EMAILS = ['infotechprosn@gmail.com'];
  if (user && !ADMIN_EMAILS.includes(user.email || '')) {
    return (
      <main className="pt-32 pb-20 min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white p-10 rounded-2xl shadow-lg max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle size={32} />
          </div>
          <h1 className="text-2xl font-bold text-red-600 mb-4">Accès Refusé</h1>
          <p className="text-slate-500 mb-8">
            L'adresse email <b>{user.email}</b> n'est pas autorisée à accéder à cet espace d'administration.
          </p>
          <button 
            onClick={() => signOut(auth)}
            className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 px-6 rounded-xl transition-all flex justify-center items-center gap-2"
          >
            Se déconnecter
          </button>
        </div>
      </main>
    );
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'new': return 'bg-red-100 text-red-800 border-red-200';
      case 'reviewed': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'contacted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'closed': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'new': return 'Non traité';
      case 'reviewed': return 'En cours';
      case 'contacted': return 'En attente de réponse';
      case 'closed': return 'Traité';
      default: return status;
    }
  };

  return (
    <main className="pt-24 pb-20 min-h-screen bg-slate-50">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
              <Shield size={24} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-navy">Tableau de bord</h1>
              <p className="text-slate-500 font-medium">Connecté en tant que {user.email}</p>
            </div>
          </div>
          <button 
            onClick={() => signOut(auth)}
            className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 px-5 rounded-xl transition-all"
          >
            Déconnexion
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 bg-white p-2 rounded-xl shadow-sm border border-slate-200">
          <button 
            onClick={() => setActiveTab('quotes')}
            className={`px-6 py-3 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'quotes' ? 'bg-navy text-white' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <Briefcase size={18} /> Demandes de Devis ({quotes.filter(q => q.status === 'new').length})
          </button>
          <button 
            onClick={() => setActiveTab('messages')}
            className={`px-6 py-3 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'messages' ? 'bg-navy text-white' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <Mail size={18} /> Messages Rapides ({messages.filter(m => m.status === 'new').length})
          </button>
          <button 
            onClick={() => setActiveTab('pages')}
            className={`px-6 py-3 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'pages' ? 'bg-navy text-white' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <Layers size={18} /> Contenu des Pages
          </button>
        </div>

        <div className="space-y-6">
          {activeTab === 'pages' && (
            <div className="flex flex-col md:flex-row gap-8">
              {/* Sidebar */}
              <div className="w-full md:w-64 shrink-0 flex flex-col gap-2">
                <h3 className="font-bold text-navy mb-4">Sélectionnez une page</h3>
                {Object.keys(PAGES_CONFIG).map(slug => (
                  <button
                    key={slug}
                    onClick={() => setSelectedPage(slug)}
                    className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-between ${selectedPage === slug ? 'bg-accent text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`}
                  >
                    {PAGES_CONFIG[slug].title}
                    <Edit3 size={16} className={selectedPage === slug ? 'opacity-100' : 'opacity-0'} />
                  </button>
                ))}
              </div>

              {/* Editor */}
              <div className="flex-1 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
                  <div>
                    <h2 className="text-2xl font-bold text-navy">Éditer : {PAGES_CONFIG[selectedPage].title}</h2>
                    <p className="text-slate-500 text-sm mt-1">Modifiez les textes affichés sur cette page.</p>
                  </div>
                  <button 
                    onClick={savePage}
                    disabled={isSavingPage}
                    className="bg-teal hover:bg-teal/90 text-white font-bold py-2 px-6 rounded-xl transition-all flex items-center gap-2"
                  >
                    {isSavingPage ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
                    Enregistrer
                  </button>
                </div>

                {pageSaveMessage && (
                  <div className={`p-4 rounded-xl mb-8 font-bold ${pageSaveMessage.includes('Erreur') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                    {pageSaveMessage}
                  </div>
                )}

                <div className="space-y-6">
                  {Object.keys(PAGES_CONFIG[selectedPage].defaultContent).map(key => {
                    const val = pageData[key] || '';
                    const isLongText = val.length > 60 || key.toLowerCase().includes('desc') || key.toLowerCase().includes('subtitle') || key.toLowerCase().includes('histoire');
                    
                    return (
                      <div key={key} className="space-y-2">
                        <label className="text-sm font-bold text-navy ml-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                        {isLongText ? (
                          <textarea 
                            value={val}
                            onChange={(e) => handlePageFieldChange(key, e.target.value)}
                            rows={3}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all resize-y"
                          />
                        ) : (
                          <input 
                            type="text"
                            value={val}
                            onChange={(e) => handlePageFieldChange(key, e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'quotes' && quotes.map(quote => (
            <div key={quote.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all">
              <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-navy">{quote.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(quote.status)}`}>
                      {getStatusText(quote.status)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-2">
                    <span className="flex items-center gap-1"><Mail size={14} /> {quote.email}</span>
                    <span className="flex items-center gap-1"><Clock size={14} /> {quote.createdAt ? format(quote.createdAt.toDate(), 'PPP à HH:mm', { locale: fr }) : 'Récent'}</span>
                  </div>
                </div>
                <div className="flex bg-slate-50 lg:bg-transparent lg:border-none rounded-lg p-1 border border-slate-200 items-center">
                  <select 
                    value={quote.status}
                    onChange={(e) => handleStatusChange('quotes', quote.id, e.target.value)}
                    className="bg-transparent text-sm font-bold text-navy outline-none cursor-pointer pr-2 border border-slate-200 rounded-md px-2 py-1 mr-2"
                  >
                    <option value="new">Non traité</option>
                    <option value="reviewed">En cours</option>
                    <option value="contacted">En attente de réponse</option>
                    <option value="closed">Traité</option>
                  </select>
                  <div className="flex border border-slate-200 rounded-md bg-white">
                    <a 
                      href={`mailto:${quote.email}?subject=RE: Demande de devis - ${quote.serviceType}`}
                      className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-l-md border-r border-slate-100 transition-colors flex items-center gap-1"
                      title="Répondre"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 17 4 12 9 7"></polyline><path d="M20 18v-2a4 4 0 0 0-4-4H4"></path></svg>
                      <span className="hidden sm:inline text-xs font-bold mr-1">Rép.</span>
                    </a>
                    <button onClick={() => handleDelete('quotes', quote.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-r-md transition-colors" title="Supprimer">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl mb-4 border border-slate-100">
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Service Démandé</span>
                  <span className="font-bold text-accent">{quote.serviceType}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Budget</span>
                  <span className="font-medium text-navy">{quote.budgetRange}</span>
                </div>
              </div>
              
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Détails du projet</span>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-100 italic">
                  "{quote.details}"
                </p>
              </div>

              <QuoteDiscussion quoteId={quote.id} currentUserEmail={user.email || ''} isAdmin={true} />
            </div>
          ))}

          {activeTab === 'messages' && messages.map(msg => (
            <div key={msg.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all">
              <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-navy">{msg.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(msg.status)}`}>
                      {getStatusText(msg.status)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-2">
                    <span className="flex items-center gap-1"><Mail size={14} /> {msg.email}</span>
                    <span className="flex items-center gap-1"><Clock size={14} /> {msg.createdAt ? format(msg.createdAt.toDate(), 'PPP à HH:mm', { locale: fr }) : 'Récent'}</span>
                  </div>
                </div>
                <div className="flex bg-slate-50 lg:bg-transparent lg:border-none rounded-lg p-1 border border-slate-200 items-center">
                  <select 
                    value={msg.status}
                    onChange={(e) => handleStatusChange('messages', msg.id, e.target.value)}
                    className="bg-transparent text-sm font-bold text-navy outline-none cursor-pointer pr-2 border border-slate-200 rounded-md px-2 py-1 mr-2"
                  >
                    <option value="new">Non traité</option>
                    <option value="reviewed">En cours</option>
                    <option value="contacted">En attente de réponse</option>
                    <option value="closed">Traité</option>
                  </select>
                  <div className="flex border border-slate-200 rounded-md bg-white">
                    <a 
                      href={`mailto:${msg.email}?subject=RE: ${msg.subject || 'Votre message'}`}
                      className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-l-md border-r border-slate-100 transition-colors flex items-center gap-1"
                      title="Répondre"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 17 4 12 9 7"></polyline><path d="M20 18v-2a4 4 0 0 0-4-4H4"></path></svg>
                      <span className="hidden sm:inline text-xs font-bold mr-1">Rép.</span>
                    </a>
                    <button onClick={() => handleDelete('messages', msg.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-r-md transition-colors" title="Supprimer">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="mb-4">
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Sujet</span>
                <span className="font-bold text-accent">{msg.subject}</span>
              </div>
              
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Message</span>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-100 italic">
                  "{msg.message}"
                </p>
              </div>
            </div>
          ))}

          {((activeTab === 'quotes' && quotes.length === 0) || (activeTab === 'messages' && messages.length === 0)) && (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 border-dashed">
              <FileText className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-slate-500 font-medium">Aucune donnée pour le moment.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
