#!/usr/bin/env node
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import sharp from 'sharp'

const args = new Set(process.argv.slice(2))
if (args.has('--help') || args.has('-h')) {
  console.log(`Usage: npm run migrate:r2-images [-- --apply] [--no-reviews]

Default mode is a dry run. --apply uploads WebP objects and updates Supabase URLs.

Required for reads:
  VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY

Required only with --apply:
  SUPABASE_SERVICE_ROLE_KEY, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY

Optional:
  R2_BUCKET_NAME (default: ushanga)
  VITE_R2_PUBLIC_BASE_URL (default: https://media.ushangachronicles.com)
  R2_IMAGE_MAX_EDGE (default: 1400)
  R2_IMAGE_QUALITY (default: 82)
`)
  process.exit(0)
}
const apply = args.has('--apply')
const includeReviews = !args.has('--no-reviews')
const maxEdge = Number(process.env.R2_IMAGE_MAX_EDGE || 1400)
const quality = Number(process.env.R2_IMAGE_QUALITY || 82)
const publicBase = (process.env.VITE_R2_PUBLIC_BASE_URL || 'https://media.ushangachronicles.com').replace(/\/+$/, '')
const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const r2AccountId = process.env.R2_ACCOUNT_ID || ''
const r2AccessKeyId = process.env.R2_ACCESS_KEY_ID || ''
const r2SecretAccessKey = process.env.R2_SECRET_ACCESS_KEY || ''
const r2Bucket = process.env.R2_BUCKET_NAME || 'ushanga'
const allowedPrefixes = new Set(['product-images', 'site-images', 'site_images', 'review-photos', 'category-images', 'custom-orders', 'tribe-looks'])

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.')
}
if (apply && (!supabaseServiceRoleKey || !r2AccountId || !r2AccessKeyId || !r2SecretAccessKey)) {
  throw new Error('With --apply, set SUPABASE_SERVICE_ROLE_KEY, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY.')
}
if (!Number.isFinite(maxEdge) || maxEdge < 256 || maxEdge > 4000) throw new Error('R2_IMAGE_MAX_EDGE must be between 256 and 4000.')
if (!Number.isFinite(quality) || quality < 40 || quality > 100) throw new Error('R2_IMAGE_QUALITY must be between 40 and 100.')

const r2 = apply
  ? new S3Client({
      region: 'auto',
      endpoint: `https://${r2AccountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: r2AccessKeyId, secretAccessKey: r2SecretAccessKey },
    })
  : null

function headers(key = supabaseKey) {
  return { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' }
}

async function supabaseRows(table, select) {
  const url = `${supabaseUrl}/rest/v1/${table}?select=${encodeURIComponent(select)}&limit=5000`
  const response = await fetch(url, { headers: headers() })
  if (!response.ok) throw new Error(`Supabase ${table} read failed: ${response.status} ${await response.text()}`)
  return response.json()
}

function storageKeyFromUrl(value) {
  if (!value || typeof value !== 'string') return null
  let parsed
  try {
    parsed = new URL(value, publicBase)
  } catch {
    return null
  }

  const path = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''))
  const proxy = path.match(/^api\/storage\/public\/(.+)$/)?.[1]
  const supabase = path.match(/^storage\/v1\/object\/public\/(.+)$/)?.[1]
  const candidate = proxy || supabase || path
  const key = candidate.replace(/^\/+/, '')
  return allowedPrefixes.has(key.split('/')[0]) && key.includes('/') ? key : null
}

function webpKey(key) {
  return key.replace(/\.[a-z0-9]+$/i, '') + '.webp'
}

function publicUrl(key) {
  return `${publicBase}/${key.split('/').map(encodeURIComponent).join('/')}`
}

async function readSource(url, key) {
  const candidates = [publicUrl(key), url].filter(Boolean)
  let lastError
  for (const candidate of [...new Set(candidates)]) {
    try {
      const response = await fetch(candidate)
      if (response.ok) return { buffer: Buffer.from(await response.arrayBuffer()), sourceUrl: candidate }
      lastError = new Error(`${response.status} ${candidate}`)
    } catch (error) {
      lastError = error
    }
  }
  throw lastError || new Error(`Could not download ${url}`)
}

async function optimize(buffer) {
  const image = sharp(buffer, { failOn: 'none' })
  const metadata = await image.metadata()
  const output = await image
    .rotate()
    .resize({ width: maxEdge, height: maxEdge, fit: 'inside', withoutEnlargement: true })
    .webp({ quality })
    .toBuffer()
  return { output, metadata }
}

async function putR2(key, body) {
  await r2.send(new PutObjectCommand({
    Bucket: r2Bucket,
    Key: key,
    Body: body,
    ContentType: 'image/webp',
    CacheControl: 'public, max-age=31536000, immutable',
  }))
}

async function updateRow(table, id, patch) {
  const response = await fetch(`${supabaseUrl}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { ...headers(supabaseServiceRoleKey), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(patch),
  })
  if (!response.ok) throw new Error(`Supabase ${table} update failed for ${id}: ${response.status} ${await response.text()}`)
}

