'use client';
import Link from 'next/link';
import {ShoppingBag,Minus,Plus,X} from 'lucide-react';
import {Sheet,SheetContent,SheetHeader,SheetTitle,SheetDescription} from '@/components/ui/sheet';
import {Empty,EmptyHeader,EmptyTitle,EmptyDescription,EmptyContent} from '@/components/ui/empty';
import {useStore} from './store-provider';
import {getProductImage,isEditorialPhoto} from './product-card';
import {money,calculateCart,type CartLine} from '@/lib/zenvya/catalog';

export {Header} from './header';
export {Footer,Newsletter} from './footer';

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
  const imgSrc = getProductImage(p);

  return (
    <div className="bag-line">
      <Link href={'/products/' + p.slug} onClick={() => store.setBagOpen(false)}>
        <img
          src={imgSrc}
          alt={p.name + ' concept'}
          className={isEditorialPhoto(imgSrc) ? 'is-editorial' : undefined}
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
      <SheetContent
        className="bag-sheet"
        onOpenAutoFocus={e => {
          e.preventDefault();
          const target = e.currentTarget as HTMLElement | null;
          target
            ?.querySelector<HTMLElement>('[data-slot="sheet-close"]')
            ?.focus();
        }}
      >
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
