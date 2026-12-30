import Link from 'next/link';
import {UserRound} from 'lucide-react';

export const metadata = {title: 'Your Account'};

export default function Page() {
  return (
    <main className="wrap secondary-page page-reveal">
      <div className="account-panel glass-plum">
        <UserRound size={36} strokeWidth={1.2} aria-hidden="true" />
        <span className="eyebrow">YOUR ZENVYA WORLD</span>
        <h1>
          Care to come
          <br />
          <em>back to.</em>
        </h1>
        <p className="account-lead">
          Customer accounts will arrive alongside live checkout so you can view
          orders, save preferences, and follow deliveries.
        </p>
        <p className="draft-note">
          Prototype preview · This version has no sign-in, live orders, or
          tracking. Your sample bag and wishlist stay on this device only.
        </p>
        <div className="account-actions">
          <Link className="btn" href="/wishlist">
            Visit your wishlist
          </Link>
          <Link className="text-link" href="/shop">
            Explore the collection <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
