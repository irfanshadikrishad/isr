import {
  Feather,
  FolderCode,
  LayoutDashboard,
  Mail,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
}

// Single source of truth: add a new admin section here, then create
// app/admin/<section>/page.tsx. Sidebar, mobile nav and topbar title update automatically.
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Mails', href: '/admin/mails', icon: Mail },
  { label: 'Blogs', href: '/admin/blogs', icon: Feather },
  { label: 'Projects', href: '/admin/projects', icon: FolderCode },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
]

// Matches the section itself and any nested route, e.g. /admin/mails/123
export function is_active(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}
