import { NextResponse } from 'next/server'
import { getCurrentUser, publicUser } from '@/lib/auth'

export async function GET() {
  const user = await getCurrentUser()
  return user ? NextResponse.json({ authenticated: true, user: publicUser(user) }) : NextResponse.json({ authenticated: false }, { status: 401 })
}
