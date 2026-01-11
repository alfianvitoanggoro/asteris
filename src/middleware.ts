import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken, signAccessToken } from '@/lib/auth'

export async function middleware(request: NextRequest) {
  // Public paths
  if (request.nextUrl.pathname === '/' || request.nextUrl.pathname.startsWith('/api/auth')) {
    return NextResponse.next()
  }

  // Protected paths (dashboard)
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    const accessToken = request.cookies.get('accessToken')?.value
    const refreshToken = request.cookies.get('refreshToken')?.value

    // 1. Validate Access Token
    if (accessToken) {
      const payload = await verifyToken(accessToken)
      if (payload) {
        // TODO: Check Token Role if needed
        return NextResponse.next()
      }
    }

    // 2. If Access Token invalid/missing, try Refresh Token
    if (refreshToken) {
      const payload = await verifyToken(refreshToken)
      if (payload) {
        // Refresh token is valid (crypto-wise). 
        // We can't check DB revocations in Middleware easily (Edge environment + Performance).
        // For strict security, we should, but standard pattern often trusts the signed JWT in middleware 
        // and lets API/Server Components check DB.
        
        // Issue new Access Token
        const newAccessToken = await signAccessToken({ userId: payload.userId, role: payload.role })
        
        const response = NextResponse.next()
        response.cookies.set('accessToken', newAccessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60, // 1 hour
        })
        return response
      }
    }

    // 3. Both invalid/missing -> Login
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|logo.png).*)'],
}
