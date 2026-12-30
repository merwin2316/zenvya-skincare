'use client';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {useEffect,useState} from 'react';
import {Search,Heart,ShoppingBag,Menu} from 'lucide-react';
import {Sheet,SheetContent,SheetHeader,SheetTitle,SheetDescription} from '@/components/ui/sheet';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {useStore} from './store-provider';
import {BrandLogo} from './brand-logo';
import {getProductImage,isEditorialPhoto} from './product-card';
import {money} from '@/lib/zenvya/catalog';

const leftNavLinks = [
  ['RITUALS', '/#rituals'],
  ['BOTANICALS', '/#botanicals'],
] as const;

const rightNavLinks = [
  ['OUR STORY', '/our-story'],
  ['THE JOURNAL', '/journal'],
] as const;

const mobileLinks = [
  ['The Rituals', '/#rituals'],
  ['Botanicals', '/#botanicals'],
  ['Shop All', '/shop'],
  ['Tinted Lip Balm', '/products/lip-balm'],
  ['Our Story', '/our-story'],
  ['The Journal', '/journal'],
  ['Contact', '/contact'],
] as const;

export function Header() {
  const store = useStore();
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const results = store.products.filter(p =>
    (p.name + ' ' + p.category).toLowerCase().includes(query.toLowerCase()),
  );

  const overHero = path === '/' && !scrolled;

  return (
    <>
      <header
        className={`site-header${scrolled ? ' is-scrolled' : ''}${overHero ? ' is-over-hero' : ''}`}
      >
        <div
          className={`header-capsule${scrolled || path !== '/' ? ' glass-plum-strong' : ''}`}
        >
          <div className="header-left">
            <button
              className="icon-btn mobile-menu-btn"
              aria-label="Open navigation"
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
          </div>

          <div className="header-center-nav">
            <nav className="desktop-nav" aria-label="Primary collection links">
              {leftNavLinks.map(([label, url]) => (
                <Link
                  key={label}
                  href={url}
                  aria-current={path === url ? 'page' : undefined}
                >
                  {label}
                </Link>
              ))}
            </nav>

            <Link
              className="header-brand-wordmark shrink-0"
              href="/"
              aria-label="ZENVYA home"
            >
              <BrandLogo variant="header" />
            </Link>

            <nav className="desktop-nav" aria-label="Brand story and journal">
              {rightNavLinks.map(([label, url]) => (
                <Link
                  key={label}
                  href={url}
                  aria-current={path === url ? 'page' : undefined}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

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
              results.map(p => {
                const imgSrc = getProductImage(p);
                return (
                  <Link
                    key={p.id}
                    className="search-result"
                    href={'/products/' + p.slug}
                    onClick={() => setSearch(false)}
                  >
                    <img
                      src={imgSrc}
                      alt={p.name + ' concept packaging'}
                      className={
                        isEditorialPhoto(imgSrc) ? 'is-editorial' : undefined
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
                );
              })
            ) : (
              <p>No matching rituals. Try “hair” or “lip”.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
