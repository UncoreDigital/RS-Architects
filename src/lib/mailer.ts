import nodemailer from 'nodemailer';

export interface EnquiryEmailPayload {
  name: string;
  email: string;
  phone: string | null;
  projectType: string | null;
  location: string | null;
  budget: string | null;
  message: string;
  submittedAtIso: string;
}

export interface EmailDispatchResult {
  configured: boolean;
  sent: boolean;
  error?: string;
}

function getEnv(name: string): string {
  const metaVal = (import.meta.env as Record<string, unknown>)[name];
  if (typeof metaVal === 'string' && metaVal.trim()) return metaVal.trim();
  const procVal = process.env[name];
  return typeof procVal === 'string' ? procVal.trim() : '';
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getSmtpConfig() {
  const host = getEnv('SMTP_HOST');
  const port = Number(getEnv('SMTP_PORT') || '587');
  const secure = getEnv('SMTP_SECURE').toLowerCase() === 'true';
  const user = getEnv('SMTP_USER');
  const pass = getEnv('SMTP_PASS');
  const studioEmail = getEnv('STUDIO_EMAIL');
  const mailFrom = getEnv('MAIL_FROM') || user;

  const configured = Boolean(host && Number.isFinite(port) && user && pass && studioEmail && mailFrom);

  return {
    configured,
    host,
    port,
    secure,
    user,
    pass,
    studioEmail,
    mailFrom,
  };
}

export async function sendEnquiryEmails(payload: EnquiryEmailPayload): Promise<EmailDispatchResult> {
  const cfg = getSmtpConfig();
  if (!cfg.configured) {
    return { configured: false, sent: false };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    });

    const safeName = escapeHtml(payload.name);
    const safeEmail = escapeHtml(payload.email);
    const safePhone = escapeHtml(payload.phone || 'Not provided');
    const safeType = escapeHtml(payload.projectType || 'Not specified');
    const safeLocation = escapeHtml(payload.location || 'Not specified');
    const safeBudget = escapeHtml(payload.budget || 'Not specified');
    const safeMessage = escapeHtml(payload.message).replace(/\n/g, '<br />');

    // 1. Studio Notification
    await transporter.sendMail({
      from: cfg.mailFrom,
      to: cfg.studioEmail,
      replyTo: payload.email,
      subject: `New Architectural Enquiry — ${payload.name} (${payload.projectType || 'General'})`,
      text: [
        'RS ARCHITECTS — NEW PROJECT ENQUIRY',
        `Submitted: ${payload.submittedAtIso}`,
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Phone: ${payload.phone || 'Not provided'}`,
        `Project Type: ${payload.projectType || 'Not specified'}`,
        `Location: ${payload.location || 'Not specified'}`,
        `Budget / Scope: ${payload.budget || 'Not specified'}`,
        '',
        'Brief:',
        payload.message,
      ].join('\n'),
      html: `
        <div style="font-family: Georgia, serif; color: #141312; max-width: 600px; padding: 24px; background: #F3EFEA; border: 1px solid #CFC5BC;">
          <p style="font-family: monospace; font-size: 11px; letter-spacing: 0.14em; color: #C85A17; margin: 0 0 8px;">RS ARCHITECTS // NEW ENQUIRY</p>
          <h2 style="margin: 0 0 16px; font-weight: 400;">Commission Brief from ${safeName}</h2>
          <table style="width: 100%; border-collapse: collapse; font-family: sans-serif; font-size: 14px; margin-bottom: 18px;">
            <tr><td style="padding: 6px 0; color: #5A544E;">Email</td><td style="padding: 6px 0;">${safeEmail}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Phone</td><td style="padding: 6px 0;">${safePhone}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Typology</td><td style="padding: 6px 0;">${safeType}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Location</td><td style="padding: 6px 0;">${safeLocation}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Budget</td><td style="padding: 6px 0;">${safeBudget}</td></tr>
          </table>
          <div style="padding: 14px; background: #E7E1D8; border-left: 3px solid #C85A17; font-family: sans-serif; font-size: 14px; line-height: 1.6;">
            ${safeMessage}
          </div>
        </div>
      `,
    });

    // 2. Visitor Confirmation
    await transporter.sendMail({
      from: cfg.mailFrom,
      to: payload.email,
      subject: 'RS Architects — We have received your enquiry',
      text: [
        `Dear ${payload.name},`,
        '',
        'Thank you for writing to RS Architects. We have received your project enquiry and will review the details shortly.',
        '',
        'Summary of your submission:',
        `Project Typology: ${payload.projectType || 'Not specified'}`,
        `Site Location: ${payload.location || 'Not specified'}`,
        '',
        'Warm regards,',
        'RS Architects',
      ].join('\n'),
      html: `
        <div style="font-family: Georgia, serif; color: #141312; max-width: 600px; padding: 24px; background: #F3EFEA; border: 1px solid #CFC5BC;">
          <p style="font-family: monospace; font-size: 11px; letter-spacing: 0.14em; color: #C85A17; margin: 0 0 8px;">RS ARCHITECTS // ACKNOWLEDGEMENT</p>
          <h2 style="margin: 0 0 14px; font-weight: 400;">Thank you, ${safeName}.</h2>
          <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #3A3632;">
            We have received your architectural enquiry (${safeType}${payload.location ? ` — ${safeLocation}` : ''}) and will respond after reviewing your brief.
          </p>
          <p style="font-family: sans-serif; font-size: 13px; color: #5A544E; margin-top: 20px;">
            RS Architects
          </p>
        </div>
      `,
    });

    return { configured: true, sent: true };
  } catch (err) {
    return {
      configured: true,
      sent: false,
      error: err instanceof Error ? err.message : 'SMTP delivery failed.',
    };
  }
}
