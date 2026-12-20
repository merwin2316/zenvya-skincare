import Link from 'next/link';
import {DailyBotanicalRituals} from '@/components/zenvya/product-card';
import {BotanicalScienceBand} from '@/components/zenvya/botanical-science';
import {Reveal} from '@/components/zenvya/reveal';

export default function Home() {
  return (
    <main className="page-reveal">
      <section className="hero">
        <div className="hero-split">
          <div className="hero-copy hero-copy-reveal">
            <span className="eyebrow">SMALL-BATCH INDIAN APOTHECARY</span>
            <h1>
              Where Beauty
              <br />
              Meets <em>Balance.</em>
            </h1>
            <p>
              Thoughtful skincare and haircare rituals rooted in Indian
              botanicals—composed for calm, unhurried daily care.
            </p>
            <div className="hero-actions">
              <Link className="btn" href="/products/lip-balm">
                SHOP LIP BALM
              </Link>
              <Link className="text-link" href="/shop">
                EXPLORE COLLECTION
              </Link>
            </div>
            {process.env.NODE_ENV !== 'production' && (
              <div className="hero-footnote">
                <span>PRIVATE PREVIEW · SAMPLE COLLECTION</span>
              </div>
            )}
          </div>

          <div className="hero-media hero-pedestal-reveal">
            <img
              className="hero-photo"
              src="/images/lip-balm.webp"
              alt="ZENVYA Tinted Lip Balm jar in sunlit travertine with botanical leaves"
              width={1790}
              height={2041}
              fetchPriority="high"
            />
            <span className="hero-caption">
              TINTED LIP BALM · LICORICE EXTRACT
            </span>
          </div>
        </div>
      </section>

      <div className="trust-band" role="note" aria-label="Brand promises">
        <div className="wrap trust-band-inner">
          <span>SMALL-BATCH FORMULATED</span>
          <span className="trust-sep" aria-hidden="true">
            ·
          </span>
          <span>GENTLE DAILY RITUALS</span>
          <span className="trust-sep" aria-hidden="true">
            ·
          </span>
          <span>TRANSPARENT INGREDIENTS</span>
        </div>
      </div>

      <Reveal>
        <DailyBotanicalRituals />
      </Reveal>

      <BotanicalScienceBand />

      <section className="story-band wrap">
        <div className="story-grid">
          <div className="story-media">
            <img
              src="/images/editorial.webp"
              alt="ZENVYA emerald apothecary vessel on sunlit travertine stone"
              width={1122}
              height={1402}
              loading="lazy"
            />
          </div>
          <div className="story-content">
            <Reveal>
              <span className="eyebrow">THE ZENVYA PHILOSOPHY</span>
              <blockquote className="story-quote">
                “Balance is not perfection — it is skin and scalp returned to
                their quietest rhythm.”
              </blockquote>
              <p className="story-summary">
                We compose every formula to feel familiar from the first touch:
                grounded botanicals, restrained textures, and vessels made to
                rest naturally on your everyday shelf.
              </p>
              <div className="story-pillars">
                <div className="story-pillar">
                  <h3>Small-Batch</h3>
                  <p>
                    Composed in measured runs rather than warehoused at scale.
                  </p>
                </div>
                <div className="story-pillar">
                  <h3>Single-Origin</h3>
                  <p>
                    Botanical extracts traced to regional Indian harvests.
                  </p>
                </div>
                <div className="story-pillar">
                  <h3>Refill-Minded</h3>
                  <p>
                    Weighted glass vessels meant to stay on your vanity.
                  </p>
                </div>
              </div>
              <Link className="text-link" href="/our-story">
                READ OUR STORY
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
