import test from 'node:test'
import assert from 'node:assert/strict'
import { price, rank, budget } from '../server/estimate.mjs'
import { assessment, deadline, exampleCount, freshness } from '../src/feasibility.mjs'
import { workType, validateReport, forbidden } from '../server/engine.mjs'
import { readFileSync } from 'node:fs'
const samples = JSON.parse(readFileSync(new URL('../public/samples.json', import.meta.url)))
const a = [
  '服务企业',
  '数十人',
  '时段重叠',
  '先录入后核对',
  'CSV 快照，没有人员信息或实时接口',
  '内网有可用的本地模型，禁止写回。',
  '首个试点最多 1.2 万元',
  '10 个工作日内试用。回放 30 条样本。',
]
const r = { answers: a, limit: budget(a[6]), rates: [1000, 1500] }
const candidate = {
  title: '时段比对',
  kind: 'compare',
  slot: 'core',
  primary: true,
  match: 5,
  ready: 4,
  detail: { owner: '值班员' },
}
const p = rank([candidate], a)[0]
test('既缺接口又有干净导出时，不增加清洗人天', () => {
  assert.deepEqual(price(candidate, a).items[1], ['样本整理', 1])
  assert.equal(price(candidate, a).labor, 11)
  assert.deepEqual(price(candidate, a).cost, [11000, 16500])
  assert.deepEqual(price(candidate, a).duration, [13, 15])
  assert.equal(
    price(
      candidate,
      a.map((s, i) => (i === 4 ? s + '，字段缺失' : s)),
    ).labor,
    13,
  )
  assert.match(freshness(r), /核对最新记录/)
})
test('交付期限与历史回放窗口分开处理', () => {
  assert.equal(deadline(a).days, 10)
  for (const [text, n] of [
    ['两周内试跑', 10],
    ['一个月内试用', 20],
    ['十个工作日上线', 10],
    ['十四天内试用', 10],
    ['近三个月内的订单', undefined],
    ['先回放三个月内的订单', undefined],
  ]) {
    assert.equal(deadline([...a.slice(0, -1), text])?.days, n)
  }
  assert.equal(budget('预算 1.2 万元，10 个工作日内交付'), 12000)
  assert.equal(exampleCount(a), '30 条')
})
test('预算只覆盖下限、工期不足时不推荐直接实施', () => {
  const outcome = assessment(r, p)
  assert.equal(outcome.label, '先做离线回放')
  assert.match(outcome.note, /费用上限超出预算，工期超出要求/)
  assert.deepEqual(outcome.pilot.cost, [5000, 7500])
  assert.deepEqual(outcome.pilot.duration, [6, 7])
  assert.equal(assessment({ ...r, limit: 7000 }, p).label, '先做人工验证')
  assert.equal(assessment({ ...r, answers: [...a.slice(0, 7), '3 个工作日内交付'] }, p).label, '先做人工验证')
  assert.equal(
    assessment({ ...r, answers: a.map((s, i) => (i === 5 ? '内网，未配置模型' : s)) }, p).label,
    '先做人工验证',
  )
  assert.equal(assessment(r, { ...p, ready: 1 }).label, '先整理样本')
  assert.equal(
    assessment({ ...r, limit: 20000, answers: [...a.slice(0, 7), '20 个工作日内交付'] }, p).label,
    '优先试点',
  )
})
test('核心任务不被廉价辅助方案挤掉，保留异常交接机制', () => {
  const options = [
    candidate,
    ...['intake', 'followup', 'intake'].map((slot, i) => ({
      slot,
      match: 5,
      ready: 5,
      primary: false,
      kind: 'retrieve',
      title: String(i),
    })),
  ]
  const result = rank(options, a)
  assert.equal(result.length, 3)
  assert.equal(result[0].title, '时段比对')
  assert.equal(new Set(result.map((p) => p.slot)).size, 3)
  assert.equal(workType({ kind: 'extract' }, { rule: '判断是否时段重叠', steps: [] }), 'compare')
})
test('提取后交给比对岗位，不重复计算比对工作量', () => {
  const intake = { kind: 'extract' }
  assert.equal(workType(intake, { rule: '检查字段齐全', steps: ['合格交撞单核查'] }), 'extract')
  assert.equal(workType(intake, { rule: '检查字段齐全', steps: ['将有效记录交给多表比对岗位'] }), 'extract')
  assert.equal(workType(intake, { rule: '按原单判断撞单', steps: ['转入人工复核'] }), 'compare')
})
test('样例各自包含三种职责，模型工作、业务规则、回放用例均可核验', () => {
  for (const sample of samples) {
    validateReport(sample)
    assert.equal(new Set(sample.plans.map((p) => p.slot)).size, 3)
    assert.equal(sample.plans[0].slot, 'core')
    for (const { detail } of sample.plans)
      for (const key of ['ai', 'rule', 'example', 'stop', 'accept']) {
        assert.ok(detail[key].length >= 6)
        assert.ok(!forbidden(detail[key]))
      }
  }
  const bad = structuredClone(samples[0])
  bad.plans[0].detail.example = '承诺每年节省三万元'
  assert.throws(() => validateReport(bad), /INPUT/)
})
