import { Logger } from '@irfanshadikrishad/logger'
import { compare, hash } from 'bcryptjs'
import process from 'node:process'

const log = Logger.child('bcrypt')

export const SALT: number = Number(process.env.BCRYPT_SALT) || 12

/**
 * Hash the plaintext password
 * @param plaintext_password - The user's plain text password
 * @returns Promise<string | null> - Hashed password or null if failed
 */
export const bcrypt_hash = async (
  plaintext_password: string
): Promise<string | null> => {
  try {
    const passwordHash: string = await hash(plaintext_password, SALT)
    return passwordHash
  } catch (error) {
    log.ERROR(`${(error as Error).message}`)
    return null
  }
}

/**
 * Verify the password
 * @param password - The user's input password
 * @param passwordHash - The stored hashed password
 * @returns Promise<boolean> - True if matched, false otherwise
 */
export const bcrypt_compare = async (
  password: string,
  passwordHash: string
): Promise<boolean> => {
  try {
    const match: boolean = await compare(password, passwordHash)
    return match
  } catch (error) {
    log.ERROR(`${(error as Error).message}`)
    return false
  }
}
