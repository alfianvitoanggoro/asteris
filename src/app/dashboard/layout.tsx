import { Sidebar } from '@/components/dashboard/sidebar'
import { UserNav } from '@/components/dashboard/user-nav'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ToastProvider } from '@/components/ui/toast'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get('accessToken')?.value

  if (!accessToken) {
    redirect('/')
  }

  const payload = await verifyToken(accessToken)
  if (!payload) {
    redirect('/')
  }

  // Fetch actual user data from database
  const user = await prisma.user.findUnique({
    where: { id: payload.userId as string },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  })

  if (!user) {
    redirect('/')
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-background">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-border/50 bg-card lg:block">
          <Sidebar role={user.role} />
        </aside>

        {/* Main Content */}
        <div className="flex flex-1 flex-col">
          {/* Header */}
          <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border/50 bg-card/80 backdrop-blur-md px-6">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-semibold text-foreground">Dashboard</h2>
            </div>
            <UserNav user={user} />
          </header>

          {/* Page Content */}
          <main className="flex-1 p-6 lg:p-8">
            <div className="mx-auto max-w-6xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
