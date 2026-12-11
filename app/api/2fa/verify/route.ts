import { getUserForRequest } from '@/lib/dal'
import { checkTwoFactorRateLimit } from '@/lib/rate-limit'
import User from '@/models/User'
import { reply } from '@/utils/request'
import { NextResponse } from 'next/server'
import speakeasy from 'speakeasy'

/**
 * Verify TOTP and activate 2FA
 *
 * @method POST
 * @route: /api/2fa/verify
 * @body { token: string } 6-digit code
 */
export async function POST(request: Request) {
  try {
    // Fail loudly if the compiled model is stale or the schema lacks the fields
    // (Mongoose strict mode would otherwise silently drop them from $set).
    if (
      !User.schema.path('twoFactorSecret') ||
      !User.schema.path('twoFactorPendingSecret') ||
      !User.schema.path('twoFactorPendingExpiresAt')
    ) {
      console.error(
        '[2fa/verify] User schema is missing twoFactor* fields. ' +
          'Add them to the schema and restart the dev server.'
      )
      return reply('Server misconfiguration', 500)
    }

    const user = await getUserForRequest()
    if (!user?._id) {
      return reply('Invalid User', 400)
    }

    let token: unknown
    try {
      ;({ token } = await request.json())
    } catch {
      return reply('Invalid request body', 400)
    }
    if (typeof token !== 'string' || !/^\d{6}$/.test(token)) {
      return reply('Invalid code format', 400)
    }

    // Every well-formed guess counts, right or wrong
    const limit = await checkTwoFactorRateLimit(
      'two_factor_setup',
      String(user._id)
    )
    if (!limit.ok) {
      return reply(
        `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`,
        429
      )
    }

    // Only "+field" selectors: returns all fields AND forces in select:false ones
    const usr = await User.findById(user._id).select(
      '+twoFactorPendingSecret +twoFactorPendingExpiresAt'
    )
    if (!usr) {
      return reply('Invalid User', 400)
    }
    if (usr.twoFactorEnabled) {
      return reply('Two-factor authentication is already enabled', 409)
    }

    const pending = usr.twoFactorPendingSecret
    if (
      typeof pending !== 'string' ||
      pending.length === 0 ||
      !usr.twoFactorPendingExpiresAt ||
      usr.twoFactorPendingExpiresAt.getTime() < Date.now()
    ) {
      return reply('Setup expired. Please generate a new QR code', 410)
    }

    const valid = speakeasy.totp.verify({
      secret: pending,
      encoding: 'base32',
      token,
      window: 1, // tolerate ±30s clock drift
    })
    if (!valid) {
      return reply('Invalid verification code', 401)
    }

    // Promote pending -> active atomically
    const result = await User.updateOne(
      {
        _id: usr._id,
        twoFactorEnabled: { $ne: true },
        twoFactorPendingSecret: pending,
      },
      {
        $set: { twoFactorEnabled: true, twoFactorSecret: pending },
        $unset: { twoFactorPendingSecret: '', twoFactorPendingExpiresAt: '' },
      }
    )
    if (result.modifiedCount === 0) {
      return reply('Setup state changed. Please try again', 409)
    }

    // Read back via the raw driver (bypasses schema/strict mode) to confirm the
    // secret really landed. If not, roll back so the account is never half-enabled.
    const stored = await User.collection.findOne(
      { _id: usr._id },
      { projection: { twoFactorSecret: 1 } }
    )
    if (stored?.twoFactorSecret !== pending) {
      console.error('[2fa/verify] secret was not persisted; rolling back', {
        userId: String(usr._id),
      })
      await User.collection.updateOne(
        { _id: usr._id },
        { $set: { twoFactorEnabled: false } }
      )
      return reply('Failed to activate 2FA. Please try again', 500)
    }

    limit.reset()

    return NextResponse.json(
      { success: true },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    console.error('[2fa/verify]', error)
    return reply('Internal Server Error', 500)
  }
}
