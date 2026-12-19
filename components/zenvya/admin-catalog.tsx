'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Archive, Check, ImagePlus, LogOut, Plus, Search, ShieldCheck, X } from 'lucide-react';
import { money } from '@/lib/zenvya/catalog';
import { draftProduct, productPayload, type AdminProduct, type CategoryOption, type ProductDraft } from '@/lib/zenvya/admin-model';
import { checkImagePreview, storedImageName, validateImageSelection } from '@/lib/zenvya/image-upload';

class AdminError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

async function readResponse<T>(response: Response): Promise<T> {
  const body: unknown = response.status === 204 ? null : await response.json().catch(() => null);
  const data = body && typeof body === 'object' ? body as { error?: unknown; errors?: unknown } : null;
  if (!response.ok) {
    const validation = data?.errors && typeof data.errors === 'object' ? Object.values(data.errors).flat().filter(value => typeof value === 'string').join(' ') : '';
    throw new AdminError((typeof data?.error === 'string' ? data.error : '') || validation || (response.status === 429
      ? 'Too many requests. Wait a minute and try again.'
      : response.status === 401 ? 'Please sign in to continue.' : 'The request could not be completed.'), response.status);
  }
  return body as T;
}

async function adminRequest<T>(path: string, method = 'GET', data?: unknown, signal?: AbortSignal): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (method !== 'GET') {
    // Fetch a token for the current identity, including immediately after login.
    const csrf = await readResponse<{ token: string }>(await fetch('/api/admin/auth/csrf', { cache: 'no-store', signal }));
    headers.set('X-CSRF-TOKEN', csrf.token);
    if (!(data instanceof FormData)) headers.set('Content-Type', 'application/json');
  }
  return readResponse<T>(await fetch('/api/admin/' + path, {
    method, headers, credentials: 'same-origin', cache: 'no-store', signal,
    body: method === 'GET' ? undefined : data instanceof FormData ? data : JSON.stringify(data ?? {}),
  }));
}

const newProduct = (categoryId: string): ProductDraft => ({
  name: '', slug: '', categoryId, image: '/images/hair-serum.webp', description: '',
  variants: [{ label: '', price: '', demoLimit: 10 }], ingredients: null,
  benefits: null, directions: null, precautions: null, sortOrder: 10,
});

