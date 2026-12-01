import React from 'react';
import { Phone } from 'lucide-react';

export default function WhatsAppButton() {
  const phone = '221766952767';
  const displayPhone = '+221766952767';
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
    "Bonjour Infotech Pro Sn, j'ai besoin d'une assistance."
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3">
      <a
        href={`tel:${displayPhone}`}
        className="w-12 h-12 sm:w-13 sm:h-13 bg-navy text-white rounded-full flex items-center justify-center shadow-xl shadow-navy/30 transition-transform hover:scale-105 active:scale-95"
        aria-label="Appeler maintenant"
        title="Appeler Infotech Pro Sn"
      >
        <Phone size={20} />
      </a>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-13 h-13 sm:w-14 sm:h-14 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-xl shadow-green-500/30 transition-transform hover:scale-105 active:scale-95 animate-pulse-whatsapp"
        aria-label="Contacter sur WhatsApp"
        title="Discuter sur WhatsApp"
      >
        <svg viewBox="0 0 32 32" className="w-7 h-7 fill-current">
          <path d="M16.05 2.05c-7.7 0-13.9 6.2-13.9 13.9 0 2.46.64 4.86 1.85 6.98L2 29.95l7.18-1.88c2.05 1.1 4.38 1.68 6.82 1.68 7.68 0 13.9-6.2 13.9-13.9S23.75 2.05 16.05 2.05zm0 25.53c-2.07 0-4.1-.55-5.88-1.6l-.42-.25-4.37 1.15 1.17-4.26-.28-.44c-1.15-1.83-1.75-3.95-1.75-6.13 0-6.35 5.17-11.52 11.53-11.52s11.52 5.17 11.52 11.52-5.17 11.52-11.52 11.52zm6.32-8.6c-.35-.17-2.05-1.02-2.37-1.13-.32-.12-.55-.17-.78.18-.23.35-.9 1.13-1.1 1.37-.2.23-.4.27-.75.1-2.13-.97-3.63-2.18-5.07-4.67-.18-.32.02-.48.18-.67.15-.17.35-.4.53-.6.17-.2.23-.35.35-.58.12-.23.05-.44-.03-.62-.1-.17-.78-1.88-1.07-2.57-.28-.68-.57-.58-.78-.58h-.67c-.23 0-.62.08-.95.45-.32.35-1.25 1.22-1.25 2.97s1.28 3.45 1.45 3.68c.18.23 2.5 3.82 6.07 5.37 2.45 1.07 3.42 1.15 4.57 1.05 1.3-.12 2.05-.83 2.33-1.65.28-.82.28-1.52.2-1.67-.1-.13-.35-.22-.7-.4z" />
        </svg>
      </a>
    </div>
  );
}
