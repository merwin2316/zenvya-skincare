import Link from 'next/link';
import {Newsletter} from '@/components/zenvya/chrome';
import {getCatalog} from '@/lib/zenvya/catalog-server';
import {formatCatalogProductList,withCatalogPreviews} from '@/components/zenvya/product-slugs';

export const metadata = {title: 'Our Story'};

export default async function Page() {
  const {products} = await getCatalog();
  const collectionList = formatCatalogProductList(withCatalogPreviews(products));

  return (
    <main className="page-reveal">
      <section className="story-section">
        <div className="story-image">
          <img
            src="/images/editorial-six-products.webp"
            alt="Stepped six-product ZENVYA botanical skincare and haircare collection on sunlit travertine stone with jasmine blossoms and warm glass reflections"
            width={1728}
            height={2304}
          />
        </div>
        <div className="story-copy">
          <span className="eyebrow">WELCOME TO OUR WORLD</span>
          <h1>
            Where Beauty
            <br />
            Meets <em>Balance.</em>
          </h1>
          <p>
            ZENVYA begins with a simple thought: everyday care can be a moment
            to reconnect with yourself.
          </p>
          <p>
            Our world brings together nature, beauty, and confidence through a
            growing collection of skincare and haircare for India.
          </p>
          <Link href="/shop" className="text-link">
            Discover the collection
          </Link>
        </div>
      </section>
      <article className="story-essay">
        <span className="eyebrow">OUR PHILOSOPHY</span>
        <h2>Care is personal.</h2>
        <p>
          A morning routine. A quiet evening. A familiar moment in a busy day. We
          believe your beauty ritual should feel like your own.
        </p>
        <h2>A collection with room to grow.</h2>
        <p>
          We are beginning with {collectionList}. This preview introduces the
          visual world of ZENVYA while final product details are prepared.
        </p>
        <h2>Clarity before claims.</h2>
        <p>
          Before products go on sale, we will share their approved ingredient
          lists, directions, precautions, sizes, and prices. Our campaign images
          are creative concepts, and we do not present unverified
          certifications or customer testimonials.
        </p>
        <Link href="/shop" className="btn">
          Find your ritual
        </Link>
      </article>
      <Newsletter />
    </main>
  );
}
