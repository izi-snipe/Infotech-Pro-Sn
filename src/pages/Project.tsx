import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { FileText, Clock, CheckCircle, Package, LogOut, Mail, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import SEO from '../components/SEO';
import QuoteDiscussion from '../components/QuoteDiscussion';
import toast from 'react-hot-toast';

export default function Project() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Vérifier et finaliser la connexion par lien email
  useEffect(() => {
    const checkEmailLink = async () => {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        let emailForSignIn = window.localStorage.getItem('emailForSignIn');
        if (!emailForSignIn) {
          // Si l'email n'est pas dans le localStorage, on demande à l'utilisateur de le saisir
          emailForSignIn = window.prompt("Veuillez confirmer votre e-mail pour la connexion.");
        }
        
        if (emailForSignIn) {
          try {
            await signInWithEmailLink(auth, emailForSignIn, window.location.href);
            window.localStorage.removeItem('emailForSignIn');
            // Remove the credentials from the URL so they can't be reused
            window.history.replaceState(null, '', window.location.pathname);
            toast.success('Connexion réussie !');
          } catch (error: any) {
            toast.error("Lien invalide ou expiré.");
            console.error(error);
          }
        }
      }
    };
    
    checkEmailLink();
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!isSignInWithEmailLink(auth, window.location.href)) {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch Quotes
  useEffect(() => {
    if (!user || !user.email) {
      setQuotes([]);
      return;
    }

    const q = query(
      collection(db, 'quotes'),
      where('email', '==', user.email)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // On trie côté client si on n'a pas mis d'index composite
      data.sort((a: any, b: any) => {
        if (!a.createdAt || !b.createdAt) return 0;
        return b.createdAt.toMillis() - a.createdAt.toMillis();
      });
      setQuotes(data);
    }, (error) => {
      console.error("Erreur Firestore :", error);
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);

    const actionCodeSettings = {
      // Redirige vers la page actuelle
      url: window.location.origin + '/projet',
      handleCodeInApp: true,
    };

    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', email);
      setEmailSent(true);
      toast.success("Le lien de connexion a été envoyé à votre adresse e-mail.");
    } catch (error: any) {
      console.error(error);
      toast.error("Une erreur s'est produite lors de l'envoi du lien. Vérifiez que l'adresse est valide.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Déconnexion réussie");
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la déconnexion");
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'new':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-700 text-sm font-bold rounded-full"><Clock size={14} /> En attente</span>;
      case 'reviewed':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-700 text-sm font-bold rounded-full"><FileText size={14} /> En cours d'analyse</span>;
      case 'contacted':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-accent/20 text-accent text-sm font-bold rounded-full"><CheckCircle size={14} /> Traité</span>;
      case 'closed':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 text-sm font-bold rounded-full"><Package size={14} /> Clôturé</span>;
      default:
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 text-sm font-bold rounded-full">{status}</span>;
    }
  };

  if (loading) {
    return (
      <main className="pt-24 pb-20 min-h-[70vh] flex justify-center items-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </main>
    );
  }

  return (
    <main className="pt-24 pb-20 min-h-screen bg-slate-50">
      <SEO 
        title="Mon Projet | Infotech Pro Sn" 
        description="Suivez l'état d'avancement de vos demandes de devis et interventions en temps réel."
      />
      
      <div className="container max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-black text-navy mb-4 tracking-tight">Mon <span className="text-accent">Espace</span></h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            {!user 
              ? "Connectez-vous pour suivre l'avancement de vos demandes de devis et projets en temps réel."
              : "Suivez l'état d'avancement de vos requêtes en temps réel."}
          </p>
        </div>

        {!user ? (
          <div className="max-w-md mx-auto bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center">
                <Mail size={32} />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-navy text-center mb-6">Connexion sécurisée</h2>
            
            {!emailSent ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-navy ml-1 block mb-2">Adresse E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre.email@exemple.com"
                    required
                    className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || !email}
                  className="w-full py-3 bg-navy text-white font-bold rounded-xl hover:bg-navy/90 transition-all flex items-center justify-center gap-2 group disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Recevoir le lien
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
                <p className="text-xs text-slate-500 text-center mt-4">
                  Un lien magique sera envoyé à votre adresse e-mail pour vous connecter sans mot de passe.
                </p>
              </form>
            ) : (
              <div className="text-center space-y-4">
                <p className="text-slate-600 font-medium">
                  Vérifiez votre boîte de réception (et vos spams) pour le lien de connexion.
                </p>
                <button
                  onClick={() => setEmailSent(false)}
                  className="text-accent font-bold hover:underline"
                >
                  Je n'ai rien reçu, réessayer.
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-navy/5 text-navy rounded-full flex items-center justify-center font-bold">
                  {user.email?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-medium">Connecté(e) en tant que</p>
                  <p className="font-bold text-navy">{user.email}</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
              >
                <LogOut size={16} />
                Déconnexion
              </button>
            </div>

            <div>
              <h3 className="text-xl font-bold text-navy mb-6 flex items-center gap-2">
                <FileText size={24} className="text-accent" />
                Vos demandes de devis
              </h3>
              
              {quotes.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center shadow-sm">
                  <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-lg font-bold text-navy mb-2">Aucune demande trouvée</p>
                  <p className="text-slate-500">Vous n'avez pas encore fait de demande de devis avec cette adresse e-mail.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {quotes.map(quote => (
                    <div key={quote.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-bold text-navy text-lg">{quote.serviceType || 'Service Informatique'}</h4>
                            {getStatusBadge(quote.status)}
                          </div>
                          <p className="text-sm text-slate-500">Soumise le {quote.createdAt ? new Date(quote.createdAt.toMillis()).toLocaleDateString('fr-FR', {
                            day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute:'2-digit'
                          }) : '...'}</p>
                        </div>
                        <div className="text-left md:text-right">
                          <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">Réf.</p>
                          <p className="font-mono text-sm text-slate-600 bg-slate-50 px-2 py-1 rounded inline-block">#{quote.id.substring(0,8).toUpperCase()}</p>
                        </div>
                      </div>
                      
                      <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-700">
                        <p className="font-medium mb-1">Détails de la demande :</p>
                        <p className="line-clamp-2 md:line-clamp-none">{quote.details}</p>
                        {quote.budgetRange && (
                          <p className="mt-2 text-slate-500 font-medium whitespace-nowrap">Budget indicatif : {quote.budgetRange}</p>
                        )}
                      </div>

                      <QuoteDiscussion quoteId={quote.id} currentUserEmail={user.email} isAdmin={false} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
