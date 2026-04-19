import { Router } from 'express'
import { db } from '../lib/db.js'

const router = Router()

// Middleware to extract user from token
async function authMiddleware(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  const token = authHeader.split(' ')[1]
  
  const users = await db.collection('users').find({ token })
  if (!users || users.length === 0) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  req.user = users[0]
  next()
}

router.use(authMiddleware)

function mapId(doc: any) {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

// GET /api/tasks
router.get('/', async (req: any, res: any) => {
  const tasks = await db.collection('tasks').find({ userId: req.user._id.toString() })
  res.json(tasks.map(mapId))
})

// POST /api/tasks
router.post('/', async (req: any, res: any) => {
  const tasks = await db.collection('tasks').find({ userId: req.user._id.toString() })
  const maxOrder = tasks.reduce((max: number, t: any) => Math.max(max, t.order || 0), 0)
  
  const taskData = {
    ...req.body,
    userId: req.user._id.toString(),
    order: maxOrder + 1,
    deleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  const id = await db.collection('tasks').insertOne(taskData)
  const task = await db.collection('tasks').findById(id)
  res.status(201).json(mapId(task))
})

// PUT /api/tasks/reorder
router.put('/reorder', async (req: any, res: any) => {
  const { draggedId, targetId, draggedOrder, targetOrder } = req.body
  await db.collection('tasks').updateOne(draggedId, { order: targetOrder, updatedAt: new Date().toISOString() })
  await db.collection('tasks').updateOne(targetId, { order: draggedOrder, updatedAt: new Date().toISOString() })
  res.json({ success: true })
})

// PUT /api/tasks/:id/soft
router.put('/:id/soft', async (req: any, res: any) => {
  const ok = await db.collection('tasks').updateOne(req.params.id, { 
    deleted: true, 
    deletedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })
  if (!ok) return res.status(404).json({ error: 'Not found' })
  const task = await db.collection('tasks').findById(req.params.id)
  res.json(mapId(task))
})

// PUT /api/tasks/:id/restore
router.put('/:id/restore', async (req: any, res: any) => {
  const ok = await db.collection('tasks').updateOne(req.params.id, { 
    deleted: false, 
    deletedAt: null,
    updatedAt: new Date().toISOString()
  })
  if (!ok) return res.status(404).json({ error: 'Not found' })
  const task = await db.collection('tasks').findById(req.params.id)
  res.json(mapId(task))
})

// PUT /api/tasks/:id
router.put('/:id', async (req: any, res: any) => {
  const id = req.params.id;
  const updates = req.body;
  
  const existingTask = await db.collection('tasks').findById(id)
  if (!existingTask) return res.status(404).json({ error: 'Not found' })
  
  const wasCompleted = existingTask.completed
  const isNowCompleted = updates.completed ?? existingTask.completed
  
  await db.collection('tasks').updateOne(id, {
    ...updates,
    updatedAt: new Date().toISOString()
  })
  
  const updatedTask = await db.collection('tasks').findById(id)
  let createdTask = null;
  
  // Handle recurring logic when marked as completed for the first time
  if (!wasCompleted && isNowCompleted && existingTask.recurring && existingTask.recurring !== 'none') {
    const nextDate = new Date(existingTask.date)
    if (existingTask.recurring === 'daily') {
      nextDate.setUTCDate(nextDate.getUTCDate() + 1)
    } else {
      nextDate.setUTCDate(nextDate.getUTCDate() + 7)
    }
    
    const year = nextDate.getUTCFullYear()
    const month = String(nextDate.getUTCMonth() + 1).padStart(2, '0')
    const day = String(nextDate.getUTCDate()).padStart(2, '0')
    const nextDateStr = `${year}-${month}-${day}`
    
    const allTasks = await db.collection('tasks').find({ userId: req.user._id.toString() })
    const futureExists = allTasks.some((t: any) => t.title === existingTask.title && t.date === nextDateStr)
    
    if (!futureExists) {
      const maxOrder = allTasks.reduce((max: number, t: any) => Math.max(max, t.order || 0), 0)
      
      const newTaskData = {
        userId: existingTask.userId,
        title: existingTask.title,
        notes: existingTask.notes || '',
        completed: false,
        date: nextDateStr,
        deleted: false,
        recurring: existingTask.recurring,
        dueDate: nextDateStr,
        hasReminder: existingTask.hasReminder || false,
        priority: existingTask.priority || 'medium',
        tags: existingTask.tags || [],
        order: maxOrder + 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      const newId = await db.collection('tasks').insertOne(newTaskData)
      const nt = await db.collection('tasks').findById(newId)
      createdTask = mapId(nt)
    }
  }
  
  res.json({ updated: mapId(updatedTask), created: createdTask })
})

// DELETE /api/tasks/:id
router.delete('/:id', async (req: any, res: any) => {
  const ok = await db.collection('tasks').deleteOne(req.params.id)
  if (!ok) return res.status(404).json({ error: 'Not found' })
  res.json({ success: true })
})

export default router