'use client';
import {createContext,useContext,useState,useEffect,useCallback,useRef,useMemo,type ReactNode} from 'react';
import {flushSync} from 'react-dom';
import {toast} from 'sonner';
import {Toaster} from '@/components/ui/sonner';
import {getProduct,sanitizeCart,calculateCart,type CartLine,type Product} from '@/lib/zenvya/catalog';
type Store={products:Product[];available:boolean;getProduct:(id:string)=>Product|undefined;cart:CartLine[];wishlist:string[];coupon:string;setCoupon:(v:string)=>void;ready:boolean;bagOpen:boolean;setBagOpen:(v:boolean)=>void;add:(productId:string,variantId?:string,quantity?:number)=>void;update:(variantId:string,quantity:number)=>void;remove:(variantId:string)=>void;toggleWish:(id:string)=>void;count:number};
const Context=createContext<Store|null>(null);
export function StoreProvider({children,products,available}:{children:ReactNode;products:Product[];available:boolean}){
 const findProduct=useCallback((id:string)=>getProduct(products,id),[products]);
 const [savedCart,setCart]=useState<CartLine[]>([]),[savedWishlist,setWishlist]=useState<string[]>([]),[coupon,setCoupon]=useState(''),[hydrated,setReady]=useState(false),[bagOpen,setBagOpen]=useState(false);const storageWarning=useRef(false);
 const cart=useMemo(()=>sanitizeCart(savedCart,products),[savedCart,products]);
 const wishlist=useMemo(()=>savedWishlist.filter(id=>findProduct(id)),[savedWishlist,findProduct]);
 const ready=hydrated&&available;
 useEffect(()=>{if(!available)return;try{const saved=JSON.parse(localStorage.getItem('zenvya.preview.v1')||'{}');setCart(sanitizeCart(saved?.cart,products));setCoupon(saved?.coupon==='ZENVYA10'?'ZENVYA10':'');setWishlist(Array.isArray(saved?.wishlist)?saved.wishlist.filter((id:unknown)=>typeof id==='string'&&findProduct(id)):[]);}catch{/* Invalid or unavailable storage starts with an empty local bag. */}setReady(true);},[products,available,findProduct]);
 useEffect(()=>{if(ready){try{localStorage.setItem('zenvya.preview.v1',JSON.stringify({cart,wishlist,coupon}));}catch{if(!storageWarning.current){storageWarning.current=true;toast.info('Your browser cannot save this bag. It will last for this visit only.');}}}},[cart,wishlist,coupon,ready]);
 const add=useCallback((productId:string,variantId?:string,quantity=1)=>{if(!ready)return;const p=findProduct(productId),v=p?.variants.find(v=>v.id===(variantId||p.variants[0].id));if(!p||!v||!Number.isInteger(quantity)||quantity<1)throw Error('Choose a valid product and quantity.');setCart(current=>{const previous=current.find(l=>l.variantId===v.id);return sanitizeCart([...current.filter(l=>l.variantId!==v.id),{productId:p.id,variantId:v.id,quantity:Math.min(v.demoLimit,(previous?.quantity||0)+quantity)}],products);});setBagOpen(true);toast.success(`${p.name} added to your sample bag`);},[findProduct,products,ready]);
 const update=useCallback((variantId:string,quantity:number)=>{if(!ready||!Number.isInteger(quantity)||quantity<1)return;setCart(c=>sanitizeCart(c.map(l=>l.variantId===variantId?{...l,quantity}:l),products));},[products,ready]);
 const remove=useCallback((variantId:string)=>{setCart(c=>c.filter(l=>l.variantId!==variantId));toast('Removed from your bag');},[]);
 const toggleWish=useCallback((id:string)=>{if(!ready||!findProduct(id))return;setWishlist(w=>w.includes(id)?w.filter(x=>x!==id):[...w,id]);},[findProduct,ready]);
 const state=useRef({cart,wishlist,coupon});state.current={cart,wishlist,coupon};
 useEffect(()=>{if(!ready)return;const context=(document as Document & {modelContext?:{registerTool:(tool:unknown,options:{signal:AbortSignal})=>unknown}}).modelContext;if(!context?.registerTool)return;const life=new AbortController();const register=(tool:unknown)=>{try{Promise.resolve(context.registerTool(tool,{signal:life.signal})).catch(()=>{});}catch{}};
 register({name:'read_zenvya_sample_catalog',description:'Read the ZENVYA sample catalog. Prices and variants are unapproved demonstration data; nothing is for sale.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute:()=>({products})});
 register({name:'read_zenvya_sample_bag',description:'Read this browser’s sample bag and illustrative totals.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute:()=>({cart:state.current.cart,...calculateCart(state.current.cart,products,state.current.coupon),isSample:true})});
 register({name:'add_to_zenvya_sample_bag',description:'Add a valid sample variant to this browser’s bag and open the bag. No order is created and no payment occurs.',inputSchema:{type:'object',properties:{productId:{type:'string'},variantId:{type:'string'},quantity:{type:'integer',minimum:1,maximum:10}},required:['productId','variantId','quantity'],additionalProperties:false},annotations:{readOnlyHint:false},execute:(input:unknown)=>{const a=input as {productId:string;variantId:string;quantity:number};const p=findProduct(a?.productId);if(!p?.variants.some(v=>v.id===a.variantId)||!Number.isInteger(a.quantity)||a.quantity<1||a.quantity>10)throw Error('Invalid sample product, variant, or quantity');flushSync(()=>add(a.productId,a.variantId,a.quantity));return {cart:state.current.cart,isSample:true};}});
 return()=>life.abort();},[add,findProduct,products,ready]);
 return <Context.Provider value={{products,available,getProduct:findProduct,cart,wishlist,coupon,setCoupon,ready,bagOpen,setBagOpen,add,update,remove,toggleWish,count:cart.reduce((s,l)=>s+l.quantity,0)}}>{children}<Toaster position="bottom-center" theme="light" richColors closeButton/></Context.Provider>
}
export function useStore(){const s=useContext(Context);if(!s)throw Error('StoreProvider required');return s;}
