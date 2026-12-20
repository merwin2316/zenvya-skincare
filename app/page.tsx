import Link from 'next/link';
import {getCatalog} from '@/lib/zenvya/catalog-server';
import {Leaf,Sparkles,ShieldCheck} from 'lucide-react';
import {journals} from '@/lib/zenvya/catalog';
import {ProductRail,FeaturedProduct} from '@/components/zenvya/product-card';
import {Newsletter} from '@/components/zenvya/chrome';
import {Reveal} from '@/components/zenvya/reveal';

export default async function Home() {
  const {products} = await getCatalog();
  const categories = products.filter(
    (p, i) => products.findIndex(x => x.category === p.category) === i,
  );

  return (
    <main className="page-reveal">
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy hero-copy-reveal">
            <span className="hero-eyebrow-pill glass-pill">
              Where Beauty Meets Balance
            </span>
            <h1>
              Nature’s Touch.
              <br />
              Your Timeless
              <br />
              <em>Glow.</em>
            </h1>
            <p>
              Discover thoughtful beauty rituals inspired by nature, crafted for
              moments of everyday care.
            </p>
            <div className="hero-actions">
              <Link className="btn" href="/shop">
                Explore Collection
              </Link>
              <Link className="text-link" href="/our-story">
                Discover ZENVYA
              </Link>
            </div>
            <div className="hero-bottom">Your everyday moment of balance</div>
          </div>
          <div className="hero-pedestal glass-panel hero-pedestal-reveal">
            <img
              className="hero-photo"
              src="/images/hero.webp"
              alt="Concept ZENVYA emerald bottles and jars on sunlit stone with leaves"
              width={1536}
              height={1024}
              fetchPriority="high"
            />
            <div className="glass-shine" aria-hidden="true" />
            <span className="hero-caption glass-pill">
              Campaign concept · Illustrative packaging
            </span>
          </div>
        </div>
      </section>

      <div className="values-strip">
        <div className="wrap">
          <div className="values-inner trust-strip glass-pill" aria-label="Brand promises">
            <span>
              <Sparkles />
              Small-Batch Formulated
            </span>
            <i className="trust-dot" aria-hidden="true" />
            <span>
              <Leaf />
              Gentle Daily Rituals
            </span>
            <i className="trust-dot" aria-hidden="true" />
            <span>
              <ShieldCheck />
              Transparent Ingredients
            </span>
          </div>
        </div>
      </div>

      <section className="section wrap">
        <Reveal>
          <div className="section-head">
            <div>
              <span className="eyebrow">FIND YOUR EVERYDAY ESSENTIAL</span>
              <h2>
                A ritual for every <em>you.</em>
              </h2>
            </div>
            <Link className="text-link" href="/shop">
              Explore all
            </Link>
          </div>
          <div className="category-grid">
            {categories.map(p => (
              <Link
                href={'/shop?category=' + encodeURIComponent(p.category)}
                className="category-card"
                key={p.id}
              >
                <div
                  className={`category-image${p.image === '/images/lip-balm.webp' ? ' is-editorial' : ''}`}
                >
                  <img
                    src={p.image}
                    alt={`${p.category} concept packaging`}
                    width={397}
                    height={793}
                    loading="lazy"
                  />
                </div>
                <h3>{p.category}</h3>
                <span>Discover the collection</span>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section collection-section">
        <div className="wrap">
          <Reveal>
            <ProductRail />
          </Reveal>
        </div>
      </section>

      <section className="story-section">
        <div className="story-image">
          <img
            src="/images/editorial.webp"
            alt="ZENVYA concept bottle in a sunlit botanical composition"
            width={1122}
            height={1402}
            loading="lazy"
          />
        </div>
        <div className="story-copy">
          <Reveal>
            <span className="eyebrow">THE ZENVYA PHILOSOPHY</span>
            <h2>
              Rooted in nature.
              <br />
              Inspired by <em>you.</em>
            </h2>
            <p>
              We believe beauty is a feeling of balance. A quiet moment. A
              familiar ritual. A little time to reconnect with yourself.
              <br />
              <br />
              ZENVYA brings that spirit to a growing world of skincare and
              haircare, with everyday care at its heart.
            </p>
            <Link className="text-link" href="/our-story">
              Step into our world
            </Link>
          </Reveal>
        </div>
      </section>

      <FeaturedProduct featuredSlug="lip-balm" />

      <section className="section wrap">
        <Reveal>
          <div className="section-head">
            <div>
              <span className="eyebrow">YOUR BEAUTY RITUAL</span>
              <h2>
                Slow down. Care deeply.
                <br />
                <em>Make it yours.</em>
              </h2>
            </div>
          </div>
          <div className="ritual-grid">
            {[
              [
                '01',
                'Create a little space.',
                'A quiet corner. Your favourite music. A moment that belongs entirely to you.',
              ],
              [
                '02',
                'Find your essentials.',
                'Explore haircare and skincare, and choose the products you want to get to know.',
              ],
              [
                '03',
                'Return to yourself.',
                'Let everyday care be an invitation to pause, reconnect, and find your balance.',
              ],
            ].map(([n, title, text]) => (
              <div className="ritual-step" key={n}>
                <span>{n}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="wrap">
        <div className="editorial-pair">
          <Link className="editorial-card" href="/shop?collection=Haircare">
            <img
              src="/images/editorial.webp"
              alt="Haircare campaign concept"
              width={1122}
              height={1402}
              loading="lazy"
            />
            <div>
              <span className="eyebrow">THE HAIRCARE COLLECTION</span>
              <h3>
                Good days begin
                <br />
                with a little care.
              </h3>
              <span className="text-link">Explore haircare</span>
            </div>
          </Link>
          <Link className="editorial-card" href="/shop?collection=Skincare">
            <img
              src="/images/hero.webp"
              alt="Skincare jars in the ZENVYA campaign concept"
              style={{objectPosition: '35% center'}}
              width={1536}
              height={1024}
              loading="lazy"
            />
            <div>
              <span className="eyebrow">THE SKINCARE COLLECTION</span>
              <h3>
                Your moment.
                <br />
                Your kind of glow.
              </h3>
              <span className="text-link">Explore skincare</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="formulation">
        <div className="formulation-card">
          <Leaf />
          <span className="eyebrow">THOUGHTFUL BY DESIGN</span>
          <h2>
            Beauty begins with <em>clarity.</em>
          </h2>
          <p>
            Knowing what goes into your routine matters. Full ingredient lists,
            product directions, and verified formulation details will be shared
            before each product is available to buy.
          </p>
          <Link className="text-link mt-6" href="/shop">
            Explore the collection
          </Link>
        </div>
      </section>

      <section className="section collection-section">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">THE ZENVYA JOURNAL</span>
                <h2>
                  Notes on a beautiful <em>everyday.</em>
                </h2>
              </div>
              <Link className="text-link" href="/journal">
                Read the journal
              </Link>
            </div>
            <div className="journal-grid">
              {journals.map(j => (
                <article className="journal-card" key={j.slug}>
                  <span className="eyebrow">{j.tag}</span>
                  <Link href={'/journal/' + j.slug}>
                    <h3>{j.title}</h3>
                  </Link>
                  <p>{j.summary}</p>
                  <Link className="text-link" href={'/journal/' + j.slug}>
                    Read the story
                  </Link>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <Newsletter />
    </main>
  );
}
