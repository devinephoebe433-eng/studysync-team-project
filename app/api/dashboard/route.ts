import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getDashboard } from '@/lib/data'

export async function GET() {
  if (!(await getSession())) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  return NextResponse.json(getDashboard())
}
