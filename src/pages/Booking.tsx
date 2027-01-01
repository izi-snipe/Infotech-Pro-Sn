import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '../lib/firebase';
import { dispatchOwnerEmailAlert } from '../lib/apiUtils';
import { buildIcsDownload } from '../lib/contentDefaults';
import { useI18n } from '../lib/i18n';
import PageBackdrop from '../components/PageBackdrop';
import SEO from '../components/SEO';

const TIME_SLOTS = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00'];

const AUDIT_SERVICES = [
  { id: 'Starlink & Réseau Wi-Fi', fr: 'Audit Starlink & Wi-Fi Mesh', en: 'Starlink & Mesh Wi-Fi Audit', duration: 60 },
  { id: 'Vidéosurveillance IP 4K', fr: 'Étude Vidéosurveillance IP 4K', en: '4K IP CCTV Perimeter Survey', duration: 60 },
  { id: 'Infrastructure & ERP', fr: 'Audit Infrastructure, Cloud & ERP', en: 'IT Infrastructure, Cloud & ERP Audit', duration: 90 },
  { id: 'Streaming & Régie', fr: 'Repérage Streaming & Broadcast', en: 'Live Streaming & Broadcast Site Check', duration: 60 },
  { id: 'Téléphonie IP / IPBX', fr: 'Étude Téléphonie IP & IPBX', en: 'IPBX & VoIP Telephony Assessment', duration: 60 },
];

const MEETING_TYPES = [
  { id: 'on_site', fr: 'Visite sur site (Petite Côte / Dakar)', en: 'On-site visit (Petite Côte / Dakar)' },
  { id: 'video', fr: 'Visioconférence / WhatsApp Vidéo', en: 'Video call / WhatsApp Video' },
];

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function slotKeyFrom(date: string, time: string): string {
  return `${date}_${time.replace(':', '-')}`;
}

