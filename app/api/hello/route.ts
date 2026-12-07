import { NextResponse } from 'next/server'

export function GET() {
  return NextResponse.json({
    message: 'StudySync API is running.',
    service: 'studysync',
    timestamp: new Date().toISOString(),
  })
}
