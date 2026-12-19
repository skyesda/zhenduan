// One decision for the screen, printable HTML and PDF. Unclear dates are never silently accepted.
const digit = (text) => {
  if (/^\d+$/.test(text)) return Number(text)
  const chars = '零一二三四五六七八九'
  const s = text.replaceAll('两', '二')
  if (s.length === 1 && chars.includes(s)) return chars.indexOf(s)
  if (!/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(s)) return NaN
  const [a, b] = s.split('十')
  return (a ? chars.indexOf(a) : 1) * 10 + (b ? chars.indexOf(b) : 0)
}
export function deadline(answers) {
  const moneyAndGoal = [answers[7], answers[6]].join('。').normalize('NFKC').replace(/\s/g, '')
  const hits = moneyAndGoal.matchAll(
    /([\d一二三四五六七八九十两]+)个?(工作日|星期|周|自然日|天|月)(内|左右|之内|完成|试|开|交|上|落地|见|出|截止|验收)?/g,
  )
  for (const m of hits) {
    const n = digit(m[1])
    if (!Number.isFinite(n) || n < 1) continue
    const before = moneyAndGoal
      .slice(0, m.index)
      .split(/[，,。；;]/)
      .at(-1)
    if (!m[3] && !/工期|期限|交付|试用|试点|期望|希望|要求|限时|上线|实施/.test(before)) continue
    if (/历史|过去|最近|回溯|回放|近$/.test(before)) continue
    const work = m[2] === '工作日'
    const calendar = m[2] === '天' || m[2] === '自然日'
    const days = work ? n : calendar ? Math.floor((n * 5) / 7) : m[2] === '月' ? n * 20 : n * 5
    return {
      days,
      text: work ? n + ' 个工作日' : n + ' ' + m[2] + '（暂按 ' + days + ' 个工作日，待核对日历）',
    }
  }
  return null
}
export const priceBand = (c) => '¥' + c.map((v) => v.toLocaleString('zh-CN')).join('–')
export function assessment(r, p) {
  const due = deadline(r.answers)
  const e = p.estimate
  const limit = r.limit
  const budgetRisk = limit !== null && limit < e.cost[1]
  const timeRisk = !!due && due.days < e.duration[1]
  const issues = []
  if (budgetRisk) issues.push(limit < e.cost[0] ? '超出试点预算' : '费用上限超出预算')
  if (timeRisk) issues.push(due.days < e.duration[0] ? '工期超出要求' : '工期上限超出要求')
  const constraint = [
    limit !== null ? '预算上限 ¥' + limit.toLocaleString('zh-CN') : '预算上限待确认',
    due ? '期限 ' + due.text : '工期待确认',
  ].join('，')
  const conditions =
    /没有可用数据|无可用数据|完全无数据|没有任何数据|暂无数据|暂无可用/.test(r.answers[4]) || p.ready <= 2
  const manual = '先由' + p.detail.owner + '手工标注正常和异常样本，补齐授权与判断依据后再评估。'
  if (conditions)
    return { label: '先整理样本', constraint, note: [...issues, '资料待补齐'].join('，') + '。' + manual }
  if (!issues.length) {
    return {
      label: limit === null ? '先确认预算' : '优先试点',
      constraint,
      note:
        limit === null
          ? '先确认可接受的费用上限，再决定是否启动。'
          : due
            ? '完整试点的费用与工期上限均在要求内。'
            : '费用在首期预算内，排期需与业务方确认。',
    }
  }
  // A separate, non-production alternative with no deployment, integration or permission work.
  const build = p.kind === 'compare' ? 3 : 2
  const labor = build + 2
  const cost = r.rates.map((rate) => labor * rate)
  const duration = [labor + 1, labor + 2]
  const summary = '完整试点' + issues.join('，') + '。'
  const lacksModel =
    e.intranet &&
    !/已有.{0,9}模型|有可用的?本地模型|内网有.{0,8}模型|已部署.{0,10}模型/.test(r.answers[5] + r.answers[4])
  if ((limit !== null && limit < cost[1]) || (due && due.days < duration[1]) || lacksModel)
    return {
      label: '先做人工验证',
      constraint,
      note: summary + (lacksModel ? '内网模型条件待确认。' : '缩小范围后仍不能保证满足上限。') + manual,
    }
  const label = limit === null ? '回放费用待确认' : '先做离线回放'
  const quote = priceBand(cost) + '，' + duration.join('–') + ' 个工作日'
  const breakdown =
    '整理样本 1 人天、配置与试跑 ' +
    build +
    ' 人天、复核 1 人天。共 ' +
    labor +
    ' 人天 × ' +
    r.rates.map((n) => n.toLocaleString('zh-CN')).join('–') +
    ' 元，另留 1–2 个工作日确认。'
  const scope =
    '限已有获批环境、一批脱敏样本和一个任务，只交付结果对照表与异常清单。无系统部署或实时接入，与完整试点分开估算。'
  return {
    label,
    constraint,
    note: summary + (limit === null ? '须先确认回放预算。' : '') + '建议先在已有环境用固定样本验证规则。',
    pilot: { cost, duration, labor, quote, breakdown, scope },
  }
}
export function exampleCount(answers) {
  const hit = answers[7].match(
    /(?:回放|抽取|复核|抽查|测试|选取|核对|抽测|验证|抽样)\s*(\d{1,5})\s*(条|件|笔|个|张|单|份|组)/,
  )
  return hit ? hit[1] + ' ' + hit[2] : '一批'
}
export function rollout(r, p) {
  const count = exampleCount(r.answers)
  const ask = assessment(r, p)
  const owner = p.detail.owner
  const sample = ask.label === '先整理样本' || ask.label === '先做人工验证' ? '模拟' : '脱敏'
  return (
    '由' +
    owner +
    '准备' +
    count +
    sample +
    '样本，标明原始行号和人工预期，逐条核对。结果不符时停用并回到人工流程。'
  )
}
export const freshness = (r) =>
  /快照|按日导出|每天导出|每日导出|非实时|无实时|没有.{0,10}实时接口/.test(r.answers[4] + r.answers[3])
    ? '标明快照时间。快照后的变更需人工核对最新记录，不据此确认实时状态。'
    : ''
