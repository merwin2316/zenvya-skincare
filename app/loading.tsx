import {Skeleton} from '@/components/ui/skeleton';
export default function Loading(){return <div className="wrap py-20" role="status" aria-label="Loading ZENVYA"><Skeleton className="h-20 w-3/5 mb-10"/><div className="product-grid">{[1,2,3,4].map(n=><Skeleton key={n} className="h-96"/>)}</div></div>}
