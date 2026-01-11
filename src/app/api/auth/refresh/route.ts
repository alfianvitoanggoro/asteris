import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signAccessToken, signRefreshToken, verifyToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST() {
  const cookieStore = await cookies()
  const refreshToken = cookieStore.get('refreshToken')?.value

  if (!refreshToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Verify signature first
  const payload = await verifyToken(refreshToken)
  if (!payload) {
     return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }

  // Check DB
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
    include: { user: true },
  })

  if (!storedToken || storedToken.revoked) {
     // Reuse detection could happen here (revoke all user tokens if reused)
     return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }

  // Rotate tokens
  const newAccessToken = await signAccessToken({ userId: storedToken.userId, role: storedToken.user.role })
  const newRefreshToken = await signRefreshToken({ userId: storedToken.userId })

  // Revoke old, create new
  await prisma.$transaction([
    prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { revoked: true }
    }),
    prisma.refreshToken.create({
        data: {
            token: newRefreshToken,
            userId: storedToken.userId,
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
        }
    })
  ])

  cookieStore.set('accessToken', newAccessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60, // 1 hour
    path: '/',
  })

  cookieStore.set('refreshToken', newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 1 day
    path: '/',
  })

  return NextResponse.json({ success: true })
}
