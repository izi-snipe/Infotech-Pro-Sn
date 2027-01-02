export class ApiHtmlFallbackError extends Error {
  constructor(message?: string) {
    super(
      message ||
        "Le serveur backend API (/api/*) n'est pas actif sur cet hébergement statique. Utilisez l'URL Cloud Run de l'application ou définissez VITE_API_BASE_URL."
    );
    this.name = 'ApiHtmlFallbackError';
  }
}

export function apiUrl(path: string): string {
  const base = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '');
  if (!base) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function safeParseJsonResponse<T = Record<string, any>>(res: Response): Promise<T> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const raw = await res.text();
  const trimmed = raw.trim();

  const looksLikeHtml =
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<') ||
    (contentType.includes('text/html') && !contentType.includes('application/json'));

  if (looksLikeHtml) {
    if (res.status >= 500) {
      throw new Error(`Erreur serveur temporaire (${res.status}). Veuillez réessayer dans un instant.`);
    }
    throw new ApiHtmlFallbackError();
  }

  if (!trimmed) {
    if (!res.ok) {
      throw new Error(`Erreur serveur (${res.status}) : réponse vide.`);
    }
    return {} as T;
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    if (!res.ok) {
      throw new Error(`Erreur serveur (${res.status}) : réponse invalide.`);
    }
    throw new Error('Réponse JSON invalide reçue du serveur.');
  }
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface EmailAttachmentPayload {
  filename: string;
  contentType: string;
  base64: string;
}

export interface ServerNotifyPayload {
  kind: 'message' | 'quote' | 'newsletter' | 'quote_comment';
  name: string;
  email: string;
  subject?: string;
  serviceType?: string;
  budgetRange?: string;
  trackingCode?: string;
  content: string;
  attachment?: EmailAttachmentPayload;
}

export async function notifyOwnerByEmail(
  payload: ServerNotifyPayload
): Promise<{
  delivered: boolean;
  attachmentDelivered?: boolean;
  provider?: string;
  reason?: string;
}> {
  try {
    const res = await fetch(apiUrl('/api/notify-email'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { delivered: false, attachmentDelivered: false };
    const data = await safeParseJsonResponse<{
      delivered?: boolean;
      attachmentDelivered?: boolean;
      provider?: string;
      reason?: string;
    }>(res);
    return {
      delivered: Boolean(data.delivered),
      attachmentDelivered: Boolean(data.attachmentDelivered),
      provider: data.provider,
      reason: data.reason,
    };
  } catch {
    return { delivered: false, attachmentDelivered: false };
  }
}

export async function sendFormSubmitFallback(payload: ServerNotifyPayload): Promise<boolean> {
  try {
    const label =
      payload.kind === 'quote'
        ? 'Demande de devis'
        : payload.kind === 'newsletter'
          ? 'Inscription actualités'
          : payload.kind === 'quote_comment'
            ? 'Commentaire sur devis'
            : 'Message client';

    const res = await fetch('https://formsubmit.co/ajax/infotechprosn@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: `Alerte INFOTECH PRO SN : ${label} de ${payload.name || payload.email}`,
        _replyto: payload.email,
        Type: label,
        Nom: payload.name || payload.email,
        Email: payload.email,
        Sujet: payload.subject || label,
        Service: payload.serviceType || 'Non spécifié',
        Budget: payload.budgetRange || 'Non spécifié',
        ...(payload.trackingCode ? { CodeSuivi: payload.trackingCode } : {}),
        ...(payload.attachment ? { PieceJointe: payload.attachment.filename } : {}),
        Message: payload.content || '',
        _template: 'box',
        _captcha: 'false',
      }),
    });

    if (!res.ok) return false;
    const data = (await res.json().catch(() => ({}))) as { success?: boolean | string };
    return data.success === true || String(data.success || '').toLowerCase() === 'true';
  } catch {
    return false;
  }
}

export async function dispatchOwnerEmailAlert(
  payload: ServerNotifyPayload
): Promise<{ delivered: boolean; attachmentDelivered?: boolean; provider?: string }> {
  const serverResult = await notifyOwnerByEmail(payload);
  if (serverResult.delivered) {
    return {
      delivered: true,
      attachmentDelivered: serverResult.attachmentDelivered,
      provider: serverResult.provider || 'server',
    };
  }

  const fallbackOk = await sendFormSubmitFallback(payload);
  return {
    delivered: fallbackOk,
    attachmentDelivered: false,
    provider: fallbackOk ? 'formsubmit_client' : undefined,
  };
}

