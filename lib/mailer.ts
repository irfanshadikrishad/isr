import { Logger } from '@irfanshadikrishad/logger'
import { Resend } from 'resend'

const RESEND_KEY: string | null = process.env.RESEND_KEY || null
const log = Logger.child('mailer')
const resend = RESEND_KEY ? new Resend(RESEND_KEY) : null

export const MAIL_DEFAULT_LIMIT = 20
export const MAIL_MAX_LIMIT = 100 // Resend's documented maximum

export type MailPageOptions = { limit?: number; after?: string }

/**
 * Runs one paginated Resend list call.
 * @returns the Resend list ({ object, has_more, data }), or null on any failure.
 */
async function list_mails<T>(
  label: string,
  call: (client: Resend) => Promise<{
    data: T | null
    error: { message: string } | null
  }>
): Promise<T | null> {
  try {
    if (!resend) {
      log.FATAL('RESEND_KEY not found')
      return null
    }
    const { data, error } = await call(resend)
    if (error) {
      log.ERROR(`could not get ${label} mails: ${error.message}`)
      return null
    }
    return data
  } catch (error) {
    log.ERROR(`${(error as Error).message}`)
    return null
  }
}

/**
 * One page of received mails. `after` is the id of the last mail of the
 * previous page. Resend only honours `after` together with `limit`, so
 * `limit` is always sent.
 */
export function get_received_mails(options: MailPageOptions = {}) {
  const limit = options.limit ?? MAIL_DEFAULT_LIMIT
  return list_mails('received', (client) =>
    client.emails.receiving.list(
      options.after ? { limit, after: options.after } : { limit }
    )
  )
}

/** One page of sent mails. Same pagination rules as get_received_mails. */
export function get_sent_mails(options: MailPageOptions = {}) {
  const limit = options.limit ?? MAIL_DEFAULT_LIMIT
  return list_mails('sent', (client) =>
    client.emails.list(
      options.after ? { limit, after: options.after } : { limit }
    )
  )
}
