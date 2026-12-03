export interface ReplyEnquiryData {
  name?: string | null;
  email?: string | null;
  project_type?: string | null;
  location?: string | null;
}

export function cleanMailtoRecipient(raw: string | null | undefined): string {
  return String(raw ?? '')
    .replace(/[\r\n\u0000-\u001F\u007F\s]/g, '')
    .trim();
}

export function isValidMailtoEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export interface ReplyMailtoResult {
  href: string;
  recipient: string;
  valid: boolean;
}

/**
 * Builds a properly URL-encoded mailto: link for replying to an enquiry.
 * Uses CRLF (%0D%0A) line breaks for cross-client compatibility across desktop & mobile mail apps.
 */
export function buildEnquiryReplyMailto(item: ReplyEnquiryData): ReplyMailtoResult {
  const recipient = cleanMailtoRecipient(item.email);
  if (!recipient || !isValidMailtoEmail(recipient)) {
    return { href: '#invalid-email', recipient: '', valid: false };
  }

  const rawName = String(item.name ?? '').replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ').trim();
  const visitorName = rawName || 'Client';

  const rawType = String(item.project_type ?? '').replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ').trim();
  const rawLocation = String(item.location ?? '').replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ').trim();

  const projectRef = rawType
    ? rawLocation
      ? `${rawType} (${rawLocation})`
      : rawType
    : rawLocation
      ? `project in ${rawLocation}`
      : 'your architectural project';

  const subject = rawType
    ? `Re: Your enquiry to RS Architects — ${rawType}`
    : 'Re: Your enquiry to RS Architects';

  const body = [
    `Hello ${visitorName},`,
    '',
    'Thank you for reaching out to RS Architects.',
    '',
    `Regarding your enquiry about ${projectRef},`,
    '',
    '[Write your response here]',
    '',
    'Best regards,',
    'RS Architects',
  ].join('\r\n');

  const href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { href, recipient, valid: true };
}
