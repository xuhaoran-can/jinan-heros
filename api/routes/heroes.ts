import { Router, type Request, type Response } from 'express'
import db from '../database.js'

const router = Router()

interface HeroRow {
  id: string
  name: string
  era: string
  title: string
  brief: string
  avatar: string
  biography: string
  system_prompt: string
  quote: string
}

interface TimelineEventRow {
  id: number
  hero_id: string
  year: string
  event: string
  detail: string
  sort_order: number
}

interface MapLocationRow {
  id: number
  hero_id: string
  name: string
  latitude: number
  longitude: number
  description: string
}

interface PresetQuestionRow {
  id: number
  hero_id: string
  question: string
  sort_order: number
}

/**
 * GET /api/heroes - 获取英雄列表（不含biography和system_prompt）
 */
router.get('/', (req: Request, res: Response): void => {
  const heroes = db.prepare(
    'SELECT id, name, era, title, brief, avatar FROM heroes ORDER BY id'
  ).all() as Omit<HeroRow, 'biography' | 'system_prompt'>[]

  res.json({ success: true, data: heroes })
})

/**
 * GET /api/heroes/map - 获取所有英雄的地图标注
 */
router.get('/map/locations', (req: Request, res: Response): void => {
  const locations = db.prepare(
    `SELECT ml.*, h.name as hero_name, h.era as hero_era, h.title as hero_title, h.avatar as hero_avatar
     FROM map_locations ml
     JOIN heroes h ON ml.hero_id = h.id
     ORDER BY h.id, ml.id`
  ).all() as (MapLocationRow & { hero_name: string; hero_era: string; hero_title: string; hero_avatar: string })[]

  const result = locations.map((loc) => ({
    id: loc.id,
    heroId: loc.hero_id,
    heroName: loc.hero_name,
    heroEra: loc.hero_era,
    heroTitle: loc.hero_title,
    heroAvatar: loc.hero_avatar,
    name: loc.name,
    latitude: loc.latitude,
    longitude: loc.longitude,
    description: loc.description,
  }))

  res.json({ success: true, data: result })
})

/**
 * GET /api/heroes/:id - 获取英雄详情（含全部信息）
 */
router.get('/:id', (req: Request, res: Response): void => {
  const { id } = req.params

  const hero = db.prepare(
    'SELECT * FROM heroes WHERE id = ?'
  ).get(id) as HeroRow | undefined

  if (!hero) {
    res.status(404).json({ success: false, error: '英雄不存在' })
    return
  }

  const timelineEvents = db.prepare(
    'SELECT * FROM timeline_events WHERE hero_id = ? ORDER BY sort_order'
  ).all(id) as TimelineEventRow[]

  const mapLocations = db.prepare(
    'SELECT * FROM map_locations WHERE hero_id = ?'
  ).all(id) as MapLocationRow[]

  const presetQuestions = db.prepare(
    'SELECT * FROM preset_questions WHERE hero_id = ? ORDER BY sort_order'
  ).all(id) as PresetQuestionRow[]

  res.json({
    success: true,
    data: {
      id: hero.id,
      name: hero.name,
      era: hero.era,
      title: hero.title,
      brief: hero.brief,
      avatar: hero.avatar,
      biography: hero.biography,
      systemPrompt: hero.system_prompt,
      quote: hero.quote,
      timelineEvents: timelineEvents.map((e) => ({
        year: e.year,
        event: e.event,
        detail: e.detail,
      })),
      mapLocations: mapLocations.map((l) => ({
        name: l.name,
        latitude: l.latitude,
        longitude: l.longitude,
        description: l.description,
      })),
      presetQuestions: presetQuestions.map((q) => q.question),
    },
  })
})

export default router
