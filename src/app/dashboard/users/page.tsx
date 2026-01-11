import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { UsersClient } from './client'

export default async function UsersPage() {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get('accessToken')?.value

  if (!accessToken) {
    redirect('/')
  }

  const payload = await verifyToken(accessToken)
  if (!payload) {
    redirect('/')
  }

  // Fetch user from database to get actual role (more reliable than JWT)
  const currentUser = await prisma.user.findUnique({
    where: { id: payload.userId as string },
    select: { id: true, role: true },
  })

  if (!currentUser || currentUser.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  return <UsersClient initialUsers={users} currentUserId={currentUser.id} />
}
