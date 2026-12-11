import { getUserForRequest } from '@/lib/dal'
import User from '@/models/User'
import { reply } from '@/utils/request'
import { Logger } from '@irfanshadikrishad/logger'
import { NextResponse } from 'next/server'
import QRCode from 'qrcode'
import speakeasy from 'speakeasy'

const log = Logger.child('2fa').child('generate')
const PENDING_TTL_MS = 10 * 60 * 1000 // 10 minutes

/**
 * Generate 2FA QR (pending until verified)
 *
 * @method POST (state-changing, and never prerendered at build time)
 * @route: /api/2fa/generate
 */
export async function POST() {
  try {
    if (
      !User.schema.path('twoFactorPendingSecret') ||
      !User.schema.path('twoFactorPendingExpiresAt')
    ) {
      console.error(
        '[2fa/generate] User schema is missing twoFactorPending* fields. ' +
          'Add them to the schema and restart the dev server.'
      )
      return reply('Server misconfiguration', 500)
    }

    const user = await getUserForRequest()
    if (!user?._id) {
      return reply('Invalid User', 400)
    }

    const usr = await User.findById(user._id).select('email twoFactorEnabled')
    if (!usr) {
      return reply('Invalid User', 400)
    }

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
    if (result.modifiedCount === 0) {
      log.ERROR('[2fa/generate] pending secret was not persisted')
      return reply('Failed to store setup state', 500)
    }

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url)

    return NextResponse.json(
      { qr: qrCodeUrl, secret: secret.base32 },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    log.ERROR('[2fa/generate]', error)
    return reply('Internal Server Error', 500)
  }
}
