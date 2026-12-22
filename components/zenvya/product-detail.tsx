'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Heart,ZoomIn,ZoomOut,Sparkles,Play,Pause} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {useReducedMotion} from 'motion/react';
import {Accordion,AccordionItem,AccordionTrigger,AccordionContent} from '@/components/ui/accordion';
import {RadioGroup,RadioGroupItem} from '@/components/ui/radio-group';
import {useStore} from './store-provider';
import {Quantity} from './chrome';
import {
  LIP_BALM_EDITORIAL,
  ProductCard,
  getProductImage,
  isEditorialPhoto,
  isLipBalmProduct,
} from './product-card';
import {money,type Product} from '@/lib/zenvya/catalog';

export function ProductDetail({productId}: {productId: string}) {
  const store = useStore();
  const p = store.getProduct(productId);

  if (!p) {
    return (
      <main className="wrap empty-state">
        <h1>Refresh your collection.</h1>
        <p>The collection has changed since this page was opened.</p>
        <button className="btn" onClick={() => window.location.reload()}>
          Reload collection
        </button>
      </main>
    );
  }

  return (
    <ProductDetailContent
      key={p.id + ':' + p.variants.map(v => v.id).join(',')}
      product={p}
    />
  );
}

function LipBalmApplicationStudy({
  playing,
  reduced,
  onTogglePlay,
}: {
  playing: boolean;
  reduced: boolean;
  onTogglePlay: () => void;
}) {
  return (
    <div
      className={`lip-ritual-stage${playing ? ' is-playing' : ''}`}
      role="region"
      aria-label="Lip balm application ritual motion preview"
    >
      <div className="lip-ritual-header">
        <span className="lip-ritual-badge">BOTANICAL APPLICATION RITUAL</span>
      </div>

      <svg
        viewBox="0 0 420 260"
        className="lip-ritual-svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="berryVeilGrad" cx="50%" cy="54%" r="55%">
            <stop offset="0%" stopColor="#d9678b" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#9d2f52" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#651a34" stopOpacity="0.82" />
          </radialGradient>
          <linearGradient id="lipStrokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e2b394" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#f4d2bc" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#e2b394" stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id="balmGlowOrb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff3ed" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#f4b7c9" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#9d2f52" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="satinHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fff6f2" stopOpacity="0" />
            <stop offset="50%" stopColor="#fff6f2" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#fff6f2" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Soft ambient halo behind lip silhouette */}
        <ellipse
          cx="210"
          cy="132"
          rx="145"
          ry="74"
          fill="rgba(168, 92, 134, 0.14)"
        />

        {/* Lip tint base fill that softly blooms during glide */}
        <path
          className="lip-tint-fill"
          d="M84,128 C122,94 166,80 194,95 C204,100 207,102 210,102 C213,102 216,100 226,95 C254,80 298,94 336,128 C302,168 258,186 210,186 C162,186 118,168 84,128 Z"
          fill="url(#berryVeilGrad)"
        />

        {/* Architectural contour outlines */}
        <path
          d="M84,128 C122,94 166,80 194,95 C204,100 207,102 210,102 C213,102 216,100 226,95 C254,80 298,94 336,128"
          fill="none"
          stroke="url(#lipStrokeGrad)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M84,128 C118,168 162,186 210,186 C258,186 302,168 336,128"
          fill="none"
          stroke="url(#lipStrokeGrad)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M90,128 C142,135 178,131 210,134 C242,131 278,135 330,128"
          fill="none"
          stroke="rgba(30, 16, 28, 0.55)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Satin sheen seal across center lower lip */}
        <ellipse
          className="lip-satin-sheen"
          cx="210"
          cy="158"
          rx="58"
          ry="8"
          fill="url(#satinHighlight)"
        />

        {/* Moving balm glaze applicator orb */}
        <g className="balm-glide-group">
          <circle cx="0" cy="0" r="24" fill="url(#balmGlowOrb)" />
          <ellipse
            cx="0"
            cy="0"
            rx="12"
            ry="7"
            fill="rgba(255, 244, 240, 0.58)"
            stroke="rgba(226, 179, 148, 0.85)"
            strokeWidth="1"
          />
        </g>
      </svg>

      <div className="lip-ritual-footer">
        <div className="lip-ritual-steps">
          <span>GLIDE · BERRY VEIL</span>
          <span>LOCK · 8H MOISTURE</span>
        </div>
        <button
          type="button"
          className="lip-ritual-play-btn"
          aria-pressed={playing}
          disabled={reduced}
          onClick={onTogglePlay}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
          <span>
            {reduced ? 'Reduced motion' : playing ? 'Pause preview' : 'Play preview'}
          </span>
        </button>
      </div>
    </div>
  );
}

