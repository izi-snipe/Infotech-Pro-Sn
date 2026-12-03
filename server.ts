import 'dotenv/config';
import express from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const ipHits = new Map<string, { count: number; resetAt: number }>();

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
  const pass = (process.env.SMTP_PASS || '').trim();
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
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

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/email-status', (_req, res) => {
    const smtp = getSmtpConfig();
    res.json({
      smtpConfigured: smtp.configured,
      targetEmail: smtp.targetEmail,
    });
  });

  app.post('/api/notify-email', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      return res.status(429).json({
        ok: false,
        delivered: false,
        error: 'Trop de requêtes. Veuillez réessayer dans quelques minutes.',
      });
    }

    const kindRaw = req.body?.kind;
    const kind: 'message' | 'quote' | 'newsletter' =
      kindRaw === 'quote' || kindRaw === 'newsletter' ? kindRaw : 'message';

    const name = cleanHeaderText(req.body?.name, 160);
    const email = cleanHeaderText(req.body?.email, 180);
    const subject = cleanHeaderText(req.body?.subject, 240);
    const serviceType = cleanHeaderText(req.body?.serviceType, 180);
    const budgetRange = cleanHeaderText(req.body?.budgetRange, 120);
    const content = cleanBodyText(req.body?.content, 5000);

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({
        ok: false,
        delivered: false,
        error: 'Adresse e-mail invalide.',
      });
    }

    const smtp = getSmtpConfig();
    if (!smtp.configured) {
      return res.json({
        ok: true,
        delivered: false,
        reason: 'smtp_unconfigured',
        targetEmail: smtp.targetEmail,
      });
    }

    const displayName = name || email.split('@')[0] || 'Client Site Web';
    const appUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    const adminLink = appUrl ? `${appUrl}/admin` : '/admin';

    const emailSubject =
      kind === 'quote'
        ? `[Infotech Pro Sn · Devis] ${serviceType || 'Demande de devis'} — ${displayName}`
        : kind === 'newsletter'
          ? `[Infotech Pro Sn · Inscription] ${email}`
          : `[Infotech Pro Sn · Message] ${subject || 'Nouveau message'} — ${displayName}`;

    const textLines = [
      kind === 'quote'
        ? 'NOUVELLE DEMANDE DE DEVIS — INFOTECH PRO SN'
        : kind === 'newsletter'
          ? 'NOUVELLE INSCRIPTION CONSEILS IT — INFOTECH PRO SN'
          : 'NOUVEAU MESSAGE CLIENT — INFOTECH PRO SN',
      '',
      `Client : ${displayName}`,
      `Email : ${email}`,
      ...(serviceType ? [`Service : ${serviceType}`] : []),
      ...(budgetRange ? [`Budget estimatif : ${budgetRange}`] : []),
      ...(subject ? [`Objet : ${subject}`] : []),
      '',
      'Contenu :',
      content || '(Aucun détail saisi)',
      '',
      `Répondez directement à cet e-mail pour contacter ${displayName} (${email}) ou traitez la demande dans l'espace Admin : ${adminLink}`,
    ];

    const htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #071226; color: #e2e8f0; border-radius: 16px; overflow: hidden; border: 1px solid #1e3a5f;">
        <div style="background: linear-gradient(135deg, #0b2244, #0d3a66); padding: 22px 26px; border-bottom: 1px solid #1e3a5f;">
          <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #7dd3fc; font-weight: 700;">
            Infotech Pro Sn · Notification Site Web
          </p>
          <h2 style="margin: 0; font-size: 20px; color: #ffffff;">
            ${
              kind === 'quote'
                ? 'Nouvelle demande de devis'
                : kind === 'newsletter'
                  ? "Nouvelle inscription aux actualités"
                  : 'Nouveau message client'
            }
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
            Astuce : cliquez simplement sur <strong>Répondre</strong> dans Gmail pour écrire directement à <strong>${escapeHtml(displayName)}</strong>${
              appUrl
                ? `, ou <a href="${escapeHtml(adminLink)}" style="color: #38bdf8; font-weight: 600;">ouvrir le tableau de bord Admin</a>.`
                : '.'
            }
          </p>
        </div>
      </div>
    `;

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
      });

      return res.json({
        ok: true,
        delivered: true,
        targetEmail: smtp.targetEmail,
      });
    } catch (err) {
      console.error('SMTP email dispatch failed:', err instanceof Error ? err.message : err);
      return res.status(502).json({
        ok: false,
        delivered: false,
        error: "Échec de l'envoi SMTP.",
      });
    }
  });

  app.use('/api', (_req, res) => {
    return res.status(404).json({ error: 'Route API introuvable.' });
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
