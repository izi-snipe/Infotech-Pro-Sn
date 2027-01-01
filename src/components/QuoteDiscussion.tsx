import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Send, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { dispatchOwnerEmailAlert } from '../lib/apiUtils';

interface QuoteDiscussionProps {
  quoteId: string;
  currentUserEmail: string;
  isAdmin: boolean;
  darkMode?: boolean;
}

export default function QuoteDiscussion({
  quoteId,
  currentUserEmail,
  isAdmin,
  darkMode = false,
}: QuoteDiscussionProps) {
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, `quotes/${quoteId}/comments`),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setComments(data);
      },
      (error) => {
        console.error('Erreur lors du chargement des commentaires :', error);
      }
    );

    return () => unsubscribe();
  }, [quoteId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newComment.trim();
    if (!trimmed || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, `quotes/${quoteId}/comments`), {
        text: trimmed,
        createdAt: serverTimestamp(),
        authorEmail: currentUserEmail,
        isAdmin: isAdmin
      });

      if (!isAdmin) {
        void dispatchOwnerEmailAlert({
          kind: 'quote_comment',
          name: currentUserEmail.split('@')[0] || 'Client',
          email: currentUserEmail,
          subject: `Nouveau commentaire sur le devis #${quoteId.slice(0, 6)}`,
          content: trimmed,
        });
      }

      setNewComment('');
      toast.success('Message envoyé avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'envoi du commentaire :', error);
      toast.error('Une erreur est survenue lors de l\'envoi du message.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`mt-6 border-t pt-6 ${darkMode ? 'border-white/12' : 'border-slate-900/10'}`}>
      <div className="flex items-center justify-between mb-4">
        <h4 className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-navy'}`}>Discussion interne &amp; suivi</h4>
        <span className={`text-[11px] font-mono tabular-nums ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          {comments.length} {comments.length > 1 ? 'messages' : 'message'}
        </span>
      </div>
      
      <div className="space-y-3.5 mb-5 max-h-60 overflow-y-auto pr-2">
        {comments.length === 0 ? (
          <p className={`text-sm text-center py-5 rounded-xl border ${
            darkMode
              ? 'bg-white/[0.04] border-white/10 text-slate-400'
              : 'bg-white/60 border-slate-200/80 text-slate-500'
          }`}>
            Aucun message pour le moment.
          </p>
        ) : (
          comments.map(comment => {
            const isMe = comment.authorEmail === currentUserEmail;
            return (
              <div key={comment.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                  comment.isAdmin
                    ? darkMode ? 'bg-sky-500/15 border-sky-400/25 text-sky-300' : 'bg-accent/10 border-accent/20 text-accent'
                    : darkMode ? 'bg-white/[0.08] border-white/15 text-slate-300' : 'bg-slate-200 border-slate-300 text-slate-600'
                }`}>
                  <UserIcon size={15} />
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 border ${
                  isMe
                    ? darkMode ? 'bg-sky-500/20 border-sky-400/30 text-white rounded-tr-sm' : 'bg-navy border-navy text-white rounded-tr-sm'
                    : darkMode ? 'bg-white/[0.06] border-white/12 text-slate-100 rounded-tl-sm' : 'bg-white/80 border-slate-200/80 text-navy rounded-tl-sm'
                }`}>
                  <p className="text-sm break-words leading-relaxed">{comment.text}</p>
                  <p className={`text-[10px] mt-1 font-mono tabular-nums ${
                    isMe
                      ? darkMode ? 'text-sky-200/75 text-right' : 'text-white/70 text-right'
                      : darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    {comment.isAdmin && !isMe ? 'Support' : isMe ? 'Vous' : 'Client'} · {comment.createdAt ? new Date(comment.createdAt.toMillis()).toLocaleString('fr-FR', { hour: '2-digit', minute:'2-digit', day: '2-digit', month: 'short' }) : '...'}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Écrivez une note ou réponse..."
          className={`flex-1 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400/50 transition-all border ${
            darkMode
              ? 'bg-white/[0.06] border-white/15 text-white placeholder:text-slate-400'
              : 'bg-white/80 border-slate-200 text-slate-900 placeholder:text-slate-400'
          }`}
        />
        <button
          type="submit"
          disabled={!newComment.trim() || isSubmitting}
          className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-45 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
            darkMode
              ? 'bg-white text-slate-950 hover:bg-sky-100 shadow-sm'
              : 'bg-sky-600 hover:bg-sky-500 text-white'
          }`}
        >
          <Send size={15} />
          <span className="hidden md:inline">Envoyer</span>
        </button>
      </form>
    </div>
  );
}
