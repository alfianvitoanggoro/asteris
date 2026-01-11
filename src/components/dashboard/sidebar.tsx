'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Users, Vault } from 'lucide-react'
import Image from 'next/image'

interface SidebarProps {
  role?: string
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/vault', label: 'Vault', icon: Vault },
  ]

  if (role === 'ADMIN') {
    links.push({ href: '/dashboard/users', label: 'Users', icon: Users })
  }

  return (
    <div className="flex h-full flex-col">
      {/* Logo Area */}
      <div className="flex h-16 items-center justify-center border-b border-border/50 px-4">
        <Link href="/dashboard" className="flex items-center">
          <Image
            src="/logo.png"
            alt="Asteris"
            width={140}
            height={40}
            className="h-24 w-auto"
            priority
          />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-primary" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className={cn(
                "h-5 w-5 transition-transform duration-200 group-hover:scale-110",
              )} />
              {link.label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4">
        <div className="rounded-xl bg-linear-to-br from-primary/5 to-secondary/30 p-4">
          <p className="text-xs font-medium text-foreground">Secured by Asteris</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Your passwords are encrypted
          </p>
        </div>
      </div>
    </div>
  )
}
