import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';

async function bundle(name, ...args) {
  const dir = `.wrangler/test/${name}`;
  execFileSync('wrangler', ['deploy', '--dry-run', '--outdir', dir, ...args]);
  return (await import(`../${dir}/index.js`)).default;
}

const env = { RESEND_API_KEY: 'test-only' };
const send = new Request('http://127.0.0.1:8787/send', { method: 'POST' });

test('the default build cannot send even with a configured key', async (t) => {
  const worker = await bundle('default');
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({}),
  );
  const response = await worker.fetch(send, { ...env, LOCAL_DEMO: 'true' });
  assert.equal(response.status, 404);
  assert.equal(fetch.mock.callCount(), 0);
});

test('only an explicit local POST sends the React email', async (t) => {
  const worker = await bundle('local', '--define', 'LOCAL_DEMO:true');
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ id: 'test-email' }),
  );
  const otherPath = new Request('http://127.0.0.1:8787/', { method: 'POST' });
  const browserPost = new Request(send.url, {
    method: 'POST',
    headers: { Origin: 'https://example.com' },
  });
  for (const request of [new Request(send.url), otherPath, browserPost]) {
    assert.equal((await worker.fetch(request, env)).status, 404);
  }
  assert.equal((await worker.fetch(send, {})).status, 500);
  assert.equal(fetch.mock.callCount(), 0);

  const response = await worker.fetch(send, env);
  assert.equal(response.status, 200);
  assert.equal(fetch.mock.callCount(), 1);
  const [, options] = fetch.mock.calls[0].arguments;
  const { html, to } = JSON.parse(options.body);
  assert.deepEqual(to, ['delivered@resend.dev']);
  assert.match(html, /Welcome/);
});
