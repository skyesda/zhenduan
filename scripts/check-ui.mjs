import { listen } from '../server/http.mjs'

// Isolate UI checks from both an existing user session and the default port.
const server = await listen()
try {
  process.env.UI_TEST_URL = 'http://127.0.0.1:' + server.address().port
  await import('../tests/ui.mjs')
} finally {
  server.close()
  server.closeAllConnections()
}
