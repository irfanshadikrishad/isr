import { getUserForRequest } from '@/lib/dal'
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

    const usr = await User.findById(user._id).select(
      '+twoFactorPendingSecret +twoFactorPendingExpiresAt twoFactorEnabled'
    )
    if (!usr) {
      return reply('Invalid User', 400)
    }
    if (usr.twoFactorEnabled) {
      return reply('Two-factor authentication is already enabled', 409)
    }
    if (
      !usr.twoFactorPendingSecret ||
      !usr.twoFactorPendingExpiresAt ||
      usr.twoFactorPendingExpiresAt.getTime() < Date.now()
    ) {
      return reply('Setup expired. Please generate a new QR code', 410)
    }

    const valid = speakeasy.totp.verify({
      secret: usr.twoFactorPendingSecret,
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
        twoFactorPendingSecret: usr.twoFactorPendingSecret,
      },
      {
        $set: {
          twoFactorEnabled: true,
          twoFactorSecret: usr.twoFactorPendingSecret,
        },
        $unset: { twoFactorPendingSecret: '', twoFactorPendingExpiresAt: '' },
      }
    )
    if (result.modifiedCount === 0) {
      return reply('Setup state changed. Please try again', 409)
    }

    return NextResponse.json(
      { success: true },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    console.error('[2fa/verify]', error)
    return reply('Internal Server Error', 500)
  }
}
