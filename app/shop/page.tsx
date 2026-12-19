import {Suspense} from 'react';
import {Catalog} from '@/components/zenvya/catalog';
import {Skeleton} from '@/components/ui/skeleton';
export const metadata={title:'The Collection'};
export default function Page(){return <Suspense fallback={<div className="wrap py-20"><Skeleton className="h-24 w-2/3"/><Skeleton className="h-96 mt-10"/></div>}><Catalog/></Suspense>}
