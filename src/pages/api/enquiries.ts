import type { APIRoute } from 'astro';
import { sendEnquiryEmails } from '../../lib/mailer';
import { cleanText, createRateLimiter, getClientIp, isValidEmail } from '../../lib/request';
import { createSupabasePublicClient } from '../../lib/supabase';

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const DUPLICATE_WINDOW_MS = 90 * 1000;
const isRateLimited = createRateLimiter(RATE_WINDOW_MS, RATE_MAX_REQUESTS);
const recentSubmissions = new Map<string, number>();

function getFingerprint(email: string, projectType: string | null, message: string): string {
  return `${email}::${projectType || ''}::${message.slice(0, 200)}`;
}

function isDuplicateSubmission(email: string, projectType: string | null, message: string): boolean {
  const now = Date.now();
  for (const [key, ts] of recentSubmissions.entries()) {
    if (now - ts >= DUPLICATE_WINDOW_MS) {
      recentSubmissions.delete(key);
    }
  }
  const prev = recentSubmissions.get(getFingerprint(email, projectType, message));
  return Boolean(prev && now - prev < DUPLICATE_WINDOW_MS);
}

function recordSubmission(email: string, projectType: string | null, message: string): void {
  recentSubmissions.set(getFingerprint(email, projectType, message), Date.now());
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

  if (isDuplicateSubmission(email, projectType, message)) {
    return new Response(
      JSON.stringify({
        ok: true,
        duplicate: true,
        saved: true,
        emailConfigured: true,
        emailSent: false,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } }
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

  recordSubmission(email, projectType, message);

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

  if (!emailResult.configured) {
    console.warn(
      '[RS Architects /api/enquiries] Enquiry stored in Supabase, but SMTP is not configured. Missing env variables:',
      emailResult.missingVars.join(', ')
    );
  } else if (!emailResult.sent) {
    console.error(
      `[RS Architects /api/enquiries] Enquiry stored in Supabase, but SMTP delivery failed (studioSent=${emailResult.studioSent}, acknowledgementSent=${emailResult.acknowledgementSent}):`,
      emailResult.error || 'Unknown SMTP error'
    );
  }

  return new Response(
    JSON.stringify({
      ok: true,
      saved: true,
      emailConfigured: emailResult.configured,
      emailSent: emailResult.sent,
      studioEmailSent: emailResult.studioSent,
      acknowledgementSent: emailResult.acknowledgementSent,
    }),
    {
      status: 201,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    }
  );
};
