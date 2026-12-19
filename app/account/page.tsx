import Link from 'next/link';
import {UserRound} from 'lucide-react';
export const metadata={title:'Your Account'};
export default function Page(){return <main className="account-empty page-reveal"><UserRound size={38} strokeWidth={1}/><span className="eyebrow">YOUR ZENVYA WORLD</span><h1>Care to come<br/><em>back to.</em></h1><p>Customer accounts will arrive with checkout. You’ll be able to view your orders, save your details, and follow each delivery.</p><p className="draft-note">This first preview has no customer sign-in, real orders, or tracking. Your sample bag and wishlist are saved on this device.</p><Link className="btn" href="/wishlist">Visit your wishlist</Link><Link className="text-link ml-6" href="/shop">Explore the collection</Link></main>}
