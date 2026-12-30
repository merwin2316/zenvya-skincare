'use client';
import Link from 'next/link';
import {useState} from 'react';
import {BrandLogo} from './brand-logo';

const isDev = process.env.NODE_ENV !== 'production';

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
              name="email"
              type="email"
              autoComplete="email"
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
            <Link
              href="/"
              aria-label="ZENVYA home"
              className="footer-brand-link"
            >
              <BrandLogo variant="footer" />
            </Link>
            <p>
              Small-batch Indian botanical skincare and haircare rituals
              composed for quiet, unhurried care.
            </p>
          </div>
          <div className="footer-column">
            <h3>SHOP</h3>
            <Link href="/shop">All Formulations</Link>
            <Link href="/#rituals">Daily Rituals</Link>
            <Link href="/products/lip-balm">Tinted Lip Balm</Link>
            <Link href="/shop?collection=Haircare">Haircare</Link>
            <Link href="/shop?collection=Skincare">Skincare</Link>
            <Link href="/wishlist">Wishlist</Link>
          </div>
          <div className="footer-column">
            <h3>HOUSE</h3>
            <Link href="/our-story">Our Story</Link>
            <Link href="/#botanicals">Botanical Dossier</Link>
            <Link href="/journal">The Journal</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/account">Account</Link>
            <Link href="/policies/shipping">Shipping & Returns</Link>
            <Link href="/policies/privacy">Privacy & Terms</Link>
          </div>
          <div className="footer-newsletter">
            <h3>DISPATCHES</h3>
            <p>Seasonal formulation notes and launch openings.</p>
            <label
              htmlFor="footer-newsletter-email"
              className="footer-newsletter-label"
            >
              Join the preview list
            </label>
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
              <input
                id="footer-newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                aria-label="Join the preview list"
                placeholder="you@example.com"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <button type="submit">Send</button>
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
