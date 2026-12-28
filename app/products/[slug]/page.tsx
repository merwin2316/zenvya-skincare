import {notFound} from 'next/navigation';
import {getCatalog} from '@/lib/zenvya/catalog-server';
import {ProductDetail} from '@/components/zenvya/product-detail';
import {findProductBySlug,withCatalogPreviews} from '@/components/zenvya/product-slugs';

export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
  const slug=(await params).slug;
  const {products}=await getCatalog();
  const p=findProductBySlug(withCatalogPreviews(products),slug);
  return {title:p?.name||'Product not found',description:p?.description};
}

export default async function Page({params}:{params:Promise<{slug:string}>}){
  const slug=(await params).slug;
  const {products,available}=await getCatalog();
  if(!available)return null;
  const p=findProductBySlug(withCatalogPreviews(products),slug);
  if(!p)notFound();
  const schema={'@context':'https://schema.org','@type':'Product',name:p.name+' — Sample preview',description:p.description+' Concept packaging and sample details. Not currently for sale.',category:p.category,brand:{'@type':'Brand',name:'ZENVYA'}};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/><ProductDetail key={p.id} productId={p.id}/></>;
}
