import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, x-client-info, apikey',
  'Content-Type': 'application/json',
}
const text = (value: unknown, max = 300) => {
  if (value === null || value === undefined) return null
  const result = String(value).trim()
  return result ? result.slice(0, max) : null
}
const validSession = (value: unknown) => /^[a-zA-Z0-9_-]{16,128}$/.test(String(value || ''))
const windows = new Map<string, { started: number; count: number }>()
const geoCache = new Map<string, { country: string | null; region: string | null; city: string | null }>()

async function lookupGeo(ip: string) {
  if (!ip || ip === 'anonymous') return { country: null, region: null, city: null }
  const cached = geoCache.get(ip)
  if (cached) return cached
  const fallback = { country: null, region: null, city: null }
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 1800)
    const result = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, { signal: controller.signal })
    clearTimeout(timer)
    if (result.ok) {
      const data = await result.json()
      if (data.success !== false) {
        const geo = {
          country: text(data.country, 80),
          region: text(data.region, 120),
          city: text(data.city, 120),
        }
        geoCache.set(ip, geo)
        return geo
      }
    }
  } catch {
    // Geolocation is best-effort; analytics must still record the visit.
  }
  geoCache.set(ip, fallback)
  return fallback
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: corsHeaders })
  const body = await req.json().catch(() => null)
  if (!body || !validSession(body.sessionKey)) return new Response(JSON.stringify({ error: 'Invalid session key' }), { status: 400, headers: corsHeaders })
  const ipKey = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anonymous'
  const now = Date.now()
  const window = windows.get(ipKey)
  if (!window || now - window.started >= 60000) windows.set(ipKey, { started: now, count: 1 })
  else {
    window.count += 1
    if (window.count > 120) return new Response(JSON.stringify({ error: 'Too many analytics events' }), { status: 429, headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceKey) return new Response(JSON.stringify({ error: 'Server configuration error' }), { status: 500, headers: corsHeaders })
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })
  const path = text(body.path, 300)
  if (!path || !path.startsWith('/')) return new Response(JSON.stringify({ error: 'Invalid path' }), { status: 400, headers: corsHeaders })
  const sessionKey = String(body.sessionKey)

  const insertPageView = async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const { data: latest } = await db.from('analytics_page_views').select('id').order('id', { ascending: false }).limit(1).maybeSingle()
      const nextId = Number(latest?.id || 0) + 1
      const { error } = await db.from('analytics_page_views').insert({ id: nextId, session_key: sessionKey, path, duration_seconds: 0 })
      if (!error) return null
      if (!String(error.message || '').toLowerCase().includes('duplicate key')) return error
    }
    return new Error('Unable to allocate analytics page-view id')
  }

  if (body.eventType === 'engagement') {
    const duration = Math.max(0, Math.min(1800, Number(body.durationSeconds) || 0))
    if (duration > 0) {
      const { data: latest } = await db.from('analytics_page_views').select('id').eq('session_key', sessionKey).eq('path', path).order('viewed_at', { ascending: false }).limit(1).maybeSingle()
      if (latest) await db.from('analytics_page_views').update({ duration_seconds: duration }).eq('id', latest.id).lt('duration_seconds', duration)
      await db.from('visitor_sessions').update({ last_seen_at: new Date().toISOString() }).eq('session_key', sessionKey)
    }
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  const headerGeo = {
    country: text(req.headers.get('cf-ipcountry') || req.headers.get('x-country'), 80),
    region: text(req.headers.get('cf-region'), 120),
    city: text(req.headers.get('cf-ipcity'), 120),
  }
  const geo = headerGeo.country ? headerGeo : await lookupGeo(ipKey)
  const { error: sessionError } = await db.from('visitor_sessions').upsert({
    session_key: sessionKey,
    country: geo.country,
    region: geo.region,
    city: geo.city,
    landing_page: text(body.landingPage, 300) || path,
    referrer: text(body.referrer, 500),
    device_type: ['mobile', 'tablet', 'desktop'].includes(body.deviceType) ? body.deviceType : 'unknown',
    utm_source: text(body.utmSource, 100),
    utm_medium: text(body.utmMedium, 100),
    utm_campaign: text(body.utmCampaign, 150),
    last_seen_at: new Date().toISOString(),
  }, { onConflict: 'session_key' })
  if (sessionError) return new Response(JSON.stringify({ error: sessionError.message }), { status: 500, headers: corsHeaders })
  const viewError = await insertPageView()
  if (viewError) return new Response(JSON.stringify({ error: viewError.message }), { status: 500, headers: corsHeaders })
  return new Response(null, { status: 204, headers: corsHeaders })
})