const counters = { rows: 0, urls: 0, converted: 0, skipped: 0, failed: 0, inputBytes: 0, outputBytes: 0 }
const failures = []

async function convertUrl(url, label) {
  const key = storageKeyFromUrl(url)
  if (!key) {
    counters.skipped++
    console.warn(`[skip] ${label}: unsupported or non-public storage URL`)
    return null
  }
  const targetKey = webpKey(key)
  if (key === targetKey) {
    counters.skipped++
    return publicUrl(targetKey)
  }

  try {
    const { buffer, sourceUrl } = await readSource(url, key)
    const { output, metadata } = await optimize(buffer)
    counters.urls++
    counters.inputBytes += buffer.length
    counters.outputBytes += output.length
    console.log(`[${apply ? 'convert' : 'plan'}] ${label}: ${metadata.width || '?'}x${metadata.height || '?'} ${buffer.length} -> ${output.length} bytes`)
    if (apply) await putR2(targetKey, output)
    counters.converted++
    return publicUrl(targetKey)
  } catch (error) {
    counters.failed++
    failures.push({ label, url, error: error instanceof Error ? error.message : String(error) })
    console.error(`[error] ${label}: ${error instanceof Error ? error.message : error}`)
    return null
  }
}

async function migrateProducts() {
  const rows = await supabaseRows('products', 'id,image_url,image_urls')
  for (const row of rows) {
    counters.rows++
    const originals = Array.from(new Set([row.image_url, ...(Array.isArray(row.image_urls) ? row.image_urls : [])].filter(Boolean)))
    const replacements = new Map()
    for (const url of originals) replacements.set(url, await convertUrl(url, `products/${row.id}`))
    if (!apply) continue
    const imageUrl = row.image_url ? (replacements.get(row.image_url) || row.image_url) : null
    const imageUrls = Array.isArray(row.image_urls)
      ? row.image_urls.map(url => replacements.get(url) || url)
      : row.image_urls
    if (imageUrl !== row.image_url || JSON.stringify(imageUrls) !== JSON.stringify(row.image_urls)) {
      await updateRow('products', row.id, { image_url: imageUrl, image_urls: imageUrls })
    }
  }
}

async function migrateCategories() {
  const rows = await supabaseRows('category_images', 'id,category,image_url')
  for (const row of rows) {
    counters.rows++
    const replacement = await convertUrl(row.image_url, `category_images/${row.category || row.id}`)
    if (apply && replacement && replacement !== row.image_url) await updateRow('category_images', row.id, { image_url: replacement })
  }
}

async function migrateReviews() {
  if (!includeReviews) return
  const rows = await supabaseRows('product_reviews', 'id,photo_urls')
  for (const row of rows) {
    counters.rows++
    if (!Array.isArray(row.photo_urls) || row.photo_urls.length === 0) continue
    const replacements = []
    for (let index = 0; index < row.photo_urls.length; index++) {
      const url = row.photo_urls[index]
      replacements.push(await convertUrl(url, `product_reviews/${row.id}/${index}`))
    }
    if (apply) {
      const photoUrls = row.photo_urls.map((url, index) => replacements[index] || url)
      if (JSON.stringify(photoUrls) !== JSON.stringify(row.photo_urls)) await updateRow('product_reviews', row.id, { photo_urls: photoUrls })
    }
  }
}

console.log(`R2 image migration: ${apply ? 'APPLY' : 'DRY RUN'}`)
console.log(`Target: ${publicBase} | max edge: ${maxEdge}px | WebP quality: ${quality} | reviews: ${includeReviews ? 'yes' : 'no'}`)
await migrateProducts()
await migrateCategories()
await migrateReviews()
console.log(JSON.stringify({ mode: apply ? 'apply' : 'dry-run', ...counters, savedBytes: counters.inputBytes - counters.outputBytes, failures }, null, 2))
if (!apply) console.log('\nNo files or database rows were changed. Re-run with --apply to upload WebP objects and update Supabase URLs.')
if (failures.length > 0) process.exitCode = 2
