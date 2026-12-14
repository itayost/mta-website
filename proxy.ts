import { type NextRequest, NextResponse } from 'next/server'
import { SITE_HOST } from '@/lib/seo'

export function proxy(request: NextRequest) {
  const host = request.headers.get('host') ?? ''
  const env = process.env.VERCEL_ENV

  // Production: every non-canonical host (*.vercel.app aliases, bare mta.co.il)
  // gets a permanent redirect to www.mta.co.il so Google keeps a single copy.
  if (env === 'production' && host !== SITE_HOST) {
    const url = request.nextUrl.clone()
    url.protocol = 'https'
    url.host = SITE_HOST
    url.port = ''
    return NextResponse.redirect(url, 308)
  }

  const response = NextResponse.next()

  // Preview deployments must never be indexed.
  if (env === 'preview') {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }

  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set(
    'Permissions-Policy',
    'geolocation=(), microphone=(), camera=()'
  )

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
