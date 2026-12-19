import type {MetadataRoute} from 'next';
import {getCatalog} from '@/lib/zenvya/catalog-server';
export const dynamic='force-dynamic';
import {journals} from '@/lib/zenvya/catalog';
const origin=(process.env.NEXT_PUBLIC_SITE_URL || 'https://zenvya.merwin-naveen6.chatgpt.site').replace(/\/$/, '');
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const {products,available}=await getCatalog();if(!available)throw new Error('Catalog unavailable while generating sitemap.');return ['','/shop','/our-story','/contact','/journal',...products.map(p=>'/products/'+p.slug),...journals.map(j=>'/journal/'+j.slug)].map(path=>({url:origin+path}))}
