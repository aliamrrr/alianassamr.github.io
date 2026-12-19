export const MAX_BODY_BYTES = 24_000;

// Enforce the limit on the bytes actually received, including requests that
// arrive in chunks with no declared length. Never buffer the whole stream.
export async function readChatRequest(request) {
  const type = request.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase();
  if (type !== 'application/json') return { status: 415, error: 'unsupported_media_type' };
  const declared = request.headers.get('Content-Length');
  if (declared !== null && Number(declared) > MAX_BODY_BYTES) {
    return { status: 413, error: 'too_large' };
  }
  if (!request.body) return { status: 400, error: 'invalid_json' };

  const reader = request.body.getReader();
  const bytes = new Uint8Array(MAX_BODY_BYTES);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > MAX_BODY_BYTES - length) {
        await reader.cancel().catch(() => {});
        return { status: 413, error: 'too_large' };
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length));
    return { body: JSON.parse(text) };
  } catch {
    return { status: 400, error: 'invalid_json' };
  } finally {
    reader.releaseLock();
  }
}
