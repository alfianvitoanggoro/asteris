'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, Key, Lock, TrendingUp, CheckCircle2, Sparkles } from 'lucide-react'

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [showWelcome, setShowWelcome] = useState(false)

  useEffect(() => {
    if (searchParams.get('welcome') === 'true') {
      setShowWelcome(true)
      router.replace('/dashboard')
    }
  }, [searchParams, router])

  const stats = [
    {
      title: 'Total Passwords',
      value: '12',
      change: '+2 this month',
      icon: Key,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Strong Passwords',
      value: '10',
      change: '83% of total',
      icon: Shield,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Weak Passwords',
      value: '2',
      change: 'Needs attention',
      icon: Lock,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
    },
    {
      title: 'Security Score',
      value: '85%',
      change: '+5% from last week',
      icon: TrendingUp,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
  ]

  return (
    <>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Welcome back! 👋</h1>
        <p className="mt-2 text-muted-foreground">
          Here's an overview of your password security
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`rounded-xl p-2.5 ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {stat.change}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="group cursor-pointer transition-all hover:shadow-soft">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="rounded-2xl bg-primary/10 p-3 transition-transform group-hover:scale-110">
                <Key className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Add New Password</p>
                <p className="text-sm text-muted-foreground">Store a new credential</p>
              </div>
            </CardContent>
          </Card>

          <Card className="group cursor-pointer transition-all hover:shadow-soft">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="rounded-2xl bg-emerald-500/10 p-3 transition-transform group-hover:scale-110">
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Security Check</p>
                <p className="text-sm text-muted-foreground">Analyze password strength</p>
              </div>
            </CardContent>
          </Card>

          <Card className="group cursor-pointer transition-all hover:shadow-soft">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="rounded-2xl bg-amber-500/10 p-3 transition-transform group-hover:scale-110">
                <Sparkles className="h-6 w-6 text-amber-500" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Generate Password</p>
                <p className="text-sm text-muted-foreground">Create a strong password</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Welcome Dialog */}
      <Dialog open={showWelcome} onOpenChange={setShowWelcome}>
        <DialogContent className="max-w-md text-center">
          <DialogHeader className="space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <CheckCircle2 className="h-8 w-8 text-primary" />
            </div>
            <DialogTitle className="text-2xl">Welcome Back!</DialogTitle>
            <DialogDescription className="text-base">
              You've successfully signed into SafeVault. Your passwords are safe and secure.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6">
            <Button onClick={() => setShowWelcome(false)} className="w-full">
              Get Started
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
