'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {Heart,ZoomIn,ZoomOut,Play,Pause} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {toast} from 'sonner';
import {useSafeReducedMotion} from './use-reduced-motion';
import {Accordion,AccordionItem,AccordionTrigger,AccordionContent} from '@/components/ui/accordion';
import {RadioGroup,RadioGroupItem} from '@/components/ui/radio-group';
import {useStore} from './store-provider';
import {Quantity} from './chrome';
import {
  LIP_BALM_BENEFITS,
  LIP_BALM_EDITORIAL,
  ProductCard,
  type RitualVideoConfig,
  getProductImage,
  getRitualVideo,
  isEditorialPhoto,
  isLipBalmProduct,
} from './product-card';
import {findProductBySlug,withCatalogPreviews} from './product-slugs';
import {money,type Product} from '@/lib/zenvya/catalog';

export function ProductDetail({productId}: {productId: string}) {
  const store = useStore();
  const catalog = withCatalogPreviews(store.products);
  const p = findProductBySlug(catalog, productId);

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
      previewOnly={!store.products.some(item => item.id === p.id)}
    />
  );
}

function RitualVideoStudy({
  ritual,
  playing,
  reduced,
  onTogglePlay,
}: {
  ritual: RitualVideoConfig;
  playing: boolean;
  reduced: boolean;
  onTogglePlay: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);
  const showVideo = !reduced && !videoError;

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !showVideo) return;
    if (playing) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [playing, showVideo]);

  return (
    <div
      className={`lip-ritual-stage${playing && showVideo ? ' is-playing' : ''}`}
      role="region"
      aria-label={ritual.ariaLabel}
    >
      <div className="lip-ritual-video-frame">
        {showVideo ? (
          <video
            ref={videoRef}
            className="lip-ritual-video"
            src={ritual.src}
            poster={ritual.poster}
            muted
            loop
            playsInline
            autoPlay={playing}
            preload="metadata"
            onError={() => setVideoError(true)}
          />
        ) : (
          <img
            className="lip-ritual-fallback-img"
            src={ritual.poster}
            alt={ritual.fallbackAlt}
          />
        )}
      </div>

      <div className="lip-ritual-header">
        <span className="lip-ritual-badge">{ritual.badge}</span>
      </div>

      <div className="lip-ritual-footer">
        <div className="lip-ritual-steps">
          <span>{ritual.steps[0]}</span>
          <span>{ritual.steps[1]}</span>
        </div>
        <button
          type="button"
          className="lip-ritual-play-btn"
          aria-pressed={playing && showVideo}
          disabled={reduced || videoError}
          onClick={onTogglePlay}
        >
          {playing && showVideo ? <Pause size={15} /> : <Play size={15} />}
          <span>
            {reduced
              ? 'Reduced motion'
              : videoError
                ? 'Editorial view'
                : playing
                  ? 'Pause preview'
                  : 'Play preview'}
          </span>
        </button>
      </div>
    </div>
  );
}

