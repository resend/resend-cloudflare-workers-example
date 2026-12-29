# Resend with Cloudflare Workers

Send a React email from a [Cloudflare Worker](https://workers.cloudflare.com) running on your machine. The example sends to `delivered@resend.dev`, a Resend test address.

## Run locally

From the repository root, install the dependencies and copy the local settings file:

```bash
pnpm install
cp .dev.vars.example .dev.vars
```

[Create an API key](https://resend.com/api-keys) and set `RESEND_API_KEY` in `.dev.vars`. Git ignores this file. Keep it out of source control.

Start Wrangler:

```bash
pnpm dev
```

In another terminal, send one test email:

```bash
curl -X POST http://127.0.0.1:8787/send
```

Each POST makes a real Resend API request. To check the example without sending email, run `pnpm test` instead.

## How it works

The [Worker](src/index.tsx) reads the key from `env.RESEND_API_KEY` and passes the [React template](src/emails/email-template.tsx) to the SDK:

```tsx
const resend = new Resend(env.RESEND_API_KEY);

const data = await resend.emails.send({
  from: 'Acme <onboarding@resend.dev>',
  to: ['delivered@resend.dev'],
  subject: 'hello world',
  react: <EmailTemplate firstName="John" />,
});
```

## Before deploying

Only `pnpm dev` enables sending. It binds to `127.0.0.1` and sets `LOCAL_DEMO` at build time. The default deployment returns 404 even with a configured API key. Public `workers.dev` and preview URLs are disabled.

Don't expose the demo endpoint. For a production integration, authenticate and authorize callers, enforce sending limits, and store `RESEND_API_KEY` as a Worker secret.

## License

MIT License
