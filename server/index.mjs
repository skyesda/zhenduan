import { port } from './config.mjs'
import { listen } from './http.mjs'

try {
  await listen(port)
  console.log('知序 AI 已启动。请保持此窗口打开，按 Ctrl+C 退出。')
  console.log('http://127.0.0.1:' + port + '/')
} catch (error) {
  if (error.code !== 'EADDRINUSE') throw error
  console.error('端口 ' + port + ' 已在使用。请先关闭旧服务，或在 .env.local 中更改 PORT。')
  process.exitCode = 1
}
