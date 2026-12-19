import Link from 'next/link';
import {notFound} from 'next/navigation';
import {journals} from '@/lib/zenvya/catalog';
export function generateStaticParams(){return journals.map(j=>({slug:j.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return {title:journals.find(j=>j.slug===slug)?.title||'Journal'}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params,j=journals.find(j=>j.slug===slug);if(!j)notFound();return <main className="reading-page page-reveal"><span className="eyebrow">{j.tag}</span><h1>{j.title}</h1>{j.paragraphs.map(p=><p key={p}>{p}</p>)}<Link className="text-link mt-8" href="/journal">Back to the journal</Link></main>}
