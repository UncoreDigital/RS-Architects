import { getSecret } from 'astro:env/server';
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
  missingVars: string[];
  sent: boolean;
  studioSent: boolean;
  acknowledgementSent: boolean;
  error?: string;
}

export interface SmtpConfig {
  configured: boolean;
  missingVars: string[];
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  studioEmail: string;
  contactCcEmail: string;
  mailFrom: string;
}

function getEnv(name: string): string {
  const procVal = typeof process !== 'undefined' ? process.env[name] : undefined;
  if (typeof procVal === 'string' && procVal.trim()) return procVal.trim();
  const secretVal = getSecret(name);
  return typeof secretVal === 'string' ? secretVal.trim() : '';
}

function stripHeaderCrlf(value: string): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]/g, ' ').trim();
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSubmissionDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  })} IST`;
}

export function getSmtpConfig(): SmtpConfig {
  const host = getEnv('SMTP_HOST');
  const rawPort = getEnv('SMTP_PORT');
  const rawSecure = getEnv('SMTP_SECURE');
  const user = getEnv('SMTP_USER');
  const pass = getEnv('SMTP_PASS');
  const studioEmail = getEnv('STUDIO_EMAIL');
  const contactCcEmail = getEnv('CONTACT_CC_EMAIL');
  const rawMailFrom = getEnv('MAIL_FROM');

  const port = Number(rawPort || '587');
  const secure = rawSecure.toLowerCase() === 'true';
  const mailFrom = rawMailFrom || user;

  const missingVars: string[] = [];
  if (!host) missingVars.push('SMTP_HOST');
  if (!rawPort || !Number.isInteger(port) || port <= 0) missingVars.push('SMTP_PORT');
  if (!rawSecure) missingVars.push('SMTP_SECURE');
  if (!user) missingVars.push('SMTP_USER');
  if (!pass) missingVars.push('SMTP_PASS');
  if (!studioEmail) missingVars.push('STUDIO_EMAIL');
  if (!rawMailFrom) missingVars.push('MAIL_FROM');

  const configured = Boolean(
    host && Number.isInteger(port) && port > 0 && user && pass && studioEmail && mailFrom
  );

  return {
    configured,
    missingVars,
    host,
    port,
    secure,
    user,
    pass,
    studioEmail,
    contactCcEmail,
    mailFrom,
  };
}

export async function sendEnquiryEmails(payload: EnquiryEmailPayload): Promise<EmailDispatchResult> {
  const cfg = getSmtpConfig();
  if (!cfg.configured) {
    return {
      configured: false,
      missingVars: cfg.missingVars,
      sent: false,
      studioSent: false,
      acknowledgementSent: false,
    };
  }

  let studioSent = false;
  let acknowledgementSent = false;

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    });

    const headerSafeName = stripHeaderCrlf(payload.name);
    const headerSafeEmail = stripHeaderCrlf(payload.email);
    const headerSafeType = stripHeaderCrlf(payload.projectType || 'General');
    const headerSafeCc = stripHeaderCrlf(cfg.contactCcEmail);
    const submittedLabel = formatSubmissionDate(payload.submittedAtIso);

    const safeName = escapeHtml(payload.name);
    const safeEmail = escapeHtml(payload.email);
    const safePhone = escapeHtml(payload.phone || 'Not provided');
    const safeType = escapeHtml(payload.projectType || 'Not specified');
    const safeLocation = escapeHtml(payload.location || 'Not specified');
    const safeBudget = escapeHtml(payload.budget || 'Not specified');
    const safeSubmitted = escapeHtml(submittedLabel);
    const safeMessage = escapeHtml(payload.message).replace(/\n/g, '<br />');

    console.info('[RS Architects /lib/mailer] Sending studio enquiry notification', {
      hasCcConfigured: Boolean(headerSafeCc),
      cc: headerSafeCc || null,
      to: stripHeaderCrlf(cfg.studioEmail),
    });

    // 1. Studio Notification Email
    await transporter.sendMail({
      from: cfg.mailFrom,
      to: cfg.studioEmail,
      cc: headerSafeCc || undefined,
      replyTo: headerSafeEmail,
      subject: `New Architectural Enquiry: ${headerSafeName} (${headerSafeType})`,
      text: [
        'RS ARCHITECTS: NEW PROJECT ENQUIRY',
        `Submission Date: ${submittedLabel} (${payload.submittedAtIso})`,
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
          <h2 style="margin: 0 0 16px; font-weight: 400;">Enquiry from ${safeName}</h2>
          <table style="width: 100%; border-collapse: collapse; font-family: sans-serif; font-size: 14px; margin-bottom: 18px;">
            <tr><td style="padding: 6px 0; color: #5A544E; width: 130px;">Submission Date</td><td style="padding: 6px 0;">${safeSubmitted}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Name</td><td style="padding: 6px 0;">${safeName}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Email</td><td style="padding: 6px 0;">${safeEmail}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Phone</td><td style="padding: 6px 0;">${safePhone}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Project Type</td><td style="padding: 6px 0;">${safeType}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Location</td><td style="padding: 6px 0;">${safeLocation}</td></tr>
            <tr><td style="padding: 6px 0; color: #5A544E;">Budget</td><td style="padding: 6px 0;">${safeBudget}</td></tr>
          </table>
          <div style="padding: 14px; background: #E7E1D8; border-left: 3px solid #C85A17; font-family: sans-serif; font-size: 14px; line-height: 1.6;">
            ${safeMessage}
          </div>
        </div>
      `,
    });
    studioSent = true;

    // 2. Visitor Acknowledgement Email
    await transporter.sendMail({
      from: cfg.mailFrom,
      to: headerSafeEmail,
      subject: 'RS Architects — We have received your enquiry',
      text: [
        `Dear ${payload.name},`,
        '',
        'Thank you for writing to RS Architects. We have received your project enquiry and will review the details shortly.',
        '',
        'Summary of your submission:',
        `Submission Date: ${submittedLabel}`,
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
            We have received your architectural enquiry (${safeType}${payload.location ? `, ${safeLocation}` : ''}) on ${safeSubmitted} and will respond after reviewing your brief.
          </p>
          <p style="font-family: sans-serif; font-size: 13px; color: #5A544E; margin-top: 20px;">
            RS Architects
          </p>
        </div>
      `,
    });
    acknowledgementSent = true;

    return {
      configured: true,
      missingVars: cfg.missingVars,
      sent: true,
      studioSent: true,
      acknowledgementSent: true,
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'SMTP delivery failed.';
    return {
      configured: true,
      missingVars: cfg.missingVars,
      sent: false,
      studioSent,
      acknowledgementSent,
      error: rawMsg,
    };
  }
}
