export interface EmailTemplateItem {
  id: string;
  name: string;
  category: 'reply' | 'quote' | 'newsletter' | 'appointment';
  subject: string;
  body: string;
  updatedAt?: { toDate?: () => Date };
}

export const DEFAULT_EMAIL_TEMPLATES: Omit<EmailTemplateItem, 'id' | 'updatedAt'>[] = [
  {
    name: 'Accusé de réception devis',
    category: 'quote',
    subject: 'Votre demande de devis est bien enregistrée — InfoTech Pro Sn',
    body: `Merci pour votre demande de devis auprès d'InfoTech Pro Sn.

Notre équipe technique étudie actuellement votre besoin afin de vous préparer une proposition chiffrée et adaptée à votre site.

Souhaitez-vous planifier un audit technique sur place (Saly, Mbour, Somone ou Dakar) ? Vous pouvez réserver un créneau directement sur notre site ou répondre à cet e-mail.

Cordialement,
L'équipe InfoTech Pro Sn`,
  },
  {
    name: 'Relance commerciale douce',
    category: 'reply',
    subject: 'Suite à votre devis InfoTech Pro Sn — Avez-vous des questions ?',
    body: `Je reviens vers vous concernant votre projet et la proposition que nous vous avons transmise.

Nous restons à votre entière disposition pour ajuster le périmètre, les équipements ou planifier une date d'intervention qui vous convient.

N'hésitez pas à approuver le devis ou demander une révision directement depuis votre espace suivi client.

Bien cordialement,
InfoTech Pro Sn · +221 76 695 27 67`,
  },
  {
    name: 'Confirmation d’audit sur site',
    category: 'appointment',
    subject: 'Confirmation de votre visite technique — InfoTech Pro Sn',
    body: `Votre rendez-vous d'audit technique est bien confirmé.

Un ingénieur InfoTech Pro Sn se déplacera sur le lieu indiqué afin d'évaluer la couverture réseau/sécurité et répondre à toutes vos questions.

En cas d'imprévu ou pour modifier l'horaire, contactez-nous rapidement par e-mail ou WhatsApp au +221 76 695 27 67.

À très bientôt,
L'équipe InfoTech Pro Sn`,
  },
  {
    name: 'Newsletter promo Starlink & Sécurité',
    category: 'newsletter',
    subject: 'Offre saisonnière : audit réseau & Starlink offert sur la Petite Côte',
    body: `Bonjour,

Ce mois-ci, InfoTech Pro Sn offre l'audit technique réseau et couverture Starlink pour tout nouveau projet pro (villa, hôtel, restaurant ou bureau) à Saly, Mbour, Somone et Dakar.

Profitez également de nos packs vidéosurveillance IP 4K conçus pour résister aux embruns côtiers et aux coupures de courant.

Réservez votre créneau d'audit en ligne ou contactez notre équipe sur WhatsApp.

Excellente semaine,
InfoTech Pro Sn`,
  },
];

export function buildIcsDownload(params: {
  title: string;
  description: string;
  location: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number;
}): void {
  const [year, month, day] = params.date.split('-').map(Number);
  const [hour, minute] = params.time.split(':').map(Number);
  const start = new Date(year, month - 1, day, hour, minute);
  const end = new Date(start.getTime() + params.durationMinutes * 60 * 1000);

  const pad = (n: number) => String(n).padStart(2, '0');
  const fmtLocal = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const esc = (s: string) => s.replace(/[\r\n]+/g, '\\n').replace(/[,;]/g, '\\$&');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//InfoTech Pro Sn//Site Audit Booking//FR',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@infotechpro.sn`,
    `DTSTAMP:${fmtLocal(new Date())}`,
    `DTSTART:${fmtLocal(start)}`,
    `DTEND:${fmtLocal(end)}`,
    `SUMMARY:${esc(params.title)}`,
    `LOCATION:${esc(params.location)}`,
    `DESCRIPTION:${esc(params.description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `audit-infotech-${params.date}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
