import { createClient } from 'npm:@supabase/supabase-js@2'
import { AwsClient } from 'npm:aws4fetch@1.0.20'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!.replace(/\/$/, '')
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })
const corsHeaders = {
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Content-Type': 'application/json',
}
const headersFor = (req: Request) => ({ ...corsHeaders, 'Access-Control-Allow-Origin': req.headers.get('origin') || 'https://ushangachronicles.com', 'Access-Control-Allow-Credentials': 'true' })
const response = (body: unknown, req: Request, status = 200) => new Response(JSON.stringify(body), { status, headers: headersFor(req) })
const number = (value: unknown) => Number.isFinite(Number(value)) ? Number(value) : 0

async function userFromRequest(req: Request) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data } = await db.auth.getUser(token)
  return data.user || null
}
async function requireAdmin(req: Request) {
  const user = await userFromRequest(req)
  if (!user) throw new Error('Authentication required')
  const { data, error } = await db.rpc('is_admin', { _user_id: user.id })
  if (error || !data) throw new Error('Admin access required')
  return user
}
async function booksUser(req: Request) {
  const user = await userFromRequest(req)
  if (!user) return null
  const { data } = await db.rpc('is_admin', { _user_id: user.id })
  const metadata = user.user_metadata as Record<string, unknown> | undefined
  return { ...user, id: user.id, email: user.email, name: metadata?.full_name || metadata?.name || user.email?.split('@')[0] || 'Admin', role: data ? 'admin' : 'user' }
}
async function catalogueToken() {
  // Keep the share link working even if the optional sync secret was not added
  // to the Edge Function. The service-role key is never returned to clients;
  // it is only used as the HMAC signing key inside this function.
  const secret = Deno.env.get('STORE_SYNC_SECRET') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
  if (!secret) return ''
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('ushanga-customer-catalogue-v1')))
  return [...bytes].map(value => value.toString(16).padStart(2, '0')).join('')
}
async function catalogueTokens() {
  const full = await catalogueToken()
  return { full, short: full.slice(0, 32) }
}
async function storefrontProducts() {
  const { data, error } = await db.from('books_catalogue_products').select('id,name,description,category,subcategory,price,sale_price,stock,minimum_order_quantity,is_active,image_url,image_urls,is_preorder,updated_at').order('category').order('name').limit(5000)
  if (error) throw error
  return (data || []).map((product: Record<string, unknown>) => {
    const images = Array.isArray(product.image_urls) ? product.image_urls.filter((v): v is string => typeof v === 'string' && v.length > 0) : []
    if (typeof product.image_url === 'string' && product.image_url && !images.includes(product.image_url)) images.unshift(product.image_url)
    return { externalId: String(product.id), name: String(product.name || ''), description: product.description ?? null, category: product.category ?? null, subcategory: product.subcategory ?? null, price: number(product.price), salePrice: product.sale_price == null ? null : number(product.sale_price), stock: number(product.stock), minimumOrderQuantity: Math.max(1, Math.floor(number(product.minimum_order_quantity) || 1)), active: product.is_active !== false, preorder: Boolean(product.is_preorder), images, updatedAt: product.updated_at ?? null }
  })
}
function r2Config() {
  const accountId = Deno.env.get('R2_ACCOUNT_ID') || ''
  const accessKeyId = Deno.env.get('R2_ACCESS_KEY_ID') || ''
  const secretAccessKey = Deno.env.get('R2_SECRET_ACCESS_KEY') || ''
  const bucket = Deno.env.get('R2_BUCKET_NAME') || 'ushanga'
  const publicBase = (Deno.env.get('R2_PUBLIC_BASE_URL') || Deno.env.get('VITE_R2_PUBLIC_BASE_URL') || 'https://media.ushangachronicles.com').replace(/\/+$/, '')
  if (!accountId || !accessKeyId || !secretAccessKey) throw new Error('R2 upload is not configured on the Books API')
  return { accountId, accessKeyId, secretAccessKey, bucket, publicBase }
}
async function r2UploadUrl(input: any) {
  const { accountId, accessKeyId, secretAccessKey, bucket, publicBase } = r2Config()
  const contentType = typeof input?.contentType === 'string' && input.contentType.startsWith('image/') ? input.contentType : ''
  const size = Number(input?.size)
  if (!contentType || !Number.isFinite(size) || size <= 0 || size > 12 * 1024 * 1024) throw new Error('Upload must be an image smaller than 12 MB')
  const original = String(input.filename || 'image').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'image'
  const extension = original.includes('.') ? original.slice(original.lastIndexOf('.')) : '.jpg'
  const key = `product-images/${crypto.randomUUID()}${extension}`
  const endpoint = `https://${accountId}.r2.cloudflarestorage.com/${bucket}/${key}`
  const aws = new AwsClient({ accessKeyId, secretAccessKey, service: 's3', region: 'auto' })
  const signed = await aws.sign(endpoint, { method: 'PUT', headers: { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=31536000, immutable' }, aws: { signQuery: true } })
  return { uploadUrl: signed.url, key, publicUrl: `${publicBase}/${key.split('/').map(encodeURIComponent).join('/')}` }
}
async function r2UploadFile(file: File) {
  const upload = await r2UploadUrl({ filename: file.name, contentType: file.type, size: file.size })
  const put = await fetch(upload.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type, 'Cache-Control': 'public, max-age=31536000, immutable' }, body: await file.arrayBuffer() })
  if (!put.ok) throw new Error(`Cloudflare R2 upload failed (${put.status})`)
  return { key: upload.key, publicUrl: upload.publicUrl }
}
async function storefrontSummary() {
  const [products, orders, custom] = await Promise.all([
    db.from('books_catalogue_products').select('id,name,category,stock,is_active').order('name').limit(1000),
    db.from('orders').select('id,phone,customer_name,email,total_amount,status,created_at').order('created_at', { ascending: false }).limit(1000),
    db.from('custom_orders').select('id').limit(1000),
  ])
  if (products.error) throw products.error
  if (orders.error) throw orders.error
  if (custom.error) throw custom.error
  const rows = orders.data || []
  const mappedOrders = rows.map(row => ({ externalId: String(row.id), customerName: row.customer_name, customerEmail: row.email, customerPhone: row.phone, totalAmount: number(row.total_amount), status: row.status || 'unknown', orderDate: row.created_at }))
  return { configured: true, connected: true, error: null, productCount: products.data?.length || 0, orderCount: rows.length, customOrderCount: custom.data?.length || 0, revenue: rows.reduce((sum, row) => sum + number(row.total_amount), 0), products: (products.data || []).map(row => ({ externalId: String(row.id), name: row.name, category: row.category, stock: number(row.stock), active: row.is_active !== false })), orders: mappedOrders, recentOrders: mappedOrders.slice(0, 6), lastOrderAt: rows[0]?.created_at || null }
}
async function dashboard(input: { from?: string; to?: string } | undefined) {
  const from = input?.from || null
  const to = input?.to || null
  let orders = db.from('orders').select('total_amount,created_at').limit(5000)
  let expenses = db.from('books_expenses').select('amount,expense_date').limit(5000)
  let usage = db.from('books_material_usage').select('quantity,unit_cost,used_at').limit(5000)
  if (from) { orders = orders.gte('created_at', from); expenses = expenses.gte('expense_date', from); usage = usage.gte('used_at', from) }
  if (to) { orders = orders.lte('created_at', to); expenses = expenses.lte('expense_date', to); usage = usage.lte('used_at', to) }
  const [o, e, u, stock] = await Promise.all([orders, expenses, usage, db.from('books_inventory_items').select('quantity,unit_cost,reorder_level').limit(5000)])
  if (o.error) throw o.error; if (e.error) throw e.error; if (u.error) throw u.error; if (stock.error) throw stock.error
  const revenue = (o.data || []).reduce((s, r) => s + number(r.total_amount), 0)
  const materialCost = (u.data || []).reduce((s, r) => s + number(r.quantity) * number(r.unit_cost), 0)
  const expenseTotal = (e.data || []).reduce((s, r) => s + number(r.amount), 0)
  return { revenue, expenses: expenseTotal, materialCost, inventoryValue: (stock.data || []).reduce((s, r) => s + number(r.quantity) * number(r.unit_cost), 0), grossProfit: revenue - materialCost, netProfit: revenue - materialCost - expenseTotal, orderCount: o.data?.length || 0, lowStock: (stock.data || []).filter(r => number(r.quantity) <= number(r.reorder_level)).slice(0, 6), latestSync: null, recentOrders: [] }
}
async function syncStoreProductsToInventory() {
  const { data: products, error } = await db.from('books_catalogue_products').select('id,name,stock,price,sale_price,is_active').limit(5000)
  if (error) throw error
  for (const product of products || []) {
    const externalId = String(product.id)
    const existing = await db.from('books_inventory_items').select('id').eq('product_external_id', externalId).maybeSingle()
    const payload = { kind: 'finished_product', name: String(product.name || `Product ${externalId}`), product_external_id: externalId, unit: 'piece', quantity: number(product.stock), unit_cost: number(product.sale_price ?? product.price), reorder_level: 0, updated_at: new Date().toISOString() }
    if (existing.data?.id) await db.from('books_inventory_items').update(payload).eq('id', existing.data.id)
    else { const inserted = await db.from('books_inventory_items').insert(payload); if (inserted.error) throw inserted.error }
  }
}
async function procedure(name: string, input: any, req: Request) {
  if (name === 'auth.me') return await booksUser(req)
  if (name === 'auth.logout') return { success: true }
  if (name === 'books.customerCatalogue' || name === 'catalogue.getShared') {
    const tokens = await catalogueTokens()
    if (!tokens.full || (input?.token !== tokens.full && input?.token !== tokens.short)) throw new Error('Invalid catalogue share link')
    return { configured: true, connected: true, error: null, products: await storefrontProducts() }
  }
  await requireAdmin(req)
  if (name === 'books.dashboard') return dashboard(input)
  if (name === 'books.storefront') return storefrontSummary()
  if (name === 'books.catalogue') return { products: await storefrontProducts() }
  if (name === 'books.catalogueShare') return { token: (await catalogueTokens()).short }
  if (name === 'books.recordSale') {
    const productId = String(input?.productExternalId || '').trim()
    const quantity = Math.floor(Number(input?.quantity))
    if (!productId || !Number.isFinite(quantity) || quantity < 1) throw new Error('Select a product and enter a valid quantity')
    const productResult = await db.from('books_catalogue_products').select('id,name,price,sale_price,stock').eq('id', productId).single()
    if (productResult.error) throw productResult.error
    const product = productResult.data
    const stock = number(product.stock)
    if (quantity > stock) throw new Error(`Only ${stock} unit${stock === 1 ? '' : 's'} available for ${product.name}`)
    const unitPrice = Number.isFinite(Number(input.unitPrice)) && Number(input.unitPrice) >= 0 ? Number(input.unitPrice) : number(product.sale_price ?? product.price)
    const totalAmount = Math.round(unitPrice * quantity * 100) / 100
    const nextStock = stock - quantity
    const updated = await db.from('books_catalogue_products').update({ stock: nextStock, updated_at: new Date().toISOString() }).eq('id', productId).gte('stock', quantity).select('id,stock').single()
    if (updated.error) throw updated.error
    const customerName = String(input.customerName || 'Books direct sale').trim().slice(0, 120) || 'Books direct sale'
    const phone = String(input.phone || 'BOOKS-DIRECT').trim().slice(0, 40) || 'BOOKS-DIRECT'
    const order = await db.from('orders').insert({ phone, customer_name: customerName, email: input.email ? String(input.email).trim().slice(0, 180) : null, total_amount: totalAmount, status: 'paid', items: [{ id: String(product.id), name: product.name, price: unitPrice, quantity }], shipping_address: { source: 'books-direct-sale', note: String(input.note || '').trim().slice(0, 500) }, shipping_method: 'Books direct sale', shipping_cost: 0, stock_decremented: true }).select('id,customer_name,total_amount,status,created_at').single()
    if (order.error) {
      await db.from('books_catalogue_products').update({ stock, updated_at: new Date().toISOString() }).eq('id', productId)
      throw order.error
    }
    return { orderId: String(order.data.id), productName: product.name, quantity, totalAmount, remainingStock: nextStock, status: order.data.status }
  }
  if (name === 'books.catalogueUpload') return r2UploadUrl(input)
  if (name === 'books.catalogueUploadFile') return r2UploadFile(input.file)
  if (name === 'books.createProduct') {
    const images = Array.isArray(input?.images) ? input.images.filter((value: unknown): value is string => typeof value === 'string' && value.trim()).map((value: string) => value.trim()) : []
    if (!String(input?.name || '').trim()) throw new Error('Product name is required')
    const { data, error } = await db.from('books_catalogue_products').insert({ name: String(input.name).trim(), description: input.description ? String(input.description).trim() : null, category: input.category ? String(input.category).trim() : null, subcategory: input.subcategory ? String(input.subcategory).trim() : null, price: number(input.price), sale_price: input.salePrice === null || input.salePrice === '' ? null : number(input.salePrice), stock: number(input.stock), minimum_order_quantity: Math.max(1, Math.floor(number(input.minimumOrderQuantity) || 1)), is_active: input.active !== false, is_preorder: input.preorder === true, image_url: images[0] || null, image_urls: images }).select('id,name,description,category,subcategory,price,sale_price,stock,minimum_order_quantity,is_active,image_url,image_urls,is_preorder,updated_at').single()
    if (error) throw error
    return { externalId: String(data.id), name: data.name, description: data.description, category: data.category, subcategory: data.subcategory, price: number(data.price), salePrice: data.sale_price == null ? null : number(data.sale_price), stock: number(data.stock), minimumOrderQuantity: Math.max(1, Math.floor(number(data.minimum_order_quantity) || 1)), active: data.is_active !== false, preorder: Boolean(data.is_preorder), images: Array.isArray(data.image_urls) ? data.image_urls : data.image_url ? [data.image_url] : [], updatedAt: data.updated_at }
  }
  if (name === 'books.updateProduct') {
    const images = Array.isArray(input?.images) ? input.images.filter((value: unknown): value is string => typeof value === 'string' && value.trim().length > 0).map((value: string) => value.trim()) : []
    if (!input?.externalId || !String(input.name || '').trim()) throw new Error('Product ID and name are required')
    const update = { name: String(input.name).trim(), description: input.description ? String(input.description).trim() : null, category: input.category ? String(input.category).trim() : null, subcategory: input.subcategory ? String(input.subcategory).trim() : null, price: number(input.price), sale_price: input.salePrice === null || input.salePrice === '' ? null : number(input.salePrice), stock: number(input.stock), minimum_order_quantity: Math.max(1, Math.floor(number(input.minimumOrderQuantity) || 1)), is_active: input.active !== false, is_preorder: input.preorder === true, image_url: images[0] || null, image_urls: images, updated_at: new Date().toISOString() }
    const { data, error } = await db.from('books_catalogue_products').update(update).eq('id', input.externalId).select('id,name,description,category,subcategory,price,sale_price,stock,minimum_order_quantity,is_active,image_url,image_urls,is_preorder,updated_at').single()
    if (error) throw error
    return { externalId: String(data.id), name: data.name, description: data.description, category: data.category, subcategory: data.subcategory, price: number(data.price), salePrice: data.sale_price == null ? null : number(data.sale_price), stock: number(data.stock), minimumOrderQuantity: Math.max(1, Math.floor(number(data.minimum_order_quantity) || 1)), active: data.is_active !== false, preorder: Boolean(data.is_preorder), images: Array.isArray(data.image_urls) ? data.image_urls : data.image_url ? [data.image_url] : [], updatedAt: data.updated_at }
  }
  if (name === 'books.deleteProduct') {
    const externalId = String(input?.externalId || '').trim()
    if (!externalId) throw new Error('Product ID is required')
    const { error } = await db.from('books_catalogue_products').delete().eq('id', externalId)
    if (error) throw new Error(`Could not delete product: ${error.message}`)
    return { externalId, deleted: true }
  }
  if (name === 'books.materials') {
    const { data, error } = await db.from('books_materials').select('*').order('updated_at', { ascending: false }); if (error) throw error
    const { data: history } = await db.from('books_material_price_history').select('*').order('effective_date', { ascending: false }); const { data: usage } = await db.from('books_material_usage').select('*').order('used_at', { ascending: false }).limit(50)
    return (data || []).map(row => ({ ...row, currentUnitPrice: row.current_unit_price, reorderLevel: row.reorder_level, priceHistory: (history || []).filter(item => item.material_id === row.id), usage: (usage || []).filter(item => item.material_id === row.id) }))
  }
  if (name === 'books.addMaterial') {
    const { data, error } = await db.from('books_materials').insert({ name: input.name, sku: input.sku || null, unit: input.unit, supplier: input.supplier || null, current_unit_price: input.currentUnitPrice, reorder_level: input.reorderLevel || 0 }).select('id').single(); if (error) throw error
    await db.from('books_material_price_history').insert({ material_id: data.id, supplier: input.supplier || null, unit_price: input.currentUnitPrice, note: 'Initial price' }); return data.id
  }
  if (name === 'books.expenses') { const { data, error } = await db.from('books_expenses').select('*').order('expense_date', { ascending: false }).limit(100); if (error) throw error; return (data || []).map(row => ({ ...row, expenseDate: row.expense_date, paymentStatus: row.payment_status })) }
  if (name === 'books.addExpense') { const { data, error } = await db.from('books_expenses').insert({ category: input.category, description: input.description, vendor: input.vendor || null, amount: input.amount, expense_date: input.expenseDate, payment_status: input.paymentStatus || 'paid', notes: input.notes || null }).select('id').single(); if (error) throw error; return data.id }
  if (name === 'books.adjustStock') {
    const quantity = Number(input?.quantity)
    if (!input || !Number.isFinite(quantity) || quantity < 0) throw new Error('A valid non-negative quantity is required')
    const movementType = input.movementType === 'purchase' ? 'purchase' : input.movementType === 'adjustment' ? 'adjustment' : null
    if (!movementType) throw new Error('Movement type must be purchase or adjustment')
    if (!input.itemId && !String(input.name || '').trim()) throw new Error('Item name is required for a new inventory item')
    let current: any = null
    if (input.itemId) {
      const result = await db.from('books_inventory_items').select('*').eq('id', input.itemId).single()
      if (result.error) throw result.error
      current = result.data
    }
    const nextQuantity = current ? (movementType === 'purchase' ? number(current.quantity) + quantity : quantity) : quantity
    const payload = { name: current?.name || String(input.name).trim(), kind: current?.kind || (input.kind === 'finished_product' ? 'finished_product' : 'raw_material'), unit: current?.unit || String(input.unit || 'piece').trim(), quantity: nextQuantity, unit_cost: Number.isFinite(Number(input.unitCost)) ? Number(input.unitCost) : number(current?.unit_cost), reorder_level: Number.isFinite(Number(input.reorderLevel)) ? Number(input.reorderLevel) : number(current?.reorder_level), material_id: current?.material_id || input.materialId || null, product_external_id: current?.product_external_id || input.productExternalId || null, updated_at: new Date().toISOString() }
    const inventory = current ? await db.from('books_inventory_items').update(payload).eq('id', current.id).select('*').single() : await db.from('books_inventory_items').insert(payload).select('*').single()
    if (inventory.error) throw inventory.error
    const movement = await db.from('books_stock_movements').insert({ inventory_item_id: inventory.data.id, movement_type: movementType, quantity, unit_cost: payload.unit_cost, notes: input.notes || null }).select('id').single()
    if (movement.error) throw movement.error
    const row = inventory.data
    return { ...row, materialId: row.material_id, productExternalId: row.product_external_id, unitCost: row.unit_cost, reorderLevel: row.reorder_level }
  }
  if (name === 'books.inventory') {
    const productResult = await db.from('books_catalogue_products').select('id,name,stock,price,sale_price,is_active').limit(5000)
    if (productResult.error) throw productResult.error
    try { await syncStoreProductsToInventory() } catch (error) { console.error('Books product inventory sync warning', error) }
    const inventoryResult = await db.from('books_inventory_items').select('*').order('kind').order('name')
    if (inventoryResult.error) throw inventoryResult.error
    const rows = (inventoryResult.data || []).map(row => ({ ...row, materialId: row.material_id, productExternalId: row.product_external_id, unitCost: row.unit_cost, reorderLevel: row.reorder_level }))
    const knownProducts = new Set(rows.map(row => String(row.productExternalId || '')))
    for (const product of productResult.data || []) {
      const externalId = String(product.id)
      if (knownProducts.has(externalId)) continue
      rows.push({ id: `product-${externalId}`, kind: 'finished_product', name: product.name, materialId: null, productExternalId: externalId, unit: 'piece', quantity: number(product.stock), unitCost: number(product.sale_price ?? product.price), reorderLevel: 0, updated_at: new Date().toISOString() })
    }
    return rows.sort((a, b) => `${a.kind}:${a.name}`.localeCompare(`${b.kind}:${b.name}`))
  }
  if (name === 'books.connection') { const { data, error } = await db.from('books_sync_events').select('*').order('completed_at', { ascending: false }).limit(8); if (error) throw error; const summary = await storefrontSummary(); return { configured: Boolean(Deno.env.get('STORE_SYNC_SECRET')), events: data || [], orderCount: summary.orderCount, productCount: summary.productCount } }
  throw new Error(`Unknown procedure: ${name}`)
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: headersFor(req) })
  try {
    const url = new URL(req.url)
    const procedurePath = url.pathname.split('/').pop() || ''
    if (procedurePath === 'books.catalogueUploadFile' && req.method === 'POST' && (req.headers.get('content-type') || '').toLowerCase().includes('multipart/form-data')) {
      const form = await req.formData()
      const file = form.get('file')
      if (!(file instanceof File)) throw new Error('Choose an image file to upload')
      const value = await procedure(procedurePath, { file }, req)
      return response([{ result: { data: { json: value } } }], req)
    }
    const rawInput = url.searchParams.get('input')
    const parsed = rawInput ? JSON.parse(rawInput) : await req.json().catch(() => ({}))
    const procedurePaths = procedurePath.split(',')
    const calls = Array.isArray(parsed)
      ? parsed
      : parsed?.[0]
        ? Object.values(parsed).map((call: any, index) => ({ path: procedurePaths[index] || procedurePath, input: call?.json ?? call }))
        : [{ path: procedurePath || url.searchParams.get('path') || parsed.path, input: parsed.input ?? parsed }]
    const results = []
    for (const call of calls) {
      const input = call.input?.json ?? call.input ?? undefined
      const value = await procedure(String(call.path || ''), input, req)
      results.push({ result: { data: { json: value } } })
    }
    return response(results, req)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    const code = /Authentication|required|Admin access|Invalid catalogue/.test(message) ? 401 : 500
    return response({ error: { message } }, req, code)
  }
})
