// Supabase Edge Function: Secure Notification Email Dispatcher
// Deploy via: supabase functions deploy send-notification-email
// Secrets required (server-side only): RESEND_API_KEY, EMAIL_FROM, SUPABASE_SERVICE_ROLE_KEY

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

interface EmailPayload {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  const fromAddress = Deno.env.get('EMAIL_FROM') ?? 'no-reply@example.org';

  if (!resendApiKey) {
    return new Response(
      JSON.stringify({
        status: 'skipped',
        message: 'RESEND_API_KEY is not configured in Supabase Edge Function secrets.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = (await req.json()) as EmailPayload;
    if (!body.to || !body.subject || !body.text) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [body.to],
        subject: body.subject,
        text: body.text,
        html: body.html,
      }),
    });

    const data = await res.json();
    return new Response(JSON.stringify(data), {
      status: res.ok ? 200 : 502,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Failed to dispatch email notification' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
