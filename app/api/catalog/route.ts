import { getCatalog } from '@/lib/zenvya/catalog-server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const catalog = await getCatalog();
  return Response.json(
    catalog.available
      ? { source: catalog.source, count: catalog.products.length, products: catalog.products }
      : { source: catalog.source, error: 'The collection is temporarily unavailable.' },
    { status: catalog.available ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
}
