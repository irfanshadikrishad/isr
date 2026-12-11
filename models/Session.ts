import type { InferSchemaType } from 'mongoose'
import mongoose from 'mongoose'

const { Schema, model, models } = mongoose

const sessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

// MongoDB removes the document once expiresAt has passed (sweep runs ~every minute)
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export type SessionType = InferSchemaType<typeof sessionSchema>

const Session = models.Session || model<SessionType>('Session', sessionSchema)

export default Session
