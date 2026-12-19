import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
// Independent, deterministic reproduction of the field trial. These fixtures
// are not part of the interview engine and are never passed to the model.
const day = '2026-12-21'
const row = (id, site, room, start, end, status = '已确认', date = day) => ({
  id,
  site,
  room,
  date,
  start,
  end,
  status,
})
const snapshot = [
  row('A101', '江岸', '松厅', '09:00', '10:00'),
  row('A102', '江岸', '松厅', '11:00', '12:00'),
  row('A103', '江岸', '松厅', '13:00', '14:00', '已取消'),
  row('A104', '江岸', '竹厅', '10:00', '11:00'),
  row('B201', '武昌', '松厅', '14:00', '15:00'),
  row('B202', '武昌', '松厅', '16:00', '17:00'),
  row('A105', '江岸', '松厅', '09:00', '10:00', '已确认', '2026-12-22'),
]
const book = (start, end, extra = {}) => ({
  site: '江岸',
  room: '松厅',
  date: day,
  start,
  end,
  action: '新订',
  ...extra,
})
const cases = [
  ['完全相同', book('09:00', '10:00'), '冲突 A101'],
  ['被包含', book('09:10', '09:50'), '冲突 A101'],
  ['完全包含', book('08:00', '10:30'), '冲突 A101'],
  ['左侧相交', book('08:30', '09:01'), '冲突 A101'],
  ['右侧相交', book('09:59', '10:15'), '冲突 A101'],
  ['多个冲突', book('09:30', '11:30'), '冲突 A101、A102'],
  ['左侧刚好相邻', book('08:00', '09:00'), '未见冲突'],
  ['两侧刚好相邻', book('10:00', '11:00'), '未见冲突'],
  ['右侧刚好相邻', book('12:00', '13:00'), '未见冲突'],
  ['跨园区同名', book('09:00', '10:00', { site: '武昌' }), '未见冲突'],
  ['跨园区反向', book('14:00', '15:00'), '未见冲突'],
  ['同园区不同房间', book('09:00', '10:00', { room: '竹厅' }), '未见冲突'],
  ['另一房间重叠', book('10:15', '10:45', { room: '竹厅' }), '冲突 A104'],
  ['次日同名同时间', book('09:00', '10:00', { date: '2026-12-22' }), '冲突 A105'],
  ['不同日期', book('09:00', '10:00', { date: '2026-12-23' }), '未见冲突'],
  ['取消不占用', book('13:10', '13:40'), '未见冲突'],
  ['确认和取消混合', book('11:59', '14:00'), '冲突 A102'],
  ['改期原时段', book('09:00', '10:00', { action: '改期', origin: 'A101' }), '未见冲突'],
  ['改期仍撞他单', book('09:30', '11:20', { action: '改期', origin: 'A101' }), '冲突 A102'],
  ['改期另一笔', book('09:30', '11:30', { action: '改期', origin: 'A102' }), '冲突 A101'],
  ['改期缺原单', book('09:30', '10:00', { action: '改期' }), '退回'],
  ['改期原单不存在', book('09:30', '10:00', { action: '改期', origin: 'X' }), '退回'],
  ['缺少园区', book('09:00', '10:00', { site: '' }), '退回'],
  ['缺少会议室', book('09:00', '10:00', { room: '' }), '退回'],
  ['缺少日期', book('09:00', '10:00', { date: '' }), '退回'],
  ['缺少结束', book('09:00', ''), '退回'],
  ['反向时段', book('10:00', '09:00'), '退回'],
  ['零长度', book('10:00', '10:00'), '退回'],
  ['时刻超界', book('23:00', '25:00'), '退回'],
  ['武昌多单冲突', book('14:30', '16:15', { site: '武昌' }), '冲突 B201、B202'],
]
export function evaluate(q, data = snapshot) {
  const valid = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)
  if (!q.site || !q.room || !q.date || !valid(q.start) || !valid(q.end) || q.start >= q.end) return '退回'
  if (!['改期', '新订'].includes(q.action) || !/^\d{4}-\d{2}-\d{2}$/.test(q.date)) return '退回'
  const parsed = Date.parse(q.date)
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString().slice(0, 10) !== q.date) return '退回'
  if (q.action === '改期') {
    const originals = data.filter((b) => b.id === q.origin)
    if (!q.origin || originals.length !== 1 || originals[0].status !== '已确认') return '退回'
  }
  if (
    data.some(
      (b) =>
        b.site === q.site &&
        b.room === q.room &&
        b.date === q.date &&
        (!['已确认', '已取消'].includes(b.status) ||
          !b.id ||
          !valid(b.start) ||
          !valid(b.end) ||
          b.start >= b.end),
    )
  )
    return '退回'
  const matches = data.filter(
    (b) =>
      b.status === '已确认' &&
      b.site === q.site &&
      b.room === q.room &&
      b.date === q.date &&
      (q.action !== '改期' || b.id !== q.origin) &&
      q.start < b.end &&
      q.end > b.start,
  )
  return matches.length ? '冲突 ' + matches.map((b) => b.id).join('、') : '未见冲突'
}
export const results = cases.map(([type, q, expected], i) => ({
  i: i + 1,
  type,
  ...q,
  expected,
  actual: evaluate(q),
}))
assert.equal(results.length, 30)
for (const r of results) assert.equal(r.actual, r.expected, r.type)
export const csv = (rows) =>
  '\uFEFF' +
  rows.map((row) => row.map((v) => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n')
assert.equal(evaluate(cases[17][1], [...snapshot, snapshot[0]]), '退回')
assert.equal(evaluate(cases[0][1], [{ ...snapshot[0], status: '待确认' }]), '退回')
assert.equal(evaluate(book('09:00', '10:00', { date: '2026-02-30' })), '退回')
export const path = 'output/field/'
await mkdir(path, { recursive: true })
await writeFile(
  path + '预订快照.csv',
  csv([
    ['订单号', '园区', '会议室', '日期', '开始', '结束', '状态'],
    ...snapshot.map((b) => [b.id, b.site, b.room, b.date, b.start, b.end, b.status]),
  ]),
)
await writeFile(
  path + '30条规则回放.csv',
  csv([
    [
      '序号',
      '场景',
      '申请类型',
      '原订单号',
      '园区',
      '会议室',
      '日期',
      '开始',
      '结束',
      '人工预期',
      '计算结果',
      '核对',
    ],
    ...results.map((r) => [
      r.i,
      r.type,
      r.action,
      r.origin,
      r.site,
      r.room,
      r.date,
      r.start,
      r.end,
      r.expected,
      r.actual,
      '相符',
    ]),
  ]),
)
console.log(
  '30 条虚构申请与预设标签逐条一致',
  Object.fromEntries(
    ['冲突', '退回', '未见冲突'].map((k) => [k, results.filter((r) => r.actual.startsWith(k)).length]),
  ),
)
