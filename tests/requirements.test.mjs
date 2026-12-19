import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { labels } from '../src/interview.mjs'
import { printReport } from '../src/print.mjs'
import { forbidden, diagnose } from '../server/engine.mjs'
import { rates } from '../server/estimate.mjs'

// Each case maps to one line of the printed order (#31) so the rubric can be
// checked without reading the implementation.
const samples = JSON.parse(readFileSync(new URL('../public/samples.json', import.meta.url)))
const shots = new URL('../交付材料/关键截图/', import.meta.url)
const pdfs = new URL('../交付材料/样例报告/', import.meta.url)

test('手册 30 分：问题不超过 10 个，且能快速产出报告', async () => {
  assert.ok(labels.length <= 10, '访谈问题必须控制在 10 个以内')
  assert.ok(labels.length >= 3)
  for (const report of samples) assert.equal(report.answers.length, labels.length)
  const started = Date.now()
  const local = await diagnose({ answers: samples[0].answers }, undefined, undefined, true)
  assert.equal(local.mode, 'local')
  assert.ok(Date.now() - started < 60000)
  assert.equal(local.plans.length, 3)
})

test('手册 35 分：三家样例各含 3 个可落地智能体建议', () => {
  assert.equal(samples.length, 3)
  for (const report of samples) {
    assert.equal(report.plans.length, 3)
    assert.equal(new Set(report.plans.map((plan) => plan.slot)).size, 3, '核心、输入准备、异常交接各一项')
    for (const plan of report.plans) {
      for (const key of ['owner', 'source', 'trigger', 'output', 'stop', 'accept'])
        assert.ok(plan.detail[key], plan.title + ' 缺少 ' + key)
      assert.equal(plan.detail.steps.length, 3)
      assert.ok(plan.detail.ai && plan.detail.rule && plan.detail.example, '模型职责、确定性规则与用例')
    }
  }
})

test('手册 15 分：价格区间由工作量乘费率得到，工期含验收缓冲', () => {
  assert.deepEqual(rates, [1000, 1500])
  for (const report of samples) {
    for (const plan of report.plans) {
      const labor = plan.estimate.items.reduce((sum, [, days]) => sum + days, 0)
      assert.equal(plan.estimate.labor, labor)
      assert.deepEqual(plan.estimate.cost, [labor * rates[0], labor * rates[1]])
      assert.deepEqual(plan.estimate.duration, [labor + 2, labor + 4])
    }
    for (const key of ['cost', 'duration'])
      for (const i of [0, 1])
        assert.equal(
          report.totals[key][i],
          report.plans.reduce((sum, plan) => sum + plan.estimate[key][i], 0),
        )
  }
})

test('手册 20 分：报告可下载为完整七页，交付材料齐全', { skip: !existsSync(pdfs) }, () => {
  const html = printReport(samples[0])
  assert.match(html, /^<!doctype html>/)
  assert.equal((html.match(/<section>/g) || []).length, 7, '总览、全链路、路线图、三个方案与价值页各一页')
  assert.match(html, /诊断总览/)
  assert.match(html, /四域全链路场景地图/)
  assert.match(html, /三阶段转型路线图/)
  assert.match(html, /投入产出测算口径与价值验证/)
  assert.match(html, /AI 转型诊断报告/)
  assert.match(html, /name="color-scheme" content="light"/)
  assert.equal(readdirSync(pdfs).filter((name) => name.endsWith('.pdf')).length, 3)
  assert.equal(readdirSync(shots).filter((name) => name.endsWith('.png')).length, 5)
})

test('红线：样例与报告不出现收益承诺或百分比承诺', () => {
  for (const report of samples) {
    const texts = [
      report.summary,
      report.cause,
      report.gap,
      ...report.plans.flatMap((plan) => [plan.title, plan.reason, ...Object.values(plan.detail).flat()]),
    ]
    for (const text of texts) assert.equal(forbidden(text), false, text)
  }
  assert.equal(forbidden('上线后保证收益翻倍'), true)
  assert.doesNotMatch(printReport(samples[1]), /保证收益|投资回报|回本周期|收益率/)
})
