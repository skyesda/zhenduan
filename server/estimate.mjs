import { deadline } from '../src/feasibility.mjs'
export const rates = [1000, 1500]
export function budget(text) {
  const s = text
    .normalize('NFKC')
    .replace(/(\d)[,，](?=\d{3}(?:\D|$))/g, '$1')
    .replace(
      /(?:工期|期限|预计|要求|希望)?[\d一二三四五六七八九十两]+\s*个?(?:工作日|周|星期|自然日)(?:内)?/g,
      '',
    )
    .replace(/[\s,，]/g, '')
  if (/以上|起步|不限|未定|不确定|尚未|不少于|至少|每月|\/月|起$/.test(s)) return null
  if (/美元|日元|英镑|欧元|[¥￥]?[0-9.]+(?:年|天|人|周|月|个)|[€$£]|USD|EUR/i.test(s)) return null
  const normalized = s
    .replace(/(?:首个|首期|第一期|第一个|一个|单个)试点|一次性|一共|一款/g, '')
    .replace(/([一二三四五六七八九两])?十([一二三四五六七八九])?(?=万|千|元)/g, (_, hi, lo) =>
      String(
        (hi ? '一二三四五六七八九两'.indexOf(hi.replace('两', '二')) + 1 : 1) * 10 +
          (lo ? '一二三四五六七八九'.indexOf(lo) + 1 : 0),
      ),
    )
    .replace(/([一二三四五六七八九两])(?=[万千])/g, (c) =>
      String(c === '两' ? 2 : '一二三四五六七八九'.indexOf(c) + 1),
    )
  if (/[一二三四五六七八九两十百亿]/.test(normalized)) return null
  const list = [...normalized.matchAll(/(\d+(?:\.\d+)?)(万|千|[wWkK])?/g)]
  if (list.length < 1 || list.length > 2) return null
  const limit = Math.max(
    ...list.map((m) => {
      const u = m[2] || (Number(m[1]) < 100 ? list.at(-1)[2] : '')
      return Math.round(Number(m[1]) * (u && /万|w/i.test(u) ? 10000 : u && /千|k/i.test(u) ? 1000 : 1))
    }),
  )
  return Number.isSafeInteger(limit) ? limit : null
}
const effort = {
  retrieve: ['检索与引用', 2],
  extract: ['字段抽取与校验', 3],
  compare: ['多表比对与异常分流', 4],
  route: ['任务分派与状态跟踪', 3],
}
export function price(candidate, a, legacy = false) {
  const [task, days] = effort[candidate.kind]
  const intranet =
    /内网|本地部署|不出域|私有化|不出企业|不出公司|不能出境|离线部署|不许上云|禁止上云|不能上云/.test(
      a[5].replace(/(?:无需|不需要|不限|不用)内网/g, ''),
    )
  const manual = legacy
    ? /纸|扫描|无数据|没有|暂缺|不一致|手写|缺失|为空|分散|暂无/.test(a[4])
    : /纸质|纸本|纸张|纸单|扫描|无数据|无可用数据|(?:没有|暂无|暂缺)(?:任何|可用|电子|结构化|历史)?(?:记录|样本|资料|单据|数据)|不一致|手写|缺失|为空|空白|分散|混用|不统一|缺项/.test(
        a[4],
      )
  const items = [
    ['流程确认', 1],
    [manual ? '样本清洗与标注' : '样本整理', manual ? 3 : 1],
    [task, days],
    [intranet ? '内网部署与权限' : '只读文件导入', intranet ? 3 : 1],
    ['回放测试与培训', 2],
  ]
  const labor = items.reduce((sum, [, n]) => sum + n, 0)
  return { items, labor, cost: rates.map((r) => labor * r), duration: [labor + 2, labor + 4], intranet }
}
export function rank(candidates, answers, legacy = false) {
  const limit = budget(answers[6])
  const due = legacy ? null : deadline(answers)
  const scored = candidates
    .map((c, index) => {
      const estimate = price(c, answers, legacy)
      const fit = limit === null ? 1 : limit >= estimate.cost[1] ? 2 : limit >= estimate.cost[0] ? 1 : 0
      const timing = !due
        ? 0
        : due.days >= estimate.duration[1]
          ? 1
          : due.days >= estimate.duration[0]
            ? 0
            : -1
      return {
        ...c,
        estimate,
        fit,
        score: c.match * 5 + c.ready * 2 + fit * 2 + timing * 2 - estimate.labor / 5,
        index,
      }
    })
    .sort((a, b) => Number(!!b.primary) - Number(!!a.primary) || b.score - a.score || a.index - b.index)
  // Never let two supporting variants displace the core task or the exception hand-off.
  if (
    scored.some((p) => p.slot === 'core') &&
    scored.some((p) => p.slot === 'intake') &&
    scored.some((p) => p.slot === 'followup')
  ) {
    return scored.filter((p, i) => i === scored.findIndex((q) => q.slot === p.slot))
  }
  return scored.slice(0, 3)
}
