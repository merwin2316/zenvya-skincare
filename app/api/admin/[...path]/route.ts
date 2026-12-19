import { proxyAdmin } from '@/lib/zenvya/admin-proxy';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function handle(request: Request, context: { params: Promise<{ path: string[] }> }) {
  return proxyAdmin(request, (await context.params).path, process.env.ZENVYA_API_URL, fetch, process.env.ZENVYA_ADMIN_ORIGIN);
}
export { handle as GET, handle as POST, handle as PUT };
