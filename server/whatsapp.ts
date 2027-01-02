import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

export type WhatsAppLanguage = 'fr' | 'en' | 'wo';

export interface SuggestedQuoteItem {
  name: string;
  quantity: number;
  unitPrice: number;
  unit?: string;
}

export interface LeadQualificationResult {
  reply: string;
  language: WhatsAppLanguage;
  detectedService: string;
  location: string;
  estimatedBudgetFcfa: number;
  needsHumanAttention: boolean;
  escalationReason: string;
  qualificationSummary: string;
  suggestedItems: SuggestedQuoteItem[];
}

export interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
}

export interface WhatsAppLogMessage {
  id: string;
  sender: 'client' | 'assistant' | 'admin';
  text: string;
  language: WhatsAppLanguage;
  deliveryStatus: 'received' | 'sent' | 'failed';
  externalMessageId?: string;
  createdAt: string;
}

export interface WhatsAppConversationRecord {
  id: string;
  contactName: string;
  contactPhone: string;
  channel: 'whatsapp' | 'web_widget' | 'simulator';
  language: WhatsAppLanguage;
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
  messages: WhatsAppLogMessage[];
}

export class WhatsAppServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'WhatsAppServiceError';
    this.status = status;
    this.code = code;
  }
}

const MAX_CONVERSATIONS = 60;
const MAX_MESSAGES_PER_CONVERSATION = 40;
const MAX_HISTORY_TURNS = 12;
const MAX_MESSAGE_CHARS = 1500;
const DEFAULT_API_VERSION = 'v21.0';
const DEFAULT_MODEL = 'gemini-helium';

const conversationStore = new Map<string, WhatsAppConversationRecord>();

export function getMetaWhatsAppConfig() {
  const accessToken = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const verifyToken = (process.env.WHATSAPP_VERIFY_TOKEN || '').trim();
  const appSecret = (process.env.WHATSAPP_APP_SECRET || '').trim();
  const apiVersionRaw = (process.env.WHATSAPP_API_VERSION || DEFAULT_API_VERSION).trim();
  const apiVersion = /^v\d+\.\d+$/.test(apiVersionRaw) ? apiVersionRaw : DEFAULT_API_VERSION;

  return {
    accessToken,
    phoneNumberId,
    verifyToken,
    appSecret,
    apiVersion,
    metaConfigured: Boolean(accessToken && phoneNumberId),
    verifyTokenConfigured: Boolean(verifyToken),
    appSecretConfigured: Boolean(appSecret),
    phoneNumberIdSet: Boolean(phoneNumberId),
  };
}

export function isGeminiConfigured(): boolean {
  return Boolean((process.env.GEMINI_API_KEY || '').trim());
}

export function sanitizePhoneDigits(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\D+/g, '').slice(0, 18);
}

export function normalizeLanguage(value: unknown): WhatsAppLanguage {
  if (value === 'en' || value === 'wo' || value === 'fr') return value;
  return 'fr';
}

