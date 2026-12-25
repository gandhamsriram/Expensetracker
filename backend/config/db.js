import mongoose from 'mongoose'

const globalCache = globalThis.__mongooseCache || { conn: null, promise: null }
globalThis.__mongooseCache = globalCache

export async function connectDB() {
  const uri = process.env.MONGO_URI
  if (!uri) {
    throw new Error('Missing MONGO_URI environment variable')
  }

  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
      })
      .then((m) => {
        console.log(`Connected to MongoDB Atlas database: ${m.connection.name}`)
        return m
      })
      .catch((err) => {
        globalCache.promise = null
        throw err
      })
  }

  globalCache.conn = await globalCache.promise
  return globalCache.conn
}
