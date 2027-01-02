import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const MAX_ATTACHMENT_BYTES = 7 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const ADMIN_EMAILS = new Set(['infotechprosn@gmail.com']);
const ipHits = new Map<string, { count: number; resetAt: number }>();

function getFirebaseApiKey(): string {
  const fromEnv = (process.env.FIREBASE_WEB_API_KEY || process.env.VITE_FIREBASE_API_KEY || '').trim();
  if (fromEnv) return fromEnv;
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as { apiKey?: string };
      return (parsed.apiKey || '').trim();
    }
  } catch {
    // ignore read error
  }
  return '';
}

async function verifyAdminBearerToken(
  authHeader: string | undefined
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Authentification requise.' };
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) {
    return { ok: false, status: 401, error: 'Jeton d’authentification invalide.' };
  }
  const apiKey = getFirebaseApiKey();
  if (!apiKey) {
    return { ok: false, status: 500, error: 'Configuration Firebase serveur manquante.' };
  }
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) {
      return { ok: false, status: 401, error: 'Session expirée ou jeton invalide.' };
    }
    const data = (await res.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.email || !user.emailVerified || !ADMIN_EMAILS.has(user.email.toLowerCase())) {
      return { ok: false, status: 403, error: 'Accès administrateur refusé.' };
    }
    return { ok: true, email: user.email };
  } catch {
    return { ok: false, status: 502, error: 'Impossible de vérifier le jeton administrateur.' };
  }
}

interface ValidatedAttachment {
  filename: string;
  contentType: string;
  buffer: Buffer;
  base64: string;
}

function sanitizeAttachment(raw: unknown): { attachment?: ValidatedAttachment; error?: string } {
  if (!raw || typeof raw !== 'object') return {};
  const candidate = raw as { filename?: unknown; contentType?: unknown; base64?: unknown };
  if (!candidate.base64) return {};

  const rawName = cleanHeaderText(candidate.filename, 160).replace(/[\\/:"*?<>|]+/g, '_');
  const filename = rawName || 'piece-jointe';
  const contentType = cleanHeaderText(candidate.contentType, 120).toLowerCase();
  if (!ALLOWED_ATTACHMENT_TYPES.has(contentType)) {
    return { error: 'Type de fichier non autorisé (PDF, DOC, DOCX, JPG, PNG, WEBP uniquement).' };
  }

  if (typeof candidate.base64 !== 'string') {
    return { error: 'Contenu du fichier invalide.' };
  }
  const cleanB64 = candidate.base64.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(cleanB64)) {
    return { error: 'Encodage de pièce jointe invalide.' };
  }
  const buffer = Buffer.from(cleanB64, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_ATTACHMENT_BYTES) {
    return { error: 'La pièce jointe dépasse la limite autorisée (7 Mo).' };
  }
  return {
    attachment: {
      filename,
      contentType,
      buffer,
      base64: cleanB64,
    },
  };
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || entry.resetAt <= now) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_REQUESTS;
}

