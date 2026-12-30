'use client';
import {useMemo,useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {Search,SlidersHorizontal} from 'lucide-react';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {Slider} from '@/components/ui/slider';
import {ProductCard} from './product-card';
import {EmptyState} from './chrome';
import {useStore} from './store-provider';
import {filterCatalogProducts,withCatalogPreviews} from './product-slugs';
import {money} from '@/lib/zenvya/catalog';

export function Catalog() {
  const params = useSearchParams();
  return <CatalogView key={params.toString()} />;
}

function CatalogView() {
  const {products} = useStore();
  const storeIds = new Set(products.map(p => p.id));
  const catalog = useMemo(() => withCatalogPreviews(products), [products]);
  const categories = [...new Set(catalog.map(p => p.category))];
  const priceCeiling = Math.max(
    1000,
    Math.ceil(
      Math.max(0, ...catalog.map(p => p.variants[0].pricePaise)) / 10000,
    ) * 100,
  );
  const params = useSearchParams();
  const [category, setCategory] = useState(params.get('category') || 'All');
  const [family, setFamily] = useState(params.get('collection') || '');
  const [query, setQuery] = useState(params.get('q') || '');
  const [sort, setSort] = useState('featured');
  const [selectedPrice, setPrice] = useState<number | null>(null);
  const [limit, setLimit] = useState(6);
  const price =
    selectedPrice === null ? priceCeiling : Math.min(selectedPrice, priceCeiling);

  const filtered = useMemo(
    () =>
      filterCatalogProducts(catalog, {
        category,
        family,
        query,
        maxPriceRupees: price,
        sort,
      }),
    [catalog, category, family, query, sort, price],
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
        <div className="filter-tabs" aria-label="Filter by product category">
          {['All', ...categories].map(c => (
            <button
              key={c}
              className={category === c ? 'active' : ''}
              aria-pressed={category === c}
              onClick={() => {
                setCategory(c);
                setFamily('');
                setLimit(6);
              }}
            >
              {c === 'All' ? 'All products' : c}
            </button>
          ))}
        </div>
        <div className="catalog-tools">
          <label className="catalog-search">
            <Search size={17} />
            <span className="sr-only">Search products</span>
            <input
              placeholder="Find your ritual"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </label>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger
              aria-label="Sort products"
              className="rounded-full border border-[#ebc6d2]/28 bg-[#221220]/75 px-4 text-[#faf2f5] shadow-none backdrop-blur-md"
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

      <div className="filter-panel">
        <SlidersHorizontal size={16} />
        <span>Sample price up to {money(price * 100)}</span>
        <div>
          <Slider
            min={0}
            max={priceCeiling}
            step={50}
            value={[price]}
            onValueChange={v => setPrice(v[0])}
            aria-label="Maximum sample price"
          />
        </div>
      </div>

      <div className="catalog-count" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'ritual' : 'rituals'} to
        discover{family ? ' · ' + family : ''}
      </div>

      {filtered.length ? (
        <>
          <div className="product-grid catalog-grid">
            {filtered.slice(0, limit).map(p => (
              <ProductCard
                product={p}
                key={p.id}
                previewOnly={!storeIds.has(p.id)}
              />
            ))}
          </div>
          {filtered.length > limit && (
            <button
              className="btn outline mt-10"
              onClick={() => setLimit(l => l + 6)}
            >
              Discover more
            </button>
          )}
          <p className="sample-note mb-20">
            All displayed prices, sizes, and packaging are samples. Final
            ingredients and product information will be confirmed before launch.
          </p>
        </>
      ) : (
        <div className="empty-state">
          <h2>No rituals found.</h2>
          <p>Try a different category, price, or search.</p>
          <button
            className="btn"
            onClick={() => {
              setCategory('All');
              setFamily('');
              setQuery('');
              setPrice(null);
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
    <main className="wrap page-reveal">
      <div className="page-intro">
        <span className="eyebrow">SAVED JUST FOR YOU</span>
        <h1>
          Your little <em>wishlist.</em>
        </h1>
        <p>
          A place for the rituals you want to come back to. Saved on this
          device.
        </p>
      </div>
      {list.length ? (
        <div className="product-grid mb-24">
          {list.map(p => (
            <ProductCard
              product={p}
              key={p.id}
              previewOnly={!storeIds.has(p.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Something to look forward to."
          description="Tap the heart on a product to keep it here."
        />
      )}
    </main>
  );
}
