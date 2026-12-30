import Link from 'next/link';
import {notFound} from 'next/navigation';

const policies: Record<string, {title: string; paragraphs: string[]}> = {
  privacy: {
    title: 'Privacy notice',
    paragraphs: [
      'This storefront is a private prototype. Its shopping bag and wishlist use browser storage on your device. Clearing your browser’s site data removes these selections.',
      'The newsletter and contact forms are demonstrations. Their contents are not saved by this application or sent to ZENVYA. There is no customer authentication, order database, payment processing, or marketing analytics connected in this version.',
      'Access to this private preview is managed by the hosting platform, which may handle sign-in and operational data under its own policies.',
      'Before public launch, ZENVYA must publish a reviewed privacy policy with its legal business identity, contact information, data practices, retention periods, service providers, and applicable rights.',
    ],
  },
  terms: {
    title: 'Terms & conditions',
    paragraphs: [
      'This website is available for evaluation of the ZENVYA shopping experience. All product prices, variants, packaging, coupon values, and delivery charges are clearly marked demonstration data.',
      'Adding an item to the sample bag or viewing checkout does not place an order, create a purchase contract, reserve inventory, or make a payment.',
      'The official terms of sale will be published before launch, including the legal seller identity, pricing and tax terms, accepted payment methods, cancellation process, support contact details, and dispute process.',
    ],
  },
  shipping: {
    title: 'Shipping policy',
    paragraphs: [
      'No shipping is offered during this prototype. The shopping bag uses a sample delivery calculation of ₹79, waived when the discounted merchandise subtotal is at least ₹999. This is not a confirmed delivery offer.',
      'Delivery coverage, dispatch estimates, carriers, handling charges, address rules, and tracking procedures are awaiting confirmation.',
      'The final shipping policy and delivery estimate will be available before customers can place real orders.',
    ],
  },
  returns: {
    title: 'Returns & refunds',
    paragraphs: [
      'There are no real orders or charges in this preview, so no returns or refunds can be initiated here.',
      'ZENVYA’s return eligibility, product condition requirements, time limits, cancellation rules, support process, and refund timing are awaiting confirmation.',
      'The approved policy will be displayed before checkout is activated. No specific return entitlement or exclusion is asserted in this draft.',
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(policies).map(slug => ({slug}));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{slug: string}>;
}) {
  return {title: policies[(await params).slug]?.title || 'Policy'};
}

export default async function Page({
  params,
}: {
  params: Promise<{slug: string}>;
}) {
  const p = policies[(await params).slug];
  if (!p) notFound();

  return (
    <main className="reading-page page-reveal">
      <span className="eyebrow">HERE TO HELP</span>
      <h1>{p.title}</h1>
      <p className="draft-note">
        Preview notice · Final business policies are pending approval.
      </p>
      {p.paragraphs.map(t => (
        <p key={t}>{t}</p>
      ))}
      <div className="reading-actions">
        <Link href="/contact" className="text-link">
          Contact information <span aria-hidden="true">→</span>
        </Link>
        <Link href="/shop" className="text-link">
          Explore the collection <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
