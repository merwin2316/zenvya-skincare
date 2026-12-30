import Link from 'next/link';
import {journals} from '@/lib/zenvya/catalog';

export const metadata = {title: 'The Journal'};

export default function Page() {
  return (
    <main className="wrap secondary-page page-reveal">
      <div className="page-intro">
        <span className="eyebrow">THE ZENVYA JOURNAL</span>
        <h1>
          Notes on a
          <br />
          <em>beautiful everyday.</em>
        </h1>
        <p>
          Small rituals, quiet spaces, and early editorial notes for the first
          ZENVYA preview collection.
        </p>
      </div>
      <div className="journal-grid">
        {journals.map(j => (
          <article className="journal-card" key={j.slug}>
            <span className="eyebrow">{j.tag}</span>
            <h2>{j.title}</h2>
            <p>{j.summary}</p>
            <Link className="text-link" href={'/journal/' + j.slug}>
              Read the story <span aria-hidden="true">→</span>
            </Link>
          </article>
        ))}
      </div>
      <p className="sample-note">
        Editorial preview notes · Campaign imagery and concept themes do not
        constitute approved product specifications.
      </p>
    </main>
  );
}
