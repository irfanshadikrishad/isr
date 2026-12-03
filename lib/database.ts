import { Logger } from '@irfanshadikrishad/logger'
import mongoose, { connect } from 'mongoose'

const log = Logger.child('database')
const URI: string | undefined = process.env.MONGO_URI
let connection: Promise<typeof mongoose> | null = null
enum DatabaseStatus {
  CONNECTED = 'CONNECTED',
  FAILED = 'FAILED',
}

/**
 * Gracefully connect to mongodb database
 *
 * @returns
 * CONNECTED | FAILED
 */
export async function connect_database(): Promise<DatabaseStatus> {
  try {
    if (!URI) {
      log.FATAL('MONGO_URI not found.')
      return DatabaseStatus.FAILED
    }

    if (mongoose.connection.readyState === 1) {
      return DatabaseStatus.CONNECTED
    }

    connection ??= connect(URI)

    await connection

    log.SUCCESS('Connected')
    return DatabaseStatus.CONNECTED
  } catch (error) {
    connection = null
    log.FATAL((error as Error).message)
    return DatabaseStatus.FAILED
  }
}
