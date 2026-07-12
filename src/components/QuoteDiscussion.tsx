import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Send, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';

interface QuoteDiscussionProps {
  quoteId: string;
  currentUserEmail: string;
  isAdmin: boolean;
}

export default function QuoteDiscussion({ quoteId, currentUserEmail, isAdmin }: QuoteDiscussionProps) {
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
    <div className="mt-6 border-t border-slate-200 pt-6">
      <h4 className="font-bold text-navy mb-4">Discussion</h4>
      
      <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2">
        {comments.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-4 bg-slate-50 rounded-xl">Aucun message pour le moment.</p>
        ) : (
          comments.map(comment => {
            const isMe = comment.authorEmail === currentUserEmail;
            return (
              <div key={comment.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${comment.isAdmin ? 'bg-accent/10 text-accent' : 'bg-slate-200 text-slate-600'}`}>
                  {comment.isAdmin ? <UserIcon size={16} /> : <UserIcon size={16} />}
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${isMe ? 'bg-navy text-white rounded-tr-sm' : 'bg-slate-100 text-navy rounded-tl-sm'}`}>
                  <p className="text-sm break-words">{comment.text}</p>
                  <p className={`text-[10px] mt-1 ${isMe ? 'text-white/60 text-right' : 'text-slate-400'}`}>
                    {comment.isAdmin && !isMe ? 'Support' : isMe ? 'Vous' : 'Client'} • {comment.createdAt ? new Date(comment.createdAt.toMillis()).toLocaleString('fr-FR', { hour: '2-digit', minute:'2-digit', day: '2-digit', month: 'short' }) : '...'}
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
          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
        />
        <button
          type="submit"
          disabled={!newComment.trim() || isSubmitting}
          className="bg-accent text-white p-2 md:px-4 rounded-xl font-bold text-sm hover:bg-accent-hover transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          <Send size={16} />
          <span className="hidden md:inline">Envoyer</span>
        </button>
      </form>
    </div>
  );
}
