import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { requestDiagnosis } from '../src/diagnosis.mjs'
import { readDraft, blank, readReports, save } from '../src/storage.mjs'
import { printReport } from '../src/print.mjs'
const [sample] = JSON.parse(readFileSync(new URL('../public/samples.json', import.meta.url)))

test('流式诊断支持任意字节分块和没有末尾换行的结果', async (t) => {
  const events = [{ stage: 'analysis' }, { stage: 'workflow' }, { result: { name: '诊断样本' } }]
  const bytes = new TextEncoder().encode(events.map((e) => JSON.stringify(e)).join('\n'))
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            for (let i = 0; i < bytes.length; i += 3) controller.enqueue(bytes.slice(i, i + 3))
            controller.close()
          },
        }),
      ),
  )
  const stages = []
  const result = await requestDiagnosis({}, undefined, (stage) => stages.push(stage))
  assert.deepEqual(stages, ['analysis', 'workflow'])
  assert.equal(result.name, '诊断样本')
})

test('诊断中断与请求失败不会产生残缺报告', async (t) => {
  const responses = [new Response('{"stage":"analysis"}'), new Response(null, { status: 503 })]
  t.mock.method(globalThis, 'fetch', async () => responses.shift())
  await assert.rejects(
    requestDiagnosis({}, undefined, () => {}),
    /未收到完整/,
  )
  await assert.rejects(
    requestDiagnosis({}, undefined, () => {}),
    /请求失败/,
  )
})

test('草稿与历史分别处理损坏数据，并兼容已有报告', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = new Map([
    ['zx-work', '{'],
    ['zx-reports', JSON.stringify([null, {}, sample])],
  ])
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => data.get(k),
      setItem: (k, v) => data.set(k, v),
    },
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  assert.deepEqual(readDraft(), blank())
  assert.deepEqual(readReports(), [sample])
  assert.ok(save('work', { ...blank(), draft: '正在编辑' }))
  assert.equal(readDraft().draft, '正在编辑')
  save('work', { ...blank(), answers: Array(9).fill('行业') })
  assert.deepEqual(readDraft(), blank())
  save('reports', Array(33).fill(sample))
  assert.equal(readReports().length, 30)
})

test('报告导出不含界面主题、模型代号以及开发信息', () => {
  const html = printReport(sample)
  assert.match(html, /name="color-scheme" content="light"/)
  assert.match(html, /DeepSeek 分析/)
  assert.doesNotMatch(html, /data-theme|deepseek-flash|排序依据|模型初判|验收得分|SAIG|选手编号/)
})
