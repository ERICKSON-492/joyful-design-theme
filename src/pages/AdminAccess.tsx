import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, KeyRound, Mail, RefreshCw, ShieldCheck, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { supabase } from '@/integrations/supabase/client'

interface Administrator {
  id: string
  email: string
  createdAt: string
  lastSignInAt: string | null
}

export default function AdminAccess() {
  const [admins, setAdmins] = useState<Administrator[]>([])
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const callFunction = useCallback(async (body: Record<string, string>) => {
    const { data, error: sessionError } = await supabase.auth.getSession()
    if (sessionError || !data.session) throw new Error('Your admin session has expired. Please sign in again.')
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-admins`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${data.session.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const payload = await response.json().catch(() => ({})) as { admins?: Administrator[]; error?: string; message?: string }
    if (!response.ok) throw new Error(payload.error || 'Admin request failed')
    return payload
  }, [])

  const loadAdmins = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await callFunction({ action: 'list' })
      setAdmins(result.admins || [])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load administrators')
    } finally {
      setLoading(false)
    }
  }, [callFunction])

  useEffect(() => { void loadAdmins() }, [loadAdmins])

  const addAdmin = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      const result = await callFunction({ action: 'invite', email })
      toast.success(result.message || 'Administrator access updated')
      setEmail('')
      await loadAdmins()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not add administrator')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between gap-3 mb-2">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">Admin access</h1>
          <p className="text-sm text-muted-foreground mt-1">Invite trusted staff or promote an existing customer account.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadAdmins()} disabled={loading} className="gap-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-lg bg-primary/10 p-2 text-primary"><UserPlus className="w-5 h-5" /></div>
            <div><h2 className="font-semibold">Add an administrator</h2><p className="text-xs text-muted-foreground">Use their sign-in email address.</p></div>
          </div>
          <form onSubmit={addAdmin} className="space-y-3">
            <label className="block text-sm font-medium" htmlFor="admin-email">Email address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input id="admin-email" type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="name@example.com" className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-sm" />
            </div>
            <p className="text-xs leading-5 text-muted-foreground">Existing accounts are promoted immediately. New accounts receive a Supabase invitation email and administrator access after accepting it.</p>
            <Button type="submit" disabled={saving || !email.trim()} className="w-full gap-2">{saving ? 'Saving…' : <><ShieldCheck className="w-4 h-4" /> Add administrator</>}</Button>
          </form>
        </section>

        <section className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between"><div><h2 className="font-semibold">Current administrators</h2><p className="text-xs text-muted-foreground">{admins.length} administrator{admins.length === 1 ? '' : 's'}</p></div><KeyRound className="w-5 h-5 text-muted-foreground" /></div>
          {error ? <div className="p-5 text-sm text-destructive">{error}<Button variant="outline" size="sm" className="ml-3" onClick={() => void loadAdmins()}>Retry</Button></div> : loading ? <p className="p-5 text-sm text-muted-foreground">Loading administrators…</p> : admins.length === 0 ? <p className="p-5 text-sm text-muted-foreground">No administrators found.</p> : <div className="divide-y divide-border">{admins.map(admin => <div key={admin.id} className="px-5 py-4 flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /><div className="min-w-0"><p className="text-sm font-medium truncate">{admin.email}</p><p className="text-xs text-muted-foreground">Added {new Date(admin.createdAt).toLocaleDateString()}{admin.lastSignInAt ? ` · Last sign-in ${new Date(admin.lastSignInAt).toLocaleDateString()}` : ' · Invitation pending'}</p></div></div>)}</div>}
        </section>
      </div>
    </div>
  )
}