function ProductDetailContent({product: p}: {product: Product}) {
  const store = useStore();
  const router = useRouter();
  const reduced = useReducedMotion();
  const [variantId, setVariantId] = useState(p.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [gallery, setGallery] = useState(0);
  const [ritualPlaying, setRitualPlaying] = useState(true);
  const v = p.variants.find(x => x.id === variantId)!;
  const galleryImages = [
    getProductImage(p),
    p.id === 'oil' ? '/images/editorial.webp' : '/images/hero.webp',
  ];
  const products = store.products;
  const related = products.filter(x => x.family === p.family && x.id !== p.id);
  const lipBalm = isLipBalmProduct(p);

  const ingredientsAndCare = [
    p.ingredients ||
      (lipBalm
        ? LIP_BALM_EDITORIAL.ingredientsCareText
        : `The complete ingredient list for this ${p.category.toLowerCase()} is awaiting confirmation. No ingredient or formulation claims are made in this preview.`),
    p.precautions,
  ]
    .filter(Boolean)
    .join(' ');

  const data = [
    [
      'Key Benefits',
      p.benefits ||
        (lipBalm
          ? LIP_BALM_EDITORIAL.keyBenefitsText
          : 'Verified, product-specific benefits will be added after the final formulation and supporting information are approved.'),
    ],
    [
      'How to Use',
      p.directions ||
        (lipBalm
          ? LIP_BALM_EDITORIAL.howToUseText
          : `Directions, frequency, and suitable application for the ${p.category.toLowerCase()} will be provided with the final product details.`),
    ],
    ['Ingredients & Care', ingredientsAndCare],
  ];

  return (
    <main className="wrap product-page page-reveal">
      <div className="breadcrumb">
        <Link href="/">Home</Link> /{' '}
        <Link href={'/shop?collection=' + p.family}>{p.family}</Link> /{' '}
        {p.category}
      </div>

      <div className="product-layout">
        <div className="product-gallery-col">
          <div
            className={
              'main-product-image' +
              (zoom && !(lipBalm && gallery === 2) ? ' zoomed' : '') +
              (gallery > 0 || isEditorialPhoto(galleryImages[gallery])
                ? ' is-editorial'
                : '')
            }
          >
            {lipBalm && gallery === 2 ? (
              <LipBalmApplicationStudy
                playing={ritualPlaying && !reduced}
                reduced={!!reduced}
                onTogglePlay={() => setRitualPlaying(prev => !prev)}
              />
            ) : (
              <>
                <img
                  src={galleryImages[gallery]}
                  alt={
                    gallery === 0
                      ? p.name + ' concept packaging'
                      : 'ZENVYA editorial campaign concept; not another product view'
                  }
                  width={600}
                  height={750}
                />
                <button
                  className="zoom-button"
                  onClick={() => setZoom(!zoom)}
                  aria-label={
                    zoom
                      ? 'Zoom out of product image'
                      : 'Zoom in to product image'
                  }
                >
                  {zoom ? <ZoomOut size={19} /> : <ZoomIn size={19} />}
                </button>
              </>
            )}
          </div>
          <div className="gallery-thumbs">
            {galleryImages.map((src, i) => (
              <button
                className={gallery === i ? 'selected' : ''}
                aria-label={
                  i ? 'View campaign concept' : 'View packaging concept'
                }
                aria-pressed={gallery === i}
                key={src}
                onClick={() => {
                  setGallery(i);
                  setZoom(false);
                }}
              >
                <img src={src} alt="" width={76} height={85} />
              </button>
            ))}
            {lipBalm && (
              <button
                type="button"
                className={`gallery-thumb-ritual${gallery === 2 ? ' selected' : ''}`}
                aria-label="Preview lip balm application ritual motion"
                aria-pressed={gallery === 2}
                onClick={() => {
                  setGallery(2);
                  setZoom(false);
                }}
              >
                <Play size={16} />
                <span>RITUAL</span>
              </button>
            )}
          </div>
          {lipBalm && (
            <button
              type="button"
              className={`lip-motion-toggle-pill${gallery === 2 ? ' is-active' : ''}`}
              aria-pressed={gallery === 2}
              onClick={() => {
                setGallery(g => (g === 2 ? 0 : 2));
                setZoom(false);
              }}
            >
              {gallery === 2 ? <Pause size={14} /> : <Play size={14} />}
              <span>
                {gallery === 2
                  ? 'Return to bottle photography'
                  : 'Preview lip application motion'}
              </span>
            </button>
          )}
          <p className="sample-note">
            Concept imagery. Final packaging may differ.
          </p>
        </div>

        <div className="product-details">
          <div className="product-buy-box glass-plum-strong">
            <div className="buy-box-head">
              <span className="eyebrow">ZENVYA · {p.family}</span>
              <span className="buy-box-tag">
                <Sparkles size={12} />
                Small-Batch Ritual
              </span>
            </div>
            <h1>{p.name}</h1>
            {lipBalm && (
              <p className="product-subtitle">{LIP_BALM_EDITORIAL.subtitle}</p>
            )}
            <div className="detail-price">
              {money(v.pricePaise)}
              <small>{v.label}</small>
            </div>
            <p className="product-summary">
              {lipBalm ? LIP_BALM_EDITORIAL.description : p.description}
            </p>
            {lipBalm && (
              <div className="benefit-pills" aria-label="Product highlights">
                {LIP_BALM_EDITORIAL.shortTags.map(tag => (
                  <span className="benefit-pill" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="buy-box-divider" />

            <label className="field-label" id="size-label">
              Choose your size · Sample variants
            </label>
            <RadioGroup
              aria-labelledby="size-label"
              value={variantId}
              onValueChange={id => {
                setVariantId(id);
                setQuantity(1);
              }}
              className="flex flex-wrap gap-3"
            >
              {p.variants.map(x => (
                <label
                  key={x.id}
                  className={
                    'variant-radio ' + (v.id === x.id ? 'selected' : '')
                  }
                >
                  <RadioGroupItem value={x.id} id={x.id} className="sr-only" />
                  {x.label}
                </label>
              ))}
            </RadioGroup>

            <div className="purchase-row">
              <Quantity
                value={quantity}
                onChange={setQuantity}
                max={v.demoLimit}
              />
              <button
                className="btn"
                onClick={() => store.add(p.id, v.id, quantity)}
              >
                Add to Bag
              </button>
              <button
                className={`icon-btn buy-wish-btn${store.wishlist.includes(p.id) ? ' is-saved' : ''}`}
                aria-label={`${store.wishlist.includes(p.id) ? 'Remove from' : 'Save to'} wishlist`}
                aria-pressed={store.wishlist.includes(p.id)}
                onClick={() => store.toggleWish(p.id)}
              >
                <Heart
                  fill={store.wishlist.includes(p.id) ? 'currentColor' : 'none'}
                />
              </button>
            </div>

            <button
              className="btn outline buy-now-btn"
              onClick={() => {
                store.add(p.id, v.id, quantity);
                store.setBagOpen(false);
                router.push('/checkout');
              }}
            >
              Preview Buy Now
            </button>

            {process.env.NODE_ENV !== 'production' && (
              <div className="demo-availability">
                Available in your local bag · Storefront preview
              </div>
            )}

            <Accordion
              type="single"
              collapsible
              defaultValue="Key Benefits"
              className="product-accordions"
            >
              {data.map(([title, content]) => (
                <AccordionItem value={title} key={title}>
                  <AccordionTrigger>{title}</AccordionTrigger>
                  <AccordionContent>{content}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>

      <section className="related">
        <div className="section-head">
          <div>
            <span className="eyebrow">A LITTLE MORE TO DISCOVER</span>
            <h2>
              Complete your <em>ritual.</em>
            </h2>
          </div>
          <Link className="text-link" href="/shop">
            Explore all
          </Link>
        </div>
        <div className="product-grid">
          {(related.length ? related : products.filter(x => x.id !== p.id))
            .slice(0, 4)
            .map(x => (
              <ProductCard key={x.id} product={x} />
            ))}
        </div>
      </section>

      <section className="formulation">
        <div className="formulation-card">
          <span className="eyebrow">GOOD TO KNOW</span>
          <h2>Your questions, considered.</h2>
          <Accordion
            type="single"
            collapsible
            className="product-accordions text-left"
          >
            <AccordionItem value="sample">
              <AccordionTrigger>Can I buy this product today?</AccordionTrigger>
              <AccordionContent>
                This preview lets you explore the collection and try the shopping
                bag. Orders and payments are not active.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="details">
              <AccordionTrigger>
                Where can I find the final product details?
              </AccordionTrigger>
              <AccordionContent>
                Approved prices, sizes, ingredients, directions, and precautions
                will replace the sample information before launch.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>
    </main>
  );
}
