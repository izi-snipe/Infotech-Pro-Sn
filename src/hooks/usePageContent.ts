import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';

export function usePageContent<T extends Record<string, string>>(slug: string, defaultContent: T): T {
  const [content, setContent] = useState<T>(defaultContent);

  useEffect(() => {
    const docRef = doc(db, 'pages', slug);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.content) {
          try {
            const parsed = JSON.parse(data.content);
            setContent({ ...defaultContent, ...parsed });
          } catch (e) {
            console.error("Failed to parse page content", e);
          }
        }
      }
    }, (error) => {
      console.error("Error fetching page content:", error);
    });

    return () => unsubscribe();
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  return content;
}
