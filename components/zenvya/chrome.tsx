'use client';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import {Search,Heart,ShoppingBag,Menu,Minus,Plus,X} from 'lucide-react';
import {Sheet,SheetContent,SheetHeader,SheetTitle,SheetDescription} from '@/components/ui/sheet';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {Empty,EmptyHeader,EmptyTitle,EmptyDescription,EmptyContent} from '@/components/ui/empty';
import {useStore} from './store-provider';
import {money,calculateCart,type CartLine} from '@/lib/zenvya/catalog';

const isDev = process.env.NODE_ENV !== 'production';

export function EmptyState({
  title,
  description,
  action = 'Explore the collection',
  href = '/shop',
}: {
  title: string;
  description: string;
  action?: string;
  href?: string;
}) {
  return (
    <Empty className="empty-state border-0 rounded-none">
      <EmptyHeader>
        <ShoppingBag size={36} />
        <EmptyTitle>
          <h2>{title}</h2>
        </EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link className="btn" href={href}>
          {action}
        </Link>
      </EmptyContent>
    </Empty>
  );
}

const headerLinks = [
  ['SHOP', '/shop'],
  ['LIP BALM', '/products/lip-balm'],
  ['RITUALS', '/#rituals'],
  ['STORY', '/our-story'],
] as const;

const mobileLinks = [
  ['Shop All', '/shop'],
  ['Tinted Lip Balm', '/products/lip-balm'],
  ['Haircare', '/shop?collection=Haircare'],
  ['Skincare', '/shop?collection=Skincare'],
  ['Our Story', '/our-story'],
  ['The Journal', '/journal'],
  ['Contact', '/contact'],
] as const;

