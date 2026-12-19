// Optional model experiment on made-up texts only. No booking data, answers or
// expected labels leave this process. Do not substitute customer documents.
import { key, model } from '../server/config.mjs'
import { csv, results, evaluate, path } from './replay.mjs'
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'

// Front desk marks the request type for new requests when copying into the form.
const texts = [
  '想订江岸园区的松厅，2026年12月21日早上九点到十点。',
  '2026-12-21 江岸松厅 09:10～09:50 帮我留一下。',
  '江岸，2026/12/21，早上八点整至十点半，用松厅。',
  '申请 2026-12-21 08:30 至 09:01，松厅，江岸园区。',
  '请预留江岸松厅。2026年12月21日上午9点59分至10点15分。',
  '开会用松厅，江岸园区，2026-12-21 上午九点半起，到十一点半结束。',
  '2026/12/21 上午8时至9时，江岸的松厅。',
  '江岸，松厅，2026年12月21日上午十点到十一点。',
  '江岸松厅，2026-12-21 中午12点至下午1点。',
  '武昌园区松厅，2026年12月21日，上午九点到十点，谢谢。',
  '松厅在江岸那边，2026-12-21 下午两点到三点可以吗？',
  '订竹厅。江岸园区，2026-12-21，早上09:00开始，10:00结束。',
  '江岸竹厅 2026/12/21 10:15-10:45 使用。',
  '2026-12-22 早九点到十点，申请江岸园区松厅。',
  '江岸园区的松厅，2026年12月23日 9:00-10:00。',
  '江岸松厅 2026年12月21日，下午一点十分到一点四十分。',
  '时间 2026-12-21 11:59 至 14:00。地点江岸松厅。',
  '原单A101改期到2026-12-21 上午九点到十点，江岸松厅。',
  '改期，订单 A101，江岸园区松厅 2026年12月21日9:30至11:20。',
  '把A102调到2026/12/21 江岸松厅 09:30到11:30。',
  '要改期，江岸松厅，2026-12-21 上午九点半到十点。原单号稍后补。',
  '改订单 X，江岸的松厅，2026年12月21日 09:30至10:00。',
  '帮忙订松厅，2026年12月21日上午九点到十点。',
  '江岸园区订一间会议室，2026-12-21 09:00-10:00。房间未定。',
  '江岸松厅早上九点至十点，日期再商量。',
  '申请江岸松厅，2026-12-21 上午9点开始，结束时间稍后补。',
  '江岸松厅，2026/12/21，开始10:00，结束09:00。',
  '江岸，松厅，2026-12-21，开始十点整，结束十点整，均为上午。',
  '江岸园区松厅，2026-12-21 23:00 到 25:00。',
  '2026年12月21日下午2点半至4点15分，武昌的松厅。',
].map((s, i) => (i >= 17 && i <= 21 ? s : '【新订】' + s))
assert.equal(texts.length, results.length)
assert.ok(key, '此项测试需要配置官方 API')
const fields = ['site', 'room', 'date', 'start', 'end', 'action', 'origin']
const instruction = `把下列虚构的会议室申请分别转成JSON，禁止跨行引用、判断冲突、补全或纠正缺项。输出 {"rows":[[行号,"园区名(不含园区二字)","会议室名(保留厅字)","YYYY-MM-DD","HH:MM","HH:MM","新订或改期","原单号"]]}。各行独立，行号用整数，其他字段用字符串。仅按原文或前台标记区分新订和改期，不得默认状态，缺失字段一律空字符串。起止颠倒、相同或超界仍如实按原顺序提取，禁止调整日期或时间。保留原单号字母。只输出JSON。`
const start = Date.now()
const response = await fetch('https://api.deepseek.com/chat/completions', {
  method: 'POST',
  redirect: 'error',
  signal: AbortSignal.timeout(60000),
  headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model,
    temperature: 0,
    thinking: { type: 'disabled' },
    max_tokens: 3000,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: instruction },
      { role: 'user', content: JSON.stringify(texts.map((s, i) => [i + 1, s])) },
    ],
  }),
})
assert.ok(response.ok, 'HTTP ' + response.status)
const { rows } = JSON.parse((await response.json()).choices[0].message.content)
assert.equal(rows.length, results.length)
const mismatches = [],
  wrongDecisions = [],
  tickets = []
const table = results.map((r) => {
  const row = rows.find((x) => x[0] === r.i)
  assert.equal(row?.length, 8)
  const q = Object.fromEntries(fields.map((k, i) => [k, row[i + 1]]))
  const diff = fields.filter((k) => q[k] !== (r[k] ?? ''))
  const actual = evaluate(q)
  if (diff.length) mismatches.push([r.i, diff.map((k) => [k, r[k], q[k]])])
  if (actual !== r.expected) wrongDecisions.push(r.i)
  if (actual.startsWith('冲突 '))
    tickets.push([
      r.i,
      texts[r.i - 1],
      q.site,
      q.room,
      q.date,
      q.start,
      q.end,
      actual.slice(3),
      '待前台复核，未发送',
    ])
  return [
    r.i,
    texts[r.i - 1],
    ...fields.map((k) => q[k]),
    diff.join('、') || '相符',
    r.expected,
    actual,
    actual === r.expected ? '相符' : '不符',
  ]
})
const outcome = {
  model,
  ms: Date.now() - start,
  count: table.length,
  mismatches,
  wrongDecisions,
  drafts: tickets.length,
}
const safe = (table) =>
  table.map((row) =>
    row.map((v) => {
      assert.ok(['string', 'number'].includes(typeof v))
      return /^[=+@\-\t\r]/.test(String(v).trimStart()) ? "'" + v : v
    }),
  )
await writeFile(
  path + '申请原文回放.csv',
  csv([
    [
      '序号',
      '申请原文',
      '园区',
      '会议室',
      '日期',
      '开始',
      '结束',
      '类型',
      '原单号',
      '字段比对',
      '预期',
      '实际',
      '结论比对',
    ],
    ...safe(table),
  ]),
)
await writeFile(
  path + '待复核草稿.csv',
  csv([
    ['样本行', '申请原文', '园区', '会议室', '日期', '申请开始', '申请结束', '冲突订单号', '状态'],
    ...safe(tickets),
  ]),
)
await writeFile(path + '原文测试.json', JSON.stringify(outcome, null, 2))
console.log(JSON.stringify(outcome))
assert.deepEqual(wrongDecisions, [])
assert.deepEqual(mismatches, [])