export async function sendAdminReplyEmail(params: {
  idToken: string;
  to: string;
  clientName: string;
  subject: string;
  message: string;
  trackingCode?: string;
}): Promise<{ delivered: boolean; provider?: string; error?: string; reason?: string }> {
  try {
    const res = await fetch(apiUrl('/api/admin/reply-email'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.idToken}`,
      },
      body: JSON.stringify({
        to: params.to,
        clientName: params.clientName,
        subject: params.subject,
        message: params.message,
        trackingCode: params.trackingCode,
      }),
    });
    const data = await safeParseJsonResponse<{
      ok?: boolean;
      delivered?: boolean;
      provider?: string;
      error?: string;
      reason?: string;
    }>(res);
    if (!res.ok) {
      return { delivered: false, error: data.error || `Erreur serveur (${res.status})` };
    }
    return {
      delivered: Boolean(data.delivered),
      provider: data.provider,
      reason: data.reason,
      error: data.error,
    };
  } catch (err) {
    if (err instanceof ApiHtmlFallbackError) {
      return {
        delivered: false,
        reason: 'api_unavailable',
        error: err.message,
      };
    }
    return {
      delivered: false,
      error: err instanceof Error ? err.message : 'Erreur réseau lors de l’envoi.',
    };
  }
}

export async function sendNewsletterBroadcast(params: {
  idToken: string;
  recipients: string[];
  subject: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
}): Promise<{
  ok: boolean;
  sent: number;
  failed: number;
  total: number;
  provider?: string;
  reason?: string;
  error?: string;
}> {
  try {
    const res = await fetch(apiUrl('/api/admin/newsletter-broadcast'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.idToken}`,
      },
      body: JSON.stringify({
        recipients: params.recipients,
        subject: params.subject,
        body: params.body,
        ctaLabel: params.ctaLabel,
        ctaUrl: params.ctaUrl,
      }),
    });
    const data = await safeParseJsonResponse<{
      ok?: boolean;
      sent?: number;
      failed?: number;
      total?: number;
      provider?: string;
      reason?: string;
      error?: string;
    }>(res);
    if (!res.ok) {
      return {
        ok: false,
        sent: 0,
        failed: params.recipients.length,
        total: params.recipients.length,
        error: data.error || `Erreur serveur (${res.status})`,
      };
    }
    return {
      ok: Boolean(data.ok),
      sent: Number(data.sent || 0),
      failed: Number(data.failed || 0),
      total: Number(data.total || params.recipients.length),
      provider: data.provider,
      reason: data.reason,
      error: data.error,
    };
  } catch (err) {
    if (err instanceof ApiHtmlFallbackError) {
      return {
        ok: false,
        sent: 0,
        failed: params.recipients.length,
        total: params.recipients.length,
        reason: 'api_unavailable',
        error: err.message,
      };
    }
    return {
      ok: false,
      sent: 0,
      failed: params.recipients.length,
      total: params.recipients.length,
      error: err instanceof Error ? err.message : 'Erreur réseau lors de la diffusion.',
    };
  }
}

