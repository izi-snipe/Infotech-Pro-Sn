import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, User } from 'firebase/auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { auth, db } from './firebase';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
] as const;

// Strictly in-memory OAuth access token cache (never stored in localStorage/sessionStorage)
let cachedWorkspaceToken: string | null = null;
let isWorkspaceAuthInProgress = false;

export function setWorkspaceAccessToken(token: string | null) {
  cachedWorkspaceToken = token;
}

export function getWorkspaceAccessToken(): string | null {
  return cachedWorkspaceToken;
}

export function clearWorkspaceAccessToken() {
  cachedWorkspaceToken = null;
}

export function subscribeWorkspaceAuthReset(onSignedOut: () => void) {
  return onAuthStateChanged(auth, (user) => {
    if (!user && !isWorkspaceAuthInProgress) {
      cachedWorkspaceToken = null;
      onSignedOut();
    }
  });
}

export function buildWorkspaceGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  WORKSPACE_SCOPES.forEach((scope) => {
    provider.addScope(scope);
  });
  return provider;
}

export async function connectGoogleWorkspace(): Promise<{ user: User; accessToken: string }> {
  isWorkspaceAuthInProgress = true;
  try {
    const provider = buildWorkspaceGoogleProvider();
    provider.setCustomParameters({ prompt: 'consent' });
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Impossible d'obtenir le jeton d'accès Google Workspace.");
    }
    cachedWorkspaceToken = credential.accessToken;
    return { user: result.user, accessToken: credential.accessToken };
  } finally {
    isWorkspaceAuthInProgress = false;
  }
}

export interface WorkspaceCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  startIso: string;
  endIso: string;
  date: string;
  time: string;
  durationMinutes: number;
  htmlLink?: string;
  attendees?: string[];
}

export interface WorkspaceGmailMessage {
  gmailMessageId: string;
  threadId: string;
  rfcMessageId?: string;
  fromName: string;
  fromEmail: string;
  subject: string;
  snippet: string;
  body: string;
  date: string;
  isUnread?: boolean;
}

export interface GmailScanResponse {
  messages: WorkspaceGmailMessage[];
  scannedCount: number;
  excludedHeadersCount: number;
}

export async function fetchWorkspaceCalendarEvents(
  accessToken: string,
  timeMinIso?: string,
  timeMaxIso?: string
): Promise<WorkspaceCalendarEvent[]> {
  const params = new URLSearchParams();
  if (timeMinIso) params.set('timeMin', timeMinIso);
  if (timeMaxIso) params.set('timeMax', timeMaxIso);

  const res = await fetch(`/api/workspace/calendar/events?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Erreur lors de la lecture de Google Calendar.');
  }
  return Array.isArray(data.events) ? data.events : [];
}

export async function createWorkspaceCalendarEvent(
  accessToken: string,
  payload: {
    summary: string;
    description: string;
    location: string;
    date: string;
    time: string;
    durationMinutes: number;
    attendeeEmail?: string;
  }
): Promise<{ id: string; htmlLink?: string }> {
  const res = await fetch('/api/workspace/calendar/events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Erreur lors de la création dans Google Calendar.");
  }
  return data;
}

export async function scanWorkspaceGmailMessages(
  accessToken: string,
  includeRead = true
): Promise<GmailScanResponse> {
  const res = await fetch(`/api/workspace/gmail/scan?includeRead=${includeRead ? 'true' : 'false'}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Erreur lors du scan de Gmail.');
  }
  return {
    messages: Array.isArray(data.messages) ? data.messages : [],
    scannedCount: typeof data.scannedCount === 'number' ? data.scannedCount : 0,
    excludedHeadersCount: typeof data.excludedHeadersCount === 'number' ? data.excludedHeadersCount : 0,
  };
}

export async function fetchUnreadGmailMessages(
  accessToken: string
): Promise<WorkspaceGmailMessage[]> {
  const res = await scanWorkspaceGmailMessages(accessToken, false);
  return res.messages;
}

export async function sendWorkspaceGmailReply(
  accessToken: string,
  payload: {
    to: string;
    subject: string;
    body: string;
    threadId?: string;
    inReplyTo?: string;
  }
): Promise<{ id: string; threadId?: string }> {
  const res = await fetch('/api/workspace/gmail/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Erreur lors de l'envoi via Gmail.");
  }
  return data;
}

export type NotificationKind = 'appointment_created' | 'email_replied' | 'calendar_synced';

export async function emitAdminNotification(params: {
  type: NotificationKind;
  title: string;
  description: string;
  relatedId?: string;
  linkUrl?: string;
  accessToken?: string | null;
  sendGmailSelfAlert?: boolean;
}) {
  const safeTitle = params.title.slice(0, 200);
  const safeDesc = params.description.slice(0, 1000);

  const docPayload: Record<string, unknown> = {
    type: params.type,
    title: safeTitle,
    description: safeDesc,
    read: false,
    createdAt: serverTimestamp(),
  };
  if (params.relatedId) {
    docPayload.relatedId = params.relatedId.slice(0, 128);
  }
  if (params.linkUrl) {
    docPayload.linkUrl = params.linkUrl.slice(0, 500);
  }

  try {
    await addDoc(collection(db, 'notifications'), docPayload);
  } catch (err) {
    console.error('Failed to persist admin notification:', err);
  }

  toast.success(safeTitle, { duration: 5000 });

  // Optional Browser Desktop Notification if user already granted permission
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(safeTitle, { body: safeDesc });
    } catch {
      // Ignore desktop notification issues inside restricted iframes
    }
  }

  // Optional Gmail summary notification to admin email if enabled & token available
  if (params.sendGmailSelfAlert && params.accessToken) {
    const adminEmail = auth.currentUser?.email;
    if (adminEmail) {
      try {
        await sendWorkspaceGmailReply(params.accessToken, {
          to: adminEmail,
          subject: `[Notification Agent IA] ${safeTitle}`,
          body: `${safeTitle}\n\n${safeDesc}${params.linkUrl ? `\n\nLien : ${params.linkUrl}` : ''}\n\n— Agent IA Infotech Pro Sn`,
        });
      } catch (err) {
        console.warn('Self Gmail notification skipped:', err);
      }
    }
  }
}
