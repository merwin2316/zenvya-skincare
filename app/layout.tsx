import type { Metadata } from 'next';
import './globals.css';
import {getCatalog} from '@/lib/zenvya/catalog-server';
import {CatalogUnavailable} from '@/components/zenvya/catalog-unavailable';
export const dynamic='force-dynamic';
import {StoreProvider} from '@/components/zenvya/store-provider';
import {Header,Footer,BagDrawer} from '@/components/zenvya/chrome';
export const metadata:Metadata={title:{default:'ZENVYA — Where Beauty Meets Balance',template:'%s | ZENVYA'},description:'Discover the ZENVYA skincare and haircare collection. Thoughtful beauty rituals inspired by nature. A private storefront preview with sample products.',robots:{index:false,follow:false},icons:{icon:'/favicon.svg',shortcut:'/favicon.svg'}};
export default async function RootLayout({children}:{children:React.ReactNode}){const catalog=await getCatalog();return <html lang="en-IN"><body><div className="ambient-canvas" aria-hidden="true"/><a className="skip-link" href="#main-content">Skip to content</a><StoreProvider products={catalog.products} available={catalog.available}><Header/><div id="main-content">{catalog.available?children:<CatalogUnavailable/>}</div><Footer/><BagDrawer/></StoreProvider></body></html>}
