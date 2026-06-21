import { Router, type Request, type Response } from 'express'
import db from '../database.js'

const router = Router()

interface TributeRow {
  id: number
  nickname: string
  content: string
  created_at: string
}

/**
 * GET /api/tributes?page=1&limit=20 - 获取留言列表，按时间倒序
 */
router.get('/', (req: Request, res: Response): void => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20))
  const offset = (page - 1) * limit

  const tributes = db.prepare(
    'SELECT * FROM tributes ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(limit, offset) as TributeRow[]

  const formatted = tributes.map((t) => ({
    id: t.id,
    nickname: t.nickname,
    content: t.content,
    createdAt: t.created_at,
  }))

  res.json({ success: true, data: formatted })
})

/**
 * POST /api/tributes - 发布留言
 */
router.post('/', (req: Request, res: Response): void => {
  const { nickname, content } = req.body as { nickname: string; content: string }

  if (!nickname || !content) {
    res.status(400).json({ success: false, error: '昵称和内容不能为空' })
    return
  }

  if (nickname.length > 20) {
    res.status(400).json({ success: false, error: '昵称不能超过20个字符' })
    return
  }

  if (content.length > 500) {
    res.status(400).json({ success: false, error: '内容不能超过500个字符' })
    return
  }

  const result = db.prepare(
    'INSERT INTO tributes (nickname, content) VALUES (?, ?)'
  ).run(nickname.trim(), content.trim())

  const tribute = db.prepare(
    'SELECT * FROM tributes WHERE id = ?'
  ).get(result.lastInsertRowid) as TributeRow

  res.json({
    success: true,
    data: {
      id: tribute.id,
      nickname: tribute.nickname,
      content: tribute.content,
      createdAt: tribute.created_at,
    },
  })
})

export default router
