import mongoose from 'mongoose'
import { readMongoUri } from '../config.ts'

export async function connect(uri = readMongoUri()) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 })
}

export const disconnect = () => mongoose.disconnect()
