'use client';

export function CatalogUnavailable() {
  return <main className="wrap empty-state" role="alert">
    <span className="eyebrow">THE ZENVYA COLLECTION</span>
    <h1>We’ll be back <em>shortly.</em></h1>
    <p>The collection is temporarily unavailable. Your saved bag will be here when you return.</p>
    <button className="btn" onClick={() => window.location.reload()}>Try again</button>
  </main>;
}
