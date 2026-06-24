// 启动脚本 - 包装 server.ts，屏蔽 dotenv 敏感信息输出
import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const child = spawn('npx tsx api/server.ts', [], {
  cwd: __dirname,
  shell: true,
  stdio: ['inherit', 'pipe', 'pipe'],
  windowsHide: true
})

// 过滤输出，隐藏 dotenv 注入信息和 API 密钥
const filter = (data) => {
  const str = data.toString()
  if (str.includes('injected env') || str.includes('AI_API')) return
  process.stdout.write(str)
}

child.stdout.on('data', filter)
child.stderr.on('data', filter)

child.on('close', (code) => {
  if (code !== 0) {
    console.log(`\n服务器已停止 (退出码: ${code})`)
  }
})

// 传递退出信号
process.on('SIGINT', () => child.kill('SIGINT'))
process.on('SIGTERM', () => child.kill('SIGTERM'))
