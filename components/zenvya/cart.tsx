'use client';
import Link from 'next/link';
import {useState} from 'react';
import {toast} from 'sonner';
import {LockKeyhole} from 'lucide-react';
import {useStore} from './store-provider';
import {BagLine,EmptyState} from './chrome';
import {calculateCart,money} from '@/lib/zenvya/catalog';

export function Cart({checkout = false}: {checkout?: boolean}) {
  const store = useStore();
  const [couponInput, setCouponInput] = useState(store.coupon);
  const [couponError, setCouponError] = useState('');
  const {coupon, setCoupon} = store;
  const totals = calculateCart(store.cart, store.products, coupon);

  return (
    <main className="wrap page-reveal">
      <div className="page-intro">
        <span className="eyebrow">
          {checkout ? 'CHECKOUT PREVIEW' : 'YOUR EVERYDAY ESSENTIALS'}
        </span>
        <h1>
          {checkout ? (
            <>
              A moment before <em>checkout.</em>
            </>
          ) : (
            <>
              Your beauty <em>bag.</em>
            </>
          )}
        </h1>
        <p>
          {checkout
            ? 'Explore the order summary. Real checkout will open when the collection is ready.'
            : 'Your sample selections, saved on this device.'}
        </p>
      </div>

      {store.cart.length ? (
        <div className="cart-layout">
          <div>
            {store.cart.map(l => (
              <BagLine key={l.variantId} line={l} />
            ))}
            {checkout ? (
              <section className="checkout-panel">
                <LockKeyhole size={24} />
                <h2 className="mt-5">Good things take care.</h2>
                <p className="mt-5">
                  This is a shopping preview. We aren’t collecting addresses,
                  accepting payments, or creating orders.
                </p>
                <div className="payment-options">
                  <span>UPI · Planned</span>
                  <span>Cards · Planned</span>
                  <span>Razorpay · Planned</span>
                </div>
                <p className="text-sm">
                  Guest checkout and customer accounts will be connected in the
                  next development stages.
                </p>
                <Link href="/shop" className="text-link mt-6">
                  Return to the collection
                </Link>
              </section>
            ) : (
              <Link href="/shop" className="text-link mt-8">
                Continue exploring
              </Link>
            )}
          </div>

          <aside className="cart-summary">
            <h2>Order summary</h2>
            <div className="summary-row">
              <span>Sample subtotal</span>
              <span>{money(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="summary-row">
                <span>Sample discount · 10%</span>
                <span>− {money(totals.discount)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Sample delivery</span>
              <span>{totals.shipping ? money(totals.shipping) : '₹0'}</span>
            </div>
            <div className="summary-row total">
              <span>Sample total</span>
              <span>{money(totals.total)}</span>
            </div>
            <form
              className="coupon"
              onSubmit={e => {
                e.preventDefault();
                if (couponInput.trim().toUpperCase() === 'ZENVYA10') {
                  setCoupon('ZENVYA10');
                  setCouponError('');
                  toast.success('Sample discount applied');
                } else {
                  setCouponError('Try the demo code ZENVYA10.');
                  setCoupon('');
                }
              }}
            >
              <label className="sr-only" htmlFor="coupon">
                Sample discount code
              </label>
              <input
                id="coupon"
                placeholder="Sample discount code"
                value={couponInput}
                onChange={e => setCouponInput(e.target.value)}
              />
              <button type="submit">Apply</button>
            </form>
            {couponError && (
              <p role="alert" className="text-sm text-[#f29cb8]">
                {couponError}
              </p>
            )}
            <p className="sample-note">
              Try ZENVYA10 for a sample 10% discount.
            </p>
            <p className="sample-note">
              Demo delivery: ₹79, or ₹0 above ₹999 after discounts. These are
              illustrative rules, not confirmed shipping terms. Taxes are not
              calculated in this prototype.
            </p>
            {checkout ? (
              <button className="btn" disabled>
                Payments are not active
              </button>
            ) : (
              <Link className="btn" href="/checkout">
                Preview checkout
              </Link>
            )}
            <p className="sample-note">No purchase or payment will be made.</p>
          </aside>
        </div>
      ) : (
        <EmptyState
          title="Your next ritual is waiting."
          description="Explore the collection and add a little care to your bag."
        />
      )}
    </main>
  );
}
