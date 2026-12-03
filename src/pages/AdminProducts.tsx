import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { uploadToR2 } from '@/lib/storage'
import { getActiveSalePrice, toDatetimeLocal, toIsoTimestamp } from '@/lib/salePrice'
import { Plus, Trash2, Edit, X, Upload, Layers, GripVertical, Search, SlidersHorizontal } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'

interface Product {
  id: string
  name: string
  description: string | null
  price: number
  sale_price: number | null
  sale_starts_at: string | null
  sale_ends_at: string | null
  price_min: number | null
  price_max: number | null
  category: string
  subcategory: string | null
  image_url: string | null
  image_urls: string[] | null
  stock: number
  is_active: boolean
  is_preorder: boolean
  preorder_label: string | null
  preorder_available_date: string | null
}

interface Variant {
  id: string
  product_id: string
  variant_label: string
  size: string | null
  color: string | null
  price: number
  stock: number
  is_active: boolean
}

interface Category { id: string; name: string }
interface Subcategory { id: string; category_id: string; name: string }

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [subcategoryFilter, setSubcategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'hidden' | 'out' | 'low' | 'preorder'>('all')
  const [form, setForm] = useState({
    name: '', description: '', price: '', sale_price: '', sale_starts_at: '', sale_ends_at: '', price_min: '', price_max: '', category: '', subcategory: '', stock: '', image_urls: [] as string[], is_active: true, is_preorder: false, preorder_label: '', preorder_available_date: ''
  })

  // Variant management
  const [variantProductId, setVariantProductId] = useState<string | null>(null)
  const [variants, setVariants] = useState<Variant[]>([])
  const [variantForm, setVariantForm] = useState({ variant_label: '', size: '', color: '', price: '', stock: '0' })
  const [editVariantId, setEditVariantId] = useState<string | null>(null)

  const fetchProducts = async () => {
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false })
    if (error) throw error
    setProducts((data || []) as Product[])
  }

  const fetchTaxonomy = async () => {
    const [categoriesResult, subcategoriesResult] = await Promise.all([
      supabase.from('categories').select('id,name').order('display_order', { ascending: true }),
      supabase.from('subcategories').select('id,category_id,name').order('display_order', { ascending: true }),
    ])
    if (categoriesResult.error) throw categoriesResult.error
    if (subcategoriesResult.error) throw subcategoriesResult.error
    setCategories(categoriesResult.data || [])
    setSubcategories(subcategoriesResult.data || [])
  }

  const fetchVariants = async (productId: string) => {
    const { data, error } = await supabase.from('product_variants').select('*').eq('product_id', productId).order('price', { ascending: true })
    if (error) throw error
    setVariants((data || []) as Variant[])
  }

  useEffect(() => { fetchProducts(); fetchTaxonomy() }, [])

  const resetForm = () => {
    setForm({ name: '', description: '', price: '', sale_price: '', sale_starts_at: '', sale_ends_at: '', price_min: '', price_max: '', category: categories[0]?.name || '', subcategory: '', stock: '', image_urls: [], is_active: true, is_preorder: false, preorder_label: '', preorder_available_date: '' })
    setEditId(null)
    setShowForm(false)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploading(true)
    const uploaded: string[] = []
    for (const file of files) {
      const ext = file.name.split('.').pop()
      const path = `${Date.now()}-${Math.random().toString(36).slice(2,7)}.${ext}`
      try { uploaded.push((await uploadToR2('product-images', file, path)).publicUrl) }
      catch (error) { toast.error(error instanceof Error ? error.message : 'Upload failed'); continue }
    }
    setForm(prev => ({ ...prev, image_urls: [...prev.image_urls, ...uploaded] }))
    setUploading(false)
    if (uploaded.length) toast.success(`${uploaded.length} image(s) uploaded`)
    e.target.value = ''
  }

  const removeImage = (idx: number) => {
    setForm(prev => ({ ...prev, image_urls: prev.image_urls.filter((_, i) => i !== idx) }))
  }

  const moveImage = (idx: number, dir: -1 | 1) => {
    setForm(prev => {
      const arr = [...prev.image_urls]
      const j = idx + dir
      if (j < 0 || j >= arr.length) return prev
      ;[arr[idx], arr[j]] = [arr[j], arr[idx]]
      return { ...prev, image_urls: arr }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const originalPrice = Number(form.price)
    const salePrice = form.sale_price ? Number(form.sale_price) : null
    if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice <= 0 || salePrice >= originalPrice)) {
      toast.error('Sale Price must be greater than 0 and lower than the Original Price')
      return
    }
    if (form.sale_starts_at && form.sale_ends_at && new Date(form.sale_starts_at) >= new Date(form.sale_ends_at)) {
      toast.error('Sale end must be after sale start')
      return
    }
    if (form.is_preorder && !form.preorder_available_date) {
      toast.error('Add the expected availability date for preorder products')
      return
    }
    setLoading(true)
    const payload = {
      name: form.name, description: form.description || null,
      price: parseFloat(form.price), sale_price: form.sale_price ? parseFloat(form.sale_price) : null,
      sale_starts_at: toIsoTimestamp(form.sale_starts_at), sale_ends_at: toIsoTimestamp(form.sale_ends_at),
      price_min: form.price_min ? parseFloat(form.price_min) : null,
      price_max: form.price_max ? parseFloat(form.price_max) : null, category: form.category,
      subcategory: form.subcategory || null,
      stock: parseInt(form.stock) || 0,
      image_url: form.image_urls[0] || null,
      image_urls: form.image_urls,
      is_active: form.is_active, is_preorder: form.is_preorder, preorder_label: form.preorder_label || null,
      preorder_available_date: form.is_preorder ? form.preorder_available_date || null : null,
    }
    if (!payload.name.trim()) { setLoading(false); toast.error('Please enter a product name'); return }
    if (!payload.category) { setLoading(false); toast.error('Please choose a category'); return }
    if (!Number.isFinite(payload.price)) { setLoading(false); toast.error('Please enter a valid price'); return }
    try {
      const query = editId
        ? supabase.from('products').update(payload).eq('id', editId).select('*').single()
        : supabase.from('products').insert(payload).select('*').single()
      const { data: savedProduct, error } = await query
      if (error || !savedProduct) throw error || new Error('Product save failed')
      toast.success(editId ? 'Product updated!' : 'Product added!')
      if (editId) setProducts(prev => prev.map(product => product.id === editId ? savedProduct : product))
      else setProducts(prev => [savedProduct, ...prev])
      resetForm()
      await fetchProducts()
    } catch (error) {
      // Keep the form filled in so nothing typed is lost.
      toast.error(`Product not saved: ${error instanceof Error ? error.message : 'unknown error'}`, { duration: 10000 })
    } finally { setLoading(false) }
  }

  const handleEdit = (p: Product) => {
    const urls = (p.image_urls && p.image_urls.length) ? p.image_urls : (p.image_url ? [p.image_url] : [])
    setForm({
      name: p.name, description: p.description || '', price: String(p.price), sale_price: p.sale_price ? String(p.sale_price) : '',
      sale_starts_at: toDatetimeLocal(p.sale_starts_at), sale_ends_at: toDatetimeLocal(p.sale_ends_at),
      price_min: p.price_min ? String(p.price_min) : '', price_max: p.price_max ? String(p.price_max) : '',
      category: p.category, subcategory: p.subcategory || '',
      stock: String(p.stock), image_urls: urls,
      is_active: p.is_active, is_preorder: p.is_preorder, preorder_label: p.preorder_label || '',
      preorder_available_date: p.preorder_available_date ? String(p.preorder_available_date).slice(0, 10) : '',
    })
    setEditId(p.id); setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this product and its variants and reviews? Past orders are not affected.')) return
    try {
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) throw error
      toast.success('Product deleted')
      setProducts(prev => prev.filter(p => p.id !== id))
      fetchProducts()
    }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Product delete failed') }
  }

  // Variant handlers
  const openVariants = (productId: string) => {
    setVariantProductId(productId)
    fetchVariants(productId)
  }

  const resetVariantForm = () => {
    setVariantForm({ variant_label: '', size: '', color: '', price: '', stock: '0' })
    setEditVariantId(null)
  }

  const handleVariantSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!variantProductId) return
    const payload = {
      product_id: variantProductId,
      variant_label: variantForm.variant_label || `${variantForm.size || ''} ${variantForm.color || ''}`.trim(),
      size: variantForm.size || null, color: variantForm.color || null,
      price: parseFloat(variantForm.price) || 0, stock: parseInt(variantForm.stock) || 0,
    }
    try {
      const query = editVariantId
        ? supabase.from('product_variants').update(payload).eq('id', editVariantId)
        : supabase.from('product_variants').insert(payload)
      const { error } = await query
      if (error) throw error
      toast.success(editVariantId ? 'Variant updated!' : 'Variant added!')
    }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Variant save failed') }
    resetVariantForm()
    fetchVariants(variantProductId)
  }

  const handleDeleteVariant = async (id: string) => {
    if (!variantProductId) return
    try {
      const { error } = await supabase.from('product_variants').update({ is_active: false }).eq('id', id)
      if (error) throw error
      toast.success('Variant archived')
    }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Variant archive failed') }
    fetchVariants(variantProductId)
  }

  const variantProduct = products.find(p => p.id === variantProductId)

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products.filter(product => {
      const matchesSearch = !term || [product.name, product.description, product.category, product.subcategory]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(term))
      const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter
      const matchesSubcategory = subcategoryFilter === 'All' || product.subcategory === subcategoryFilter
      const matchesStatus = statusFilter === 'all'
        || (statusFilter === 'active' && product.is_active)
        || (statusFilter === 'hidden' && !product.is_active)
        || (statusFilter === 'out' && !product.is_preorder && product.stock <= 0)
        || (statusFilter === 'low' && !product.is_preorder && product.stock > 0 && product.stock <= 3)
        || (statusFilter === 'preorder' && product.is_preorder)
      return matchesSearch && matchesCategory && matchesSubcategory && matchesStatus
    })
  }, [products, search, categoryFilter, subcategoryFilter, statusFilter])

  const filterSubcategories = categoryFilter === 'All'
    ? subcategories
    : subcategories.filter(sub => categories.find(category => category.name === categoryFilter)?.id === sub.category_id)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">Products</h1>
        <Button onClick={() => { resetForm(); setShowForm(true) }} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-1" /> Add Product
        </Button>
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold">{editId ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={resetForm}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="text-sm font-medium block mb-1">Name</label><Input value={form.name} maxLength={150} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required /><p className="text-xs text-muted-foreground mt-1">Maximum 150 characters for Google product listings.</p></div>
              <div><label className="text-sm font-medium block mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium block mb-1">Original Price (KSh)</label><Input type="number" step="0.01" min="0" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} required /></div>
                <div><label className="text-sm font-medium block mb-1">Sale Price (KSh) <span className="text-muted-foreground text-xs">optional</span></label><Input type="number" step="0.01" min="0" value={form.sale_price} onChange={e => setForm(p => ({ ...p, sale_price: e.target.value }))} placeholder="e.g. 20" /></div>
                <div><label className="text-sm font-medium block mb-1">Stock</label><Input type="number" value={form.stock} onChange={e => setForm(p => ({ ...p, stock: e.target.value }))} required /></div>
              </div>
              <p className="text-xs text-muted-foreground -mt-2">Set Original Price to 39 and Sale Price to 20 to show “20” with “39” crossed out. Leave Sale Price blank for no sale.</p>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium block mb-1">Sale Starts <span className="text-muted-foreground text-xs">optional</span></label><Input type="datetime-local" value={form.sale_starts_at} onChange={e => setForm(p => ({ ...p, sale_starts_at: e.target.value }))} /></div>
                <div><label className="text-sm font-medium block mb-1">Sale Ends <span className="text-muted-foreground text-xs">optional</span></label><Input type="datetime-local" value={form.sale_ends_at} onChange={e => setForm(p => ({ ...p, sale_ends_at: e.target.value }))} /></div>
              </div>
              <p className="text-xs text-muted-foreground -mt-2">The sale activates and expires automatically using the configured dates. Leave both blank for an immediate sale with no expiry.</p>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium block mb-1">Min Price <span className="text-muted-foreground text-xs">optional</span></label><Input type="number" step="0.01" value={form.price_min} onChange={e => setForm(p => ({ ...p, price_min: e.target.value }))} placeholder="e.g. 500" /></div>
                <div><label className="text-sm font-medium block mb-1">Max Price <span className="text-muted-foreground text-xs">optional</span></label><Input type="number" step="0.01" value={form.price_max} onChange={e => setForm(p => ({ ...p, price_max: e.target.value }))} placeholder="e.g. 2000" /></div>
              </div>
              <p className="text-xs text-muted-foreground -mt-2">Set min & max to show a price range. Or add variants below for per-size/color pricing.</p>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium block mb-1">Category</label>
                  <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value, subcategory: '' }))} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="">- Select -</option>
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div><label className="text-sm font-medium block mb-1">Subcategory</label>
                  <select value={form.subcategory} onChange={e => setForm(p => ({ ...p, subcategory: e.target.value }))} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" disabled={!form.category}>
                    <option value="">- None -</option>
                    {subcategories.filter(s => {
                      const c = categories.find(c => c.name === form.category)
                      return c ? s.category_id === c.id : false
                    }).map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
              </div>
              <div><label className="text-sm font-medium block mb-1">Product Images <span className="text-muted-foreground text-xs">(first is primary)</span></label>
                {form.image_urls.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    {form.image_urls.map((url, i) => (
                      <div key={url + i} className="relative group">
                        <img src={url} alt="" className="w-full aspect-square object-cover rounded border border-border" />
                        {i === 0 && <span className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded">Primary</span>}
                        <div className="absolute inset-x-0 bottom-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex justify-between p-1">
                          <button type="button" onClick={() => moveImage(i, -1)} className="text-white text-xs px-1">◀</button>
                          <button type="button" onClick={() => removeImage(i)} className="text-white text-xs px-1"><Trash2 className="w-3 h-3" /></button>
                          <button type="button" onClick={() => moveImage(i, 1)} className="text-white text-xs px-1">▶</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <label className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-md cursor-pointer hover:bg-accent transition-colors text-sm">
                  <Upload className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Upload Image(s)'}
                  <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.is_active} onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))} id="active" />
                <label htmlFor="active" className="text-sm">Active (visible in shop)</label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.is_preorder} onChange={e => setForm(p => ({ ...p, is_preorder: e.target.checked }))} id="preorder" />
                <label htmlFor="preorder" className="text-sm">Pre-Order</label>
              </div>
              {form.is_preorder && (
                <div className="space-y-3">
                  <div><label className="text-sm font-medium block mb-1" htmlFor="preorder-label">Pre-Order Label</label><Input id="preorder-label" value={form.preorder_label} onChange={e => setForm(p => ({ ...p, preorder_label: e.target.value }))} placeholder="Made to order - 2 weeks" /></div>
                  <div>
                    <label className="text-sm font-medium block mb-1" htmlFor="preorder-available-date">Expected ship date</label>
                    <Input id="preorder-available-date" type="date" required value={form.preorder_available_date} onChange={e => setForm(p => ({ ...p, preorder_available_date: e.target.value }))} />
                    <p className="text-xs text-muted-foreground mt-1">Shown to customers and sent to Google for preorder listings.</p>
                  </div>
                </div>
              )}
              <Button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
                {loading ? 'Saving...' : editId ? 'Update Product' : 'Add Product'}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Variant Management Modal */}
      {variantProductId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold">Variants: {variantProduct?.name}</h2>
              <button onClick={() => { setVariantProductId(null); resetVariantForm() }}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>

            {/* Add variant form */}
            <form onSubmit={handleVariantSubmit} className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4 items-end">
              <div><label className="text-xs font-medium block mb-1">Size</label><Input value={variantForm.size} onChange={e => setVariantForm(p => ({ ...p, size: e.target.value }))} placeholder="e.g. S, M, L" /></div>
              <div><label className="text-xs font-medium block mb-1">Color</label><Input value={variantForm.color} onChange={e => setVariantForm(p => ({ ...p, color: e.target.value }))} placeholder="e.g. Red" /></div>
              <div><label className="text-xs font-medium block mb-1">Price (KSh)</label><Input type="number" value={variantForm.price} onChange={e => setVariantForm(p => ({ ...p, price: e.target.value }))} required /></div>
              <div><label className="text-xs font-medium block mb-1">Stock</label><Input type="number" value={variantForm.stock} onChange={e => setVariantForm(p => ({ ...p, stock: e.target.value }))} /></div>
              <Button type="submit" size="sm" className="h-10">{editVariantId ? 'Update' : 'Add'}</Button>
            </form>

            {/* Existing variants */}
            <div className="space-y-2">
              {variants.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No variants yet. Add sizes, colors, and prices above.</p>}
              {variants.map(v => (
                <div key={v.id} className="flex items-center justify-between bg-muted/50 rounded-lg p-3">
                  <div>
                    <span className="font-medium text-foreground text-sm">
                      {[v.size, v.color].filter(Boolean).join(' / ') || v.variant_label}
                    </span>
                    <span className="text-primary font-bold text-sm ml-3">KSh {v.price.toLocaleString()}</span>
                    <span className="text-muted-foreground text-xs ml-2">Stock: {v.stock}</span>
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => {
                      setVariantForm({ variant_label: v.variant_label, size: v.size || '', color: v.color || '', price: String(v.price), stock: String(v.stock) })
                      setEditVariantId(v.id)
                    }}><Edit className="w-3 h-3" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDeleteVariant(v.id)} className="text-destructive"><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <SlidersHorizontal className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold">Find products</h2>
          <span className="text-xs text-muted-foreground">Showing {filteredProducts.length} of {products.length}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search name, description, category…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setSubcategoryFilter('All') }} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option value="All">All categories</option>
            {categories.map(category => <option key={category.id} value={category.name}>{category.name}</option>)}
          </select>
          <select value={subcategoryFilter} onChange={e => setSubcategoryFilter(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option value="All">All subcategories</option>
            {filterSubcategories.map(subcategory => <option key={subcategory.id} value={subcategory.name}>{subcategory.name}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as typeof statusFilter)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option value="all">All statuses</option>
            <option value="active">Active / visible</option>
            <option value="hidden">Hidden</option>
            <option value="out">Out of stock</option>
            <option value="low">Low stock (1–3)</option>
            <option value="preorder">Pre-order</option>
          </select>
          {(search || categoryFilter !== 'All' || subcategoryFilter !== 'All' || statusFilter !== 'all') && (
            <Button type="button" variant="outline" onClick={() => { setSearch(''); setCategoryFilter('All'); setSubcategoryFilter('All'); setStatusFilter('all') }} className="h-10">Clear filters</Button>
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map(p => (
          <div key={p.id} className="bg-card border border-border rounded-lg overflow-hidden">
            {p.image_url ? (
              <img src={p.image_url} alt={p.name} className="w-full h-40 object-cover" />
            ) : (
              <div className="w-full h-40 bg-muted flex items-center justify-center text-muted-foreground text-sm">No image</div>
            )}
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground text-sm">{p.name}</h3>
                  {getActiveSalePrice(p) !== null ? (
                    <p className="text-sm">
                      <span className="text-primary font-bold mr-2">KSh {getActiveSalePrice(p)!.toLocaleString()}</span>
                      <span className="text-muted-foreground line-through">KSh {p.price.toLocaleString()}</span>
                    </p>
                  ) : (
                    <p className="text-primary font-bold text-sm">KSh {p.price.toLocaleString()}</p>
                  )}
                </div>
                <span className={`text-xs px-2 py-0.5 rounded ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {p.is_active ? 'Active' : 'Hidden'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{p.category}{p.subcategory ? ` · ${p.subcategory}` : ''} · Stock: {p.stock}</p>
              {p.sale_price && getActiveSalePrice(p) === null && (
                <p className="text-xs text-amber-700 mt-1">Sale scheduled or not active: KSh {p.sale_price.toLocaleString()}</p>
              )}
              <div className="flex gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => handleEdit(p)} className="flex-1">
                  <Edit className="w-3 h-3 mr-1" /> Edit
                </Button>
                <Button size="sm" variant="outline" onClick={() => openVariants(p.id)} title="Manage variants">
                  <Layers className="w-3 h-3" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleDelete(p.id)} className="text-destructive hover:text-destructive">
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        ))}
        {filteredProducts.length === 0 && (
          <div className="col-span-full text-center py-16 text-muted-foreground">
            {products.length === 0 ? 'No products yet. Click "Add Product" to get started.' : 'No products match the current search and filters.'}
          </div>
        )}
      </div>
    </div>
  )
}
