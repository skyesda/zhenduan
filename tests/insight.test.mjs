import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  fullChain,
  maturity,
  roadmap,
  costBreakdown,
  valueLevers,
  sandbox,
  sandboxDefaults,
  governance,
  scenarioLibrary,
} from '../src/insight.mjs'
import { modules, innovations, requirements, shortcomings } from '../src/plan.mjs'
import { evidence, judgeMap, comparison, demoPath, valueChain } from '../src/evidence.mjs'
import { printReport } from '../src/print.mjs'
import { assessment } from '../src/feasibility.mjs'

const samples = JSON.parse(readFileSync(new URL('../public/samples.json', import.meta.url)))

test('四域全链路场景地图覆盖生产、运营、管理与决策', () => {
  assert.ok(scenarioLibrary.length >= 16)
  for (const r of samples) {
    const chain = fullChain(r.answers, r.plans)
    assert.deepEqual(
      chain.domains.map((d) => d.name),
      ['生产', '运营', '管理', '决策'],
    )
    for (const domain of chain.domains) {
      assert.ok(domain.scenarios.length >= 3, domain.name + ' 至少 3 个场景')
      assert.ok(domain.score >= 0 && domain.score <= 100)
      assert.ok(domain.scenarios.every((s) => ['pilot', 'next', 'explore'].includes(s.status)))
      assert.ok(domain.scenarios.every((s) => s.data && s.lever && s.capability))
    }
    assert.equal(
      chain.domains.reduce((n, d) => n + d.covered, 0),
      chain.summary.covered,
    )
    assert.ok(chain.summary.covered >= 1, r.name + ' 应至少覆盖一个本次场景')
  }
  // 制造业样例的询价场景应关联到首个试点方案
  const manufacturing = fullChain(samples[0].answers, samples[0].plans)
  const production = manufacturing.domains.find((d) => d.key === 'production')
  assert.ok(production.scenarios.some((s) => s.status === 'pilot' && s.coveredBy >= 0))
  // 缺失回答时也能稳定返回
  const empty = fullChain([], [])
  assert.equal(empty.domains.length, 4)
})

test('五维成熟度评分确定、可解释且在边界内', () => {
  for (const r of samples) {
    const m = maturity(r.answers, r.plans)
    assert.equal(m.dims.length, 5)
    assert.ok(m.overall >= 0 && m.overall <= 100)
    assert.match(m.level, /期$/)
    for (const dim of m.dims) {
      assert.ok(dim.score >= 10 && dim.score <= 100)
      assert.ok(dim.target >= dim.score)
      assert.ok(dim.insight && dim.action)
    }
    assert.deepEqual(maturity(r.answers, r.plans), m)
  }
  const rich = [...samples[0].answers]
  const poor = [...rich]
  poor[4] = '纸质记录，暂无电子数据'
  const richScore = maturity(rich, samples[0].plans).dims.find((d) => d.key === 'data').score
  const poorScore = maturity(poor, samples[0].plans).dims.find((d) => d.key === 'data').score
  assert.ok(richScore > poorScore)
  const weak = maturity(['其他', '1–10 人', '慢', '人工', '暂无', '未明确', '尚未确定', '好用'], [])
  assert.ok(weak.overall < maturity(samples[0].answers, samples[0].plans).overall)
})

test('三阶段路线图单调递增并适配预算与内网约束', () => {
  for (const r of samples) {
    const road = roadmap(r)
    assert.equal(road.phases.length, 3)
    for (let i = 1; i < road.phases.length; i++) {
      assert.ok(road.phases[i].start > road.phases[i - 1].end)
    }
    assert.equal(road.totalDays, road.phases[2].end)
    assert.equal(
      road.totalLabor,
      r.plans.reduce((n, p) => n + p.estimate.labor, 0),
    )
    assert.ok(road.phases.every((p) => p.tasks.length && p.deliverables.length && p.gate && p.owner))
    assert.equal(road.mode, assessment(r, r.plans[0]).label)
  }
  // 预算受限时，第二阶段自动切换为离线回放
  const tightAnswers = [...samples[2].answers]
  tightAnswers[6] = '8000元'
  const constrained = roadmap({ ...samples[2], answers: tightAnswers, limit: 8000 })
  assert.equal(constrained.mode, '先做离线回放')
  assert.match(constrained.phases[1].name, /离线回放/)
  assert.match(constrained.note, /离线回放/)
  const cloud = roadmap(samples[2])
  assert.equal(cloud.mode, '优先试点')
  assert.match(cloud.phases[1].name, /核心试点验收/)
})

