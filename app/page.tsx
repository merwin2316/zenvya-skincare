import Link from 'next/link';
import {DailyBotanicalRituals} from '@/components/zenvya/product-card';
import {BotanicalScienceBand} from '@/components/zenvya/botanical-science';
import {
  HERO_BACKDROP_VIDEO_SRC,
  HeroShowcase,
} from '@/components/zenvya/hero-motion';

export default function Home() {
  const heroVideoSrc =
    process.env.NEXT_PUBLIC_HERO_VIDEO_SRC || HERO_BACKDROP_VIDEO_SRC;

  return (
    <main>
      <HeroShowcase videoSrc={heroVideoSrc} />

      <DailyBotanicalRituals />

      <BotanicalScienceBand />

      <section className="story-band wrap">
        <div className="story-grid">
          <div className="story-media glass-plum">
            <img
              src="/images/editorial-six-products.webp"
              alt="Stepped six-product ZENVYA botanical skincare and haircare collection on sunlit travertine stone with jasmine blossoms and warm glass reflections"
              width={1728}
              height={2304}
            />
          </div>
          <div className="story-content">
            <span className="eyebrow">OUR STORY</span>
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
              READ OUR STORY <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
