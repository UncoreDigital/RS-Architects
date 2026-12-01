import type { APIRoute } from 'astro';
import { cleanText, createRateLimiter, getClientIp, isValidEmail } from '../../lib/request';
import { createSupabasePublicClient } from '../../lib/supabase';

const isRateLimited = createRateLimiter(10 * 60 * 1000, 6);

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request payload.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  // Honeypot anti-spam trap
  if (typeof body.company_website === 'string' && body.company_website.trim().length > 0) {
    return new Response(
      JSON.stringify({
        ok: true,
        alreadySubscribed: false,
        message: 'Thank you for subscribing to Notes on Space & Design.',
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  }

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return new Response(
      JSON.stringify({ error: 'Too many requests from this connection. Please wait a few minutes and try again.' }),
      { status: 429, headers: JSON_HEADERS }
    );
  }

  const email = cleanText(body.email, 160).toLowerCase();
  if (!isValidEmail(email)) {
    return new Response(JSON.stringify({ error: 'Please enter a valid email address.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return new Response(JSON.stringify({ error: 'Newsletter storage is not configured right now.' }), {
      status: 503,
      headers: JSON_HEADERS,
    });
  }

  const { error: insertError } = await supabase.from('newsletter_subscribers').insert({
    email,
    status: 'subscribed',
  });

  if (insertError) {
    if (insertError.code === '23505') {
      return new Response(
        JSON.stringify({
          ok: true,
          alreadySubscribed: true,
          message: 'This email address is already subscribed to Notes on Space & Design.',
        }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    if (insertError.code === 'PGRST205' || insertError.code === '42P01') {
      return new Response(
        JSON.stringify({
          error:
            'The newsletter_subscribers table is not initialized in Supabase yet. Run supabase/migrations/002_newsletter_subscribers.sql in your Supabase SQL Editor.',
        }),
        { status: 503, headers: JSON_HEADERS }
      );
    }

    if (insertError.code === '42501') {
      return new Response(
        JSON.stringify({
          error: 'Newsletter subscriptions are currently blocked by database permissions. Please try again later.',
        }),
        { status: 500, headers: JSON_HEADERS }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Unable to save your subscription right now. Please try again shortly.' }),
      { status: 500, headers: JSON_HEADERS }
    );
  }

  return new Response(
    JSON.stringify({
      ok: true,
      alreadySubscribed: false,
      message:
        'Thank you for subscribing to Notes on Space & Design. Your email is saved for upcoming studio essays and dispatches.',
    }),
    { status: 201, headers: JSON_HEADERS }
  );
};
