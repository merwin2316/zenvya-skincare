import { AdminCatalog } from '@/components/zenvya/admin-catalog';
import './admin.css';

export const metadata = { title: 'Catalog administration', robots: { index: false, follow: false } };
export default function Page() { return <AdminCatalog/>; }
