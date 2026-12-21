# Resend with Cloudflare Workers

This example shows how to use Resend with [Cloudflare Workers](https://workers.cloudflare.com).

## Prerequisites

To get the most out of this guide, you’ll need to:

* [Create an API key](https://resend.com/api-keys)
* [Verify your domain](https://resend.com/domains)

## Instructions

### 1. Install

Get the Resend Node.js SDK.

```bash
npm install resend
```

### 2. Set your API key

The worker reads your API key from the `RESEND_API_KEY` secret on the server, so it's never hardcoded or exposed to the client.

For local development, copy `.dev.vars.example` to `.dev.vars` and add your API key. `.dev.vars` is ignored by Git; never commit it.

```bash
cp .dev.vars.example .dev.vars
```

For production, store the key as a Worker secret:

```bash
npx wrangler secret put RESEND_API_KEY
```

### 3. Create an email template

Start by creating your email template on `src/emails/email-template.tsx`:

```tsx
import * as React from 'react';

interface EmailTemplateProps {
  firstName: string;
}

export const EmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({
  firstName,
}) => (
  <div>
    <h1>Welcome, {firstName}!</h1>
  </div>
);

export default EmailTemplate;
```

### 4. Send the email using React and the SDK

Change the file extension of the worker's main file to `tsx` and modify your configurations.

After that, you can send your email using the `react` parameter:

```tsx
import * as React from 'react';
import { Resend } from 'resend';
import { EmailTemplate } from './emails/email-template';

export default {
  async fetch(request, env, context): Promise<Response> {
    const resend = new Resend(env.RESEND_API_KEY);

    const data = await resend.emails.send({
      from: 'Acme <onboarding@resend.dev>',
      to: ['delivered@resend.dev'],
      subject: 'hello world',
      react: <EmailTemplate firstName="John" />,
    });

    return Response.json(data);
  },
} satisfies ExportedHandler<Env, ExecutionContext>;
```

### 5. Deploy and send email

Run `wrangler deploy` and wait for it to finish. Once it's done, it will
give you a URL to try out, like `https://my-worker.your_name.workers.dev`,
that you can open and verify that your email has been sent.

## License

MIT License