export function verifyMetaWebhookSignature(
  rawBody: Buffer | undefined,
  signatureHeader: string | undefined,
  appSecret: string
): boolean {
  if (!appSecret) return true;
  if (!rawBody || !signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const providedHex = signatureHeader.slice('sha256='.length).trim();
  if (!/^[0-9a-fA-F]{64}$/.test(providedHex)) return false;

  const expectedHex = crypto
    .createHmac('sha256', appSecret)
    .update(rawBody)
    .digest('hex');

  const providedBuf = Buffer.from(providedHex, 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

const INFOTECH_SYSTEM_INSTRUCTION = `You are the official WhatsApp & Web AI advisor for **Infotech Pro Sn**, an IT & telecom engineering company based in **Saly Portudal & Mbour, Senegal** (serving Saly, Mbour, Somone, Ngaparou, Popenguine, and Dakar).

Official contact:
- Phone / WhatsApp: +221 76 695 27 67
- Email: infotechprosn@gmail.com
- Online booking for free technical site audit: /rendez-vous
- Quote tracking portal: /suivi

Core catalog & indicative unit prices in FCFA (HT, hardware/custom options confirmed after site survey):
1. Installation Starlink (pose & configuration du kit satellite): 50 000 FCFA / kit (note: client can buy kit directly or we assist with ordering & delivery)
2. Vidéosurveillance CCTV (système complet, base 4 caméras HD/4K + NVR): 200 000 FCFA / pack
3. Câblage Réseau & Wi-Fi Mesh (optimisation couverture et points d'accès): 100 000 FCFA / zone
4. Téléphonie IP / IPBX (standard téléphonique & configuration): 250 000 FCFA / installation
5. Logiciel de Gestion (caisse, stock, facturation Odoo / POS): 250 000 FCFA / licence
6. Création Site Web (site vitrine professionnel optimisé SEO): 300 000 FCFA / site
7. Live Streaming & Régie Multi-caméras (conférences, événements, YouTube/LinkedIn): sur devis selon nombre de caméras & durée (unitPrice: 0 if custom)

Language rules:
- Automatically detect and reply in the client's language: French ("fr"), English ("en"), or Wolof ("wo").
- If a language preference is provided and the user writes a short ambiguous greeting, follow the language preference.
- For Wolof ("wo"), respond in natural, polite Senegalese Wolof (mixed lightly with clear French technical terms like Starlink, caméra, Wi-Fi, devis, FCFA where natural).

Conversation & qualification goals:
- Be concise, warm, trustworthy, and WhatsApp-friendly (short paragraphs, max 3-5 sentences per reply).
- Qualify the lead: understand the needed service, location (villa, hotel, office, city/neighborhood), approximate scale (number of cameras, zones/floors, rooms, users), and urgency.
- Whenever enough info is provided (even a rough request like "Starlink for my villa in Saly" or "8 CCTV cameras"), populate \`suggestedItems\` with realistic quantities from the catalog above and compute \`estimatedBudgetFcfa\` as the sum of quantity * unitPrice. Mention clearly that pricing is indicative pending site survey.
- Never invent guarantees, discounts, or unsupported services.
- Set \`needsHumanAttention\` to true if the client explicitly asks for a human/engineer callback, reports an urgent active outage, negotiates custom bulk/enterprise pricing, or requests an immediate on-site booking confirmation. Provide a brief \`escalationReason\` when true.
- Return strictly valid JSON matching the requested schema.`;

const QUALIFICATION_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'Concise, friendly reply written in the detected language (fr, en, or wo).',
    },
    language: {
      type: 'string',
      enum: ['fr', 'en', 'wo'],
      description: 'Detected language of the reply.',
    },
    detectedService: {
      type: 'string',
      description: 'Short label of the primary service requested, or empty string if unclear.',
    },
    location: {
      type: 'string',
      description: 'City or neighborhood mentioned (e.g. Saly, Mbour, Somone, Dakar), or empty string.',
    },
    estimatedBudgetFcfa: {
      type: 'number',
      description: 'Sum of indicative item totals in FCFA (0 if no priced service identified yet).',
    },
    needsHumanAttention: {
      type: 'boolean',
      description: 'True if the lead should be escalated to a human technician/sales rep.',
    },
    escalationReason: {
      type: 'string',
      description: 'Short reason for escalation if needsHumanAttention is true, else empty string.',
    },
    qualificationSummary: {
      type: 'string',
      description: '1-2 sentence CRM summary of the client request in French.',
    },
    suggestedItems: {
      type: 'array',
      description: 'Indicative line items extracted from the conversation.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          quantity: { type: 'number' },
          unitPrice: { type: 'number' },
          unit: { type: 'string' },
        },
        required: ['name', 'quantity', 'unitPrice'],
      },
    },
  },
  required: [
    'reply',
    'language',
    'detectedService',
    'location',
    'estimatedBudgetFcfa',
    'needsHumanAttention',
    'escalationReason',
    'qualificationSummary',
    'suggestedItems',
  ],
};

