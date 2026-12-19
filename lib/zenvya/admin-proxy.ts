import { MAX_IMAGE_REQUEST_BYTES, readLimitedBytes } from './image-upload.ts';

const adminCookie = /^Zenvya\.Admin(?:C\d+|\.Csrf)?$/;
const idPattern = /^[A-Za-z0-9_-]{1,60}$/;

export function allowedAdminRoute(method: string, path: string[]): boolean {
  if (path.length === 2 && path[0] === 'auth') {
    return method === 'GET' && ['csrf', 'me'].includes(path[1]) ||
      method === 'POST' && ['login', 'logout'].includes(path[1]);
  }
  if (path.length === 1) return path[0] === 'categories' && method === 'GET' ||
    path[0] === 'products' && ['GET', 'POST'].includes(method) || path[0] === 'images' && method === 'POST';
  if (path[0] !== 'products' || !idPattern.test(path[1] || '')) return false;
  return path.length === 2 && method === 'PUT' ||
    path.length === 3 && path[2] === 'visibility' && method === 'POST';
}

export function filterAdminCookies(value: string): string {
  return value.split(';').map(part => part.trim()).filter(part => adminCookie.test(part.split('=')[0])).join('; ');
}

function failure(status: number, error: string) {
  return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}

async function limitedBody(request: Request): Promise<string> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let body = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 65536) { await reader.cancel(); throw new Error('BODY_TOO_LARGE'); }
      body += decoder.decode(value, { stream: true });
    }
    return body + decoder.decode();
  } finally { reader.releaseLock(); }
}

// Only named admin routes and cookies are forwarded; no arbitrary URL proxying.
export async function proxyAdmin(request: Request, path: string[], apiUrl?: string,
  send: typeof fetch = fetch, configuredOrigin?: string): Promise<Response> {
  if (!allowedAdminRoute(request.method, path)) return failure(404, 'Admin route not found.');
  if (!apiUrl?.trim()) return failure(503, 'The admin service is not configured.');
  const isWrite = request.method !== 'GET';
  const isUpload = path.length === 1 && path[0] === 'images';
  const requestType = request.headers.get('content-type') || '';
  if (isWrite) {
    const expectedOrigin = configuredOrigin || new URL(request.url).origin;
    if (request.headers.get('origin') !== expectedOrigin) return failure(403, 'This request did not come from the admin page.');
    if (isUpload ? !/^multipart\/form-data\s*;/i.test(requestType) || !/\bboundary=/i.test(requestType)
      : requestType.split(';')[0].trim().toLowerCase() !== 'application/json')
      return failure(415, isUpload ? 'Choose an image to upload.' : 'Send JSON data.');
    if (!request.headers.get('x-csrf-token')) return failure(400, 'Refresh the admin page and try again.');
  }
  try {
    const base = new URL(apiUrl.trim().replace(/\/+$/, '') + '/');
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash)
      return failure(503, 'The admin service is not configured correctly.');
    const headers = new Headers({ Accept: 'application/json' });
    const cookies = filterAdminCookies(request.headers.get('cookie') || '');
    if (cookies) headers.set('cookie', cookies);
    let body: string | ArrayBuffer | undefined;
    if (isWrite) {
      headers.set('Content-Type', isUpload ? requestType : 'application/json');
      headers.set('X-CSRF-TOKEN', request.headers.get('x-csrf-token')!);
      body = isUpload ? await readLimitedBytes(request.body, MAX_IMAGE_REQUEST_BYTES) : await limitedBody(request);
    }
    const response = await send(new URL('api/admin/' + path.map(encodeURIComponent).join('/'), base), {
      method: request.method, headers, body, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(isUpload ? 30000 : 10000),
    });
    if (response.status >= 500) return failure(503, 'The admin service is temporarily unavailable. Reload the catalog before retrying a save.');
    const outgoing = new Headers({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    const contentType = response.headers.get('content-type');
    if (contentType) outgoing.set('Content-Type', contentType);
    for (const cookie of response.headers.getSetCookie()) {
      if (adminCookie.test(cookie.slice(0, cookie.indexOf('=')))) outgoing.append('Set-Cookie', cookie);
    }
    return new Response(response.status === 204 ? null : await response.arrayBuffer(), { status: response.status, headers: outgoing });
  } catch (error) {
    if (error instanceof Error && error.message === 'BODY_TOO_LARGE') return failure(413, isUpload ? 'The image must be 5 MB or smaller.' : 'The product data is too large.');
    return failure(503, 'The admin service could not be reached. Reload the catalog before retrying a save.');
  }
}

