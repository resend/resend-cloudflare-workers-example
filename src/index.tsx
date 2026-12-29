import * as React from 'react';
import { Resend } from 'resend';
import { EmailTemplate } from './emails/email-template';

declare const LOCAL_DEMO: boolean;

export default {
  async fetch(request, env): Promise<Response> {
    if (
      LOCAL_DEMO !== true ||
      request.method !== 'POST' ||
      request.headers.has('Origin') ||
      new URL(request.url).pathname !== '/send'
    ) {
      return new Response(null, { status: 404 });
    }
    if (!env.RESEND_API_KEY?.trim()) {
      return new Response('Set RESEND_API_KEY in .dev.vars.', { status: 500 });
    }

    const resend = new Resend(env.RESEND_API_KEY);

    const data = await resend.emails.send({
      from: 'Acme <onboarding@resend.dev>',
      to: ['delivered@resend.dev'],
      subject: 'hello world',
      react: <EmailTemplate firstName="John" />,
    });

    return Response.json(data);
  },
} satisfies ExportedHandler<Env>;