function sanitizeHistory(history: unknown): ChatTurnInput[] {
  if (!Array.isArray(history)) return [];
  const turns: ChatTurnInput[] = [];
  for (const item of history.slice(-MAX_HISTORY_TURNS)) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as { role?: unknown; text?: unknown };
    const role = candidate.role === 'assistant' ? 'assistant' : candidate.role === 'user' ? 'user' : null;
    const text = typeof candidate.text === 'string' ? candidate.text.trim().slice(0, MAX_MESSAGE_CHARS) : '';
    if (role && text) {
      turns.push({ role, text });
    }
  }
  return turns;
}

function sanitizeQualificationOutput(
  rawText: string,
  fallbackLang: WhatsAppLanguage
): LeadQualificationResult {
  const parsed = JSON.parse(rawText) as Partial<LeadQualificationResult>;
  const reply = typeof parsed.reply === 'string' ? parsed.reply.trim().slice(0, 2000) : '';
  if (!reply) {
    throw new WhatsAppServiceError(
      "Réponse IA vide reçue du modèle.",
      502,
      'gemini_empty_output'
    );
  }

  const suggestedItems: SuggestedQuoteItem[] = [];
  let computedTotal = 0;
  if (Array.isArray(parsed.suggestedItems)) {
    for (const rawItem of parsed.suggestedItems.slice(0, 10)) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const item = rawItem as { name?: unknown; quantity?: unknown; unitPrice?: unknown; unit?: unknown };
      const name = typeof item.name === 'string' ? item.name.trim().slice(0, 120) : '';
      if (!name) continue;
      const quantity = Math.max(1, Math.min(200, Math.round(Number(item.quantity) || 1)));
      const unitPrice = Math.max(0, Math.min(50_000_000, Math.round(Number(item.unitPrice) || 0)));
      const unit = typeof item.unit === 'string' ? item.unit.trim().slice(0, 24) : undefined;
      computedTotal += quantity * unitPrice;
      suggestedItems.push({ name, quantity, unitPrice, ...(unit ? { unit } : {}) });
    }
  }

  const rawBudget = Number(parsed.estimatedBudgetFcfa);
  const estimatedBudgetFcfa =
    computedTotal > 0
      ? computedTotal
      : Number.isFinite(rawBudget) && rawBudget > 0
        ? Math.min(500_000_000, Math.round(rawBudget))
        : 0;

  return {
    reply,
    language: normalizeLanguage(parsed.language || fallbackLang),
    detectedService:
      typeof parsed.detectedService === 'string' ? parsed.detectedService.trim().slice(0, 120) : '',
    location: typeof parsed.location === 'string' ? parsed.location.trim().slice(0, 120) : '',
    estimatedBudgetFcfa,
    needsHumanAttention: Boolean(parsed.needsHumanAttention),
    escalationReason:
      typeof parsed.escalationReason === 'string' ? parsed.escalationReason.trim().slice(0, 300) : '',
    qualificationSummary:
      typeof parsed.qualificationSummary === 'string'
        ? parsed.qualificationSummary.trim().slice(0, 600)
        : '',
    suggestedItems,
  };
}

