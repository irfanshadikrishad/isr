import { getUserForRequest } from '@/lib/dal'
import User from '@/models/User'
import { reply } from '@/utils/request'
import { NextResponse } from 'next/server'
import QRCode from 'qrcode'
import speakeasy from 'speakeasy'

const PENDING_TTL_MS = 10 * 60 * 1000 // 10 minutes

/**
 * Generate 2FA QR (pending until verified)
 *
 * @method GET
 * @route: /api/2fa/generate
 */
export async function GET() {
  try {
    const user = await getUserForRequest()
    if (!user?._id) {
      return reply('Invalid User', 400)
    }

    const usr = await User.findById(user._id).select('email twoFactorEnabled')
    if (!usr) {
      return reply('Invalid User', 400)
    }

    // Prevent re-keying an already active 2FA setup
    if (usr.twoFactorEnabled) {
      return reply('Two-factor authentication is already enabled', 409)
    }

    const secret = speakeasy.generateSecret({
      name: `irfanshadikrishad.dev [${usr.email}]`,
      issuer: 'irfanshadikrishad.dev',
    })

    if (!secret.base32 || !secret.otpauth_url) {
      return reply('Failed to generate secret', 500)
    }

    // Store as PENDING only. Atomic update, guarded against a concurrent enable.
    const result = await User.updateOne(
      { _id: usr._id, twoFactorEnabled: { $ne: true } },
      {
        $set: {
          twoFactorPendingSecret: secret.base32,
          twoFactorPendingExpiresAt: new Date(Date.now() + PENDING_TTL_MS),
        },
      }
    )
    if (result.matchedCount === 0) {
      return reply('Two-factor authentication is already enabled', 409)
    }

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url)

    return NextResponse.json(
      { qr: qrCodeUrl, secret: secret.base32 },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    console.error('[2fa/generate]', error)
    return reply('Internal Server Error', 500)
  }
}
