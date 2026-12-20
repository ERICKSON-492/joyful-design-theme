import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders })
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return response({ error: 'Method not allowed' }, 405)

  const url = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const authorization = req.headers.get('Authorization') || ''
  const accessToken = authorization.replace(/^Bearer\s+/i, '').trim()
  if (!url || !serviceKey || !accessToken) return response({ error: 'Authentication required' }, 401)

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
  const { data: callerData, error: callerError } = await admin.auth.getUser(accessToken)
  if (callerError || !callerData.user) return response({ error: 'Authentication required' }, 401)

  const { data: callerIsAdmin, error: roleError } = await admin.rpc('is_admin', { _user_id: callerData.user.id })
  if (roleError || !callerIsAdmin) return response({ error: 'Admin access required' }, 403)

  const body = await req.json().catch(() => ({})) as { action?: string; email?: string; userId?: string }

  if (body.action === 'list') {
    const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
    if (error) return response({ error: error.message }, 500)
    const admins = (data.users || [])
      .filter(user => user.app_metadata?.role === 'admin')
      .map(user => ({ id: user.id, email: user.email || '', createdAt: user.created_at, lastSignInAt: user.last_sign_in_at || null }))
      .sort((a, b) => a.email.localeCompare(b.email))
    return response({ admins })
  }

  if (body.action !== 'invite') return response({ error: 'Unsupported action' }, 400)
  const email = String(body.email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return response({ error: 'Enter a valid email address' }, 400)

  const { data: usersData, error: usersError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
  if (usersError) return response({ error: usersError.message }, 500)
  const existing = (usersData.users || []).find(user => (user.email || '').toLowerCase() === email)

  if (existing) {
    const metadata = { ...(existing.app_metadata || {}), role: 'admin' }
    const { error } = await admin.auth.admin.updateUserById(existing.id, { app_metadata: metadata })
    if (error) return response({ error: error.message }, 500)
    await admin.from('admin_users').upsert({ user_id: existing.id }, { onConflict: 'user_id' })
    return response({ ok: true, status: 'promoted', email, message: `${email} is now an administrator.` })
  }

  const redirectTo = `${req.headers.get('origin') || 'https://ushangachronicles.com'}/auth`
  const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo })
  if (inviteError || !invited.user) return response({ error: inviteError?.message || 'Could not send invitation' }, 500)

  const metadata = { ...(invited.user.app_metadata || {}), role: 'admin' }
  const { error: roleUpdateError } = await admin.auth.admin.updateUserById(invited.user.id, { app_metadata: metadata })
  if (roleUpdateError) return response({ error: roleUpdateError.message }, 500)
  await admin.from('admin_users').upsert({ user_id: invited.user.id }, { onConflict: 'user_id' })
  return response({ ok: true, status: 'invited', email, message: `An administrator invitation was sent to ${email}.` })
})