export async function qualifyLeadWithGemini(params: {
  message: string;
  history?: unknown;
  languageHint?: WhatsAppLanguage;
  extraPricingGuide?: string;
}): Promise<LeadQualificationResult> {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new WhatsAppServiceError(
      'GEMINI_API_KEY est non configurée sur le serveur.',
      503,
      'gemini_unconfigured'
    );
  }

  const cleanMessage = params.message.trim().slice(0, MAX_MESSAGE_CHARS);
  if (!cleanMessage) {
    throw new WhatsAppServiceError('Le message ne peut pas être vide.', 400, 'empty_message');
  }

  const langHint = normalizeLanguage(params.languageHint);
  const history = sanitizeHistory(params.history);

  const transcriptLines: string[] = [];
  if (history.length > 0) {
    transcriptLines.push('Conversation history:');
    for (const turn of history) {
      transcriptLines.push(`${turn.role === 'user' ? 'Client' : 'Assistant'}: ${turn.text}`);
    }
    transcriptLines.push('');
  }
  transcriptLines.push(`Language preference hint: ${langHint}`);
  transcriptLines.push(`Latest client message: ${cleanMessage}`);

  const systemInstruction = params.extraPricingGuide?.trim()
    ? `${INFOTECH_SYSTEM_INSTRUCTION}\n\nAdditional admin pricing notes:\n${params.extraPricingGuide.trim().slice(0, 1500)}`
    : INFOTECH_SYSTEM_INSTRUCTION;

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  try {
    const interaction = await ai.interactions.create({
      model: DEFAULT_MODEL,
      store: false,
      system_instruction: systemInstruction,
      input: transcriptLines.join('\n'),
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: QUALIFICATION_SCHEMA,
      },
    });

    const outputText = (interaction.output_text || '').trim();
    if (!outputText) {
      throw new WhatsAppServiceError(
        'Le modèle Gemini a retourné une réponse vide.',
        502,
        'gemini_empty_response'
      );
    }

    return sanitizeQualificationOutput(outputText, langHint);
  } catch (err) {
    if (err instanceof WhatsAppServiceError) throw err;
    const message = err instanceof Error ? err.message : 'Erreur upstream Gemini';
    console.error('Gemini qualification error:', message);
    throw new WhatsAppServiceError(
      'Service IA temporairement indisponible. Vous pouvez continuer directement sur WhatsApp.',
      502,
      'gemini_upstream_error'
    );
  }
}

export async function sendMetaWhatsAppMessage(params: {
  to: string;
  text: string;
}): Promise<{ ok: boolean; messageId?: string; error?: string; code?: string }> {
  const cfg = getMetaWhatsAppConfig();
  if (!cfg.metaConfigured) {
    return {
      ok: false,
      code: 'meta_unconfigured',
      error: 'WHATSAPP_ACCESS_TOKEN ou WHATSAPP_PHONE_NUMBER_ID manquant sur le serveur.',
    };
  }

  const toDigits = sanitizePhoneDigits(params.to);
  if (toDigits.length < 7) {
    return { ok: false, code: 'invalid_phone', error: 'Numéro WhatsApp destinataire invalide.' };
  }

  const bodyText = params.text.trim().slice(0, 4000);
  if (!bodyText) {
    return { ok: false, code: 'empty_text', error: 'Texte du message requis.' };
  }

  try {
    const endpoint = `https://graph.facebook.com/${cfg.apiVersion}/${encodeURIComponent(
      cfg.phoneNumberId
    )}/messages`;
    const metaRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: toDigits,
        type: 'text',
        text: {
          preview_url: true,
          body: bodyText,
        },
      }),
    });

    const data = (await metaRes.json().catch(() => ({}))) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    };

    if (!metaRes.ok) {
      return {
        ok: false,
        code: 'meta_api_error',
        error: data.error?.message || `Erreur Meta Cloud API (${metaRes.status}).`,
      };
    }

    return {
      ok: true,
      messageId: data.messages?.[0]?.id,
    };
  } catch (err) {
    return {
      ok: false,
      code: 'meta_network_error',
      error: err instanceof Error ? err.message : 'Erreur réseau vers Meta Cloud API.',
    };
  }
}

function pruneConversationStore() {
  if (conversationStore.size <= MAX_CONVERSATIONS) return;
  const entries = Array.from(conversationStore.values()).sort(
    (a, b) => new Date(a.lastMessageAt).getTime() - new Date(b.lastMessageAt).getTime()
  );
  const toRemove = entries.slice(0, conversationStore.size - MAX_CONVERSATIONS);
  for (const conv of toRemove) {
    conversationStore.delete(conv.id);
  }
}

