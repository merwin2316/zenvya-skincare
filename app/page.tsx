import Link from 'next/link';
import {DailyBotanicalRituals} from '@/components/zenvya/product-card';
import {BotanicalScienceBand} from '@/components/zenvya/botanical-science';
import {HeroMediaMotion} from '@/components/zenvya/hero-motion';
import {Reveal} from '@/components/zenvya/reveal';

export default function Home() {
  return (
    <main className="page-reveal">
      <section className="hero">
        <HeroMediaMotion
          src="/images/hero.webp"
          alt="ZENVYA emerald botanical formulations resting on sunlit travertine"
        />

        <div className="wrap hero-content">
          <div className="hero-card glass-plum">
            <span className="eyebrow hero-stagger hero-stagger-1">
              SMALL-BATCH INDIAN APOTHECARY
            </span>
            <h1 className="hero-stagger hero-stagger-2">
              Where Beauty
              <br />
              Meets <em>Balance.</em>
            </h1>
            <p className="hero-stagger hero-stagger-3">
              Thoughtful skincare and haircare rituals rooted in Indian
              botanicals—composed for calm, unhurried daily care.
            </p>
            <div className="hero-actions hero-stagger hero-stagger-4">
              <Link className="btn" href="/shop">
                EXPLORE THE COLLECTION <span aria-hidden="true">→</span>
              </Link>
              <Link className="btn-frosted-pill" href="/our-story">
                OUR PHILOSOPHY
              </Link>
            </div>
            {process.env.NODE_ENV !== 'production' && (
              <div className="hero-footnote hero-stagger hero-stagger-4">
                <span>PRIVATE PREVIEW · SAMPLE COLLECTION</span>
              </div>
            )}
          </div>

          <span className="hero-caption-pill glass-plum-strong hero-stagger hero-stagger-4">
            TINTED LIP BALM · BOTANICAL CARE
          </span>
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
          <div className="story-media glass-plum">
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
              <span className="eyebrow">03 / SECTION 03 · THE PHILOSOPHY</span>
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
                  <div className="story-pillar-head">
                    <span className="pillar-num" aria-hidden="true">
                      01
                    </span>
                    <h3>Small-Batch</h3>
                  </div>
                  <p>
                    Composed in measured runs rather than warehoused at scale.
                  </p>
                </div>
                <div className="story-pillar">
                  <div className="story-pillar-head">
                    <span className="pillar-num" aria-hidden="true">
                      02
                    </span>
                    <h3>Single-Origin</h3>
                  </div>
                  <p>
                    Botanical extracts traced to regional Indian harvests.
                  </p>
                </div>
                <div className="story-pillar">
                  <div className="story-pillar-head">
                    <span className="pillar-num" aria-hidden="true">
                      03
                    </span>
                    <h3>Refill-Minded</h3>
                  </div>
                  <p>
                    Weighted glass vessels meant to stay on your vanity.
                  </p>
                </div>
              </div>
              <Link className="text-link" href="/our-story">
                READ OUR STORY <span aria-hidden="true">→</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
