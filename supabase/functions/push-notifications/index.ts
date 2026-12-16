import { createClient } from 'npm:@supabase/supabase-js@2'
import { SignJWT, importPKCS8 } from 'npm:jose@5'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: corsHeaders })
const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })

let accessToken: string | null = null
let accessTokenExpires = 0

async function fcmAccessToken() {
  if (accessToken && Date.now() < accessTokenExpires) return accessToken
  const raw = Deno.env.get('FCM_SERVICE_ACCOUNT_JSON')
  if (!raw) throw new Error('FCM_SERVICE_ACCOUNT_JSON is not configured in Supabase')
  const account = JSON.parse(raw)
  const now = Math.floor(Date.now() / 1000)
  const key = await importPKCS8(account.private_key, 'RS256')
  const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.messaging' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuer(account.client_email)
    .setAudience('https://oauth2.googleapis.com/token')
    .setIssuedAt(now)
    .setExpirationTime(now + 3600)
    .sign(key)
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok || !data.access_token) throw new Error(`Google OAuth token request failed (${response.status})`)
  accessToken = data.access_token
  accessTokenExpires = Date.now() + Math.max(60, Number(data.expires_in || 3600) - 120) * 1000
  return accessToken
}

async function sendPush(token: string, payload: { title: string; body: string; url: string }) {
  const raw = Deno.env.get('FCM_SERVICE_ACCOUNT_JSON')
  if (!raw) throw new Error('FCM_SERVICE_ACCOUNT_JSON is not configured in Supabase')
  const account = JSON.parse(raw)
  const response = await fetch(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(account.project_id)}/messages:send`, {
    method: 'POST',
    headers: { authorization: `Bearer ${await fcmAccessToken()}`, 'content-type': 'application/json' },
    body: JSON.stringify({ message: {
      token,
      notification: { title: payload.title, body: payload.body },
      data: { title: payload.title, body: payload.body, url: payload.url },
      webpush: { fcm_options: { link: `https://ushangachronicles.com${payload.url}` } },
    } }),
  })
  if (!response.ok) throw new Error(`FCM returned ${response.status}: ${(await response.text()).slice(0, 400)}`)
}

async function requireAdmin(req: Request) {
  const user = await currentUser(req)
  if (!user) throw new Error('Authentication required')
  const { data, error } = await db.rpc('is_admin', { _user_id: user.id })
  if (error || !data) throw new Error('Admin access required')
  return user
}

async function broadcast(payload: { title: string; body: string; url: string }) {
  const { data: tokens, error } = await db.from('fcm_tokens').select('id, token').eq('enabled', true)
  if (error) throw error
  let sent = 0
  let failed = 0
  const errors: string[] = []
  for (const row of tokens || []) {
    try {
      await sendPush(row.token, payload)
      sent++
    } catch (error) {
      failed++
      if (errors.length < 3) errors.push(String(error instanceof Error ? error.message : error).slice(0, 300))
      if (/404|UNREGISTERED|registration-token-not-registered/i.test(String(error))) {
        await db.from('fcm_tokens').update({ enabled: false }).eq('id', row.id)
      }
    }
  }
  return { configured: true, total: tokens?.length || 0, sent, failed, ...(errors.length ? { errors } : {}) }
}

async function currentUser(req: Request) {
  const bearer = req.headers.get('authorization') || ''
  const token = bearer.replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data } = await db.auth.getUser(token)
  return data.user || null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const payload = await req.json().catch(() => ({}))
    if (payload.action === 'register') {
      const token = String(payload.token || '').trim()
      if (token.length < 20 || token.length > 4096) return json({ error: 'Invalid Firebase browser token' }, 400)
      const user = await currentUser(req)
      const { error } = await db.from('fcm_tokens').upsert({
        token,
        user_id: user?.id || null,
        user_agent: String(req.headers.get('user-agent') || '').slice(0, 400) || null,
        enabled: true,
        last_seen_at: new Date().toISOString(),
      }, { onConflict: 'token' })
      if (error) throw error
      return json({ ok: true })
    }

    if (payload.action === 'test') {
      await requireAdmin(req)
      return json(await broadcast({ title: 'Ushanga Chronicles test alert', body: 'Push notifications are working. Thank you for being part of the tribe.', url: '/shop' }))
    }
    if (payload.action === 'new-product') {
      await requireAdmin(req)
      const product = payload.product || {}
      if (!product.id || !product.name) return json({ error: 'Product id and name are required' }, 400)
      return json(await broadcast({ title: 'New at Ushanga Chronicles', body: `${String(product.name).slice(0, 140)} is now available.`, url: `/product/${encodeURIComponent(String(product.id))}` }))
    }
    return json({ error: 'Unknown push action' }, 400)
  } catch (error) {
    console.error('push-notifications error', error)
    const message = error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message?: unknown }).message)
        : String(error || 'Push notification failed')
    return json({ error: message.slice(0, 500) }, 500)
  }
})
