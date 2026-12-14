import { mail_page_response } from '@/lib/mail-page'
import { get_received_mails } from '@/lib/mailer'
import { reply } from '@/utils/request'
import { Logger } from '@irfanshadikrishad/logger'

const log = Logger.child('mail').child('received')

/**
 * List received mails, one page at a time
 *
 * @method POST
 * @body { limit?: number (1-100), after?: string }
 * @route: /api/mail/received
 */
export async function POST(request: Request) {
  try {
    return await mail_page_response(request, get_received_mails)
  } catch (error) {
    log.ERROR(`${(error as Error).message}`, error)
    return reply('Internal Server Error', 500)
  }
}
