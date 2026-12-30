import Link from 'next/link';
import {notFound} from 'next/navigation';
import {journals} from '@/lib/zenvya/catalog';

export function generateStaticParams() {
  return journals.map(j => ({slug: j.slug}));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{slug: string}>;
}) {
  const {slug} = await params;
  return {title: journals.find(j => j.slug === slug)?.title || 'Journal'};
}

export default async function Page({
  params,
}: {
  params: Promise<{slug: string}>;
}) {
  const {slug} = await params;
  const j = journals.find(j => j.slug === slug);
  if (!j) notFound();

  return (
    <main className="reading-page page-reveal">
      <span className="eyebrow">{j.tag}</span>
      <h1>{j.title}</h1>
      <p className="draft-note">
        Editorial preview · Campaign imagery and concept notes are illustrative;
        final label details precede launch.
      </p>
      {j.paragraphs.map(p => (
        <p key={p}>{p}</p>
      ))}
      <div className="reading-actions">
        <Link className="text-link" href="/journal">
          ← Back to the journal
        </Link>
        <Link className="text-link" href="/shop">
          Explore the collection <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
