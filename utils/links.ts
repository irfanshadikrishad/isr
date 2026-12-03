import { Logger } from '@irfanshadikrishad/logger'

const log = Logger.child('links')

/**
 * Check if a link is valid
 *
 * @example
 * is_valid_link('https://irfanshadikrishad.dev')
 * output: true
 */
export function is_valid_link(link: string): boolean {
  try {
    const url = new URL(link)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch (error) {
    log.ERROR(`Invalid link: ${link} | ${(error as Error).message}`)
    return false
  }
}

/**
 * Adds utm_source at the end of the link
 *
 * @example
 * add_utm_source('https://t2sports.store')
 * output: https://t2sports.store?utm_source=irfanshadikrishad.dev
 */
export function add_utm_source(link: string): string {
  try {
    if (!is_valid_link(link)) {
      return link
    }

    const url = new URL(link)
    url.searchParams.set('utm_source', 'irfanshadikrishad.dev')
    return url.toString()
  } catch (error) {
    log.ERROR(`${(error as Error).message}`)
    return link
  }
}
