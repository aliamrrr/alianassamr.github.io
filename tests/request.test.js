import test from 'node:test';
import assert from 'node:assert/strict';
import { readChatRequest, MAX_BODY_BYTES } from '../worker/src/request.js';

function request(parts, headers = {}, cancel) {
  return new Request('https://example.test/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers },
    body: new ReadableStream({
      pull(controller) {
        if (parts.length) controller.enqueue(parts.shift());
        else controller.close();
      },
      cancel,
    }),
    duplex: 'half',
  });
}

test('Accept a French message split inside a UTF-8 character at the byte limit', async () => {
  const value = { messages: [{ role: 'user', content: 'Où ?' }] };
  const encoded = new TextEncoder().encode(JSON.stringify(value));
  const split = encoded.findIndex((byte) => byte > 127) + 1;
  const padding = new Uint8Array(MAX_BODY_BYTES - encoded.length).fill(32);
  const input = request([encoded.slice(0, split), encoded.slice(split), padding]);
  assert.deepEqual(await readChatRequest(input), { body: value });
});

test('Stop reading oversized streams even without Content-Length', async () => {
  let cancelled = false;
  const input = request(
    [new Uint8Array(MAX_BODY_BYTES), new Uint8Array(1), new Uint8Array(2)],
    {},
    () => {
      cancelled = true;
    },
  );
  assert.equal((await readChatRequest(input)).status, 413);
  assert.ok(cancelled);
});

test('Reject oversized declarations, incorrect types and malformed data', async () => {
  const big = request([], { 'Content-Length': String(MAX_BODY_BYTES + 1) });
  assert.equal((await readChatRequest(big)).status, 413);
  assert.equal(big.bodyUsed, false);
  assert.equal(
    (await readChatRequest(request([], { 'Content-Type': 'application/jsonp' }))).status,
    415,
  );
  assert.equal((await readChatRequest(request([new Uint8Array([0xff])]))).status, 400);
  assert.equal((await readChatRequest(request([]))).status, 400);
});
