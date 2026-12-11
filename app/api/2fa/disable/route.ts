import { getUserForRequest } from '@/lib/dal'
import { checkTwoFactorRateLimit } from '@/lib/rate-limit'
import User from '@/models/User'
import { reply } from '@/utils/request'
import speakeasy from 'speakeasy'

/**
 * Disable 2fa
 *
 * @method POST
 * @body {token}
 * @route: /api/2fa/disable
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

    // Same scope as the login 2FA step: both guess against the same active
    // secret, so attempts can't be split across endpoints to get fresh tries
    const limit = await checkTwoFactorRateLimit('two_factor', String(user._id))
    if (!limit.ok) {
      return reply(
        `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`,
        429
      )
    }

    // Only "+field" selectors: returns all fields AND forces in the secret
    const usr = await User.findById(user._id).select('+twoFactorSecret')
    if (!usr) {
      return reply('Invalid User', 400)
    }

    if (!usr.twoFactorEnabled) {
      return reply('Two-factor authentication is not enabled', 409)
    }

    const SECRET = usr.twoFactorSecret
    if (typeof SECRET !== 'string' || SECRET.length === 0) {
      console.error('[2fa/disable] twoFactorEnabled=true but no secret', {
        userId: String(usr._id),
        schemaHasSecret: Boolean(User.schema.path('twoFactorSecret')),
      })
      return reply('2FA data is inconsistent. Contact support to reset it', 500)
    }

    const verified = speakeasy.totp.verify({
      secret: SECRET,
      encoding: 'base32',
      token,
      window: 1,
    })
    if (!verified) {
      return reply('Invalid code', 401)
    }

    const result = await User.updateOne(
      { _id: usr._id, twoFactorEnabled: true, twoFactorSecret: SECRET },
      {
        $set: { twoFactorEnabled: false },
        $unset: {
          twoFactorSecret: '',
          twoFactorPendingSecret: '',
          twoFactorPendingExpiresAt: '',
        },
      }
    )
    if (result.modifiedCount === 0) {
      return reply('2FA state changed. Please try again', 409)
    }

    limit.reset()

    return reply('2fa disabled', 200)
  } catch (error) {
    console.error('[2fa/disable]', error)
    return reply('Internal Server Error', 500)
  }
}