function ProductDetailContent({
  product: p,
  previewOnly = false,
}: {
  product: Product;
  previewOnly?: boolean;
}) {
  const store = useStore();
  const router = useRouter();
  const reduced = useSafeReducedMotion();
  const [variantId, setVariantId] = useState(p.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [gallery, setGallery] = useState(0);
  const [ritualPlaying, setRitualPlaying] = useState(true);
  const [previewWish, setPreviewWish] = useState(false);
  const v = p.variants.find(x => x.id === variantId)!;
  const saved = previewOnly ? previewWish : store.wishlist.includes(p.id);

  const notifyPreviewRelease = () => {
    toast.info(
      `${p.name} (${money(v.pricePaise)} · ${v.label}) — joining the next Apothecary release.`,
    );
  };

  const handleAdd = () => {
    if (previewOnly) {
      notifyPreviewRelease();
      return;
    }
    store.add(p.id, v.id, quantity);
  };

  const handleWish = () => {
    if (previewOnly) {
      setPreviewWish(prev => {
        const next = !prev;
        toast(
          next
            ? `${p.name} saved to preview shortlist`
            : `${p.name} removed from preview shortlist`,
        );
        return next;
      });
      return;
    }
    store.toggleWish(p.id);
  };
  const galleryImages = [
    getProductImage(p),
    p.id === 'oil' ? '/images/editorial.webp' : '/images/hero.webp',
  ];
  const products = withCatalogPreviews(store.products);
  const storeIds = new Set(store.products.map(x => x.id));
  const related = products.filter(x => x.family === p.family && x.id !== p.id);
  const lipBalm = isLipBalmProduct(p);
  const ritualVideo = getRitualVideo(p);

  const ingredientsAndCare = [
    p.ingredients ||
      (lipBalm
        ? `${LIP_BALM_EDITORIAL.ingredientsCareText}`
        : `Pending confirmation: the complete ingredient list and safety guidance for this ${p.category.toLowerCase()} are not yet approved. No ingredient or clinical claims are made in this preview.`),
    p.precautions,
  ]
    .filter(Boolean)
    .join(' ');

  const data = [
    [
      'Key Benefits',
      p.benefits ||
        (lipBalm
          ? `Concept preview (pending final approval): ${LIP_BALM_EDITORIAL.keyBenefitsText}`
          : 'Pending confirmation: verified product benefits will be published once the final formulation and supporting information are approved.'),
    ],
    [
      'How to Use',
      p.directions ||
        (lipBalm
          ? `Concept guide (pending final approval): ${LIP_BALM_EDITORIAL.howToUseText}`
          : `Pending confirmation: usage directions, frequency, and care guidance for this ${p.category.toLowerCase()} will be published before launch.`),
    ],
    ['Ingredients & Care', ingredientsAndCare],
  ];

  const hasMultipleSizes = p.variants.length > 1;
  const hasUnapprovedDetails = !p.ingredients || !p.benefits || !p.directions;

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
              (zoom && !(ritualVideo && gallery === 2) ? ' zoomed' : '') +
              (gallery > 0 || isEditorialPhoto(galleryImages[gallery])
                ? ' is-editorial'
                : '')
            }
          >
            {ritualVideo && gallery === 2 ? (
              <RitualVideoStudy
                ritual={ritualVideo}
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
            {ritualVideo && (
              <button
                type="button"
                className={`gallery-thumb-ritual${gallery === 2 ? ' selected' : ''}`}
                aria-label={ritualVideo.ariaLabel}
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
          {ritualVideo && (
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
                  : ritualVideo.toggleLabel}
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
              <span className="eyebrow">
                ZENVYA · {p.family}
                {previewOnly ? ' · UPCOMING PREVIEW' : ''}
              </span>
            </div>
            <h1>{p.name}</h1>
            {lipBalm && (
              <p className="product-subtitle">{LIP_BALM_EDITORIAL.subtitle}</p>
            )}
            <div className="detail-price">
              {money(v.pricePaise)}
              {hasMultipleSizes && <small>{v.label}</small>}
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

            {(p.isSample || hasUnapprovedDetails) && (
              <p className="detail-unapproved-note" role="note">
                Sample preview · Final approved prices, sizes, ingredients, and
                usage details are pending launch confirmation.
              </p>
            )}

            <div className="buy-box-divider" />

            {hasMultipleSizes ? (
              <div className="detail-size-block">
                <label className="field-label" id="size-label">
                  Choose size · Sample options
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
                      <RadioGroupItem
                        value={x.id}
                        id={x.id}
                        className="sr-only"
                      />
                      {x.label}
                    </label>
                  ))}
                </RadioGroup>
              </div>
            ) : (
              <p className="detail-fixed-size">
                <span className="detail-fixed-label">Size</span>
                <span className="detail-fixed-value">
                  {v.label} · Single sample size
                </span>
              </p>
            )}

            <div
              className={`purchase-row${previewOnly ? ' is-preview-only' : ''}`}
            >
              {!previewOnly && (
                <Quantity
                  value={quantity}
                  onChange={setQuantity}
                  max={v.demoLimit}
                />
              )}
              <button type="button" className="btn" onClick={handleAdd}>
                {previewOnly ? 'Join Next Release' : 'Add to Bag'}
              </button>
              <button
                type="button"
                className={`icon-btn buy-wish-btn${saved ? ' is-saved' : ''}`}
                aria-label={`${saved ? 'Remove from' : 'Save to'} wishlist`}
                aria-pressed={saved}
                onClick={handleWish}
              >
                <Heart fill={saved ? 'currentColor' : 'none'} />
              </button>
            </div>

            {!previewOnly && (
              <button
                type="button"
                className="btn outline buy-now-btn"
                onClick={() => {
                  store.add(p.id, v.id, quantity);
                  store.setBagOpen(false);
                  router.push('/checkout');
                }}
              >
                Preview Buy Now
              </button>
            )}

            <div className="demo-availability">
              {previewOnly
                ? 'Upcoming release preview · Not yet available in the sample bag.'
                : 'Available in your local preview bag · Non-transactional demo.'}
            </div>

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

      {lipBalm && (
        <section
          className="lip-benefits-section"
          aria-label="Tinted Lip Balm formulation benefits"
        >
          <div className="lip-benefits-panel glass-plum-strong">
            <div className="lip-benefits-head">
              <span className="eyebrow">
                {LIP_BALM_EDITORIAL.subtitle} · CONCEPT PROFILE
              </span>
              <h2>
                Inside the <em>Formulation.</em>
              </h2>
              <p className="lip-benefits-disclaimer">
                Illustrative concept highlights — verified ingredient claims and
                approved INCI disclosures will be published prior to launch.
              </p>
            </div>
            <div className="lip-benefits-grid">
              {LIP_BALM_BENEFITS.map(item => (
                <div className="lip-benefit-item" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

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
              <ProductCard
                key={x.id}
                product={x}
                previewOnly={!storeIds.has(x.id)}
              />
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
