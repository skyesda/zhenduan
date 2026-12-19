import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Fast retries and an isolated store keep the runtime assertions deterministic.
process.env.SAIG31_DATA_DIR = mkdtempSync(join(tmpdir(), 'saig31-runtime-'))
process.env.SAIG31_RETRY_MS = '10'
delete process.env.DEEPSEEK_API_KEY
delete process.env.SAIG31_MASTER_KEY
const store = await import('../server/store.mjs')
const guard = await import('../server/runtime/guard.mjs')
const audit = await import('../server/runtime/audit.mjs')
const { diagnose, validateReport } = await import('../server/engine.mjs')
const samples = JSON.parse(readFileSync(new URL('../public/samples.json', import.meta.url)))
const sample = samples[0]
const briefBody = {
  summary: sample.summary,
  cause: sample.cause,
  gap: sample.gap,
  candidates: [
    ...sample.plans.map((plan) => ({
      slot: plan.slot,
      title: plan.title,
      reason: plan.reason,
      kind: plan.kind,
      match: plan.match ?? 4,
      ready: plan.ready ?? 4,
    })),
    {
      slot: 'intake',
      title: '样本字段补齐',
      reason: '先核对样本字段是否齐全，再由业务人员确认可用范围。',
      kind: 'extract',
      match: 1,
      ready: 1,
    },
  ],
}
const detailBody = { plans: sample.plans.map((plan) => ({ title: plan.title, ...plan.detail })) }
const reply = (json) =>
  new Response(
    JSON.stringify({
      choices: [{ message: { content: JSON.stringify(json) }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 100, completion_tokens: 200 },
    }),
    { status: 200 },
  )

await store.saveProvider({
  preset: 'custom',
  label: '测试网关',
  baseUrl: 'https://api.example.com/v1',
  model: 'test-model',
  key: 'sk-unit-test-1234',
})

test('限流错误自动退避重试，成功后报告记录真实服务商与模型', async (t) => {
  guard.resetAll()
  let calls = 0
  t.mock.method(globalThis, 'fetch', async () => {
    calls++
    if (calls === 1) return new Response('{"error":{"message":"rate limited"}}', { status: 429 })
    return reply(calls === 2 ? briefBody : detailBody)
  })
  const report = await diagnose({ answers: sample.answers, name: '测试企业' })
  assert.equal(report.mode, 'test-model')
  assert.equal(report.provider, 'custom')
  assert.equal(report.providerLabel, '测试网关')
  assert.equal(calls, 3)
  validateReport(report)
})

test('字段超出建议字数时按句截断，不再整份回退本地规则', async (t) => {
  guard.resetAll()
  let calls = 0
  const long = '现状描述包含较多细节。'.repeat(15)
  t.mock.method(globalThis, 'fetch', async () => {
    calls++
    return reply(calls === 1 ? { ...briefBody, summary: long } : detailBody)
  })
  const report = await diagnose({ answers: sample.answers, name: '截断测试' })
  assert.equal(calls, 2)
  assert.equal(report.mode, 'test-model')
  assert.ok(report.summary.length <= 150)
  assert.ok(report.summary.endsWith('。'))
  validateReport(report)
  guard.resetAll()
})

test('密钥错误不重试，直接回退本地规则并给出原因', async (t) => {
  guard.resetAll()
  let calls = 0
  t.mock.method(globalThis, 'fetch', async () => {
    calls++
    return new Response('{"error":{"message":"invalid key"}}', { status: 401 })
  })
  const report = await diagnose({ answers: sample.answers })
  assert.equal(calls, 1)
  assert.equal(report.mode, 'local')
  assert.equal(report.reason, '密钥验证失败')
})

test('连续网络失败触发熔断，后续请求不再打到服务商，审计不含访谈原文', async (t) => {
  guard.resetAll()
  let calls = 0
  t.mock.method(globalThis, 'fetch', async () => {
    calls++
    throw new TypeError('fetch failed')
  })
  await diagnose({ answers: sample.answers })
  const second = await diagnose({ answers: sample.answers })
  assert.equal(second.reason, '模型服务连续失败，已暂停调用')
  assert.equal(guard.breakerState('custom').state, 'open')
  const frozen = calls
  const third = await diagnose({ answers: sample.answers })
  assert.equal(third.reason, '模型服务连续失败，已暂停调用')
  assert.equal(calls, frozen)
  const events = audit.recent(50)
  assert.ok(events.some((entry) => entry.provider === 'custom' && entry.status === 'error'))
  const serialized = JSON.stringify(events)
  assert.ok(!serialized.includes(sample.answers[0]))
  assert.ok(!serialized.includes(sample.answers[2]))
  guard.resetAll()
})
