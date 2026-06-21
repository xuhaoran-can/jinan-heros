import { Router, type Request, type Response } from 'express'
import db from '../database.js'

const router = Router()

interface HeroRow {
  id: string
  name: string
  system_prompt: string
}

interface ChatMessage {
  role: string
  content: string
}

router.post('/:heroId', async (req: Request, res: Response): Promise<void> => {
  const { heroId } = req.params
  const { messages } = req.body as { messages: ChatMessage[] }

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ success: false, error: 'messages 参数无效' })
    return
  }

  const hero = db.prepare(
    'SELECT id, name, system_prompt FROM heroes WHERE id = ?'
  ).get(heroId) as HeroRow | undefined

  if (!hero) {
    res.status(404).json({ success: false, error: '英雄不存在' })
    return
  }

  const apiKey = process.env.AI_API_KEY
  const apiBaseUrl = process.env.AI_API_BASE_URL
  const model = process.env.AI_MODEL

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  if (!apiKey || !apiBaseUrl || !model) {
    res.write(
      `data: ${JSON.stringify({ type: 'error', content: 'AI 服务未配置，请在 .env 文件中设置 AI_API_KEY、AI_API_BASE_URL 和 AI_MODEL 环境变量' })}\n\n`
    )
    res.write('data: [DONE]\n\n')
    res.end()
    return
  }

  const systemPrompt = hero.system_prompt
  const chatMessages = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ]

  try {
    const response = await fetch(`${apiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: chatMessages,
        stream: true,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      res.write(
        `data: ${JSON.stringify({ type: 'error', content: 'AI 服务请求失败: ' + response.status + ' ' + errorText })}\n\n`
      )
      res.write('data: [DONE]\n\n')
      res.end()
      return
    }

    const reader = response.body?.getReader()
    if (!reader) {
      res.write(
        `data: ${JSON.stringify({ type: 'error', content: 'AI 服务响应异常' })}\n\n`
      )
      res.write('data: [DONE]\n\n')
      res.end()
      return
    }

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue
        const data = trimmed.slice(6)
        if (data === '[DONE]') continue

        try {
          const parsed = JSON.parse(data)
          const content = parsed.choices?.[0]?.delta?.content
          if (content) {
            res.write(`data: ${JSON.stringify({ content })}\n\n`)
          }
        } catch {
          // skip invalid JSON
        }
      }
    }

    res.write('data: [DONE]\n\n')
    res.end()
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err)
    console.error('Chat API error:', errMsg)
    res.write(
      `data: ${JSON.stringify({ type: 'error', content: 'AI 服务调用异常: ' + errMsg })}\n\n`
    )
    res.write('data: [DONE]\n\n')
    res.end()
  }
})

export default router