function getUpcomingBusinessDays(count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  // Start from tomorrow so same-day surprises don't occur
  cursor.setDate(cursor.getDate() + 1);
  while (days.length < count) {
    if (cursor.getDay() !== 0) {
      days.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

interface ConfirmedBooking {
  id: string;
  date: string;
  time: string;
  serviceLabel: string;
  durationMinutes: number;
  location: string;
  clientName: string;
  meetingTypeLabel: string;
}

export default function Booking() {
  const { lang } = useI18n();
  const isEn = lang === 'en';

  const businessDays = useMemo(() => getUpcomingBusinessDays(12), []);
  const [selectedDate, setSelectedDate] = useState<string>(() => toDateKey(businessDays[0]));
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [takenSlots, setTakenSlots] = useState<Set<string>>(new Set());
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [serviceId, setServiceId] = useState(AUDIT_SERVICES[0].id);
  const [meetingType, setMeetingType] = useState<'on_site' | 'video'>('on_site');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [location, setLocation] = useState('Saly Portudal');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  const selectedService = useMemo(
    () => AUDIT_SERVICES.find((s) => s.id === serviceId) || AUDIT_SERVICES[0],
    [serviceId]
  );

  useEffect(() => {
    let active = true;
    const loadSlots = async () => {
      setLoadingSlots(true);
      setSelectedTime('');
      try {
        const q = query(collection(db, 'booking_slots'), where('date', '==', selectedDate));
        const snap = await getDocs(q);
        if (!active) return;
        const blocked = new Set<string>();
        snap.docs.forEach((d) => {
          const data = d.data() as { time?: string };
          if (data.time) blocked.add(data.time);
        });
        setTakenSlots(blocked);
      } catch (err) {
        console.error('Error loading booking slots:', err);
        if (active) setTakenSlots(new Set());
      } finally {
        if (active) setLoadingSlots(false);
      }
    };
    loadSlots();
    return () => {
      active = false;
    };
  }, [selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTime) {
      toast.error(isEn ? 'Please select an available time slot.' : 'Veuillez choisir un créneau horaire.');
      return;
    }
    const cleanName = clientName.trim().slice(0, 160);
    const cleanEmail = clientEmail.trim().slice(0, 160);
    const cleanPhone = clientPhone.trim().slice(0, 40);
    const cleanLocation = (meetingType === 'video' ? 'Visioconférence / WhatsApp' : location.trim() || 'Saly Portudal').slice(0, 200);
    if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error(isEn ? 'Please enter a valid name and email.' : 'Veuillez saisir un nom et un e-mail valides.');
      return;
    }

    setSubmitting(true);
    try {
      const slotKey = slotKeyFrom(selectedDate, selectedTime);
      const slotRef = doc(db, 'booking_slots', slotKey);
      const apptRef = doc(collection(db, 'appointments'));
      const meetingLabel = MEETING_TYPES.find((m) => m.id === meetingType)?.[isEn ? 'en' : 'fr'] || meetingType;
      const title = `${selectedService.id} — ${cleanName}`.slice(0, 200);

      const batch = writeBatch(db);
      batch.set(slotRef, {
        slotKey,
        date: selectedDate,
        time: selectedTime,
        status: 'booked',
        appointmentId: apptRef.id,
        createdAt: serverTimestamp(),
      });
      batch.set(apptRef, {
        clientName: cleanName,
        clientEmail: cleanEmail,
        clientPhone: cleanPhone,
        title,
        serviceType: selectedService.id,
        date: selectedDate,
        time: selectedTime,
        durationMinutes: selectedService.duration,
        meetingType: meetingLabel.slice(0, 100),
        location: cleanLocation,
        notes: notes.trim().slice(0, 2000),
        status: 'scheduled',
        sourceChannel: 'web_booking',
        createdByAi: false,
        createdAt: serverTimestamp(),
      });

      await batch.commit();

      await dispatchOwnerEmailAlert({
        kind: 'message',
        name: cleanName,
        email: cleanEmail,
        subject: `Nouvel audit réservé : ${selectedDate} à ${selectedTime}`,
        serviceType: selectedService.id,
        content: [
          `Client : ${cleanName}`,
          `Email : ${cleanEmail}`,
          cleanPhone ? `Téléphone : ${cleanPhone}` : '',
          `Type : ${meetingLabel}`,
          `Lieu : ${cleanLocation}`,
          `Date & Heure : ${selectedDate} à ${selectedTime} (${selectedService.duration} min)`,
          notes.trim() ? `Notes : ${notes.trim()}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      });

      setTakenSlots((prev) => new Set(prev).add(selectedTime));
      setConfirmed({
        id: apptRef.id,
        date: selectedDate,
        time: selectedTime,
        serviceLabel: isEn ? selectedService.en : selectedService.fr,
        durationMinutes: selectedService.duration,
        location: cleanLocation,
        clientName: cleanName,
        meetingTypeLabel: meetingLabel,
      });
      toast.success(
        isEn ? 'Your technical audit slot is booked!' : 'Votre créneau d’audit est réservé !'
      );
    } catch (err) {
      console.error('Booking commit error:', err);
      toast.error(
        isEn
          ? 'This slot may have just been taken. Please pick another time.'
          : 'Ce créneau vient peut-être d’être réservé. Choisissez un autre horaire.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadIcs = () => {
    if (!confirmed) return;
    buildIcsDownload({
      title: `Audit InfoTech Pro Sn — ${confirmed.serviceLabel}`,
      description: `${confirmed.meetingTypeLabel}. Contact: +221 76 695 27 67 / infotechprosn@gmail.com`,
      location: confirmed.location,
      date: confirmed.date,
      time: confirmed.time,
      durationMinutes: confirmed.durationMinutes,
    });
  };

  const formatDayShort = (d: Date) =>
    d.toLocaleDateString(isEn ? 'en-US' : 'fr-FR', { weekday: 'short' }).replace('.', '');
  const formatDayNum = (d: Date) =>
    d.toLocaleDateString(isEn ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short' });

  return (
    <main className="relative page-glass-backdrop text-slate-100 -mt-24 overflow-x-clip min-h-screen">
      <SEO
        title={
          isEn
            ? 'Book a Technical Site Audit — InfoTech Pro Sn'
            : 'Réserver un Audit Technique — InfoTech Pro Sn'
        }
        description={
          isEn
            ? 'Schedule an on-site Starlink, CCTV, Wi-Fi, or broadcast audit in Saly, Mbour, Somone, or Dakar.'
            : 'Planifiez un audit Starlink, vidéosurveillance IP 4K, Wi-Fi ou régie streaming sur site à Saly, Mbour, Somone ou Dakar.'
        }
      />
      <PageBackdrop />

      <section className="relative z-10 pt-32 md:pt-36 pb-20 md:pb-28">
        <div className="container max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-400/12 border border-sky-300/25 text-sky-200 text-xs font-bold uppercase tracking-wider mb-4">
              <Calendar size={14} />
              {isEn ? 'Online Scheduling' : 'Prise de rendez-vous en ligne'}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
              {isEn ? 'Book your technical site audit' : 'Planifiez votre audit technique'}
            </h1>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed">
              {isEn
                ? 'Choose an available date and time slot for an on-site survey across the Petite Côte & Dakar or a remote video walkthrough.'
                : 'Choisissez un créneau disponible pour une visite technique sur la Petite Côte & Dakar ou un échange en visioconférence.'}
            </p>
          </div>

          {confirmed ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[2rem] p-8 md:p-10 spatial-glass border border-emerald-400/30 max-w-2xl mx-auto text-center space-y-6"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 flex items-center justify-center mx-auto">
                <CheckCircle2 size={34} />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-white mb-2">
                  {isEn ? 'Audit request confirmed' : 'Demande d’audit enregistrée'}
                </h2>
                <p className="text-slate-300 text-sm">
                  {isEn
                    ? 'Our engineering team received your reservation and will confirm shortly.'
                    : 'Notre équipe technique a bien enregistré votre créneau et vous confirmera rapidement.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/[0.04] border border-white/12 p-5 text-left space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">{isEn ? 'Date & Time' : 'Date & Heure'}</span>
                  <span className="font-bold text-white tabular-nums">
                    {confirmed.date} · {confirmed.time} ({confirmed.durationMinutes} min)
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">{isEn ? 'Audit' : 'Prestation'}</span>
                  <span className="font-semibold text-sky-200 text-right">{confirmed.serviceLabel}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">{isEn ? 'Format' : 'Format'}</span>
                  <span className="text-slate-200 text-right">{confirmed.meetingTypeLabel}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">{isEn ? 'Location' : 'Lieu'}</span>
                  <span className="text-slate-200 text-right">{confirmed.location}</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="px-5 py-2.5 rounded-full bg-white text-slate-950 font-bold text-sm inline-flex items-center gap-2 hover:bg-sky-200 transition-colors cursor-pointer"
                >
                  <CalendarPlus size={16} />
                  {isEn ? 'Add to Calendar (.ics)' : 'Ajouter à mon agenda (.ics)'}
                </button>
                <a
                  href={`https://wa.me/221766952767?text=${encodeURIComponent(
                    `Bonjour InfoTech Pro Sn, je viens de réserver un audit (${confirmed.serviceLabel}) le ${confirmed.date} à ${confirmed.time} (${confirmed.clientName}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 font-semibold text-sm inline-flex items-center gap-2 hover:bg-emerald-500/30 transition-colors"
                >
                  <MessageCircle size={16} />
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmed(null);
                    setSelectedTime('');
                  }}
                  className="px-5 py-2.5 rounded-full bg-white/[0.06] border border-white/15 text-slate-200 text-sm font-semibold hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  {isEn ? 'Book another slot' : 'Nouveau rendez-vous'}
                </button>
              </div>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left: Date & Slot Selection */}
              <div className="lg:col-span-7 rounded-[2rem] p-6 md:p-8 spatial-glass border border-white/15 space-y-7">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300 mb-3 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-sky-400/20 text-sky-200 inline-flex items-center justify-center text-xs">1</span>
                    {isEn ? 'Select audit type' : 'Type d’audit'}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {AUDIT_SERVICES.map((svc) => {
                      const active = serviceId === svc.id;
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => setServiceId(svc.id)}
                          className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'bg-sky-400/15 border-sky-400/60 text-white shadow-sm'
                              : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.06]'
                          }`}
                        >
                          <p className="text-xs font-bold leading-snug">{isEn ? svc.en : svc.fr}</p>
                          <p className="text-[11px] text-slate-400 mt-1 inline-flex items-center gap-1">
                            <Clock size={11} /> {svc.duration} min
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300 mb-3 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-sky-400/20 text-sky-200 inline-flex items-center justify-center text-xs">2</span>
                    {isEn ? 'Pick a date' : 'Choisir une date'}
                  </h2>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {businessDays.map((d) => {
                      const key = toDateKey(d);
                      const active = selectedDate === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedDate(key)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-slate-950 border-white font-bold shadow-md'
                              : 'bg-white/[0.03] border-white/10 text-slate-200 hover:bg-white/[0.08]'
                          }`}
                        >
                          <span className={`block text-[10px] uppercase tracking-wider ${active ? 'text-slate-600' : 'text-slate-400'}`}>
                            {formatDayShort(d)}
                          </span>
                          <span className="block text-xs font-bold mt-0.5 tabular-nums">
                            {formatDayNum(d)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-sky-400/20 text-sky-200 inline-flex items-center justify-center text-xs">3</span>
                      {isEn ? 'Available time slots' : 'Créneaux disponibles'}
                    </h2>
                    {loadingSlots && (
                      <span className="text-[11px] text-slate-400 inline-flex items-center gap-1.5">
                        <Loader2 size={12} className="animate-spin" />
                        {isEn ? 'Checking...' : 'Vérification...'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {TIME_SLOTS.map((slot) => {
                      const isTaken = takenSlots.has(slot);
                      const active = selectedTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isTaken || loadingSlots}
                          onClick={() => setSelectedTime(slot)}
                          className={`py-3 px-4 rounded-xl border text-sm font-bold tabular-nums transition-all flex items-center justify-center gap-2 ${
                            isTaken
                              ? 'bg-slate-900/50 border-white/5 text-slate-600 line-through cursor-not-allowed'
                              : active
                                ? 'bg-sky-400 text-slate-950 border-sky-300 shadow-[0_10px_25px_-8px_rgba(56,189,248,0.65)] cursor-pointer'
                                : 'bg-white/[0.04] border-white/15 text-white hover:bg-white/[0.1] cursor-pointer'
                          }`}
                        >
                          <Clock size={14} />
                          <span>{slot}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-3 flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
                    {isEn
                      ? 'Booked slots are updated in real time to prevent double bookings.'
                      : 'Les créneaux réservés sont bloqués en temps réel pour éviter les doublons.'}
                  </p>
                </div>
              </div>

              {/* Right: Contact details */}
              <div className="lg:col-span-5 rounded-[2rem] p-6 md:p-7 spatial-glass border border-white/15 space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300 flex items-center gap-2">
                  <User size={15} />
                  {isEn ? 'Your details' : 'Vos coordonnées'}
                </h2>

                <div className="grid grid-cols-1 gap-2">
                  {MEETING_TYPES.map((mt) => (
                    <button
                      key={mt.id}
                      type="button"
                      onClick={() => setMeetingType(mt.id as 'on_site' | 'video')}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        meetingType === mt.id
                          ? 'bg-sky-400/15 border-sky-400/50 text-sky-100'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      {isEn ? mt.en : mt.fr}
                    </button>
                  ))}
                </div>

                <div className="space-y-3 pt-1">
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={isEn ? 'Full name *' : 'Nom complet *'}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400/60"
                  />
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder={isEn ? 'Email address *' : 'Adresse e-mail *'}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400/60"
                  />
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder={isEn ? 'Phone / WhatsApp' : 'Téléphone / WhatsApp'}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400/60"
                  />
                  {meetingType === 'on_site' && (
                    <div className="relative">
                      <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder={isEn ? 'District / Villa / Hotel' : 'Quartier / Villa / Hôtel'}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400/60"
                      />
                    </div>
                  )}
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Briefly describe your site or goal (optional)'
                        : 'Précisez votre besoin ou configuration du site (optionnel)'
                    }
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400/60 resize-none"
                  />
                </div>

                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 text-xs text-slate-300 flex items-center justify-between gap-2">
                  <span>{isEn ? 'Selected slot' : 'Créneau choisi'}</span>
                  <span className="font-bold text-sky-300 tabular-nums">
                    {selectedTime ? `${selectedDate} · ${selectedTime}` : isEn ? 'None yet' : 'Aucun'}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !selectedTime}
                  className="w-full py-3.5 rounded-full bg-white text-slate-950 font-extrabold text-sm hover:bg-sky-200 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      {isEn ? 'Confirming...' : 'Confirmation...'}
                    </>
                  ) : (
                    <>
                      <Calendar size={16} />
                      {isEn ? 'Confirm audit booking' : 'Confirmer mon créneau'}
                    </>
                  )}
                </button>

                <p className="text-[11px] text-center text-slate-400">
                  {isEn ? 'Need an urgent quote instead?' : 'Besoin d’un devis chiffré directement ?'}{' '}
                  <Link to="/contact" className="text-sky-300 underline">
                    {isEn ? 'Contact form' : 'Formulaire de devis'}
                  </Link>
                </p>
              </div>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
