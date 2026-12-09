import { encrypt_password, verify_password } from '@/lib/auth-backend'
import { getUserForRequest } from '@/lib/dal'
import { connect_database } from '@/lib/database'
import User from '@/models/User'
import { MIN_PWD_LENGTH } from '@/utils/constants'
import { is_same_origin, reply } from '@/utils/request'

/**
 * Update admin password
 *
 * @body
 * { cp, np } - cp = current-password, np = new password
 */
export async function PUT(request: Request) {
  try {
    if (!is_same_origin(request)) {
      return reply('Forbidden', 403)
    }
    let user
    try {
      user = await getUserForRequest()
    } catch {
      return reply('Unavailable', 503)
    }
    if (!user) {
      return reply('Unauthorized', 401)
    }
    const { cp, np } = await request.json()
    if (np.length < MIN_PWD_LENGTH) {
      return reply(`Password must be atlest ${MIN_PWD_LENGTH} char`, 400)
    }

    await connect_database()
    const usr = await User.findById(user._id).select('+password')
    if (!usr) {
      return reply('Invalid user', 400)
    }

    const is_cp_valid = await verify_password(cp, usr.password)
    if (!is_cp_valid) {
      return reply('Invalid password', 401)
    }
    const hash = await encrypt_password(np)
    const update_user = await User.findByIdAndUpdate(
      user._id,
      {
        password: hash,
      },
      { returnDocument: 'after' }
    )
    if (!update_user) {
      return reply('Failed to update', 400)
    }

    return reply('Updated successfully', 200)
  } catch {
    return reply('Server Unavailable', 500)
  }
}
