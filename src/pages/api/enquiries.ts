import type { APIRoute } from 'astro';
import { sendEnquiryEmails } from '../../lib/mailer';
import { createSupabasePublicClient } from '../../lib/supabase';

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function getClientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'local';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
}

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request payload.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Honeypot anti-spam trap (bots often fill hidden website fields)
  if (typeof body.company_website === 'string' && body.company_website.trim().length > 0) {
    return new Response(JSON.stringify({ ok: true, emailSent: false, emailConfigured: false }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return new Response(
      JSON.stringify({ error: 'Too many enquiries submitted recently. Please wait a few minutes and try again.' }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 160).toLowerCase();
  const phone = cleanText(body.phone, 40) || null;
  const projectType = cleanText(body.project_type ?? body.typology, 80) || null;
  const location = cleanText(body.location, 120) || null;
  const budget = cleanText(body.budget, 80) || null;
  const message = cleanText(body.message ?? body.brief, 4000);

  if (name.length < 2) {
    return new Response(JSON.stringify({ error: 'Please enter your full name (at least 2 characters).' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isValidEmail(email)) {
    return new Response(JSON.stringify({ error: 'Please provide a valid email address.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (message.length < 10) {
    return new Response(
      JSON.stringify({ error: 'Please provide a brief description of your project (at least 10 characters).' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return new Response(JSON.stringify({ error: 'Database service is not configured.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Insert without .select() because public visitors have INSERT-only RLS permission
  const { error: insertError } = await supabase.from('contact_enquiries').insert({
    name,
    email,
    phone,
    project_type: projectType,
    location,
    budget,
    message,
    status: 'new',
  });

  if (insertError) {
    const isMissingTable = insertError.code === 'PGRST205' || insertError.code === '42P01';
    const isPermissionError = insertError.code === '42501';

    if (isMissingTable) {
      return new Response(
        JSON.stringify({
          error:
            'The contact_enquiries table is not initialized in Supabase yet. Run supabase/migrations/001_contact_enquiries.sql in your Supabase SQL Editor.',
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        error: isPermissionError
          ? 'Enquiry submission is currently blocked by database table permissions. Please try again later.'
          : 'Unable to save your enquiry right now. Please try again shortly.',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const emailResult = await sendEnquiryEmails({
    name,
    email,
    phone,
    projectType,
    location,
    budget,
    message,
    submittedAtIso: new Date().toISOString(),
  });

  return new Response(
    JSON.stringify({
      ok: true,
      emailConfigured: emailResult.configured,
      emailSent: emailResult.sent,
    }),
    {
      status: 201,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    }
  );
};
