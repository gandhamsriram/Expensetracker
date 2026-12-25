import bcrypt from 'bcryptjs'
import { User } from '../models/index.js'
import { signToken } from '../utils/token.js'

export async function signup(req, res) {
  try {
    const { name, email, password } = req.body
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' })
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' })
    }
    const normalizedEmail = email.trim().toLowerCase()
    const exists = await User.findOne({ email: normalizedEmail })
    if (exists) {
      return res.status(409).json({ message: 'Email already registered.' })
    }
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    })
    const safeUser = { id: user.id, name: user.name, email: user.email }
    return res.status(201).json({ token: signToken(safeUser), user: safeUser })
  } catch (err) {
    console.error('Signup error:', err)
    return res.status(500).json({ message: 'Failed to create account.' })
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
    const safeUser = { id: user.id, name: user.name, email: user.email }
    return res.json({ token: signToken(safeUser), user: safeUser })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ message: 'Login failed.' })
  }
}

export async function getMe(req, res) {
  const user = await User.findOne({ email: req.userId }).select('-password')
  if (!user) return res.status(404).json({ message: 'User not found.' })
  return res.json(user)
}

export async function updateProfile(req, res) {
  try {
    const { name } = req.body
    if (!name?.trim()) return res.status(400).json({ message: 'Name cannot be empty.' })
    const updated = await User.findOneAndUpdate(
      { email: req.userId },
      { name: name.trim() },
      { new: true },
    ).select('-password')
    return res.json(updated)
  } catch (err) {
    console.error('Profile update error:', err)
    return res.status(500).json({ message: 'Failed to update profile.' })
  }
}

export async function updatePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters.' })
    }
    const user = await User.findOne({ email: req.userId })
    if (!user) return res.status(404).json({ message: 'User not found.' })
    const valid = await bcrypt.compare(currentPassword, user.password)
    if (!valid) return res.status(400).json({ message: 'Current password is incorrect.' })
    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()
    return res.json({ message: 'Password updated successfully.' })
  } catch (err) {
    console.error('Password change error:', err)
    return res.status(500).json({ message: 'Failed to update password.' })
  }
}