test('投入结构可复算，价值验证指标不承诺收益数字', () => {
  for (const r of samples) {
    for (const p of r.plans) {
      const b = costBreakdown(p, r.rates)
      assert.equal(b.labor, p.estimate.labor)
      assert.equal(
        b.rows.reduce((n, row) => n + row.days, 0),
        b.labor,
      )
      assert.deepEqual(b.total, p.estimate.cost)
      for (const row of b.rows) {
        assert.ok(row.pct >= 0 && row.pct <= 100)
        assert.deepEqual(row.cost, [row.days * r.rates[0], row.days * r.rates[1]])
      }
      const levers = valueLevers(p)
      assert.ok(levers.length >= 1)
      for (const lever of levers) {
        assert.ok(lever.name && lever.metric && lever.method)
        assert.doesNotMatch(lever.name + lever.metric + lever.method, /保证|承诺|翻倍|收益率/)
      }
    }
  }
})

test('价值测算沙盘按企业自填假设计算并夹取边界', () => {
  const r = samples[0]
  const base = sandbox(r, sandboxDefaults)
  assert.equal(base.investment, Math.round((r.plans[0].estimate.cost[0] + r.plans[0].estimate.cost[1]) / 2))
  assert.equal(
    base.base.monthlyHours,
    Math.round(base.input.people * base.input.hours * 4.33 * (base.input.release / 100)),
  )
  assert.ok(base.conservative.monthlyValue < base.base.monthlyValue)
  assert.ok(base.base.monthlyValue < base.optimistic.monthlyValue)
  assert.match(base.note, /不构成/)
  const doubled = sandbox(r, { ...sandboxDefaults, people: sandboxDefaults.people * 2 })
  assert.ok(Math.abs(doubled.base.monthlyValue - base.base.monthlyValue * 2) <= 1)
  const clamped = sandbox(r, { people: 99999, hours: -5, wage: 0, release: 999 })
  assert.equal(clamped.input.people, 500)
  assert.equal(clamped.input.hours, 1)
  assert.equal(clamped.input.wage, 10)
  assert.equal(clamped.input.release, 80)
  assert.ok(clamped.base.payback > 0)
})

test('治理清单包含就绪度、风险与人工边界', () => {
  for (const r of samples) {
    const g = governance(r)
    assert.equal(g.readiness.length, 6)
    assert.ok(g.risks.length >= 5)
    assert.equal(g.boundaries.length, 5)
    assert.ok(
      g.risks.every(
        (risk) => risk.risk && ['高', '中', '低'].includes(risk.level) && risk.mitigation && risk.owner,
      ),
    )
    assert.equal(g.summary.ok + g.summary.partial + g.summary.todo, 6)
    assert.ok(g.risks.some((risk) => /数据|隐私|合规/.test(risk.risk)))
  }
  const missing = governance({
    answers: ['制造', '10 人', '慢', '人工', '纸质，暂无数据', '未明确', '尚未确定', '好用'],
    plans: [],
    limit: null,
  })
  assert.ok(missing.readiness.some((item) => item.status === 'todo'))
  assert.ok(missing.risks.some((risk) => risk.level === '高'))
})

test('方案价值数据满足模块、创新与证据数量要求', () => {
  assert.ok(shortcomings.length >= 5)
  assert.ok(modules.length >= 5)
  for (const m of modules) assert.ok(m.name && m.value && m.path && m.benefit && m.proof)
  assert.ok(innovations.length >= 3)
  for (const item of innovations) assert.ok(item.name && item.type && item.desc && item.edge)
  assert.equal(requirements.length, 4)
  for (const r of requirements) assert.ok(r.pain.length >= 3 && r.scenarios.length >= 4 && r.metric)
  assert.ok(evidence.length >= 5)
  for (const e of evidence) assert.ok(e.source && e.year && e.finding && e.implication && e.tag)
  assert.equal(judgeMap.length, 5)
  assert.ok(judgeMap.some((j) => /红线/.test(j.focus)))
  assert.ok(comparison.length >= 5)
  assert.equal(demoPath.length, 5)
  assert.equal(valueChain.length, 6)
})

test('七页报告包含新模块且不触碰收益承诺红线', () => {
  for (const r of samples) {
    const html = printReport(r)
    assert.equal((html.match(/<section>/g) || []).length, 7)
    for (const text of [
      'AI 成熟度五维评估',
      '四域全链路场景地图',
      '三阶段转型路线图',
      '投入产出测算口径与价值验证',
    ])
      assert.ok(html.includes(text), text)
    assert.doesNotMatch(html, /保证收益|投资回报|回本周期|收益率|deepseek-flash|验收得分/)
    assert.match(html, /不构成平台对收益|不构成.*承诺/)
  }
})
