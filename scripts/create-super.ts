import User from '@/models/User'
import { BCRYPT_COST } from '@/utils/constants'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'

const MIN_PASSWORD_LENGTH = 10
const MAX_PASSWORD_BYTES = 72
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ask(question: string, hidden = false): Promise<string> {
  return new Promise((resolve) => {
    let muted = false
    const output = new Writable({
      write(chunk, _encoding, callback) {
        if (!muted) process.stdout.write(chunk)
        callback()
      },
    })
    const rl = createInterface({ input: process.stdin, output, terminal: true })
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) process.stdout.write('\n')
      resolve(answer)
    })
    muted = hidden
  })
}

function validate(
  name: string,
  email: string,
  password: string
): string | null {
  if (!name || name.length > 100)
    return 'Name is required (max 100 characters).'
  if (email.length > 254 || !EMAIL_PATTERN.test(email))
    return 'Enter a valid email address.'
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
    return `Password must be at most ${MAX_PASSWORD_BYTES} bytes.`
  }
  return null
}

async function main(): Promise<void> {
  const uri = process.env.MONGO_URI
  if (!uri) {
    console.log(uri)
    throw new Error('MONGO_URI is not set')
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 })
  const db_name = mongoose.connection.name
  console.log(`Connected to database "${db_name}"`)

  if (await User.exists({ role: 'super' })) {
    console.error('A super user already exists. Aborting.')
    process.exitCode = 1
    return
  }

  const name = (await ask('Name: ')).trim()
  const email = (await ask('Email: ')).trim().toLowerCase()
  const password = await ask('Password: ', true)
  const confirmation = await ask('Confirm password: ', true)

  if (password !== confirmation) {
    console.error('Passwords do not match.')
    process.exitCode = 1
    return
  }
  const problem = validate(name, email, password)
  if (problem) {
    console.error(problem)
    process.exitCode = 1
    return
  }
  if (await User.exists({ email })) {
    console.error('A user with this email already exists.')
    process.exitCode = 1
    return
  }

  const answer = await ask(
    `Create super user ${email} in "${db_name}"? (yes/no): `
  )
  if (answer.trim().toLowerCase() !== 'yes') {
    console.log('Cancelled.')
    return
  }

  const hash = await bcrypt.hash(password, BCRYPT_COST)
  try {
    const user = await User.create({
      name,
      email,
      password: hash,
      role: 'super',
    })
    console.log(`Created super user ${user.email} (${user._id})`)
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      console.error('A user with this email already exists.')
    } else {
      console.error('Failed to create the user.')
    }
    process.exitCode = 1
  }
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Unexpected error')
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
