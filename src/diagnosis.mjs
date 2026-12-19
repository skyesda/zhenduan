// The server emits one JSON event per line. A network chunk may split any
// event, including in the middle of a Chinese character.
export async function requestDiagnosis(input, signal, onStage) {
  const response = await fetch('/api/diagnose', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal,
  })
  if (!response.ok || !response.body) throw new Error('诊断请求失败')
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      buffer += value || ''
      const lines = buffer.split('\n')
      buffer = done ? '' : lines.pop()
      for (const line of lines) {
        if (!line.trim()) continue
        const event = JSON.parse(line)
        if (event.stage) onStage(event.stage)
        if (event.result) return event.result
      }
      if (done) throw new Error('未收到完整的诊断结果')
    }
  } finally {
    reader.releaseLock()
  }
}
