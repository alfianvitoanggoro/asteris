import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

export async function POST() {
  const cookieStore = await cookies()
  const refreshToken = cookieStore.get('refreshToken')?.value

  if (refreshToken) {
    // Revoke token in DB
    await prisma.refreshToken.update({
      where: { token: refreshToken },
      data: { revoked: true },
    }).catch(() => {
        // Ignore error if token not found
    })
  }

  cookieStore.delete('accessToken')
  cookieStore.delete('refreshToken')

  return NextResponse.json({ success: true })
}
