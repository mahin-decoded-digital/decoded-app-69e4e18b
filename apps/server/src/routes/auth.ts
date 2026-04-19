import { Router } from 'express'
import { db } from '../lib/db.js'

const router = Router()

function generateToken() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

function mapUser(doc: any) {
  if (!doc) return doc;
  const { _id, password, token, ...rest } = doc;
  return { id: _id, ...rest };
}

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' })
  
  const existing = await db.collection('users').find({ email })
  if (existing.length > 0) return res.status(400).json({ error: 'Email already exists' })
  
  const token = generateToken()
  const userId = await db.collection('users').insertOne({ name, email, password, token })
  const user = await db.collection('users').findById(userId)
  
  res.status(201).json({ user: mapUser(user), token })
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body
  const users = await db.collection('users').find({ email })
  const user = users[0]
  
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }
  
  const token = generateToken()
  await db.collection('users').updateOne(user._id.toString(), { token })
  
  const updated = await db.collection('users').findById(user._id.toString())
  res.json({ user: mapUser(updated), token })
})

export default router