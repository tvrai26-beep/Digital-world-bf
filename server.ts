import express from 'express';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function escapeHtml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderNewlines(raw: string): string {
  return String(raw ?? '').replace(/[\r\n]+/g, ' ').trim();
}

function encodeMimeSubject(subject: string): string {
  const clean = stripHeaderNewlines(subject);
  return `=?UTF-8?B?${Buffer.from(clean, 'utf8').toString('base64')}?=`;
}

function toBase64Url(input: string): string {
  return Buffer.from(input, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function buildHtmlEmailRaw(to: string, subject: string, html: string): string {
  const safeTo = stripHeaderNewlines(to);
  const encodedBody = Buffer.from(html, 'utf8').toString('base64');
  const mime = [
    `To: ${safeTo}`,
    `Subject: ${encodeMimeSubject(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    encodedBody,
  ].join('\r\n');
  return toBase64Url(mime);
}

app.post('/api/send-order-email', async (req, res) => {
  const {
    to,
    customerName,
    orderCode,
    statusLabel,
    deliveredContent,
    adminNote,
    items,
  } = req.body ?? {};

  if (!to || typeof to !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    res.status(400).json({ sent: false, reason: 'invalid_email' });
    return;
  }

  const safeName = escapeHtml(customerName || 'Client');
  const safeCode = escapeHtml(orderCode || 'COMMANDE');
  const safeStatus = escapeHtml(statusLabel || 'Mise à jour');
  const safeContent = escapeHtml(deliveredContent || '').replace(/\n/g, '<br/>');
  const safeNote = escapeHtml(adminNote || '').replace(/\n/g, '<br/>');
  const itemsList = Array.isArray(items)
    ? items
        .slice(0, 20)
        .map(
          (i: { title?: string; quantity?: number; variantLabel?: string }) =>
            `<li><strong>${escapeHtml(String(i.quantity ?? 1))}×</strong> ${escapeHtml(i.title ?? '')}${
              i.variantLabel ? ` (${escapeHtml(i.variantLabel)})` : ''
            }</li>`
        )
        .join('')
    : '';

  const subject = `Digital World BF — Commande #${safeCode} : ${safeStatus}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
      <div style="background: linear-gradient(90deg, #E31B23, #F5B700, #009E49); height: 6px;"></div>
      <div style="padding: 28px; color: #14202C;">
        <h1 style="margin: 0 0 8px; font-size: 22px; color: #14202C;">Digital World BF</h1>
        <p style="margin: 0 0 20px; font-size: 13px; color: #64748b;">Votre commande <strong>#${safeCode}</strong></p>
        <p style="font-size: 15px;">Bonjour ${safeName},</p>
        <p style="font-size: 14px; line-height: 1.6;">
          Statut actuel de votre commande : <strong style="color: #009E49;">${safeStatus}</strong>
        </p>
        ${itemsList ? `<ul style="font-size: 14px; padding-left: 20px; color: #334155;">${itemsList}</ul>` : ''}
        ${
          safeContent
            ? `<div style="margin: 20px 0; padding: 16px; background: #f0fdf4; border: 1px solid #86efac; border-radius: 12px;">
                 <p style="margin: 0 0 8px; font-size: 12px; font-weight: bold; color: #166534; text-transform: uppercase;">Votre produit / code livré</p>
                 <div style="font-family: monospace; font-size: 14px; color: #14202C; word-break: break-word;">${safeContent}</div>
               </div>`
            : ''
        }
        ${
          safeNote
            ? `<p style="font-size: 13px; color: #475569; background: #f8fafc; padding: 12px; border-radius: 8px;"><strong>Note :</strong> ${safeNote}</p>`
            : ''
        }
        <p style="margin-top: 24px; font-size: 12px; color: #94a3b8;">
          Ce message est envoyé automatiquement par Digital World BF. Retrouvez l'historique complet dans votre espace client sur le site.
        </p>
      </div>
    </div>
  `;

  // Option 0: Gmail API using client-supplied OAuth Bearer token
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const accessToken = authHeader.slice('Bearer '.length).trim();
    if (accessToken) {
      try {
        const raw = buildHtmlEmailRaw(to, subject, html);
        const gRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ raw }),
        });
        if (gRes.status === 401) {
          res.status(401).json({
            sent: false,
            reason: 'gmail_token_expired',
            message: 'La session Gmail a expiré. Reconnectez votre compte Gmail.',
          });
          return;
        }
        if (!gRes.ok) {
          const errText = await gRes.text();
          res.status(502).json({
            sent: false,
            reason: 'gmail_error',
            detail: errText.slice(0, 200),
          });
          return;
        }
        res.json({ sent: true, provider: 'gmail' });
        return;
      } catch (err) {
        res.status(500).json({
          sent: false,
          reason: 'gmail_exception',
          detail: String(err).slice(0, 200),
        });
        return;
      }
    }
  }

  // Option 1: Resend API if configured
  const resendKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || 'Digital World BF <onboarding@resend.dev>';
  if (resendKey) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from: emailFrom, to: [to], subject, html }),
      });
      if (!r.ok) {
        const errText = await r.text();
        res.status(502).json({ sent: false, reason: 'resend_error', detail: errText.slice(0, 200) });
        return;
      }
      res.json({ sent: true, provider: 'resend' });
      return;
    } catch (err) {
      res.status(500).json({ sent: false, reason: 'resend_exception', detail: String(err).slice(0, 200) });
      return;
    }
  }

  // Option 2: SMTP via Nodemailer if configured
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpPort = Number(process.env.SMTP_PORT || 465);

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || `Digital World BF <${smtpUser}>`,
        to,
        subject,
        html,
      });
      res.json({ sent: true, provider: 'smtp' });
      return;
    } catch (err) {
      res.status(500).json({ sent: false, reason: 'smtp_error', detail: String(err).slice(0, 200) });
      return;
    }
  }

  // Not yet configured — honest response (no fake success)
  res.json({
    sent: false,
    reason: 'email_provider_not_configured',
    message: 'Configurez RESEND_API_KEY ou SMTP_HOST/SMTP_USER/SMTP_PASS dans les secrets du serveur pour activer l’envoi d’e-mails.',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    gmailOAuthSupported: true,
    emailConfigured: Boolean(
      process.env.RESEND_API_KEY || (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
    ),
  });
});

async function startServer() {
  const port = Number(process.env.PORT || 3000);
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Digital World BF server running on http://localhost:${port}`);
  });
}

startServer();
