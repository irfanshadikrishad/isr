import type { Document, InferSchemaType } from 'mongoose'
import mongoose from 'mongoose'

const { Schema, model, models } = mongoose

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    mail: { type: String, required: false, default: null },
    role: {
      type: String,
      enum: ['user', 'super', 'manager', 'author'],
      required: true,
    },
    twoFactorSecret: String,
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    twoFactorPendingSecret: { type: String, select: false },
    twoFactorPendingExpiresAt: { type: Date, select: false },
  },
  { timestamps: true }
)

export type UserType = InferSchemaType<typeof userSchema> & Document

const User = models.User || model<UserType>('User', userSchema)

export default User
