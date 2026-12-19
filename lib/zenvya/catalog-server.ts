import { cache } from 'react';
import { loadCatalog } from './catalog-api';

// Server-only entry point. React cache shares the catalog within one render,
// including layout, homepage, product metadata and product structured data.
// Never import this module into a client component.
export const getCatalog = cache(() => loadCatalog(process.env.ZENVYA_API_URL));