function cleanHeaderText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function cleanBodyText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSmtpConfig() {
  const user = (process.env.SMTP_USER || '').trim();
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const rawPass = (process.env.SMTP_PASS || '').trim();
  const pass = host.toLowerCase().includes('gmail') ? rawPass.replace(/\s+/g, '') : rawPass;
  const port = Number(process.env.SMTP_PORT) || 465;
  const targetEmail = cleanHeaderText(process.env.NOTIFY_EMAIL_TO || 'infotechprosn@gmail.com', 160);
  return {
    configured: Boolean(user && pass),
    user,
    pass,
    host,
    port,
    targetEmail: EMAIL_RE.test(targetEmail) ? targetEmail : 'infotechprosn@gmail.com',
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', (req, res, next) => {
    const allowedOriginsRaw = (process.env.ALLOWED_ORIGINS || '').trim();
    const origin = req.headers.origin;
    if (allowedOriginsRaw) {
      const allowed = allowedOriginsRaw
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      if (origin && allowed.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
      }
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/email-status', (_req, res) => {
    const smtp = getSmtpConfig();
    const resendConfigured = Boolean((process.env.RESEND_API_KEY || '').trim());
    res.json({
      smtpConfigured: smtp.configured,
      resendConfigured,
      relayAvailable: true,
      targetEmail: smtp.targetEmail,
    });
  });

  const largeJsonParser = express.json({ limit: '12mb' });

  app.post('/api/notify-email', largeJsonParser, async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      return res.status(429).json({
        ok: false,
        delivered: false,
        error: 'Trop de requêtes. Veuillez réessayer dans quelques minutes.',
      });
    }

    const kindRaw = req.body?.kind;
    const kind: 'message' | 'quote' | 'newsletter' | 'quote_comment' =
      kindRaw === 'quote' || kindRaw === 'newsletter' || kindRaw === 'quote_comment'
        ? kindRaw
        : 'message';

    const name = cleanHeaderText(req.body?.name, 160);
    const email = cleanHeaderText(req.body?.email, 180);
    const subject = cleanHeaderText(req.body?.subject, 240);
    const serviceType = cleanHeaderText(req.body?.serviceType, 180);
    const budgetRange = cleanHeaderText(req.body?.budgetRange, 120);
    const trackingCode = cleanHeaderText(req.body?.trackingCode, 32);
    const content = cleanBodyText(req.body?.content, 5000);

    const { attachment, error: attachmentErr } = sanitizeAttachment(req.body?.attachment);
    if (attachmentErr) {
      return res.status(400).json({
        ok: false,
        delivered: false,
        error: attachmentErr,
      });
    }

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({
        ok: false,
        delivered: false,
        error: 'Adresse e-mail invalide.',
      });
    }

    const smtp = getSmtpConfig();
    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
    const resendFrom = cleanHeaderText(
      process.env.RESEND_FROM_EMAIL || 'Infotech Pro Sn <onboarding@resend.dev>',
      180
    );

    const displayName = name || email.split('@')[0] || 'Client Site Web';
    const appUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    const requestOrigin = cleanHeaderText(req.headers.origin || '', 240);
    const relayOrigin = appUrl || requestOrigin || `https://${cleanHeaderText(req.headers.host || 'localhost:3000', 180)}`;
    const adminLink = appUrl ? `${appUrl}/admin` : '/admin';

    const emailSubject =
      kind === 'quote'
        ? `[Infotech Pro Sn · Devis] ${serviceType || 'Demande de devis'} — ${displayName}`
        : kind === 'newsletter'
          ? `[Infotech Pro Sn · Inscription] ${email}`
          : kind === 'quote_comment'
            ? `[Infotech Pro Sn · Suivi Devis] ${subject || 'Nouveau commentaire'} — ${displayName}`
            : `[Infotech Pro Sn · Message] ${subject || 'Nouveau message'} — ${displayName}`;

    const textLines = [
      kind === 'quote'
        ? 'NOUVELLE DEMANDE DE DEVIS — INFOTECH PRO SN'
        : kind === 'newsletter'
          ? 'NOUVELLE INSCRIPTION CONSEILS IT — INFOTECH PRO SN'
          : kind === 'quote_comment'
            ? 'NOUVEAU COMMENTAIRE CLIENT SUR DEVIS — INFOTECH PRO SN'
            : 'NOUVEAU MESSAGE CLIENT — INFOTECH PRO SN',
      '',
      `Client : ${displayName}`,
      `Email : ${email}`,
      ...(serviceType ? [`Service : ${serviceType}`] : []),
      ...(budgetRange ? [`Budget estimatif : ${budgetRange}`] : []),
      ...(trackingCode ? [`Code de suivi client : ${trackingCode}`] : []),
      ...(attachment ? [`Pièce jointe : ${attachment.filename}`] : []),
      ...(subject ? [`Objet : ${subject}`] : []),
      '',
      'Contenu :',
      content || '(Aucun détail saisi)',
      '',
      `Répondez directement à cet e-mail pour contacter ${displayName} (${email}) ou traitez la demande dans l'espace Admin : ${adminLink}`,
    ];

    const headingLabel =
      kind === 'quote'
        ? 'Nouvelle demande de devis'
        : kind === 'newsletter'
          ? 'Nouvelle inscription aux actualités'
          : kind === 'quote_comment'
            ? 'Nouveau commentaire sur un devis'
            : 'Nouveau message client';

    const htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #071226; color: #e2e8f0; border-radius: 16px; overflow: hidden; border: 1px solid #1e3a5f;">
        <div style="background: linear-gradient(135deg, #0b2244, #0d3a66); padding: 22px 26px; border-bottom: 1px solid #1e3a5f;">
          <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #7dd3fc; font-weight: 700;">
            Infotech Pro Sn · Alerte Site Web
          </p>
          <h2 style="margin: 0; font-size: 20px; color: #ffffff;">
            ${escapeHtml(headingLabel)}
          </h2>
        </div>
        <div style="padding: 24px 26px;">
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
            <tr>
              <td style="padding: 6px 0; color: #94a3b8; width: 140px;">Client</td>
              <td style="padding: 6px 0; color: #ffffff; font-weight: 600;">${escapeHtml(displayName)}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">E-mail</td>
              <td style="padding: 6px 0; color: #38bdf8;"><a href="mailto:${escapeHtml(email)}" style="color: #38bdf8; text-decoration: none;">${escapeHtml(email)}</a></td>
            </tr>
            ${
              serviceType
                ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Service</td><td style="padding: 6px 0; color: #ffffff;">${escapeHtml(serviceType)}</td></tr>`
                : ''
            }
            ${
              budgetRange
                ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Budget</td><td style="padding: 6px 0; color: #ffffff;">${escapeHtml(budgetRange)}</td></tr>`
                : ''
            }
            ${
              trackingCode
                ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Code suivi</td><td style="padding: 6px 0; color: #7dd3fc; font-family: monospace; font-weight: 700;">${escapeHtml(trackingCode)}</td></tr>`
                : ''
            }
            ${
              attachment
                ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Pièce jointe</td><td style="padding: 6px 0; color: #34d399; font-weight: 600;">${escapeHtml(attachment.filename)}</td></tr>`
                : ''
            }
            ${
              subject
                ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Objet</td><td style="padding: 6px 0; color: #ffffff;">${escapeHtml(subject)}</td></tr>`
                : ''
            }
          </table>
          <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 14px 16px; margin-bottom: 20px;">
            <p style="margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #94a3b8;">Détails</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap; color: #f8fafc;">${escapeHtml(content || '(Aucun détail saisi)')}</p>
          </div>
          <p style="margin: 0; font-size: 13px; color: #cbd5e1;">
            Astuce : cliquez simplement sur <strong>Répondre</strong> pour écrire directement à <strong>${escapeHtml(displayName)}</strong>${
              appUrl
                ? `, ou <a href="${escapeHtml(adminLink)}" style="color: #38bdf8; font-weight: 600;">ouvrir le tableau de bord Admin</a>.`
                : '.'
            }
          </p>
        </div>
      </div>
    `;

    // 1. Primary: SMTP (e.g., Gmail App Password)
    if (smtp.configured) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtp.host,
          port: smtp.port,
          secure: smtp.port === 465,
          auth: {
            user: smtp.user,
            pass: smtp.pass,
          },
        });

        await transporter.sendMail({
          from: `"Infotech Pro Sn · Site Web" <${smtp.user}>`,
          to: smtp.targetEmail,
          replyTo: email,
          subject: emailSubject,
          text: textLines.join('\n'),
          html: htmlBody,
          ...(attachment
            ? {
                attachments: [
                  {
                    filename: attachment.filename,
                    content: attachment.buffer,
                    contentType: attachment.contentType,
                  },
                ],
              }
            : {}),
        });

        return res.json({
          ok: true,
          delivered: true,
          attachmentDelivered: Boolean(attachment),
          provider: 'smtp',
          targetEmail: smtp.targetEmail,
        });
      } catch (err) {
        console.error('SMTP email dispatch failed:', err instanceof Error ? err.message : err);
      }
    }

    // 2. Secondary: Resend REST API
    if (resendApiKey) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [smtp.targetEmail],
            reply_to: email,
            subject: emailSubject,
            text: textLines.join('\n'),
            html: htmlBody,
            ...(attachment
              ? {
                  attachments: [
                    {
                      filename: attachment.filename,
                      content: attachment.base64,
                    },
                  ],
                }
              : {}),
          }),
        });

        if (resendRes.ok) {
          return res.json({
            ok: true,
            delivered: true,
            attachmentDelivered: Boolean(attachment),
            provider: 'resend',
            targetEmail: smtp.targetEmail,
          });
        }
        console.error('Resend API dispatch failed with status:', resendRes.status);
      } catch (err) {
        console.error('Resend API dispatch failed:', err instanceof Error ? err.message : err);
      }
    }

    // 3. Tertiary: Server-side FormSubmit AJAX relay (text metadata only)
    try {
      const relayRes = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(smtp.targetEmail)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Origin: relayOrigin,
            Referer: `${relayOrigin}/contact`,
          },
          body: JSON.stringify({
            _subject: emailSubject,
            _replyto: email,
            Type: headingLabel,
            Client: displayName,
            Email: email,
            ...(serviceType ? { Service: serviceType } : {}),
            ...(budgetRange ? { Budget: budgetRange } : {}),
            ...(trackingCode ? { CodeSuivi: trackingCode } : {}),
            ...(attachment ? { PieceJointe: `${attachment.filename} (configurez SMTP ou Resend pour recevoir le fichier)` } : {}),
            ...(subject ? { Objet: subject } : {}),
            Message: content || '(Aucun détail saisi)',
            _template: 'box',
            _captcha: 'false',
          }),
        }
      );

      if (relayRes.ok) {
        const relayData = (await relayRes.json().catch(() => ({}))) as {
          success?: boolean | string;
        };
        const succeeded =
          relayData.success === true ||
          String(relayData.success || '').toLowerCase() === 'true';

        if (succeeded) {
          return res.json({
            ok: true,
            delivered: true,
            attachmentDelivered: false,
            provider: 'formsubmit',
            targetEmail: smtp.targetEmail,
          });
        }
      }
    } catch (err) {
      console.error('FormSubmit server relay failed:', err instanceof Error ? err.message : err);
    }

    return res.json({
      ok: true,
      delivered: false,
      attachmentDelivered: false,
      reason: 'smtp_unconfigured',
      targetEmail: smtp.targetEmail,
    });
  });

  // Authenticated direct email reply endpoint for Admin CRM
  app.post('/api/admin/reply-email', async (req, res) => {
    const authCheck = await verifyAdminBearerToken(req.headers.authorization);
    if (authCheck.ok === false) {
      return res.status(authCheck.status).json({ ok: false, delivered: false, error: authCheck.error });
    }

    const to = cleanHeaderText(req.body?.to, 180);
    const clientName = cleanHeaderText(req.body?.clientName, 160);
    const subject = cleanHeaderText(req.body?.subject, 240);
    const message = cleanBodyText(req.body?.message, 6000);
    const trackingCode = cleanHeaderText(req.body?.trackingCode, 32);

    if (!EMAIL_RE.test(to)) {
      return res.status(400).json({ ok: false, delivered: false, error: 'Adresse e-mail destinataire invalide.' });
    }
    if (!subject || !message) {
      return res.status(400).json({ ok: false, delivered: false, error: 'Objet et message requis.' });
    }

    const appUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    const trackingLink =
      trackingCode && appUrl ? `${appUrl}/suivi?code=${encodeURIComponent(trackingCode)}` : '';

    const smtp = getSmtpConfig();
    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
    const resendFrom = cleanHeaderText(
      process.env.RESEND_FROM_EMAIL || 'Infotech Pro Sn <onboarding@resend.dev>',
      180
    );

    const htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #071226; color: #e2e8f0; border-radius: 16px; overflow: hidden; border: 1px solid #1e3a5f;">
        <div style="background: linear-gradient(135deg, #0b2244, #0d3a66); padding: 20px 26px; border-bottom: 1px solid #1e3a5f;">
          <p style="margin: 0 0 4px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #7dd3fc; font-weight: 700;">
            Infotech Pro Sn · Réponse à votre demande
          </p>
          <h2 style="margin: 0; font-size: 18px; color: #ffffff;">${escapeHtml(subject)}</h2>
        </div>
        <div style="padding: 24px 26px;">
          <p style="margin: 0 0 14px; font-size: 14px; color: #e2e8f0;">
            Bonjour ${escapeHtml(clientName || 'Madame, Monsieur')},
          </p>
          <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 16px; margin-bottom: 18px; font-size: 14px; line-height: 1.65; white-space: pre-wrap; color: #f8fafc;">${escapeHtml(message)}</div>
          ${
            trackingCode
              ? `<p style="margin: 0 0 14px; font-size: 13px; color: #94a3b8;">Code de suivi de votre dossier : <strong style="color: #7dd3fc; font-family: monospace;">${escapeHtml(trackingCode)}</strong>${
                  trackingLink ? ` — <a href="${escapeHtml(trackingLink)}" style="color: #38bdf8;">Suivre en ligne</a>` : ''
                }</p>`
              : ''
          }
          <p style="margin: 0; font-size: 12px; color: #94a3b8; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 14px;">
            Infotech Pro Sn · Saly Portudal &amp; Mbour, Sénégal · +221 76 695 27 67
          </p>
        </div>
      </div>
    `;

    const plainText = [
      `Bonjour ${clientName || ''},`,
      '',
      message,
      '',
      ...(trackingCode ? [`Code de suivi : ${trackingCode}`] : []),
      ...(trackingLink ? [`Lien de suivi : ${trackingLink}`] : []),
      '',
      '— Infotech Pro Sn | Saly Portudal & Mbour, Sénégal | +221 76 695 27 67',
    ].join('\n');

    if (smtp.configured) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtp.host,
          port: smtp.port,
          secure: smtp.port === 465,
          auth: { user: smtp.user, pass: smtp.pass },
        });
        await transporter.sendMail({
          from: `"Infotech Pro Sn" <${smtp.user}>`,
          to,
          replyTo: smtp.targetEmail,
          subject,
          text: plainText,
          html: htmlBody,
        });
        return res.json({ ok: true, delivered: true, provider: 'smtp' });
      } catch (err) {
        console.error('Admin SMTP reply failed:', err instanceof Error ? err.message : err);
      }
    }

    if (resendApiKey) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [to],
            reply_to: smtp.targetEmail,
            subject,
            text: plainText,
            html: htmlBody,
          }),
        });
        if (resendRes.ok) {
          return res.json({ ok: true, delivered: true, provider: 'resend' });
        }
      } catch (err) {
        console.error('Admin Resend reply failed:', err instanceof Error ? err.message : err);
      }
    }

    return res.json({
      ok: true,
      delivered: false,
      reason: 'smtp_unconfigured',
    });
  });

  // Authenticated bulk newsletter / campaign broadcast endpoint for Admin
  app.post('/api/admin/newsletter-broadcast', async (req, res) => {
    const authCheck = await verifyAdminBearerToken(req.headers.authorization);
    if (authCheck.ok === false) {
      return res.status(authCheck.status).json({ ok: false, error: authCheck.error });
    }

    const rawRecipients = Array.isArray(req.body?.recipients) ? req.body.recipients : [];
    const subject = cleanHeaderText(req.body?.subject, 240);
    const bodyText = cleanBodyText(req.body?.body, 12000);
    const ctaLabel = cleanHeaderText(req.body?.ctaLabel, 80);
    const ctaUrlRaw = cleanHeaderText(req.body?.ctaUrl, 400);

    let safeCtaUrl = '';
    if (ctaUrlRaw) {
      try {
        const parsed = new URL(ctaUrlRaw);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          safeCtaUrl = parsed.toString();
        }
      } catch {
        safeCtaUrl = '';
      }
    }

    const uniqueEmails = Array.from(
      new Set(
        rawRecipients
          .map((item: unknown) => cleanHeaderText(item, 180).toLowerCase())
          .filter((email: string) => EMAIL_RE.test(email))
      )
    ).slice(0, 100);

    if (uniqueEmails.length === 0) {
      return res.status(400).json({ ok: false, error: 'Aucun destinataire valide sélectionné.' });
    }
    if (!subject || !bodyText) {
      return res.status(400).json({ ok: false, error: 'Objet et contenu requis.' });
    }

    const smtp = getSmtpConfig();
    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
    const resendFrom = cleanHeaderText(
      process.env.RESEND_FROM_EMAIL || 'Infotech Pro Sn <onboarding@resend.dev>',
      180
    );

    const htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #071226; color: #e2e8f0; border-radius: 16px; overflow: hidden; border: 1px solid #1e3a5f;">
        <div style="background: linear-gradient(135deg, #0b2244, #0d3a66); padding: 24px 28px; border-bottom: 1px solid #1e3a5f;">
          <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #7dd3fc; font-weight: 700;">
            Infotech Pro Sn · Newsletter &amp; Conseils IT
          </p>
          <h1 style="margin: 0; font-size: 20px; line-height: 1.3; color: #ffffff;">${escapeHtml(subject)}</h1>
        </div>
        <div style="padding: 26px 28px;">
          <div style="font-size: 14px; line-height: 1.7; white-space: pre-wrap; color: #f1f5f9;">${escapeHtml(bodyText)}</div>
          ${
            safeCtaUrl && ctaLabel
              ? `<div style="margin-top: 22px;"><a href="${escapeHtml(safeCtaUrl)}" style="display: inline-block; padding: 12px 22px; border-radius: 999px; background: #38bdf8; color: #050811; text-decoration: none; font-weight: 700; font-size: 13px;">${escapeHtml(ctaLabel)}</a></div>`
              : ''
          }
          <p style="margin: 24px 0 0; font-size: 12px; color: #94a3b8; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 14px;">
            Infotech Pro Sn · Saly Portudal &amp; Mbour, Sénégal · +221 76 695 27 67<br/>
            Vous recevez ce message suite à votre inscription sur infotechpro.sn. Répondez pour vous désinscrire.
          </p>
        </div>
      </div>
    `;

    const plainText = [
      subject,
      '',
      bodyText,
      ...(safeCtaUrl && ctaLabel ? ['', `${ctaLabel}: ${safeCtaUrl}`] : []),
      '',
      '— Infotech Pro Sn | Saly Portudal & Mbour, Sénégal | +221 76 695 27 67',
      'Répondez à cet email pour vous désinscrire.',
    ].join('\n');

    if (smtp.configured) {
      let sent = 0;
      let failed = 0;
      try {
        const transporter = nodemailer.createTransport({
          host: smtp.host,
          port: smtp.port,
          secure: smtp.port === 465,
          auth: { user: smtp.user, pass: smtp.pass },
        });
        for (const to of uniqueEmails) {
          try {
            await transporter.sendMail({
              from: `"Infotech Pro Sn" <${smtp.user}>`,
              to,
              replyTo: smtp.targetEmail,
              subject,
              text: plainText,
              html: htmlBody,
            });
            sent += 1;
          } catch {
            failed += 1;
          }
        }
        return res.json({ ok: true, provider: 'smtp', sent, failed, total: uniqueEmails.length });
      } catch (err) {
        console.error('SMTP broadcast error:', err instanceof Error ? err.message : err);
      }
    }

    if (resendApiKey) {
      let sent = 0;
      let failed = 0;
      for (const to of uniqueEmails) {
        try {
          const resendRes = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: resendFrom,
              to: [to],
              reply_to: smtp.targetEmail,
              subject,
              text: plainText,
              html: htmlBody,
            }),
          });
          if (resendRes.ok) sent += 1;
          else failed += 1;
        } catch {
          failed += 1;
        }
      }
      return res.json({ ok: true, provider: 'resend', sent, failed, total: uniqueEmails.length });
    }

    return res.json({
      ok: true,
      sent: 0,
      failed: uniqueEmails.length,
      total: uniqueEmails.length,
      reason: 'smtp_unconfigured',
    });
  });

  app.use('/api', (_req, res) => {
    return res.status(404).json({ error: 'Route API introuvable.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(
        [
          'import "/node_modules/vite/dist/client/env.mjs";',
          'export class ErrorOverlay extends HTMLElement {}',
          'export function createHotContext() {',
          '  return {',
          '    accept() {},',
          '    dispose() {},',
          '    prune() {},',
          '    decline() {},',
          '    invalidate() {},',
          '    on() {},',
          '    off() {},',
          '    send() {},',
          '    data: {},',
          '  };',
          '}',
          'export function updateStyle(id, content) {',
          '  let style = document.querySelector(`style[data-vite-dev-id="${id}"]`);',
          '  if (!style) {',
          '    style = document.createElement("style");',
          '    style.setAttribute("type", "text/css");',
          '    style.setAttribute("data-vite-dev-id", id);',
          '    document.head.appendChild(style);',
          '  }',
          '  style.textContent = content;',
          '}',
          'export function removeStyle(id) {',
          '  const style = document.querySelector(`style[data-vite-dev-id="${id}"]`);',
          '  if (style) style.remove();',
          '}',
          'export function injectQuery(url) {',
          '  return url;',
          '}',
        ].join('\n')
      );
    });

    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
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
