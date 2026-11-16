import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Send, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';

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

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setComments(data);
    });

    return () => unsubscribe();
  }, [quoteId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, `quotes/${quoteId}/comments`), {
        text: newComment.trim(),
        createdAt: serverTimestamp(),
        authorEmail: currentUserEmail,
        isAdmin: isAdmin
      });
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
    <div className={`mt-6 border-t pt-6 ${darkMode ? 'border-[#252c3d]' : 'border-slate-200'}`}>
      <h4 className={`font-bold text-sm mb-4 ${darkMode ? 'text-slate-100' : 'text-navy'}`}>Discussion</h4>
      
      <div className="space-y-4 mb-5 max-h-60 overflow-y-auto pr-2">
        {comments.length === 0 ? (
          <p className={`text-sm text-center py-4 rounded-xl border ${
            darkMode
              ? 'bg-[#131620] border-[#252c3d] text-slate-400'
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}>
            Aucun message pour le moment.
          </p>
        ) : (
          comments.map(comment => {
            const isMe = comment.authorEmail === currentUserEmail;
            return (
              <div key={comment.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  comment.isAdmin
                    ? darkMode ? 'bg-blue-500/15 text-blue-400' : 'bg-accent/10 text-accent'
                    : darkMode ? 'bg-[#252c3d] text-slate-300' : 'bg-slate-200 text-slate-600'
                }`}>
                  <UserIcon size={15} />
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                  isMe
                    ? darkMode ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-navy text-white rounded-tr-sm'
                    : darkMode ? 'bg-[#232938] text-slate-100 rounded-tl-sm' : 'bg-slate-100 text-navy rounded-tl-sm'
                }`}>
                  <p className="text-sm break-words">{comment.text}</p>
                  <p className={`text-[10px] mt-1 tabular-nums ${
                    isMe
                      ? 'text-white/70 text-right'
                      : darkMode ? 'text-slate-400' : 'text-slate-400'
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
          placeholder="Écrivez un message..."
          className={`flex-1 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border ${
            darkMode
              ? 'bg-[#131620] border-[#252c3d] text-slate-100 placeholder:text-slate-500'
              : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
          }`}
        />
        <button
          type="submit"
          disabled={!newComment.trim() || isSubmitting}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl font-semibold text-sm transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send size={15} />
          <span className="hidden md:inline">Envoyer</span>
        </button>
      </form>
    </div>
  );
}
