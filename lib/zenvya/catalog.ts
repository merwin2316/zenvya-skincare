// Preview fixtures. No record in this catalog is approved for sale.
// Used only when ZENVYA_API_URL is unset. API mode never falls back to these fixtures.
export type Variant={id:string;label:string;pricePaise:number;demoLimit:number};
export type Product={id:string;slug:string;name:string;category:string;family:'Haircare'|'Skincare';image:string;description:string;variants:Variant[];isSample:true;ingredients:string|null;benefits:string|null;directions:string|null;precautions:string|null;reviews:never[]};
const variant=(id:string,label:string,rupees:number):Variant=>({id,label,pricePaise:rupees*100,demoLimit:10});
const facts={isSample:true as const,ingredients:null,benefits:null,directions:null,precautions:null,reviews:[] as never[]};
export const sampleProducts:Product[]=[
 {id:'serum',slug:'hair-serum',name:'The Hair Serum',category:'Hair Serum',family:'Haircare',image:'/images/hair-serum.webp',description:'A considered addition to your haircare shelf. Explore the first ZENVYA hair serum concept, part of our everyday care collection.',variants:[variant('serum-30','30 ml',649),variant('serum-50','50 ml',949)],...facts},
 {id:'shampoo',slug:'shampoo',name:'The Shampoo',category:'Shampoo',family:'Haircare',image:'/images/shampoo.webp',description:'Make space for your wash-day ritual. Meet the ZENVYA shampoo concept, designed as part of a thoughtful haircare collection.',variants:[variant('shampoo-200','200 ml',499),variant('shampoo-400','400 ml',849)],...facts},
 {id:'oil',slug:'hair-oil',name:'The Hair Oil',category:'Hair Oil',family:'Haircare',image:'/images/hair-oil.webp',description:'A moment to slow down. Discover the ZENVYA hair oil concept and imagine a little more time for your personal care ritual.',variants:[variant('oil-100','100 ml',599)],...facts},
 {id:'balm',slug:'lip-balm',name:'The Lip Balm',category:'Lip Balm',family:'Skincare',image:'/images/lip-balm.webp',description:'A small place in your everyday essentials. Discover the ZENVYA lip balm concept, a compact companion for your personal care shelf.',variants:[variant('balm-10','10 g',249)],...facts},
 {id:'ubtan',slug:'ubtan',name:'The Ubtan',category:'Ubtan',family:'Skincare',image:'/images/ubtan.webp',description:'A familiar ritual, reimagined in the world of ZENVYA. Explore our ubtan concept, part of the first skincare collection.',variants:[variant('ubtan-100','100 g',399)],...facts}
];
export const money=(paise:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:paise%100?2:0}).format(paise/100);
export const getProduct=(catalog:Product[],id:string)=>catalog.find(p=>p.id===id||p.slug===id);
export type CartLine={productId:string;variantId:string;quantity:number};

export function sanitizeCart(value:unknown,catalog:Product[]):CartLine[]{
 if(!Array.isArray(value))return [];
 const merged=new Map<string,CartLine>();
 for(const line of value){
  if(!line||typeof line!=='object')continue;
  const p=getProduct(catalog,line.productId);
  const v=p?.variants.find(v=>v.id===line.variantId);
  if(!p||!v||!Number.isSafeInteger(line.quantity)||line.quantity<1)continue;
  const key=p.id+':'+v.id;
  merged.set(key,{productId:p.id,variantId:v.id,quantity:Math.min(v.demoLimit,Math.min(v.demoLimit,line.quantity)+(merged.get(key)?.quantity||0))});
 }
 return [...merged.values()];
}

export function calculateCart(lines:CartLine[],catalog:Product[],coupon=''){
 const subtotal=sanitizeCart(lines,catalog).reduce((sum,line)=>sum+getProduct(catalog,line.productId)!.variants.find(v=>v.id===line.variantId)!.pricePaise*line.quantity,0);
 const discount=coupon==='ZENVYA10'?Math.round(subtotal*.1):0;
 const shipping=subtotal===0||subtotal-discount>=99900?0:7900;
 return{subtotal,discount,shipping,total:subtotal-discount+shipping};
}
export const journals=[
 {slug:'a-moment-for-yourself',tag:'THE ART OF SLOWING DOWN',title:'A little ritual. A little room for you.',summary:'Finding small moments of intention in an ordinary day.',paragraphs:['Self-care can begin with a pause. Put your phone away, clear a little space, and give one everyday task your full attention.','There is no perfect length for a ritual. It might be a quiet morning, a favourite playlist, or an unhurried moment at the end of the day. Make room for something that feels like you.','At ZENVYA, beauty and balance belong together. We are building a collection around that simple idea.']},
 {slug:'your-beauty-shelf',tag:'EVERYDAY INSPIRATION',title:'Make space for your everyday essentials.',summary:'A thoughtful approach to the things you reach for.',paragraphs:['Start with the products you already use. Group them by the part of your day they belong to, and keep their labels easy to read.','A simple tray can bring a sense of order to your shelf. Keep care instructions and expiry information with each product, and use the storage guidance printed on its label.','Your shelf does not have to look like anyone else’s. Let it reflect your routines, your space, and the things you enjoy.']},
 {slug:'the-zenvya-palette',tag:'BEHIND THE BRAND',title:'Emerald, ivory, and a touch of gold.',summary:'The colours that bring the world of ZENVYA to life.',paragraphs:['Deep emerald is the heart of our visual identity. Paired with warm ivory, it creates a quiet backdrop for the small details of everyday care.','Champagne gold echoes the botanical lines in the ZENVYA emblem. It adds warmth while letting the green remain the focus.','Our first campaign concepts explore that balance through sunlight, natural textures, and simple compositions. The packaging shown is illustrative; final artwork will be shared when it is ready.']}
];