export function upsertConversationTurn(params: {
  id: string;
  contactName: string;
  contactPhone: string;
  channel: 'whatsapp' | 'web_widget' | 'simulator';
  language: WhatsAppLanguage;
  userMessage?: string;
  assistantMessage?: string;
  adminMessage?: string;
  deliveryStatus?: 'received' | 'sent' | 'failed';
  externalMessageId?: string;
  qualification?: LeadQualificationResult;
}): WhatsAppConversationRecord {
  const nowIso = new Date().toISOString();
  const safeId = params.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);

  let record = conversationStore.get(safeId);
  if (!record) {
    record = {
      id: safeId,
      contactName: params.contactName.slice(0, 120) || 'Contact WhatsApp',
      contactPhone: params.contactPhone.slice(0, 32) || 'web-widget',
      channel: params.channel,
      language: params.language,
      detectedService: '',
      location: '',
      estimatedBudgetFcfa: 0,
      qualificationSummary: '',
      needsHumanAttention: false,
      escalationReason: '',
      status: 'active',
      lastMessagePreview: '',
      lastMessageAt: nowIso,
      createdAt: nowIso,
      messages: [],
    };
    conversationStore.set(safeId, record);
    pruneConversationStore();
  }

  record.language = params.language;
  if (params.contactName) record.contactName = params.contactName.slice(0, 120);

  if (params.userMessage) {
    record.messages.push({
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      sender: 'client',
      text: params.userMessage.slice(0, 4000),
      language: params.language,
      deliveryStatus: 'received',
      externalMessageId: params.externalMessageId,
      createdAt: nowIso,
    });
    record.lastMessagePreview = params.userMessage.slice(0, 220);
    record.lastMessageAt = nowIso;
  }

  if (params.assistantMessage) {
    record.messages.push({
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      sender: 'assistant',
      text: params.assistantMessage.slice(0, 4000),
      language: params.language,
      deliveryStatus: params.deliveryStatus || 'sent',
      externalMessageId: params.externalMessageId,
      createdAt: nowIso,
    });
    record.lastMessagePreview = params.assistantMessage.slice(0, 220);
    record.lastMessageAt = nowIso;
  }

  if (params.adminMessage) {
    record.messages.push({
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      sender: 'admin',
      text: params.adminMessage.slice(0, 4000),
      language: params.language,
      deliveryStatus: params.deliveryStatus || 'sent',
      externalMessageId: params.externalMessageId,
      createdAt: nowIso,
    });
    record.lastMessagePreview = params.adminMessage.slice(0, 220);
    record.lastMessageAt = nowIso;
  }

  if (params.qualification) {
    const q = params.qualification;
    if (q.detectedService) record.detectedService = q.detectedService;
    if (q.location) record.location = q.location;
    if (q.estimatedBudgetFcfa > 0) record.estimatedBudgetFcfa = q.estimatedBudgetFcfa;
    if (q.qualificationSummary) record.qualificationSummary = q.qualificationSummary;
    if (q.needsHumanAttention) {
      record.needsHumanAttention = true;
      record.escalationReason = q.escalationReason || 'Escalade demandée par le prospect';
      record.status = 'escalated';
    } else if (q.detectedService || q.estimatedBudgetFcfa > 0) {
      if (record.status !== 'escalated') record.status = 'qualified';
    }
  }

  if (record.messages.length > MAX_MESSAGES_PER_CONVERSATION) {
    record.messages = record.messages.slice(-MAX_MESSAGES_PER_CONVERSATION);
  }

  return record;
}

export function listRecentConversations(): WhatsAppConversationRecord[] {
  return Array.from(conversationStore.values()).sort(
    (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
  );
}

export function getConversationById(id: string): WhatsAppConversationRecord | undefined {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  return conversationStore.get(safeId);
}
