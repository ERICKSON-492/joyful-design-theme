import { useEffect, useState } from 'react'
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { getCurrentUser, logout } from '@/lib/auth'
import { Package, MessageSquare, LogOut, LayoutDashboard, ChevronLeft, Image, ShoppingBag, Grid3X3, FileText, Camera, Truck, CreditCard, Star, Boxes, Mail, BookOpen, Tag, MapPin, Palette, Users, BarChart3, KeyRound, ShieldCheck } from 'lucide-react'
import type { AuthUser } from '@/lib/auth'
import { useSEO } from '@/hooks/useSEO'
import { useAdminAlerts } from '@/hooks/useAdminAlerts'
import { Bell } from 'lucide-react'
import { desktopAlertsPermission, requestDesktopAlerts } from '@/lib/notify'

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Inventory', href: '/admin/inventory', icon: Boxes },
  { label: 'Books', href: '/books/', icon: BookOpen },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Logins', href: '/admin/logins', icon: KeyRound },
  { label: 'Admin Access', href: '/admin/access', icon: ShieldCheck },
  { label: 'Coupons', href: '/admin/coupons', icon: Tag },
  { label: 'Delivery Areas', href: '/admin/delivery-areas', icon: MapPin },
  { label: 'Custom Orders', href: '/admin/custom-orders', icon: Palette },
  { label: 'Hero Slides', href: '/admin/hero', icon: Image },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Reviews', href: '/admin/reviews', icon: Star },
  { label: 'Categories', href: '/admin/categories', icon: Grid3X3 },
  { label: 'Shipping', href: '/admin/shipping', icon: Truck },
  { label: 'Payments', href: '/admin/payments', icon: CreditCard },
  { label: 'Enquiries', href: '/admin/enquiries', icon: MessageSquare },
  { label: 'Site Content', href: '/admin/content', icon: FileText },
  { label: 'Chronicle Posts', href: '/admin/chronicle', icon: BookOpen },
  { label: 'Tribe Looks', href: '/admin/tribe-looks', icon: Camera },
  { label: 'Newsletter', href: '/admin/newsletter', icon: Mail },
]

export default function AdminLayout() {
  useSEO('Admin', undefined, undefined, true)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()
  useAdminAlerts(!!user)
  const [perm, setPerm] = useState(desktopAlertsPermission())

  useEffect(() => {
    const checkAccess = async () => {
      const { user: authUser } = await getCurrentUser()
      if (!authUser || authUser.role !== 'admin') {
        await logout().catch(() => {})
        navigate('/admin/login')
        setLoading(false)
        return
      }
      setUser(authUser)
      setLoading(false)
    }
    checkAccess()
  }, [navigate])

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login')
  }

  const currentNavItem = navItems.find(item => item.href === location.pathname) || navItems[0]
  const CurrentNavIcon = currentNavItem.icon

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><p className="text-muted-foreground">Loading...</p></div>
  if (!user) return null

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border flex flex-col shrink-0 hidden md:flex">
        <div className="p-6 border-b border-border">
          <h2 className="font-display text-lg font-bold text-foreground">USHANGA</h2>
          <p className="text-xs text-muted-foreground">Admin Panel</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                location.pathname === item.href
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-border space-y-2">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Site
          </Link>
          {perm === 'default' && (
            <button onClick={async () => setPerm(await requestDesktopAlerts())} className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full">
              <Bell className="w-4 h-4" /> Turn on desktop alerts
            </button>
          )}
          <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:text-destructive/80 transition-colors w-full">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-sm font-bold shrink-0">USHANGA Admin</h2>
          <div className="relative min-w-0 flex-1">
            <select
              aria-label="Admin navigation"
              value={currentNavItem.href}
              onChange={event => navigate(event.target.value)}
              className="w-full appearance-none rounded-md border border-border bg-background px-3 py-2 pr-8 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {navItems.map(item => <option key={item.href} value={item.href}>{item.label}</option>)}
            </select>
            <CurrentNavIcon aria-hidden="true" className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
          <button onClick={handleLogout} aria-label="Sign out" className="shrink-0 rounded-md p-2 text-destructive hover:bg-destructive/10">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-auto md:p-8 p-4 pt-16 md:pt-8">
        <Outlet />
      </main>
    </div>
  )
}
