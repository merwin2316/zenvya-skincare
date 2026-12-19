export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_REQUEST_BYTES = MAX_IMAGE_BYTES + 64 * 1024;
export const storedImageName = /^[a-f0-9]{32}\.(?:jpg|png|webp)$(?![\s\S])/;

export function validateImageSelection(file: Pick<File, 'name' | 'size' | 'type'>) {
  if (file.size < 1 || file.size > MAX_IMAGE_BYTES) throw new Error('Choose an image between 1 byte and 5 MB.');
  if (!/\.(jpe?g|png|webp)$/i.test(file.name) || file.type && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    throw new Error('Choose a JPG, PNG or WebP image.');
}

// A browser decode gives useful feedback before uploading. The API also checks file content.
export async function checkImagePreview(url: string): Promise<void> {
  const image = new Image();
  image.src = url;
  try { await image.decode(); }
  catch { throw new Error('This image could not be opened. Export it as JPG, PNG or WebP and try again.'); }
  if (!image.naturalWidth || !image.naturalHeight) throw new Error('This image has no visible content.');
}

export async function readLimitedBytes(body: ReadableStream<Uint8Array> | null, maximum: number): Promise<ArrayBuffer> {
  if (!body) return new ArrayBuffer(0);
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maximum) { await reader.cancel(); throw new Error('BODY_TOO_LARGE'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let position = 0;
  for (const chunk of chunks) { bytes.set(chunk, position); position += chunk.byteLength; }
  return bytes.buffer;
}
