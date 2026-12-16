import { fetch_reviews } from '@/lib/reviews'
import { Logger } from '@irfanshadikrishad/logger'
import { NextResponse, connection } from 'next/server'

const log = Logger.child('api/reviews')

export async function GET() {
  // Must stay OUTSIDE the try/catch: during prerender this rejects on purpose,
  // and Next needs to see that rejection instead of our catch block.
  // Keeps this handler request-time so the build never queries the database.
  await connection()

  try {
    const reviews = await fetch_reviews()
    return NextResponse.json({ reviews })
  } catch (error) {
    log.ERROR(`${(error as Error).message}`)
    return NextResponse.json(
      { error: 'Failed to load reviews' },
      { status: 500 }
    )
  }
}
