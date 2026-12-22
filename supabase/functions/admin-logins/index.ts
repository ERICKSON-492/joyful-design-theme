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
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  if (!serviceKey || !supabaseUrl || !token) return response({ error: 'Authentication required' }, 401)

  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })
  const { data: callerData, error: callerError } = await db.auth.getUser(token)
  const caller = callerData?.user
  if (callerError || !caller) return response({ error: 'Authentication required' }, 401)
  const isAdmin = caller.app_metadata?.role === 'admin' || (await db.from('admin_users').select('id').eq('user_id', caller.id).maybeSingle()).data
  if (!isAdmin) return response({ error: 'Admin access required' }, 403)

  const { data, error } = await db.from('auth_login_events').select('id,event,email,user_id,ip_address,country,region,city,user_agent,created_at').order('created_at', { ascending: false }).limit(300)
  if (error) return response({ error: error.message }, 500)
  const events = data || []
  const userIds = [...new Set(events.map(row => row.user_id).filter(Boolean))]
  const users = new Map<string, any>()
  for (const userId of userIds) {
    const result = await db.auth.admin.getUserById(String(userId))
    if (result.data.user) users.set(String(userId), result.data.user)
  }
  return response({
    events: events.map(row => {
      const user = users.get(String(row.user_id))
      return { ...row, display_name: user?.user_metadata?.full_name || user?.user_metadata?.name || null, role: user?.app_metadata?.role || 'user' }
    }),
    sessions: [],
  })
})
