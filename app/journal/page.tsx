import Link from 'next/link';
import {journals} from '@/lib/zenvya/catalog';
export const metadata={title:'The Journal'};
export default function Page(){return <main className="wrap section page-reveal"><span className="eyebrow">THE ZENVYA JOURNAL</span><h1>Notes on a<br/><em>beautiful everyday.</em></h1><p className="mt-7 mb-14 max-w-xl">Small rituals, personal spaces, and a closer look at our world. Editorial stories for this first preview.</p><div className="journal-grid">{journals.map(j=><article className="journal-card" key={j.slug}><span className="eyebrow">{j.tag}</span><h3>{j.title}</h3><p>{j.summary}</p><Link className="text-link" href={'/journal/'+j.slug}>Read the story</Link></article>)}</div></main>}