export function generateTrackingCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const raw = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return `IP-${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

export function fileToAttachmentPayload(
  file: File
): Promise<{ payload?: EmailAttachmentPayload; error?: string }> {
  const allowed = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/webp',
  ]);
  const maxBytes = 7 * 1024 * 1024;
  if (!allowed.has(file.type)) {
    return Promise.resolve({
      error: 'Format non supporté. Utilisez PDF, DOC, DOCX, JPG, PNG ou WEBP.',
    });
  }
  if (file.size > maxBytes) {
    return Promise.resolve({
      error: 'Le fichier dépasse la taille maximale de 7 Mo.',
    });
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.replace(/^data:[^;]+;base64,/, '');
      resolve({
        payload: {
          filename: file.name,
          contentType: file.type,
          base64,
        },
      });
    };
    reader.onerror = () => resolve({ error: 'Impossible de lire le fichier sélectionné.' });
    reader.readAsDataURL(file);
  });
}

export type WhatsAppLang = 'fr' | 'en' | 'wo';

export interface WhatsAppSuggestedItem {
  name: string;
  quantity: number;
  unitPrice: number;
  unit?: string;
}

export interface WhatsAppChatResponse {
  ok: boolean;
  sessionId?: string;
  reply?: string;
  language?: WhatsAppLang;
  detectedService?: string;
  location?: string;
  estimatedBudgetFcfa?: number;
  needsHumanAttention?: boolean;
  escalationReason?: string;
  qualificationSummary?: string;
  suggestedItems?: WhatsAppSuggestedItem[];
  code?: string;
  reason?: string;
  error?: string;
}

export interface WhatsAppStatusResponse {
  ok: boolean;
  metaConfigured: boolean;
  verifyTokenConfigured: boolean;
  appSecretConfigured: boolean;
  phoneNumberIdSet: boolean;
  geminiConfigured: boolean;
  apiVersion?: string;
  webhookPath?: string;
  reason?: string;
  error?: string;
}

export interface WhatsAppConversationLog {
  id: string;
  contactName: string;
  contactPhone: string;
  channel: 'whatsapp' | 'web_widget' | 'simulator';
  language: WhatsAppLang;
  detectedService: string;
  location: string;
  estimatedBudgetFcfa: number;
  qualificationSummary: string;
  needsHumanAttention: boolean;
  escalationReason: string;
  status: 'active' | 'qualified' | 'escalated';
  lastMessagePreview: string;
  lastMessageAt: string;
  createdAt: string;
  messages: Array<{
    id: string;
    sender: 'client' | 'assistant' | 'admin';
    text: string;
    language: WhatsAppLang;
    deliveryStatus: 'received' | 'sent' | 'failed';
    externalMessageId?: string;
    createdAt: string;
  }>;
}

export async function sendWhatsAppWidgetMessage(params: {
  sessionId?: string;
  message: string;
  language: WhatsAppLang;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  contactName?: string;
}): Promise<WhatsAppChatResponse> {
  try {
    const res = await fetch(apiUrl('/api/whatsapp/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await safeParseJsonResponse<WhatsAppChatResponse>(res);
    if (!res.ok) {
      return {
        ok: false,
        code: data.code,
        error: data.error || `Erreur serveur (${res.status}).`,
      };
    }
    return data;
  } catch (err) {
    if (err instanceof ApiHtmlFallbackError) {
      return { ok: false, reason: 'api_unavailable', error: err.message };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erreur réseau lors de la connexion à l’assistant.',
    };
  }
}

export async function fetchWhatsAppStatus(idToken: string): Promise<WhatsAppStatusResponse> {
  try {
    const res = await fetch(apiUrl('/api/whatsapp/status'), {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const data = await safeParseJsonResponse<WhatsAppStatusResponse>(res);
    if (!res.ok) {
      return {
        ok: false,
        metaConfigured: false,
        verifyTokenConfigured: false,
        appSecretConfigured: false,
        phoneNumberIdSet: false,
        geminiConfigured: false,
        error: data.error || `Erreur serveur (${res.status}).`,
      };
    }
    return data;
  } catch (err) {
    return {
      ok: false,
      metaConfigured: false,
      verifyTokenConfigured: false,
      appSecretConfigured: false,
      phoneNumberIdSet: false,
      geminiConfigured: false,
      reason: err instanceof ApiHtmlFallbackError ? 'api_unavailable' : undefined,
      error: err instanceof Error ? err.message : 'Impossible de vérifier le statut WhatsApp.',
    };
  }
}

export async function fetchAdminWhatsAppConversations(
  idToken: string
): Promise<{ ok: boolean; conversations: WhatsAppConversationLog[]; error?: string }> {
  try {
    const res = await fetch(apiUrl('/api/whatsapp/conversations'), {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const data = await safeParseJsonResponse<{
      ok?: boolean;
      conversations?: WhatsAppConversationLog[];
      error?: string;
    }>(res);
    if (!res.ok) {
      return { ok: false, conversations: [], error: data.error || `Erreur serveur (${res.status}).` };
    }
    return { ok: true, conversations: data.conversations || [] };
  } catch (err) {
    return {
      ok: false,
      conversations: [],
      error: err instanceof Error ? err.message : 'Impossible de charger les conversations.',
    };
  }
}

export async function sendAdminWhatsAppMessage(params: {
  idToken: string;
  to: string;
  text: string;
  contactName?: string;
  language?: WhatsAppLang;
}): Promise<{ ok: boolean; messageId?: string; code?: string; error?: string }> {
  try {
    const res = await fetch(apiUrl('/api/whatsapp/send'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.idToken}`,
      },
      body: JSON.stringify({
        to: params.to,
        text: params.text,
        contactName: params.contactName,
        language: params.language,
      }),
    });
    const data = await safeParseJsonResponse<{
      ok?: boolean;
      messageId?: string;
      code?: string;
      error?: string;
    }>(res);
    if (!res.ok) {
      return { ok: false, code: data.code, error: data.error || `Erreur serveur (${res.status}).` };
    }
    return { ok: true, messageId: data.messageId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erreur réseau lors de l’envoi WhatsApp.',
    };
  }
}

export async function simulateAdminWhatsAppAi(params: {
  idToken: string;
  message: string;
  language: WhatsAppLang;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  pricingGuide?: string;
  sessionId?: string;
}): Promise<WhatsAppChatResponse> {
  try {
    const res = await fetch(apiUrl('/api/whatsapp/webhook-simulate'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.idToken}`,
      },
      body: JSON.stringify(params),
    });
    const data = await safeParseJsonResponse<WhatsAppChatResponse>(res);
    if (!res.ok) {
      return { ok: false, code: data.code, error: data.error || `Erreur serveur (${res.status}).` };
    }
    return data;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erreur lors de la simulation.',
    };
  }
}

