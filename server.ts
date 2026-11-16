import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-4-hydrogen';

interface IncomingMessagePayload {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ExistingSlotPayload {
  date: string;
  time: string;
  durationMinutes?: number;
  title?: string;
  status?: string;
}

function getGenAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY manquante sur le serveur.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatExistingSlots(slots: ExistingSlotPayload[]) {
  const active = slots.filter((s) => s.status !== 'cancelled' && s.date && s.time);
  if (active.length === 0) {
    return 'Aucun créneau déjà réservé.';
  }
  return active
    .slice(0, 50)
    .map((s) => `- ${s.date} à ${s.time} (${s.durationMinutes || 60} min)${s.title ? ` — ${s.title}` : ''}`)
    .join('\n');
}

function sanitizeJsonText(rawText: string | undefined): string {
  if (!rawText) return '{}';
  const trimmed = rawText.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

function extractBearerToken(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

function decodeBase64Url(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(normalized, 'base64').toString('utf8');
}

function stripHtmlNoise(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractGmailPlainText(payload: any): string {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Url(payload.body.data).replace(/\s+/g, ' ').trim();
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const text = extractGmailPlainText(part);
      if (text) return text;
    }
    for (const part of payload.parts) {
      if (part.mimeType === 'text/html' && part.body?.data) {
        return stripHtmlNoise(decodeBase64Url(part.body.data));
      }
    }
  }
  if (payload.body?.data) {
    return stripHtmlNoise(decodeBase64Url(payload.body.data));
  }
  return '';
}

function parseFromHeader(rawFrom: string): { name: string; email: string } {
  const match = rawFrom.match(/^(?:"?([^"]*)"?\s)?<?([^<>@\s]+@[^<>@\s]+)>?$/);
  if (match) {
    const email = (match[2] || '').trim();
    const name = (match[1] || email.split('@')[0] || 'Client').trim();
    return { name, email };
  }
  return { name: rawFrom || 'Client', email: rawFrom || '' };
}

const AUTOMATED_SENDER_PATTERNS = [
  'noreply',
  'no-reply',
  'donotreply',
  'do-not-reply',
  'newsletter',
  'newsletters',
  'mailer-daemon',
  'postmaster',
  'notifications@',
  'notification@',
  'notify@',
  'digest@',
  'marketing@',
  'promo@',
  'promotions@',
  'updates@',
  'news@',
  'bounce',
  'bounces',
  'linkedin.com',
  'facebookmail.com',
  'instagram.com',
  'twitter.com',
  'x.com',
  'tiktok.com',
  'youtube.com',
  'accounts.google.com',
  'mailchimp.com',
  'sendgrid.net',
  'brevo.com',
  'sendinblue.com',
  'hubspot.com',
  'substack.com',
  'medium.com',
  'quora.com',
  'pinterest.com',
];

const NEWSLETTER_BODY_MARKERS = [
  'se désabonner',
  'se désinscrire',
  'vous désabonner',
  'désabonnement',
  'gérer vos préférences',
  'préférences de communication',
  'unsubscribe',
  'manage your preferences',
  'email preferences',
  'opt out',
  'opt-out',
  'view in browser',
  'view this email in your browser',
  'afficher dans votre navigateur',
  'vous recevez cet e-mail car',
  'you are receiving this email because',
];

function isNewsletterOrAutomatedEmail(params: {
  getHeader: (name: string) => string;
  fromEmail: string;
  subject: string;
  bodyText: string;
}): boolean {
  const { getHeader, fromEmail, subject, bodyText } = params;
  const emailLower = fromEmail.toLowerCase();
  const subjectLower = subject.toLowerCase();
  const bodyLower = bodyText.toLowerCase();

  // Explicit mailing-list / bulk ESP headers
  if (
    getHeader('List-Unsubscribe') ||
    getHeader('List-Id') ||
    getHeader('X-Campaign-Id') ||
    getHeader('X-MC-User') ||
    getHeader('X-SendGrid-EID') ||
    getHeader('Feedback-ID')
  ) {
    return true;
  }

  const precedence = getHeader('Precedence').toLowerCase();
  if (precedence === 'bulk' || precedence === 'list' || precedence === 'junk') {
    return true;
  }

  const autoSubmitted = getHeader('Auto-Submitted').toLowerCase();
  if (autoSubmitted && autoSubmitted !== 'no') {
    return true;
  }

  if (AUTOMATED_SENDER_PATTERNS.some((pattern) => emailLower.includes(pattern))) {
    return true;
  }

  // Strong unsubscribe footer in body (skip if clearly a human reply thread)
  const isHumanThread = /^(re|tr|fwd):/i.test(subjectLower.trim());
  if (!isHumanThread && NEWSLETTER_BODY_MARKERS.some((marker) => bodyLower.includes(marker))) {
    return true;
  }

  return false;
}

function buildMimeEmail(params: {
  to: string;
  subject: string;
  body: string;
  inReplyTo?: string;
}): string {
  const encodedSubject = `=?UTF-8?B?${Buffer.from(params.subject, 'utf8').toString('base64')}?=`;
  const lines = [
    `To: ${params.to}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
  ];
  if (params.inReplyTo) {
    lines.push(`In-Reply-To: ${params.inReplyTo}`);
    lines.push(`References: ${params.inReplyTo}`);
  }
  lines.push('', params.body);
  const rawMessage = lines.join('\r\n');
  return Buffer.from(rawMessage, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

const SINGLE_AGENT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    urgency: {
      type: Type.STRING,
      description: 'Niveau d urgence: low, normal, high ou urgent',
    },
    detectedService: {
      type: Type.STRING,
      description:
        'Service principal Infotech Pro Sn concerné (ex: Starlink, Vidéosurveillance, Logiciel Odoo/ERP, Développement Web, Streaming Broadcast, Support IT)',
    },
    analysisSummary: {
      type: Type.STRING,
      description: 'Résumé court en français pour l administrateur (1 à 2 phrases max).',
    },
    suggestedSubject: {
      type: Type.STRING,
      description: 'Objet de l email de réponse en français.',
    },
    replyDraft: {
      type: Type.STRING,
      description:
        'Réponse professionnelle, chaleureuse et concise rédigée en français au nom d Infotech Pro Sn (Saly & Mbour), incluant la proposition de rendez-vous le cas échéant.',
    },
    appointment: {
      type: Type.OBJECT,
      properties: {
        shouldSchedule: {
          type: Type.BOOLEAN,
          description: 'True si le message justifie un rendez-vous technique, un audit ou une démo.',
        },
        title: {
          type: Type.STRING,
          description: 'Titre court du rendez-vous (ex: Audit Starlink Villa Saly).',
        },
        serviceType: {
          type: Type.STRING,
          description: 'Catégorie du service concerné.',
        },
        date: {
          type: Type.STRING,
          description: 'Date proposée au format strict YYYY-MM-DD (du lundi au samedi, >= date du jour).',
        },
        time: {
          type: Type.STRING,
          description:
            'Heure proposée au format strict HH:mm (entre 09:00 et 18:00), sans conflit avec les créneaux existants.',
        },
        durationMinutes: {
          type: Type.NUMBER,
          description: 'Durée estimée en minutes (ex: 30, 45, 60, 90).',
        },
        meetingType: {
          type: Type.STRING,
          description: 'Type de rendez-vous: sur-site, appel-video, agence-saly ou telephone.',
        },
        location: {
          type: Type.STRING,
          description:
            'Lieu du rendez-vous (ex: Saly / Petite Côte, Agence Infotech Pro Sn Saly, Visioconférence Google Meet, Téléphone).',
        },
        notes: {
          type: Type.STRING,
          description: 'Notes de préparation technique pour l équipe.',
        },
      },
      required: [
        'shouldSchedule',
        'title',
        'serviceType',
        'date',
        'time',
        'durationMinutes',
        'meetingType',
        'location',
        'notes',
      ],
    },
  },
  required: [
    'urgency',
    'detectedService',
    'analysisSummary',
    'suggestedSubject',
    'replyDraft',
    'appointment',
  ],
};

const BATCH_TRIAGE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    results: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          messageId: { type: Type.STRING },
          isRelevant: {
            type: Type.BOOLEAN,
            description:
              'True UNIQUEMENT pour une demande client, une proposition commerciale/partenariat, ou une demande de stage/emploi. False pour toute newsletter, pub, digest, facture automatique, notification SaaS/réseau social ou spam.',
          },
          category: {
            type: Type.STRING,
            description:
              "Catégorie stricte: 'client', 'proposition', 'emploi_stage' ou 'excluded' si newsletter/automatique/hors-sujet.",
          },
          urgency: { type: Type.STRING },
          detectedService: { type: Type.STRING },
          analysisSummary: { type: Type.STRING },
          suggestedSubject: { type: Type.STRING },
          replyDraft: { type: Type.STRING },
          appointment: SINGLE_AGENT_SCHEMA.properties.appointment,
        },
        required: [
          'messageId',
          'isRelevant',
          'category',
          'urgency',
          'detectedService',
          'analysisSummary',
          'suggestedSubject',
          'replyDraft',
          'appointment',
        ],
      },
    },
  },
  required: ['results'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ai/message-agent', async (req, res) => {
    try {
      const {
        message,
        existingAppointments = [],
        instruction = '',
        currentDateIso,
      } = req.body as {
        message?: IncomingMessagePayload;
        existingAppointments?: ExistingSlotPayload[];
        instruction?: string;
        currentDateIso?: string;
      };

      if (!message || !message.message) {
        return res.status(400).json({ error: 'Le contenu du message client est requis.' });
      }

      const todayStr = (currentDateIso || new Date().toISOString()).slice(0, 10);
      const ai = getGenAiClient();

      const prompt = `Tu es l'assistant administratif et technique intelligent d'Infotech Pro Sn (Saly & Mbour, Petite Côte, Sénégal — Tél / WhatsApp : +221 76 695 27 67).
Nos domaines d'expertise :
1. Installation et configuration Starlink (villas, hôtels, entreprises, zones isolées)
2. Vidéosurveillance HD & contrôle d'accès connecté
3. Logiciels de gestion Pro / ERP Odoo (ventes, stock, facturation, comptabilité)
4. Développement Web & Applications sur mesure
5. Captation vidéo & Live Streaming Broadcast pour événements

Date du jour : ${todayStr}.
Horaires d'ouverture : Lundi à Samedi, de 09:00 à 18:00 (fuseau Africa/Dakar).

Créneaux déjà réservés (Firestore + Google Calendar) à NE PAS chevaucher :
${formatExistingSlots(existingAppointments)}

Message client à traiter :
- Nom : ${message.name || 'Client'}
- Email : ${message.email || ''}
- Objet : ${message.subject || 'Sans objet'}
- Contenu : """${message.message}"""

${instruction ? `Consigne spécifique de l'administrateur : "${instruction}"\n` : ''}
Mission :
1. Analyse l'urgence et le service demandé.
2. Rédige une réponse complète, polie, rassurante et directe en français signée "L'équipe Infotech Pro Sn (Saly & Mbour)".
3. Propose un rendez-vous concret (date >= ${todayStr}, heure libre sans conflit, durée adaptée, format sur-site / appel-video / agence-saly / telephone) et mentionne clairement ce créneau dans la réponse proposée afin que le client puisse le confirmer en un clic.
4. Respecte strictement le schéma JSON demandé (date YYYY-MM-DD, time HH:mm).`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: SINGLE_AGENT_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const parsed = JSON.parse(sanitizeJsonText(response.text));
      return res.json(parsed);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur interne du serveur IA.';
      console.error('[/api/ai/message-agent] Error:', error);
      const lower = msg.toLowerCase();
      if (msg.includes('GEMINI_API_KEY') || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
        return res.status(400).json({
          error: 'Vérifiez votre clé GEMINI_API_KEY dans Paramètres > Secrets.',
        });
      }
      if (lower.includes('resource_exhausted') || lower.includes('429')) {
        return res.status(429).json({
          error: 'Quota de requêtes IA temporairement atteint. Réessayez dans quelques instants.',
        });
      }
      return res.status(500).json({
        error: `Impossible de générer la réponse IA : ${msg}`,
      });
    }
  });

  app.post('/api/ai/batch-triage', async (req, res) => {
    try {
      const {
        messages = [],
        existingAppointments = [],
        currentDateIso,
      } = req.body as {
        messages?: IncomingMessagePayload[];
        existingAppointments?: ExistingSlotPayload[];
        currentDateIso?: string;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Aucun message fourni pour analyse.' });
      }

      const batch = messages.slice(0, 15);
      const todayStr = (currentDateIso || new Date().toISOString()).slice(0, 10);
      const ai = getGenAiClient();

      // Track newly scheduled slots across chunks so zero double-booking occurs
      const runningSlots: ExistingSlotPayload[] = [...existingAppointments];
      const relevantResults: any[] = [];
      let excludedAiCount = 0;

      // Process in chunks of 3 messages to keep latency low and JSON clean
      for (let i = 0; i < batch.length; i += 3) {
        const chunk = batch.slice(i, i + 3);
        const formattedMessages = chunk
          .map((m, idx) => {
            const cleanBody = String(m.message || m.subject || 'Demande')
              .replace(/[\u0000-\u001F\u007F]/g, ' ')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 1000);
            return `Message #${idx + 1} [ID: ${m.id}]\nNom: ${m.name || 'Expéditeur'}\nEmail: ${
              m.email || ''
            }\nObjet: ${m.subject || 'Sans objet'}\nContenu: """${cleanBody}"""`;
          })
          .join('\n\n---\n\n');

        const prompt = `Tu es l'agent IA de filtrage, réponse et planification d'Infotech Pro Sn (Saly & Mbour, Sénégal, +221 76 695 27 67).
Date du jour : ${todayStr}. Horaires : Lundi-Samedi 09:00-18:00.

Créneaux déjà réservés (Firestore + Google Calendar) :
${formatExistingSlots(runningSlots)}

RÈGLE STRICTE DE FILTRAGE :
Classe chaque message et N'ACCEPTE QUE ces 3 catégories :
1. "client" : Demande d'un client (devis, Starlink, vidéosurveillance, logiciel Odoo/ERP, site web, streaming, support IT, prise de RDV).
2. "proposition" : Proposition commerciale, offre de partenariat B2B, collaboration sérieuse.
3. "emploi_stage" : Demande de stage, candidature à un emploi, envoi de CV ou lettre de motivation.

EXCLU STRICTEMENT ("excluded", isRelevant = false) :
- Toutes les newsletters, mailings marketing, digests, offres promotionnelles de masse
- Les notifications automatiques (réseaux sociaux, GitHub, banques, SaaS, factures automatiques, alertes sécurité, codes OTP, confirmations de commande)
- Les spams ou messages sans lien avec un client, une proposition ou un recrutement/stage.

Pour les messages exclus : isRelevant = false, category = "excluded", replyDraft = "", appointment.shouldSchedule = false.
Pour les messages retenus (isRelevant = true) :
- Rédige une réponse personnalisée et concise en français signée "L'équipe Infotech Pro Sn" (pour "emploi_stage", accuse réception avec bienveillance et propose si utile un entretien).
- Propose un créneau de rendez-vous ou d'entretien sans conflit avec l'agenda existant ni entre les messages du lot.

Messages à filtrer et analyser :
${formattedMessages}`;

        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: BATCH_TRIAGE_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });

        const parsed = JSON.parse(sanitizeJsonText(response.text));
        const chunkResults = Array.isArray(parsed?.results) ? parsed.results : [];
        for (const item of chunkResults) {
          const rawCat = String(item?.category || '').toLowerCase().trim();
          const validCat =
            rawCat === 'client' || rawCat === 'proposition' || rawCat === 'emploi_stage'
              ? rawCat
              : 'excluded';

          if (!item?.isRelevant || validCat === 'excluded') {
            excludedAiCount += 1;
            continue;
          }

          const normalizedItem = {
            ...item,
            isRelevant: true,
            category: validCat,
          };
          relevantResults.push(normalizedItem);

          if (
            normalizedItem?.appointment?.shouldSchedule &&
            normalizedItem.appointment.date &&
            normalizedItem.appointment.time
          ) {
            runningSlots.push({
              date: normalizedItem.appointment.date,
              time: normalizedItem.appointment.time,
              durationMinutes: normalizedItem.appointment.durationMinutes || 60,
              title: normalizedItem.appointment.title || 'RDV proposé',
              status: 'scheduled',
            });
          }
        }
      }

      return res.json({
        results: relevantResults,
        excludedAiCount,
        totalAnalyzed: batch.length,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur interne du serveur IA.';
      console.error('[/api/ai/batch-triage] Error:', error);
      const lower = msg.toLowerCase();
      if (msg.includes('GEMINI_API_KEY') || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
        return res.status(400).json({
          error: 'Vérifiez votre clé GEMINI_API_KEY dans Paramètres > Secrets.',
        });
      }
      if (lower.includes('resource_exhausted') || lower.includes('429')) {
        return res.status(429).json({
          error: 'Quota de requêtes IA temporairement atteint. Réessayez dans quelques instants.',
        });
      }
      return res.status(500).json({
        error: `Impossible d'analyser le lot de messages : ${msg}`,
      });
    }
  });

  // Google Calendar: List upcoming events
  app.get('/api/workspace/calendar/events', async (req, res) => {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Jeton Google Workspace manquant.' });
    }

    try {
      const timeMin =
        typeof req.query.timeMin === 'string' && req.query.timeMin
          ? req.query.timeMin
          : new Date().toISOString();
      const defaultMax = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      const timeMax =
        typeof req.query.timeMax === 'string' && req.query.timeMax ? req.query.timeMax : defaultMax;

      const url = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
      url.searchParams.set('singleEvents', 'true');
      url.searchParams.set('orderBy', 'startTime');
      url.searchParams.set('maxResults', '50');
      url.searchParams.set('timeMin', timeMin);
      url.searchParams.set('timeMax', timeMax);

      const gRes = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const gData = (await gRes.json()) as any;
      if (!gRes.ok) {
        return res.status(gRes.status).json({
          error: gData?.error?.message || 'Erreur Google Calendar API.',
        });
      }

      const events = (Array.isArray(gData.items) ? gData.items : []).map((ev: any) => {
        const startRaw = ev.start?.dateTime || ev.start?.date || '';
        const endRaw = ev.end?.dateTime || ev.end?.date || '';
        const date = startRaw.slice(0, 10);
        const time = ev.start?.dateTime ? startRaw.slice(11, 16) : '09:00';
        let durationMinutes = 60;
        if (ev.start?.dateTime && ev.end?.dateTime) {
          const diff = Math.round(
            (new Date(ev.end.dateTime).getTime() - new Date(ev.start.dateTime).getTime()) / 60000
          );
          if (diff > 0) durationMinutes = diff;
        }
        return {
          id: ev.id,
          summary: ev.summary || '(Sans titre)',
          description: ev.description || '',
          location: ev.location || '',
          startIso: startRaw,
          endIso: endRaw,
          date,
          time,
          durationMinutes,
          htmlLink: ev.htmlLink || '',
          attendees: Array.isArray(ev.attendees)
            ? ev.attendees.map((a: any) => a.email).filter(Boolean)
            : [],
        };
      });

      return res.json({ events });
    } catch (error) {
      console.error('[/api/workspace/calendar/events GET] Error:', error);
      return res.status(500).json({ error: 'Erreur réseau Google Calendar.' });
    }
  });

  // Google Calendar: Create event
  app.post('/api/workspace/calendar/events', async (req, res) => {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Jeton Google Workspace manquant.' });
    }

    try {
      const {
        summary,
        description = '',
        location = 'Saly / Petite Côte',
        date,
        time,
        durationMinutes = 60,
        attendeeEmail,
      } = req.body as {
        summary?: string;
        description?: string;
        location?: string;
        date?: string;
        time?: string;
        durationMinutes?: number;
        attendeeEmail?: string;
      };

      if (!summary || !date || !time) {
        return res.status(400).json({ error: 'Titre, date et heure requis.' });
      }

      const startLocal = new Date(`${date}T${time}:00Z`);
      const endLocal = new Date(startLocal.getTime() + Number(durationMinutes || 60) * 60000);
      const pad = (n: number) => String(n).padStart(2, '0');
      const endDateStr = `${endLocal.getUTCFullYear()}-${pad(endLocal.getUTCMonth() + 1)}-${pad(
        endLocal.getUTCDate()
      )}T${pad(endLocal.getUTCHours())}:${pad(endLocal.getUTCMinutes())}:00Z`;
      const startDateStr = `${date}T${time}:00Z`;

      const eventBody: Record<string, unknown> = {
        summary,
        description,
        location,
        start: { dateTime: startDateStr, timeZone: 'Africa/Dakar' },
        end: { dateTime: endDateStr, timeZone: 'Africa/Dakar' },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'popup', minutes: 30 },
            { method: 'email', minutes: 60 },
          ],
        },
      };

      if (attendeeEmail && attendeeEmail.includes('@')) {
        eventBody.attendees = [{ email: attendeeEmail }];
      }

      const gRes = await fetch(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events?sendUpdates=all',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(eventBody),
        }
      );

      const gData = (await gRes.json()) as any;
      if (!gRes.ok) {
        return res.status(gRes.status).json({
          error: gData?.error?.message || "Impossible de créer l'événement Google Calendar.",
        });
      }

      return res.json({
        id: gData.id,
        htmlLink: gData.htmlLink || '',
        summary: gData.summary,
      });
    } catch (error) {
      console.error('[/api/workspace/calendar/events POST] Error:', error);
      return res.status(500).json({ error: 'Erreur lors de la création sur Google Calendar.' });
    }
  });

  // Gmail: Shared scanner (full inbox or unread only) with newsletter/automated header pre-filter
  const handleGmailScan = async (
    req: express.Request,
    res: express.Response,
    defaultIncludeRead: boolean
  ) => {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Jeton Google Workspace manquant.' });
    }

    const includeRead =
      typeof req.query.includeRead === 'string'
        ? req.query.includeRead !== 'false'
        : defaultIncludeRead;

    try {
      const listUrl = new URL('https://gmail.googleapis.com/gmail/v1/users/me/messages');
      const gmailQuery = includeRead
        ? 'in:inbox -category:promotions -category:social -category:updates -category:forums'
        : 'is:unread in:inbox -category:promotions -category:social -category:updates -category:forums';
      listUrl.searchParams.set('q', gmailQuery);
      listUrl.searchParams.set('maxResults', includeRead ? '30' : '20');

      const listRes = await fetch(listUrl.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const listData = (await listRes.json()) as any;
      if (!listRes.ok) {
        return res.status(listRes.status).json({
          error: listData?.error?.message || 'Erreur Gmail API.',
        });
      }

      const refs: { id: string; threadId: string }[] = Array.isArray(listData.messages)
        ? listData.messages
        : [];

      let excludedHeadersCount = 0;

      const messages = await Promise.all(
        refs.map(async (ref) => {
          const msgRes = await fetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${ref.id}?format=full`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (!msgRes.ok) return null;
          const msgData = (await msgRes.json()) as any;
          const headers: { name: string; value: string }[] = msgData.payload?.headers || [];
          const getHeader = (name: string) =>
            headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

          const fromRaw = getHeader('From');
          const { name: fromName, email: fromEmail } = parseFromHeader(fromRaw);
          const subject = getHeader('Subject') || 'Sans objet';
          const date = getHeader('Date') || '';
          const rfcMessageId = getHeader('Message-ID') || '';
          const bodyText =
            extractGmailPlainText(msgData.payload) || msgData.snippet || 'Message sans texte';

          if (
            isNewsletterOrAutomatedEmail({
              getHeader,
              fromEmail,
              subject,
              bodyText,
            })
          ) {
            excludedHeadersCount += 1;
            return null;
          }

          return {
            gmailMessageId: msgData.id,
            threadId: msgData.threadId || ref.threadId,
            rfcMessageId,
            fromName,
            fromEmail,
            subject,
            snippet: msgData.snippet || '',
            body: bodyText.slice(0, 4000),
            date,
            isUnread: Array.isArray(msgData.labelIds) && msgData.labelIds.includes('UNREAD'),
          };
        })
      );

      return res.json({
        messages: messages.filter(Boolean),
        scannedCount: refs.length,
        excludedHeadersCount,
      });
    } catch (error) {
      console.error('[/api/workspace/gmail/scan GET] Error:', error);
      return res.status(500).json({ error: 'Erreur lors du scan des e-mails Gmail.' });
    }
  };

  app.get('/api/workspace/gmail/scan', (req, res) => handleGmailScan(req, res, true));
  app.get('/api/workspace/gmail/unread', (req, res) => handleGmailScan(req, res, false));

  // Gmail: Send email / reply
  app.post('/api/workspace/gmail/send', async (req, res) => {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Jeton Google Workspace manquant.' });
    }

    try {
      const { to, subject, body, threadId, inReplyTo } = req.body as {
        to?: string;
        subject?: string;
        body?: string;
        threadId?: string;
        inReplyTo?: string;
      };

      if (!to || !subject || !body) {
        return res.status(400).json({ error: 'Destinataire, objet et message requis.' });
      }

      const raw = buildMimeEmail({ to, subject, body, inReplyTo });
      const payload: Record<string, string> = { raw };
      if (threadId) payload.threadId = threadId;

      const gRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const gData = (await gRes.json()) as any;
      if (!gRes.ok) {
        return res.status(gRes.status).json({
          error: gData?.error?.message || "Erreur lors de l'envoi via Gmail.",
        });
      }

      return res.json({
        id: gData.id,
        threadId: gData.threadId,
      });
    } catch (error) {
      console.error('[/api/workspace/gmail/send POST] Error:', error);
      return res.status(500).json({ error: "Erreur réseau lors de l'envoi Gmail." });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
