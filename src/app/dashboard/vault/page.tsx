import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { VaultClient } from './client'

export default async function VaultPage() {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get('accessToken')?.value

  if (!accessToken) {
    redirect('/')
  }

  const payload = await verifyToken(accessToken)
  if (!payload) {
    redirect('/')
  }

  const items = await prisma.safeBoxItem.findMany({
    where: { userId: payload.userId as string },
    orderBy: { createdAt: 'desc' },
  })

  return <VaultClient initialItems={items} />
}
