import { NextResponse } from 'next/server'
import { copySetCookieHeaders } from '@/shared/lib/copy-response-cookies'

describe('copySetCookieHeaders', () => {
  it('keeps httpOnly, secure, path and sameSite from Set-Cookie', () => {
    const source = NextResponse.next()
    source.cookies.set('sb-tb-portal-auth-token', 'tok', {
      httpOnly: true,
      secure: true,
      path: '/',
      sameSite: 'lax',
      maxAge: 3600,
    })
    const dest = NextResponse.redirect('http://localhost:3001/servicios/order/cmx1', 308)
    copySetCookieHeaders(source, dest)
    const header = dest.headers.getSetCookie().join('; ')
    expect(header).toMatch(/sb-tb-portal-auth-token=tok/)
    expect(header).toMatch(/HttpOnly/i)
    expect(header).toMatch(/Secure/i)
    expect(header).toMatch(/Path=\//i)
    expect(header).toMatch(/SameSite=lax/i)
  })

  it('does not drop flags the way cookies.set(name, value) does', () => {
    const source = NextResponse.next()
    source.cookies.set('sb-tb-portal-auth-token', 'tok', {
      httpOnly: true,
      secure: true,
      path: '/',
      sameSite: 'lax',
    })
    const dropped = NextResponse.redirect('http://localhost:3001/servicios/order/cmx1', 308)
    source.cookies.getAll().forEach((cookie) => {
      dropped.cookies.set(cookie.name, cookie.value)
    })
    const kept = NextResponse.redirect('http://localhost:3001/servicios/order/cmx1', 308)
    copySetCookieHeaders(source, kept)
    expect(dropped.headers.getSetCookie().join('; ')).not.toMatch(/HttpOnly/i)
    expect(kept.headers.getSetCookie().join('; ')).toMatch(/HttpOnly/i)
  })
})
