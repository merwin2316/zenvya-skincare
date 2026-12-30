'use client';
import {useMemo,useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {Search} from 'lucide-react';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {ProductCard} from './product-card';
import {EmptyState} from './chrome';
import {useStore} from './store-provider';
import {filterCatalogProducts,withCatalogPreviews} from './product-slugs';

const COLLECTION_TABS = [
  {label: 'All Products', value: ''},
  {label: 'Haircare', value: 'Haircare'},
  {label: 'Skincare', value: 'Skincare'},
] as const;

function normalizeCollectionParam(raw: string | null): string {
  const token = (raw || '').trim().toLowerCase();
  if (token === 'haircare') return 'Haircare';
  if (token === 'skincare') return 'Skincare';
  return '';
}

export function Catalog() {
  const params = useSearchParams();
  return <CatalogView key={params.toString()} />;
}

function CatalogView() {
  const {products} = useStore();
  const storeIds = new Set(products.map(p => p.id));
  const catalog = useMemo(() => withCatalogPreviews(products), [products]);
  const params = useSearchParams();
  const [family, setFamily] = useState(() =>
    normalizeCollectionParam(params.get('collection')),
  );
  const [query, setQuery] = useState(params.get('q') || '');
  const [sort, setSort] = useState('featured');

  const filtered = useMemo(
    () =>
      filterCatalogProducts(catalog, {
        family,
        query,
        sort,
      }),
    [catalog, family, query, sort],
  );

  return (
    <main className="wrap page-reveal">
      <div className="page-intro">
        <span className="eyebrow">THE ZENVYA COLLECTION</span>
        <h1>
          {family ? (
            <>
              The art of <em>{family.toLowerCase()}.</em>
            </>
          ) : (
            <>
              Everyday care.
              <br />
              <em>Beautifully considered.</em>
            </>
          )}
        </h1>
        <p>
          Explore your next ritual. A first look at ZENVYA’s skincare and
          haircare collection.
        </p>
      </div>

      <div className="shop-toolbar">
        <div className="filter-tabs" aria-label="Filter by collection">
          {COLLECTION_TABS.map(tab => {
            const active = family === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                className={active ? 'active' : ''}
                aria-pressed={active}
                onClick={() => setFamily(tab.value)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="catalog-tools">
          <label className="catalog-search" htmlFor="shop-search-input">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search products</span>
            <input
              id="shop-search-input"
              name="q"
              placeholder="Find your ritual"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </label>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger
              aria-label="Sort products"
              className="!h-11 min-h-11 rounded-full border border-[#ebc6d2]/28 bg-[#221220]/75 px-4 text-[#faf2f5] shadow-none backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b394]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-[#ebc6d2]/28 bg-[#221220]/95 text-[#faf2f5] backdrop-blur-xl">
              <SelectItem value="featured">Collection order</SelectItem>
              <SelectItem value="price-up">Price: low to high</SelectItem>
              <SelectItem value="price-down">Price: high to low</SelectItem>
              <SelectItem value="name">Name: A–Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="catalog-count" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'ritual' : 'rituals'} to
        discover{family ? ' · ' + family : ''}
      </div>

      {filtered.length ? (
        <>
          <div className="product-grid catalog-grid">
            {filtered.map(p => (
              <ProductCard
                product={p}
                key={p.id}
                previewOnly={!storeIds.has(p.id)}
              />
            ))}
          </div>
          <p className="sample-note mb-20">
            All displayed prices, sizes, and packaging are samples. Final
            ingredients and product information will be confirmed before launch.
          </p>
        </>
      ) : (
        <div className="empty-state">
          <h2>No rituals found.</h2>
          <p>Try a different collection or search.</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setFamily('');
              setQuery('');
            }}
          >
            Reset filters
          </button>
        </div>
      )}
    </main>
  );
}

export function Wishlist() {
  const store = useStore();
  const storeIds = new Set(store.products.map(p => p.id));
  const list = withCatalogPreviews(store.products).filter(p =>
    store.wishlist.includes(p.id),
  );

  return (
    <main className="wrap secondary-page page-reveal">
      <div className="page-intro">
        <span className="eyebrow">SAVED JUST FOR YOU</span>
        <h1>
          Your little <em>wishlist.</em>
        </h1>
        <p>
          A place for the rituals you want to come back to. Saved in browser
          storage on this device for preview.
        </p>
      </div>
      {list.length ? (
        <>
          <div className="catalog-count">
            {list.length} saved {list.length === 1 ? 'ritual' : 'rituals'} ·
            Local preview list
          </div>
          <div className="product-grid wishlist-grid">
            {list.map(p => (
              <ProductCard
                product={p}
                key={p.id}
                previewOnly={!storeIds.has(p.id)}
              />
            ))}
          </div>
          <p className="sample-note">
            Saved items use local browser storage only. Pricing and packaging
            remain provisional until launch.
          </p>
        </>
      ) : (
        <EmptyState
          title="Something to look forward to."
          description="Tap the heart on a product to keep it here."
        />
      )}
    </main>
  );
}