export function AdminCatalog() {
  const router = useRouter();
  const [phase, setPhase] = useState<'checking' | 'signed-out' | 'signed-in'>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [account, setAccount] = useState('');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('active');
  const editor = useRef<HTMLDivElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => { setImageFailed(false); }, [imagePreview, draft?.image]);

  function report(cause: unknown) {
    setNotice('');
    setError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.');
    if (cause instanceof AdminError && cause.status === 401) {
      setPhase('signed-out'); setAccount(''); setProducts([]); setDraft(null);
    }
  }

  async function loadCatalog(signal?: AbortSignal) {
    const [items, options] = await Promise.all([
      adminRequest<AdminProduct[]>('products', 'GET', undefined, signal),
      adminRequest<CategoryOption[]>('categories', 'GET', undefined, signal),
    ]);
    if (!signal?.aborted) { setProducts(items); setCategories(options); }
  }

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const user = await adminRequest<{ email: string }>('auth/me', 'GET', undefined, controller.signal);
        if (controller.signal.aborted) return;
        setAccount(user.email); setPhase('signed-in');
        await loadCatalog(controller.signal);
      } catch (cause) {
        if (controller.signal.aborted) return;
        if (cause instanceof AdminError && cause.status === 401) setPhase('signed-out');
        else { report(cause); setPhase('signed-out'); }
      }
    })();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (draft && window.matchMedia('(max-width: 900px)').matches) editor.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [!!draft, draft?.id]);

  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const user = await adminRequest<{ email: string }>('auth/login', 'POST', { email, password });
      setAccount(user.email); setPhase('signed-in');
      await loadCatalog();
    } catch (cause) { report(cause); }
    finally { setPassword(''); setBusy(false); }
  }

  async function logout() {
    if (draft && !window.confirm('Discard the open editor and sign out?')) return;
    setBusy(true); setError('');
    try {
      await adminRequest('auth/logout', 'POST');
      setPhase('signed-out'); setAccount(''); setProducts([]); setCategories([]); setDraft(null); setNotice('You have signed out.');
    } catch (cause) { report(cause); }
    finally { setBusy(false); }
  }

  function edit(product?: AdminProduct) {
    if (draft && !window.confirm('Discard the open editor and continue?')) return;
    setError(''); setNotice('');
    setDraft(product ? draftProduct(product) : newProduct(categories[0]?.id || ''));
  }

  function updateDraft<K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) {
    setDraft(current => current ? { ...current, [key]: value } : null);
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || !draft || busy) return;
    setError(''); setNotice('');
    let preview = '';
    try {
      validateImageSelection(file);
      setBusy(true); setImageUploading(true);
      preview = URL.createObjectURL(file);
      await checkImagePreview(preview);
      setImagePreview(preview);
      const form = new FormData();
      form.append('file', file);
      const result = await adminRequest<{ image: string }>('images', 'POST', form);
      const prefix = '/images/uploads/';
      if (!result.image?.startsWith(prefix) || !storedImageName.test(result.image.slice(prefix.length)))
        throw new Error('The image upload returned an invalid result. Please try again.');
      updateDraft('image', result.image);
      setNotice('Image uploaded. Click Save product to show it in the shop.');
    } catch (cause) { report(cause); }
    finally {
      setImagePreview(''); setImageUploading(false); setBusy(false);
      if (preview) URL.revokeObjectURL(preview);
    }
  }

  function keepProduct(product: AdminProduct) {
    setProducts(current => [...current.filter(p => p.id !== product.id), product]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)));
    router.refresh();
  }

  async function save(event: FormEvent) {
    event.preventDefault(); if (!draft) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const saved = await adminRequest<AdminProduct>(draft.id ? `products/${encodeURIComponent(draft.id)}` : 'products', draft.id ? 'PUT' : 'POST', productPayload(draft));
      keepProduct(saved); setDraft(draftProduct(saved));
      setNotice('Product saved. Open the shop to review your changes.');
    } catch (cause) { report(cause); }
    finally { setBusy(false); }
  }

  async function toggleArchive(product: AdminProduct) {
    const action = product.isArchived ? 'Restore this product to the shop?' : 'Archive this product? It will be hidden from the shop, and you can restore it later.';
    if (!window.confirm(action)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const saved = await adminRequest<AdminProduct>(`products/${encodeURIComponent(product.id)}/visibility`, 'POST', { version: product.version, isArchived: !product.isArchived });
      keepProduct(saved);
      if (draft?.id === saved.id) setDraft(null);
      setNotice(saved.isArchived ? 'Product archived.' : 'Product restored to the shop.');
    } catch (cause) { report(cause); }
    finally { setBusy(false); }
  }

  const messages = <>{error && <div className="admin-message admin-error" role="alert">{error}</div>}{notice && <div className="admin-message admin-success" role="status"><Check size={17}/>{notice}</div>}</>;
  if (phase === 'checking') return <main className="wrap admin-page"><p role="status">Opening your workspace…</p></main>;
  if (phase === 'signed-out') return <main className="wrap admin-page"><div className="admin-login">
    <ShieldCheck size={30}/><span className="eyebrow">ZENVYA ADMINISTRATION</span>
    <h1>Your collection,<br/><em>considered.</em></h1><p>Sign in to manage your products and sample prices.</p>
    {messages}<form onSubmit={login}><fieldset disabled={busy}>
      <label>Email<input type="email" autoComplete="username" maxLength={254} required value={email} onChange={e => setEmail(e.target.value)}/></label>
      <label>Password<input type="password" autoComplete="current-password" maxLength={256} required value={password} onChange={e => setPassword(e.target.value)}/></label>
      <button className="btn" type="submit">{busy ? 'Signing in…' : 'Sign in'}</button>
    </fieldset></form><p className="admin-note">Administrator access only.</p>
  </div></main>;

  const visible = products.filter(p => (filter === 'all' || (filter === 'archived' ? p.isArchived : !p.isArchived)) && p.name.toLowerCase().includes(query.toLowerCase()));
  const savedImage = products.find(p => p.id === draft?.id)?.image || '/images/hair-serum.webp';
  const categoryName = (id: string) => categories.find(c => c.id === id)?.name || 'Collection';
  return <main className="wrap admin-page">
    <div className="admin-title"><div><span className="eyebrow">ZENVYA ADMINISTRATION</span><h1>Your <em>collection.</em></h1><p>{account}</p></div>
      <div className="admin-actions"><a className="text-link" href="/shop" target="_blank" rel="noopener noreferrer">View shop <ArrowUpRight size={16}/></a><button type="button" className="admin-secondary" disabled={busy} onClick={logout}><LogOut size={16}/>Sign out</button></div></div>
    <div className="admin-summary"><div><strong>{products.filter(p => !p.isArchived).length}</strong><span>Visible in shop</span></div><div><strong>{products.filter(p => p.isArchived).length}</strong><span>Archived</span></div><p>Sample collection · Orders and payments remain inactive.</p></div>
    {messages}
    <div className={'admin-workspace' + (draft ? ' has-editor' : '')}>
      <section className="admin-panel" aria-label="Products">
        <div className="admin-panel-head"><h2>Products</h2><button type="button" className="btn" disabled={busy || !categories.length} onClick={() => edit()}><Plus size={17}/>Add product</button></div>
        <div className="admin-toolbar"><label className="admin-search"><Search size={17}/><span className="sr-only">Search products</span><input placeholder="Search your collection" value={query} onChange={e => setQuery(e.target.value)}/></label><select aria-label="Product visibility" value={filter} onChange={e => setFilter(e.target.value)}><option value="active">In shop</option><option value="archived">Archived</option><option value="all">All products</option></select></div>
        <div className="admin-products">{visible.map(product => <article key={product.id} className="admin-product"><img src={product.image} alt="" width={60} height={80}/><div className="admin-product-copy"><span>{categoryName(product.categoryId)}{product.isArchived ? ' · Archived' : ''}</span><h3>{product.name}</h3><p>{product.variants.length} {product.variants.length === 1 ? 'size' : 'sizes'} · From {money(Math.min(...product.variants.map(v => v.pricePaise)))}</p></div><div className="admin-row-actions"><button type="button" className="admin-secondary" disabled={busy} onClick={() => edit(product)}>Edit</button><button type="button" className="admin-icon" disabled={busy} aria-label={`${product.isArchived ? 'Restore' : 'Archive'} ${product.name}`} title={product.isArchived ? 'Restore to shop' : 'Archive product'} onClick={() => toggleArchive(product)}>{product.isArchived ? <Plus size={18}/> : <Archive size={18}/>}</button></div></article>)}</div>
        {!visible.length && <p className="admin-empty">No products in this view.</p>}
        <button type="button" className="text-link admin-reload" disabled={busy} onClick={async () => { if (draft && !window.confirm('Discard the open editor and reload the collection?')) return; setBusy(true); setError(''); setNotice(''); setDraft(null); try { await loadCatalog(); } catch (cause) { report(cause); } finally { setBusy(false); } }}>Reload collection</button>
      </section>

      {draft && <div className="admin-panel admin-editor" ref={editor}>
        <div className="admin-panel-head"><div><span className="eyebrow">PRODUCT DETAILS</span><h2>{draft.id ? 'Edit your product' : 'Something new'}</h2></div><button className="admin-icon" type="button" aria-label="Close editor" disabled={busy} onClick={() => setDraft(null)}><X size={20}/></button></div>
        <form onSubmit={save}><fieldset disabled={busy}>
          <label>Product name<input required maxLength={200} value={draft.name} onChange={e => updateDraft('name', e.target.value)}/></label>
          <label>Product address<input required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="e.g. nourishing-hair-serum" value={draft.slug} onChange={e => updateDraft('slug', e.target.value)}/><small>Lowercase letters, numbers and hyphens. Changing this changes the product link.</small></label>
          <div className="admin-fields"><label>Category<select value={draft.categoryId} required onChange={e => updateDraft('categoryId', e.target.value)}>{categories.map(c => <option key={c.id} value={c.id}>{c.name} · {c.family}</option>)}</select></label><label>Display order<input type="number" min={0} max={10000} required value={draft.sortOrder} onChange={e => updateDraft('sortOrder', Number(e.target.value))}/></label></div>
          <section className="admin-image-section" aria-label="Product photo">
            <h3>Product photo</h3>
            <div className="admin-image-control" aria-busy={imageUploading}>
              <div className="admin-image-preview">{imageFailed
                ? <span>Preview unavailable</span>
                : <img src={imagePreview || draft.image} alt={`${draft.name || 'Product'} preview`} width={160} height={200} onError={() => setImageFailed(true)}/>}</div>
              <div className="admin-image-actions">
                <input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" hidden onChange={uploadImage}/>
                <button type="button" className="admin-secondary" aria-describedby="admin-image-help" onClick={() => imageInput.current?.click()}><ImagePlus size={17}/>{imageUploading ? 'Uploading…' : 'Choose photo'}</button>
                <p id="admin-image-help" className="admin-note">JPG, PNG or WebP · Up to 5 MB.<br/>Choose a photo, then save the product.</p>
                {draft.image !== savedImage && <button type="button" className="text-link" onClick={() => { updateDraft('image', savedImage); setNotice('Photo change undone.'); }}>Undo photo change</button>}
                {imageUploading && <p className="admin-note" role="status">Uploading your photo…</p>}
              </div>
            </div>
            <details className="admin-image-path"><summary>Use an existing image path</summary><label>Image path<input required maxLength={500} value={draft.image} onChange={e => updateDraft('image', e.target.value)}/><small>For an image already on this website. Uploading fills this in automatically.</small></label></details>
          </section>
          <label>Description<textarea required maxLength={2000} rows={4} value={draft.description} onChange={e => updateDraft('description', e.target.value)}/></label>
          <div className="admin-sizes-head"><h3>Sizes & sample prices</h3><button className="text-link" type="button" disabled={draft.variants.length >= 20} onClick={() => updateDraft('variants', [...draft.variants, { label: '', price: '', demoLimit: 10 }])}><Plus size={15}/>Add size</button></div>
          {draft.variants.map((variant, index) => <div className="admin-size" key={variant.id || `new-${index}`}>
            <label>Size<input required maxLength={60} placeholder="30 ml" value={variant.label} onChange={e => updateDraft('variants', draft.variants.map((v, i) => i === index ? { ...v, label: e.target.value } : v))}/></label>
            <label>Price (₹)<input required type="text" inputMode="decimal" placeholder="649.00" value={variant.price} onChange={e => updateDraft('variants', draft.variants.map((v, i) => i === index ? { ...v, price: e.target.value } : v))}/></label>
            <label>Bag limit<input required type="number" min={1} max={99} value={variant.demoLimit} onChange={e => updateDraft('variants', draft.variants.map((v, i) => i === index ? { ...v, demoLimit: Number(e.target.value) } : v))}/></label>
            <button type="button" className="admin-icon" disabled={draft.variants.length === 1} aria-label={`Remove size ${index + 1}`} onClick={() => updateDraft('variants', draft.variants.filter((_, i) => i !== index))}><X size={16}/></button>
          </div>)}
          <p className="admin-note">Bag limits are for the preview. They do not represent stock.</p>
          <details className="admin-facts"><summary>Ingredients, benefits & care information</summary>{(['ingredients', 'benefits', 'directions', 'precautions'] as const).map(key => <label key={key}>{key === 'directions' ? 'How to use' : key[0].toUpperCase() + key.slice(1)}<textarea maxLength={4000} rows={3} value={draft[key] || ''} onChange={e => updateDraft(key, e.target.value || null)}/></label>)}<p className="admin-note">Leave unconfirmed details blank. Enter only information you have approved.</p></details>
          <div className="admin-save"><button className="btn" type="submit">{imageUploading ? 'Uploading photo…' : busy ? 'Saving…' : 'Save product'}</button><button className="admin-secondary" type="button" onClick={() => setDraft(null)}>Close editor</button></div>
        </fieldset></form>
      </div>}
    </div>
  </main>;
}
