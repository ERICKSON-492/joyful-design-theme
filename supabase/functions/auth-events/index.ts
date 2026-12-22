import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: corsHeaders })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return response({ error: 'Method not allowed' }, 405)
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  if (!serviceKey || !supabaseUrl) return response({ error: 'Server configuration error' }, 500)

  const body = await req.json().catch(() => ({})) as Record<string, unknown>
  const event = body.event === 'signup' || body.event === 'login_failed' ? body.event : body.event === 'login' ? 'login' : null
  if (!event) return response({ error: 'Invalid auth event' }, 400)

  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })
  let userId = typeof body.userId === 'string' ? body.userId : null
  let email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 320) : null

  if (event !== 'login_failed') {
    if (!token) return response({ error: 'Authentication required' }, 401)
    const { data, error } = await db.auth.getUser(token)
    if (error || !data.user) return response({ error: 'Authentication required' }, 401)
    userId = data.user.id
    email = data.user.email || email
  }

  const { error } = await db.from('auth_login_events').insert({
    user_id: userId,
    email,
    event,
    ip_address: req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
    user_agent: (req.headers.get('user-agent') || '').slice(0, 400) || null,
  })
  if (error) return response({ error: error.message }, 500)
  return response({ ok: true })
})
