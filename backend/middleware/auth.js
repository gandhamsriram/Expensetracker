import { verifyToken } from '../utils/token.js'

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' })
  }
  try {
    const decoded = verifyToken(token)
    req.userId = decoded.email
    req.userObjectId = decoded.id
    return next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}
