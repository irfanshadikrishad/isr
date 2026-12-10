import { getUserForRequest } from '@/lib/dal'
import User, { UserType } from '@/models/User'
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
    const usr: UserType | null = await User.findById(user._id)
    if (!usr) {
      return reply('Invalid User', 400)
    }
    const SECRET = usr.twoFactorSecret
    if (!SECRET) {
      return reply('2fa not enabled', 400)
    }
    const { token } = await request.json()
    if (!token) {
      return reply('Verification token required', 401)
    }
    const verified = speakeasy.totp.verify({
      secret: SECRET,
      encoding: 'base32',
      token,
      window: 2,
    })
    if (!verified) {
      return reply('Invalid code', 401)
    }

    // cleanup
    usr.twoFactorSecret = null
    usr.twoFactorEnabled = false

    return reply('2fa disabled', 200)
  } catch (error) {
    return reply(`${(error as Error).message}`, 500)
  }
}
