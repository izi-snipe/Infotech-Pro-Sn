import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CalendarOff,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '../../lib/firebase';

interface ThemeTokens {
  surface: string;
  subSurface: string;
  heading: string;
  body: string;
  muted: string;
  input: string;
  divider: string;
  accentBtn: string;
}

interface AppointmentRow {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  title: string;
  serviceType: string;
  date: string;
  time: string;
  durationMinutes: number;
  meetingType: string;
  location: string;
  notes?: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  sourceChannel?: string;
}

interface SlotRow {
  id: string;
  slotKey: string;
  date: string;
  time: string;
  status: 'booked' | 'blocked';
  appointmentId?: string;
}

const TIME_SLOTS = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00'];

export default function AdminAppointmentsTab({ t, isDark }: { t: ThemeTokens; isDark: boolean }) {
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<SlotRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'scheduled' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [blockDate, setBlockDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [blockTime, setBlockTime] = useState('09:00');
  const [blocking, setBlocking] = useState(false);

  useEffect(() => {
    const unsubAppts = onSnapshot(
      query(collection(db, 'appointments'), orderBy('date', 'asc')),
      (snap) => {
        setAppointments(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppointmentRow, 'id'>) }))
        );
      },
      (err) => console.error('Appointments listener error:', err)
    );
    const unsubSlots = onSnapshot(
      query(collection(db, 'booking_slots'), orderBy('date', 'asc')),
      (snap) => {
        setBlockedSlots(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SlotRow, 'id'>) }))
        );
      },
      (err) => console.error('Booking slots listener error:', err)
    );
    return () => {
      unsubAppts();
      unsubSlots();
    };
  }, []);

  const handleStatusChange = async (row: AppointmentRow, status: AppointmentRow['status']) => {
    try {
      await updateDoc(doc(db, 'appointments', row.id), { status });
      if (status === 'cancelled') {
        const slotKey = `${row.date}_${row.time.replace(':', '-')}`;
        try {
          await deleteDoc(doc(db, 'booking_slots', slotKey));
        } catch {
          // slot may already be free
        }
      }
      toast.success(status === 'cancelled' ? 'Rendez-vous annulé et créneau libéré' : 'Statut mis à jour');
    } catch (err) {
      console.error('Update appointment error:', err);
      toast.error('Impossible de mettre à jour ce rendez-vous');
    }
  };

  const handleDelete = async (row: AppointmentRow) => {
    try {
      await deleteDoc(doc(db, 'appointments', row.id));
      const slotKey = `${row.date}_${row.time.replace(':', '-')}`;
      try {
        await deleteDoc(doc(db, 'booking_slots', slotKey));
      } catch {
        // ignore missing slot
      }
      toast.success('Rendez-vous supprimé');
    } catch (err) {
      console.error('Delete appointment error:', err);
      toast.error('Suppression impossible');
    }
  };

  const handleBlockSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockDate || !blockTime) return;
    setBlocking(true);
    try {
      const slotKey = `${blockDate}_${blockTime.replace(':', '-')}`;
      await setDoc(doc(db, 'booking_slots', slotKey), {
        slotKey,
        date: blockDate,
        time: blockTime,
        status: 'blocked',
        createdAt: serverTimestamp(),
      });
      toast.success(`Créneau ${blockDate} ${blockTime} bloqué`);
    } catch (err) {
      console.error('Block slot error:', err);
      toast.error('Impossible de bloquer ce créneau');
    } finally {
      setBlocking(false);
    }
  };

  const handleUnblockSlot = async (slotKey: string) => {
    try {
      await deleteDoc(doc(db, 'booking_slots', slotKey));
      toast.success('Créneau libéré');
    } catch (err) {
      console.error('Unblock slot error:', err);
      toast.error('Impossible de libérer ce créneau');
    }
  };

  const filtered = appointments.filter((a) => statusFilter === 'all' || a.status === statusFilter);
  const manualBlocked = blockedSlots.filter((s) => s.status === 'blocked');

  const badgeClass = (status: AppointmentRow['status']) => {
    if (status === 'confirmed') return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30';
    if (status === 'completed') return 'bg-sky-500/15 text-sky-300 border-sky-400/30';
    if (status === 'cancelled') return 'bg-rose-500/15 text-rose-300 border-rose-400/30';
    return 'bg-amber-500/15 text-amber-300 border-amber-400/30';
  };

  const statusLabel: Record<AppointmentRow['status'], string> = {
    scheduled: 'En attente',
    confirmed: 'Confirmé',
    completed: 'Terminé',
    cancelled: 'Annulé',
  };

  return (
    <div className="space-y-6">
      {/* Header & Status Filter */}
      <div className={`rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4 ${t.surface}`}>
        <div>
          <h2 className={`text-lg font-extrabold flex items-center gap-2 ${t.heading}`}>
            <Calendar size={18} className="text-sky-400" />
            Rendez-vous & Audits Techniques
          </h2>
          <p className={`text-xs mt-1 ${t.muted}`}>
            {appointments.length} rendez-vous enregistré(s) · {blockedSlots.length} créneau(x) réservé(s)/bloqué(s)
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'scheduled', 'confirmed', 'completed', 'cancelled'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                statusFilter === s
                  ? isDark
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-slate-900 text-white'
                  : `${t.subSurface} ${t.muted}`
              }`}
            >
              {s === 'all' ? 'Tous' : statusLabel[s]}
            </button>
          ))}
        </div>
      </div>

      {/* Block Slot Bar */}
      <form onSubmit={handleBlockSlot} className={`rounded-2xl border p-5 flex flex-wrap items-end gap-3 ${t.surface}`}>
        <div className="flex-1 min-w-[200px]">
          <p className={`text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5 ${t.heading}`}>
            <CalendarOff size={14} className="text-amber-400" />
            Bloquer une indisponibilité
          </p>
          <p className={`text-[11px] ${t.muted}`}>Empêche la réservation publique sur ce créneau dans /rendez-vous.</p>
        </div>
        <input
          type="date"
          value={blockDate}
          onChange={(e) => setBlockDate(e.target.value)}
          className={`px-3 py-2 text-xs rounded-lg border outline-none ${t.input}`}
        />
        <select
          value={blockTime}
          onChange={(e) => setBlockTime(e.target.value)}
          className={`px-3 py-2 text-xs rounded-lg border outline-none ${t.input}`}
        >
          {TIME_SLOTS.map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={blocking}
          className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50 ${t.accentBtn}`}
        >
          {blocking ? 'Blocage...' : 'Bloquer'}
        </button>
      </form>

      {/* Manually Blocked Slots Chips */}
      {manualBlocked.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {manualBlocked.map((slot) => (
            <span
              key={slot.id}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border ${t.subSurface} ${t.body}`}
            >
              <Clock size={12} className="text-amber-400" />
              <span className="tabular-nums font-semibold">
                {slot.date} · {slot.time}
              </span>
              <button
                type="button"
                onClick={() => handleUnblockSlot(slot.id)}
                className="text-rose-400 hover:text-rose-300 cursor-pointer"
                title="Libérer"
              >
                <XCircle size={13} />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Appointment Cards */}
      {filtered.length === 0 ? (
        <div className={`rounded-2xl border p-10 text-center text-sm ${t.surface} ${t.muted}`}>
          Aucun rendez-vous dans cette catégorie.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((row) => (
            <div key={row.id} className={`rounded-2xl border p-5 space-y-4 ${t.surface}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-mono font-bold text-sky-400 tabular-nums">
                    {row.date} à {row.time} ({row.durationMinutes} min)
                  </p>
                  <h3 className={`text-base font-bold mt-0.5 ${t.heading}`}>{row.clientName}</h3>
                  <p className={`text-xs ${t.muted}`}>{row.serviceType}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${badgeClass(row.status)}`}>
                  {statusLabel[row.status]}
                </span>
              </div>

              <div className={`text-xs space-y-1.5 ${t.body}`}>
                <p className="flex items-center gap-1.5">
                  <MapPin size={13} className="text-teal-400 shrink-0" />
                  <span>{row.meetingType} — {row.location}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Mail size={13} className="text-sky-400 shrink-0" />
                  <a href={`mailto:${row.clientEmail}`} className="hover:underline">
                    {row.clientEmail}
                  </a>
                </p>
                {row.clientPhone && (
                  <p className="flex items-center gap-1.5">
                    <MessageCircle size={13} className="text-emerald-400 shrink-0" />
                    <a
                      href={`https://wa.me/${row.clientPhone.replace(/[^\d]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {row.clientPhone}
                    </a>
                  </p>
                )}
                {row.notes && (
                  <p className={`rounded-lg border p-2.5 mt-2 whitespace-pre-wrap ${t.subSurface}`}>
                    {row.notes}
                  </p>
                )}
              </div>

              <div className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t ${t.divider}`}>
                <div className="flex flex-wrap gap-1.5">
                  {row.status !== 'confirmed' && row.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(row, 'confirmed')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 size={13} /> Confirmer
                    </button>
                  )}
                  {row.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(row, 'completed')}
                      className="px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-semibold cursor-pointer"
                    >
                      Terminé
                    </button>
                  )}
                  {row.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(row, 'cancelled')}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold cursor-pointer"
                    >
                      Annuler & libérer
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(row)}
                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                  title="Supprimer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