function BrandMark() {
  const [missing, setMissing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || !img.complete || img.naturalWidth > 0) return;
    const frame = requestAnimationFrame(() => setMissing(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (missing) {
    return (
      <span className="brand-wordmark brand-wordmark-header">
        <span className="brand-wordmark-title">ZENVYA</span>
      </span>
    );
  }

  return (
    <img
      ref={imgRef}
      src="/images/zenvya-logo-transparent.webp"
      alt="ZENVYA — Where Beauty Meets Balance"
      width="124"
      height="72"
      onError={() => setMissing(true)}
    />
  );
}

export function Header() {
  const store = useStore();
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const results = store.products.filter(p =>
    (p.name + ' ' + p.category).toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="wrap header-bar">
          <div className="header-left">
            <button
              className="icon-btn mobile-menu-btn"
              aria-label="Open navigation"
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
            <Link className="brand" href="/" aria-label="ZENVYA home">
              <BrandMark />
            </Link>
          </div>
          <nav className="desktop-nav" aria-label="Main navigation">
            {headerLinks.map(([label, url]) => (
              <Link
                key={label}
                href={url}
                aria-current={path === url ? 'page' : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="icon-btn"
              aria-label="Search products"
              disabled={!store.available}
              onClick={() => setSearch(true)}
            >
              <Search />
            </button>
            <Link
              className="icon-btn"
              href="/wishlist"
              aria-label={`Wishlist${store.wishlist.length ? `, ${store.wishlist.length} items` : ''}`}
            >
              <Heart />
              {store.wishlist.length > 0 && (
                <span className="bag-count">{store.wishlist.length}</span>
              )}
            </Link>
            <button
              className="icon-btn"
              aria-label={`Open shopping bag, ${store.count} items`}
              disabled={!store.available}
              onClick={() => store.setBagOpen(true)}
            >
              <ShoppingBag />
              {store.count > 0 && (
                <span className="bag-count">{store.count}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="mobile-nav">
          <SheetHeader className="p-0 mb-5">
            <SheetTitle>ZENVYA</SheetTitle>
            <SheetDescription>Where Beauty Meets Balance</SheetDescription>
          </SheetHeader>
          <nav className="mobile-nav-links" aria-label="Mobile navigation">
            {mobileLinks.map(([label, url]) => (
              <Link
                key={label}
                href={url}
                aria-current={path === url ? 'page' : undefined}
                onClick={() => setMenu(false)}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mobile-nav-utilities">
            <Link href="/wishlist" onClick={() => setMenu(false)}>
              Wishlist ({store.wishlist.length})
            </Link>
            <Link href="/account" onClick={() => setMenu(false)}>
              My Account
            </Link>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={search} onOpenChange={setSearch}>
        <DialogContent className="dialog-content search-dialog">
          <DialogHeader>
            <DialogTitle>Find your next ritual.</DialogTitle>
            <DialogDescription>Explore our sample collection.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={e => {
              e.preventDefault();
              setSearch(false);
              router.push('/shop?q=' + encodeURIComponent(query));
            }}
          >
            <label className="sr-only" htmlFor="header-search">
              Search the collection
            </label>
            <input
              id="header-search"
              placeholder="Search lip balm, serum, shampoo…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </form>
          <div>
            {results.length ? (
              results.map(p => (
                <Link
                  key={p.id}
                  className="search-result"
                  href={'/products/' + p.slug}
                  onClick={() => setSearch(false)}
                >
                  <img
                    src={p.image}
                    alt={p.name + ' concept packaging'}
                    className={
                      p.image === '/images/lip-balm.webp'
                        ? 'is-editorial'
                        : undefined
                    }
                    width={55}
                    height={65}
                  />
                  <div>
                    <h3>{p.name}</h3>
                    <span>
                      {p.category} · {money(p.variants[0].pricePaise)}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <p>No matching rituals. Try “hair” or “lip”.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function Quantity({
  value,
  onChange,
  max = 10,
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
}) {
  return (
    <div className="quantity">
      <button
        aria-label="Decrease quantity"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
      >
        <Minus />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        aria-label="Increase quantity"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
      >
        <Plus />
      </button>
    </div>
  );
}

export function BagLine({line}: {line: CartLine}) {
  const store = useStore();
  const p = store.getProduct(line.productId);
  const v = p?.variants.find(v => v.id === line.variantId);
  if (!p || !v) return null;

  return (
    <div className="bag-line">
      <Link href={'/products/' + p.slug} onClick={() => store.setBagOpen(false)}>
        <img
          src={p.image}
          alt={p.name + ' concept'}
          className={
            p.image === '/images/lip-balm.webp' ? 'is-editorial' : undefined
          }
          width={85}
          height={112}
        />
      </Link>
      <div>
        <div className="line-title">
          <Link
            href={'/products/' + p.slug}
            onClick={() => store.setBagOpen(false)}
          >
            <h3>{p.name}</h3>
          </Link>
          <button
            className="icon-btn"
            aria-label={`Remove ${p.name}`}
            onClick={() => store.remove(v.id)}
          >
            <X />
          </button>
        </div>
        <div className="line-meta">{v.label}</div>
        <div className="line-bottom">
          <Quantity
            value={line.quantity}
            onChange={q => store.update(v.id, q)}
            max={v.demoLimit}
          />
          <span className="price">{money(v.pricePaise * line.quantity)}</span>
        </div>
      </div>
    </div>
  );
}

export function BagDrawer() {
  const store = useStore();
  const totals = calculateCart(store.cart, store.products);

  return (
    <Sheet
      open={store.bagOpen && store.available}
      onOpenChange={store.setBagOpen}
    >
      <SheetContent className="bag-sheet">
        <SheetHeader className="bag-heading">
          <SheetTitle>
            Your beauty bag <span className="text-xl">({store.count})</span>
          </SheetTitle>
          <SheetDescription>
            A few moments of care, just for you.
          </SheetDescription>
        </SheetHeader>
        {store.cart.length ? (
          <>
            <div className="bag-items">
              {store.cart.map(l => (
                <BagLine key={l.variantId} line={l} />
              ))}
            </div>
            <div className="bag-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{money(totals.subtotal)}</span>
              </div>
              {isDev && (
                <p>Illustrative preview pricing. No live orders or payments.</p>
              )}
              <Link
                href="/cart"
                className="btn"
                onClick={() => store.setBagOpen(false)}
              >
                View your bag
              </Link>
              <button
                className="text-link"
                onClick={() => store.setBagOpen(false)}
              >
                Continue exploring
              </button>
            </div>
          </>
        ) : (
          <div
            onClick={e => {
              if ((e.target as HTMLElement).closest('a')) store.setBagOpen(false);
            }}
          >
            <EmptyState
              title="A little room for beauty."
              description="Your bag is waiting for your first ritual."
            />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  return (
    <section className="newsletter">
      <div className="wrap newsletter-inner">
        <div>
          <span className="eyebrow">A NOTE FROM ZENVYA</span>
          <h2>A little beauty in your inbox.</h2>
          <p>
            Collection notes, quiet inspiration, and rituals to look forward to.
          </p>
        </div>
        <div>
          <form
            className="newsletter-form"
            onSubmit={e => {
              e.preventDefault();
              setMessage(
                'You’ve previewed the signup. Subscriptions will open at launch; your email has not been saved.',
              );
              setEmail('');
            }}
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Your email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="Your email address"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <button type="submit">JOIN</button>
          </form>
          {(message || isDev) && (
            <div className="newsletter-status" role="status">
              {message || 'Preview form · No email is collected or sent.'}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/" aria-label="ZENVYA home">
              <span className="footer-serif-mark">ZENVYA</span>
              <span className="footer-serif-tagline">
                WHERE BEAUTY MEETS BALANCE
              </span>
            </Link>
            <p>
              Small-batch Indian botanical skincare and haircare rituals
              composed for quiet, unhurried care.
            </p>
          </div>
          <div className="footer-column">
            <h3>SHOP</h3>
            <Link href="/shop">All Formulations</Link>
            <Link href="/products/lip-balm">Tinted Lip Balm</Link>
            <Link href="/shop?collection=Haircare">Haircare</Link>
            <Link href="/shop?collection=Skincare">Skincare</Link>
            <Link href="/wishlist">Wishlist</Link>
          </div>
          <div className="footer-column">
            <h3>HOUSE</h3>
            <Link href="/our-story">Our Story</Link>
            <Link href="/journal">The Journal</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/account">Account</Link>
            <Link href="/policies/shipping">Shipping & Returns</Link>
            <Link href="/policies/privacy">Privacy & Terms</Link>
          </div>
          <div className="footer-newsletter">
            <h3>DISPATCHES</h3>
            <p>Seasonal formulation notes and launch openings.</p>
            <form
              className="footer-newsletter-form"
              title={
                isDev ? 'Preview form · No email is collected or stored' : undefined
              }
              onSubmit={e => {
                e.preventDefault();
                setMessage(
                  'Thank you — seasonal notes will open at launch.',
                );
                setEmail('');
              }}
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for dispatches
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                placeholder="Email address"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <button type="submit">JOIN</button>
            </form>
            {message && (
              <div className="footer-newsletter-status" role="status">
                {message}
              </div>
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <span suppressHydrationWarning>
            © {new Date().getFullYear()} ZENVYA · WHERE BEAUTY MEETS BALANCE
          </span>
          <span>INDIA · INR ₹{isDev ? ' · PREVIEW' : ''}</span>
        </div>
      </div>
    </footer>
  );
}
