// Tests of the Vercel function with a fake Gemini: npm run test:api
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { POST } from '../api/read-list.mjs';

const IMAGE = 'data:image/jpeg;base64,AAAA';
const post = (body, headers = {}) =>
  POST(new Request('https://app.test/api/read-list', { method: 'POST', headers, body: JSON.stringify(body) }));
const answer = (text) => Response.json({ status: 'completed', steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text }] }] });

let sent;
let models;
const gemini = (reply) => {
  globalThis.fetch = async (url, options) => {
    sent = { url, options, body: JSON.parse(options.body) };
    models.push(sent.body.model);
    return reply(sent.body.model);
  };
};

beforeEach(() => {
  sent = undefined;
  models = [];
  process.env.GEMINI_API_KEY = 'fake-key';
  console.error = () => {};
});

test('returns the products that were read, without empty ones', async () => {
  gemini(() => answer(JSON.stringify({ items: [{ name: ' Huevos ', quantity: '12 unidades' }, { name: ' ', quantity: '1' }, { name: 'Pan', quantity: '' }] })));
  const response = await post({ sheet: IMAGE }, { 'sec-fetch-site': 'same-origin' });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { items: [{ name: 'Huevos', quantity: '12 unidades' }, { name: 'Pan', quantity: '' }] });
  assert.equal(sent.options.headers['x-goog-api-key'], 'fake-key');
  assert.equal(sent.body.store, false);
  assert.deepEqual(sent.body.input[1], { type: 'image', data: 'AAAA', mime_type: 'image/jpeg' });
});

test('sends a PDF as a document', async () => {
  gemini(() => answer('{"items":[]}'));
  assert.equal((await post({ sheet: 'data:application/pdf;base64,BBBB' })).status, 200);
  assert.deepEqual(sent.body.input[1], { type: 'document', data: 'BBBB', mime_type: 'application/pdf' });
});

test('does not call Gemini without key, with a bad image or from another site', async () => {
  gemini(() => answer('{}'));
  assert.equal((await post({ sheet: 'hola' })).status, 400);
  assert.equal((await post({ sheet: 'data:text/html;base64,AAAA' })).status, 400);
  assert.equal((await post({ sheet: IMAGE }, { 'sec-fetch-site': 'cross-site' })).status, 403);
  delete process.env.GEMINI_API_KEY;
  assert.deepEqual(await (await post({ sheet: IMAGE })).json(), { code: 'key' });
  assert.equal(sent, undefined);
});

test('explains the limit, a wrong key and unexpected answers', async () => {
  const codeOf = async (reply) => {
    gemini(reply);
    return (await (await post({ sheet: IMAGE })).json()).code;
  };
  assert.equal(await codeOf(() => new Response('{}', { status: 429 })), 'limit');
  assert.equal(await codeOf(() => new Response('API key not valid', { status: 400 })), 'key');
  assert.equal(await codeOf(() => new Response('', { status: 500 })), 'service');
  assert.equal(await codeOf(() => answer('no es json')), 'service');
});

test('uses the backup model only when the first one fails or reads nothing', async () => {
  const good = () => answer('{"items":[{"name":"Pan","quantity":""}]}');
  const read = async (first) => {
    models = [];
    gemini((model) => (model.includes('lite') ? first() : good()));
    const { items } = await (await post({ sheet: IMAGE })).json();
    return [items?.length, models.length];
  };
  assert.deepEqual(await read(good), [1, 1]);
  assert.deepEqual(await read(() => new Response('', { status: 503 })), [1, 2]);
  assert.deepEqual(await read(() => new Response('', { status: 429 })), [1, 2]);
  assert.deepEqual(await read(() => answer('{"items":[]}')), [1, 2]);
  assert.deepEqual(await read(() => Promise.reject(new Error('timeout'))), [1, 2]);
  assert.deepEqual(await read(() => new Response('', { status: 403 })), [undefined, 1]);
});
