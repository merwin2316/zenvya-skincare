import { proxyProductImage } from '@/lib/zenvya/image-proxy';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: { params: Promise<{ fileName: string }> }) {
  return proxyProductImage((await context.params).fileName, process.env.ZENVYA_API_URL);
}
