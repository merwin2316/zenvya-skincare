import { MAX_IMAGE_BYTES, readLimitedBytes, storedImageName } from './image-upload.ts';

function failure(status: number) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}

export async function proxyProductImage(fileName: string, apiUrl?: string, send: typeof fetch = fetch): Promise<Response> {
  if (!storedImageName.test(fileName)) return failure(404);
  if (!apiUrl?.trim()) return failure(503);
  try {
    const base = new URL(apiUrl.trim().replace(/\/+$/, '') + '/');
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) return failure(503);
    // Public product images never receive admin cookies, CSRF tokens or browser headers.
    const response = await send(new URL('api/v1/images/' + fileName, base), {
      headers: { Accept: 'image/jpeg,image/png,image/webp' }, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    if (response.status === 404) return failure(404);
    if (!response.ok) return failure(503);
    const contentType = fileName.endsWith('.jpg') ? 'image/jpeg' : fileName.endsWith('.png') ? 'image/png' : 'image/webp';
    if (response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== contentType) return failure(502);
    const bytes = await readLimitedBytes(response.body, MAX_IMAGE_BYTES);
    if (!bytes.byteLength) return failure(502);
    return new Response(bytes, { headers: {
      'Content-Type': contentType, 'Content-Length': String(bytes.byteLength),
      'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    } });
  } catch { return failure(503); }
}
