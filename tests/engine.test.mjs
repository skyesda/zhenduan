import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { diagnose, sanitize, validateInput, forbidden, validateReport } from '../server/engine.mjs'
import { budget, rank, price } from '../server/estimate.mjs'
import { examples, labels, question } from '../src/interview.mjs'
import { printReport } from '../src/print.mjs'
const samples = JSON.parse(readFileSync(new URL('../public/samples.json', import.meta.url)))
test('八轮上限、资料缺失分支及行业追问', () => {
  assert.equal(labels.length, 8)
  for (const e of examples) {
    for (let i = 0; i < 8; i++) assert.equal(question(e.answers.slice(0, i))[0].split('？').length, 2)
    assert.equal(question(e.answers), undefined)
  }
  assert.match(question(['制造', '小企业'])[1].join(''), /询价/)
  assert.match(question(examples[1].answers, 7)[1].join(''), /单位/)
  assert.match(question(['医疗', '小', '登记', '人工', '暂无'])[3], /模拟/)
  assert.throws(() => validateInput({ answers: Array(11).fill('甲') }))
  assert.throws(() => validateInput({ answers: Array(8).fill(' ') }))
})
test('可解析预算区间与未知上限', () => {
  for (const [s, v] of [
    ['1–3 万元', 30000],
    ['3万到5万元', 50000],
    ['2.5 万以内', 25000],
    ['10万元以上', null],
    ['8,000元', 8000],
    ['尚未确定', null],
    ['8000到1.5万', 15000],
    ['2w', 20000],
    ['两万元以内', 20000],
    ['十万元', 100000],
    ['2万元，三人团队', null],
    ['3个月', null],
    ['8千美元', null],
  ])
    assert.equal(budget(s), v, s)
})
test('收益表述与常见隐私字段不会随访谈发送', () => {
  for (const s of [
    '保证收益翻倍',
    '节约成本三成',
    '节约10万',
    '提效20％',
    '投资回报超过两倍',
    '三个月回本',
    '收入增加百分之三十',
    '每年可省五人',
    '工作量减半',
    '年赚五万',
  ]) {
    assert.ok(forbidden(s), s)
    assert.ok(!sanitize('客服慢，' + s).includes(s))
  }
  assert.equal(sanitize('1–3 万元，预计试点 3 周'), '1–3 万元，预计试点 3 周')
  assert.doesNotMatch(sanitize('test@example.com 13800000000 139-0000-1111'), /@|138|139/)
  assert.equal(sanitize('湖北省一家中小企业'), '湖北省一家中小企业')
  assert.doesNotMatch(sanitize('保证每月多出 5,000 元'), /\d/)
  assert.ok(forbidden('确保每天多接十单'))
})
test('低预算提示、弱数据与内网工作量', async () => {
  const answers = [...examples[0].answers]
  const base = price({ kind: 'compare' }, answers)
  answers[4] = '结构化台账'
  answers[5] = '脱敏可用云服务'
  answers[6] = '3000元'
  assert.equal(base.labor - price({ kind: 'compare' }, answers).labor, 4)
  const r = await diagnose({ answers }, undefined, undefined, true)
  assert.equal(r.mode, 'local')
  assert.ok(r.plans.every((p) => p.fit === 0))
  assert.match(printReport(r), /超出试点预算/)
})
test('同等痛点优先就绪度高且可负担的场景', () => {
  const c = [2, 3, 4, 5].map((ready) => ({ ready, match: 4, kind: 'extract' }))
  assert.deepEqual(
    rank(c, examples[0].answers).map((p) => p.ready),
    [5, 4, 3],
  )
})
test('导出前重新核价，拒绝篡改的总额和数字收益承诺', async () => {
  for (const r of samples) validateReport(r)
  const local = await diagnose(examples[0], undefined, undefined, true)
  validateReport(local)
  const copy = structuredClone(samples[0])
  copy.totals.cost[0]++
  assert.throws(() => validateReport(copy), /INPUT/)
  assert.throws(() => validateReport({ ...samples[1], summary: '收益翻倍' }), /INPUT/)
})
test('三份样例各有三项可验收方案，逐项复算', () => {
  assert.equal(samples.length, 3)
  for (const r of samples) {
    assert.equal(r.plans.length, 3)
    assert.equal(new Set(r.plans.map((p) => p.title)).size, 3)
    assert.equal(r.answers.length, 8)
    assert.notEqual(r.mode, 'local')
    for (const p of r.plans) {
      assert.deepEqual(price(p, r.answers), p.estimate)
      assert.equal(p.detail.steps.length, 3)
      for (const k of ['source', 'trigger', 'owner', 'output', 'stop', 'accept']) assert.ok(p.detail[k])
      for (const v of [p.title, p.reason, ...Object.values(p.detail).flat()])
        assert.equal(forbidden(v), false)
    }
    for (let i = 0; i < 2; i++) {
      assert.equal(
        r.totals.cost[i],
        r.plans.reduce((s, p) => s + p.estimate.labor * r.rates[i], 0),
      )
      assert.equal(
        r.totals.duration[i],
        r.plans.reduce((s, p) => s + p.estimate.labor + (i ? 4 : 2), 0),
      )
    }
  }
})
test('模型网络故障时明确回退，并保留三项人工可执行工作流', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('network')
  })
  const r = await diagnose(examples[1])
  assert.equal(r.mode, 'local')
  assert.ok(r.reason)
  assert.equal(r.plans.length, 3)
  assert.match(printReport(r), /本地规则初筛/)
})
test('导出转义输入，企业代称不进入官方请求，收益承诺无法通过模型输出校验', async (t) => {
  const bodies = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    bodies.push(options.body)
    const json = {
      summary: '保证收益翻倍',
      cause: '人工',
      gap: '待验证',
      candidates: [...samples[0].plans, { ...samples[0].plans[0], title: '补全检查' }],
    }
    return Response.json({ choices: [{ message: { content: JSON.stringify(json) } }] })
  })
  const r = await diagnose({ ...examples[0], name: '<script>企业代称</script>' })
  assert.equal(r.mode, 'local')
  assert.ok(bodies.every((s) => !s.includes('企业代称')))
  assert.doesNotMatch(printReport(r), /<script>|保证收益翻倍/)
  assert.match(printReport(r), /&lt;script&gt;/)
})
