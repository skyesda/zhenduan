import { assessment, deadline } from './feasibility.mjs'

// Deterministic, explainable analysis layered on top of the interview and the
// three pilot plans. Every number here is either derived from the user's own
// answers or from the published rate card; nothing is a promised benefit.

export const domainMeta = [
  {
    key: 'production',
    name: '生产',
    title: '生产履约',
    question: '交付、质量与资源协同',
    color: 'var(--mint)',
    anchor: (a) => a[3],
  },
  {
    key: 'operations',
    name: '运营',
    title: '运营增长',
    question: '获客、交付与客户响应',
    color: 'var(--blue)',
    anchor: (a) => a[2],
  },
  {
    key: 'management',
    name: '管理',
    title: '管理协同',
    question: '流程、知识与组织能力',
    color: 'var(--orange)',
    anchor: (a) => a[5],
  },
  {
    key: 'decision',
    name: '决策',
    title: '经营决策',
    question: '数据、洞察与风险预警',
    color: 'var(--green)',
    anchor: (a) => a[7],
  },
]

// Scenario library: three universal cards per domain plus industry-specific
// cards for the most common small-business sectors. `keywords` link a card to
// the interview text and to the generated pilot plans.
export const scenarioLibrary = [
  {
    id: 'prod-record',
    domain: 'production',
    name: '生产/服务记录完整性检查',
    capability: '抽取校验',
    data: '业务记录、必填清单',
    lever: '减少缺项与返工，记录可追溯',
    stage: '速赢',
    industries: /./,
    keywords: /记录|流程|交接|漏|缺项|表单|单据/,
  },
  {
    id: 'prod-quality',
    domain: 'production',
    name: '工序与交付质量复核',
    capability: '跨表比对',
    data: '质检记录、验收标准',
    lever: '异常早发现，责任可定位',
    stage: '试点',
    industries: /制造|生产|工厂|加工|工业|机械|零部件|餐饮|食品|物流/,
    keywords: /质检|质量|追溯|批次|工序|不合格|返工|验收/,
  },
  {
    id: 'prod-schedule',
    domain: 'production',
    name: '排产与任务协同跟踪',
    capability: '任务分派',
    data: '订单、排期表、岗位清单',
    lever: '减少排程冲突与等待',
    stage: '试点',
    industries: /制造|生产|工厂|加工|工业|机械|餐饮|物流|运输/,
    keywords: /排产|产能|交期|设备|班组|调度|备料|排班/,
  },
  {
    id: 'prod-quote',
    domain: 'production',
    name: '询价与图纸版本核对',
    capability: '跨表比对',
    data: '询价邮件、图纸目录、历史报价',
    lever: '报价依据可追溯，缺项早退回',
    stage: '速赢',
    industries: /制造|加工|工业|机械|零部件|生产/,
    keywords: /询价|报价|图纸|材质|公差|工艺|版本/,
  },
  {
    id: 'prod-store',
    domain: 'production',
    name: '备料与库存核对',
    capability: '跨表比对',
    data: '收银流水、盘点表、配方',
    lever: '减少缺料与积压，用量可复算',
    stage: '速赢',
    industries: /餐饮|零售|电商|商贸|门店|超市|烘焙|咖啡/,
    keywords: /备料|库存|补货|盘点|缺料|积压|配方/,
  },
  {
    id: 'prod-delivery',
    domain: 'production',
    name: '运单与签收回单核对',
    capability: '跨表比对',
    data: '运单清单、回单登记、TMS 导出',
    lever: '缺单早发现，对账有依据',
    stage: '速赢',
    industries: /物流|运输|快递|货运|仓储/,
    keywords: /运单|回单|签收|运输|调度|对账|异常件/,
  },
  {
    id: 'ops-service',
    domain: 'operations',
    name: '客户咨询答复辅助',
    capability: '检索引用',
    data: '历史会话、服务规则',
    lever: '答复有出处，争议转人工',
    stage: '速赢',
    industries: /./,
    keywords: /客服|售后|咨询|答疑|退换|客诉|差评|回复/,
  },
  {
    id: 'ops-order',
    domain: 'operations',
    name: '订单与对账差异核对',
    capability: '跨表比对',
    data: '订单流水、对账表、计费规则',
    lever: '差异逐笔可查，结算有依据',
    stage: '试点',
    industries: /零售|电商|商贸|门店|超市|物流|运输|快递|货运|仓储|餐饮|制造|企业服务/,
    keywords: /订单|对账|结算|运费|流水|回款|计费/,
  },
  {
    id: 'ops-route',
    domain: 'operations',
    name: '服务工单分流与跟进',
    capability: '任务分派',
    data: '脱敏会话、岗位职责表',
    lever: '责任到岗，争议单独提交',
    stage: '试点',
    industries: /./,
    keywords: /工单|派单|分派|跟进|异常|责任|岗位|客诉/,
  },
  {
    id: 'ops-booking',
    domain: 'operations',
    name: '预约与时段冲突核对',
    capability: '跨表比对',
    data: '预订记录、申请文本、变更登记',
    lever: '冲突早发现，交接有记录',
    stage: '速赢',
    industries: /共享办公|联合办公|会议室|场地|场馆|酒店|民宿|旅游|医疗|健康|教育|培训/,
    keywords: /预订|预定|预约|时段|排期|撞单|会议室|场地|房态/,
  },
  {
    id: 'ops-listing',
    domain: 'operations',
    name: '商品上架与内容整理',
    capability: '抽取校验',
    data: '商品资料、平台规则',
    lever: '上架更快，信息更完整',
    stage: '扩展',
    industries: /零售|电商|商贸|门店|超市/,
    keywords: /上架|商品|标题|详情|卖点|图片/,
  },
  {
    id: 'mgmt-policy',
    domain: 'management',
    name: '制度与流程知识检索',
    capability: '检索引用',
    data: '制度文档、操作规范',
    lever: '查找更快，引用可追溯',
    stage: '速赢',
    industries: /./,
    keywords: /制度|流程|规范|文档|知识|培训|检索|操作指引/,
  },
  {
    id: 'mgmt-handover',
    domain: 'management',
    name: '跨部门交接与待办跟踪',
    capability: '任务分派',
    data: '会议纪要、任务台账、岗位职责',
    lever: '交接不漏项，责任清晰',
    stage: '试点',
    industries: /./,
    keywords: /交接|跨部门|协作|会议|纪要|待办|跟进|分派/,
  },
  {
    id: 'mgmt-doc',
    domain: 'management',
    name: '合同与单据要素校验',
    capability: '抽取校验',
    data: '合同、单据、必填清单',
    lever: '关键字段不漏，风险早提示',
    stage: '试点',
    industries: /./,
    keywords: /合同|单据|审批|报销|审核|文档|资质|要素/,
  },
  {
    id: 'mgmt-training',
    domain: 'management',
    name: '岗位培训与新人带教',
    capability: '检索引用',
    data: '培训资料、操作手册、常见问答',
    lever: '新人上手更快，口径统一',
    stage: '扩展',
    industries: /餐饮|零售|教育|培训|医疗|健康|企业服务|物流|制造/,
    keywords: /培训|新人|带教|备课|手册|上岗|学习反馈/,
  },
  {
    id: 'dec-report',
    domain: 'decision',
    name: '经营数据汇总与异常提示',
    capability: '跨表比对',
    data: '经营流水、汇总表、指标口径',
    lever: '异常更早被看见，口径可复算',
    stage: '试点',
    industries: /./,
    keywords: /报表|数据|汇总|统计|经营|指标|分析|流水/,
  },
  {
    id: 'dec-forecast',
    domain: 'decision',
    name: '需求预测与备货建议',
    capability: '跨表比对',
    data: '历史销量、节假日记录、库存',
    lever: '备货更有依据，减少缺料积压',
    stage: '扩展',
    industries: /餐饮|零售|电商|商贸|门店|超市|制造|物流/,
    keywords: /预测|销量|备货|库存|节假日|排产|需求/,
  },
  {
    id: 'dec-feedback',
    domain: 'decision',
    name: '客户反馈与问题聚类',
    capability: '抽取校验',
    data: '评价、客诉、回访记录',
    lever: '高频问题聚类，改进有依据',
    stage: '试点',
    industries: /零售|电商|餐饮|教育|培训|医疗|健康|企业服务|酒店|民宿/,
    keywords: /评价|差评|客诉|反馈|满意度|回访|流失|投诉/,
  },
  {
    id: 'dec-risk',
    domain: 'decision',
    name: '风险与合规监测清单',
    capability: '任务分派',
    data: '风险台账、检查清单、权限记录',
    lever: '风险分级，处置留痕',
    stage: '扩展',
    industries: /./,
    keywords: /风险|合规|安全|审计|检查|异常|预警/,
  },
]

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const round = (value) => Math.round(value)
const hits = (text, regex) => new Set(String(text || '').match(regex) || []).size
const has = (text, regex) => regex.test(String(text || ''))

const dataNegative =
  /纸质|纸本|纸张|纸单|扫描|无数据|无可用数据|(?:没有|暂无|暂缺)(?:任何|可用|电子|结构化|历史)?(?:记录|样本|资料|单据|数据)|不一致|手写|缺失|为空|空白|分散|混用|不统一|缺项/
const dataPositive = /ERP|MES|CRM|TMS|WMS|OA|系统|导出|台账|Excel|表格|流水|记录|目录|清单|配方|规则|文档/g
const systemSignal = /ERP|MES|CRM|TMS|WMS|OA|系统|导出|台账|Excel|表格/g
const intranetSignal =
  /内网|本地部署|不出域|私有化|不出企业|不出公司|不能出境|离线部署|不许上云|禁止上云|不能上云/
const cloudSignal = /脱敏后可用云服务|可用云服务|脱敏.*云|云服务/
const humanSignal = /只读|人工审批|人工复核|人工确认|签字|复核|审批/
const forbidSignal = /禁止自动|不能自动|不自动|不得自动|禁止外发|不能外发|不写回|禁止写回/
const desensitizeSignal = /脱敏/
const verifySignal = /回放|样本|核对|追溯|检验|退回|不通过|字段|验收|对照/
const snapshotSignal = /快照|按日导出|每天导出|每日导出|非实时|无实时|没有.{0,10}实时接口/

function planText(plan) {
  const d = plan?.detail || {}
  return [
    plan?.title,
    plan?.reason,
    d.source,
    d.trigger,
    ...(Array.isArray(d.steps) ? d.steps : []),
    d.output,
    d.rule,
    d.stop,
    d.accept,
  ].join(' ')
}

export function fullChain(answers, plans = []) {
  const a = Array.isArray(answers) ? answers : []
  const industryText = [a[0], a[2]].join(' ')
  const answerText = a.join(' ')
  const planTexts = plans.map(planText)
  const dataReady = has(a[4], dataPositive)
  const domains = domainMeta.map((meta) => {
    const pool = scenarioLibrary.filter((s) => s.domain === meta.key)
    const relevant = pool.filter(
      (s) => s.industries.test(industryText) || s.keywords.test(answerText) || s.industries.source === '.',
    )
    const list = (
      relevant.length >= 3 ? relevant : [...relevant, ...pool.filter((s) => !relevant.includes(s))]
    )
      .slice(0, 4)
      .map((s) => {
        const coveredBy = planTexts.findIndex((text) => s.keywords.test(text))
        const industryRelevant = s.industries.test(industryText)
        const keywordHit = s.keywords.test(answerText)
        const status = coveredBy >= 0 ? 'pilot' : industryRelevant && keywordHit ? 'next' : 'explore'
        return { ...s, coveredBy, industryRelevant, keywordHit, status }
      })
    const covered = list.filter((s) => s.status === 'pilot').length
    const identified = list.filter((s) => s.status !== 'explore').length
    const hit = list.filter((s) => s.keywordHit).length
    const industryFit = list.some((s) => s.industryRelevant && s.industries.source !== '.') ? 1 : 0
    const score = clamp(
      30 + covered * 18 + Math.min(hit, 3) * 8 + industryFit * 8 + (dataReady ? 6 : 0),
      0,
      100,
    )
    const next = list.filter((s) => s.status === 'next').map((s) => s.name)
    const gap =
      next.length > 0
        ? '下一步可扩展：' + next.slice(0, 2).join('、') + '。'
        : covered > 0
          ? '核心场景已有方案覆盖，可按路线图向上下游延伸。'
          : '先完成一次小样本回放，再确定本域优先场景。'
    return {
      key: meta.key,
      name: meta.name,
      title: meta.title,
      question: meta.question,
      color: meta.color,
      anchor: meta.anchor(a) || '',
      scenarios: list,
      covered,
      identified,
      total: list.length,
      score,
      gap,
    }
  })
  const total = domains.reduce((n, d) => n + d.total, 0)
  const covered = domains.reduce((n, d) => n + d.covered, 0)
  const identified = domains.reduce((n, d) => n + d.identified, 0)
  const score = round(domains.reduce((n, d) => n + d.score, 0) / domains.length)
  const gaps = domains
    .flatMap((d) =>
      d.scenarios
        .filter((s) => s.status === 'next')
        .map((s) => ({ domain: d.name, name: s.name, lever: s.lever })),
    )
    .slice(0, 4)
  return {
    domains,
    summary: { total, covered, identified, score },
    gaps,
    note: '场景优先级由访谈关键词、行业匹配、资料就绪度与本次方案覆盖共同计算，用于讨论排序，不替代业务调研。',
  }
}

const dimDefs = [
  {
    key: 'strategy',
    name: '战略与组织',
    weight: 0.2,
    insight: {
      low: '转型目标与资源投入尚未明确，建议先锁定一个可验收的业务痛点。',
      mid: '已有明确的试点方向和预算边界，需要把目标拆成可回放的验收条件。',
      high: '目标、预算与责任岗位清晰，具备把试点扩展为年度计划的组织基础。',
    },
    action: {
      low: '由负责人确认首期痛点、预算上限与验收口径，形成一页纸试点任务书。',
      mid: '把试点目标写成可回放的样本数与通过条件，明确业务负责人。',
      high: '建立季度复盘机制，把已验证的场景纳入部门工作计划。',
    },
  },
  {
    key: 'data',
    name: '数据与资产',
    weight: 0.25,
    insight: {
      low: '可用资料以纸质或分散记录为主，字段口径尚未统一。',
      mid: '已有可导出的业务记录，但存在缺失、格式不一致或扫描件难解析等约束。',
      high: '核心业务数据可导出且字段较完整，具备做样本回放与对照验证的条件。',
    },
    action: {
      low: '先为单个场景手工建立最小字段表，用模拟样本验证规则后再补数据。',
      mid: '先做字段盘点与单位统一，选取正常、缺项、冲突三类样本各一组。',
      high: '固化导出字段与更新频率，标明快照时点，保留原始记录编号。',
    },
  },
  {
    key: 'process',
    name: '流程与场景',
    weight: 0.2,
    insight: {
      low: '流程描述较笼统，卡点与经手岗位还不够清楚。',
      mid: '流程步骤与角色基本清晰，但跨系统核对和异常交接仍依赖人工。',
      high: '流程、频次与岗位职责描述具体，容易拆出可独立回放的最小任务。',
    },
    action: {
      low: '用一张泳道图画出经手岗位、输入资料、判断规则和异常去向。',
      mid: '把最耗时环节拆成输入检查、核心判断、异常交接三段分别验证。',
      high: '优先固化核心判断规则，再向上下游扩展输入准备与异常交接。',
    },
  },
  {
    key: 'tech',
    name: '技术与工具',
    weight: 0.15,
    insight: {
      low: '现有系统与工具基础较弱，需从文件导入和规则脚本起步。',
      mid: '已有部分业务系统或导出文件，但接口、部署环境与模型条件仍需确认。',
      high: '系统导出与部署条件较明确，可采用只读导入或本地模型快速试跑。',
    },
    action: {
      low: '先用表格与固定规则完成离线回放，不急于接入业务系统。',
      mid: '确认只读导出、内网模型与算力条件，优先做非侵入式试点。',
      high: '在既有环境配置只读任务与审计日志，保留人工审批关口。',
    },
  },
  {
    key: 'governance',
    name: '治理与安全',
    weight: 0.2,
    insight: {
      low: '数据边界与人工复核要求尚未明确，需先补齐操作限制。',
      mid: '已有脱敏、只读或人工复核要求，但停用条件与审计记录仍需具体化。',
      high: '数据边界、人工审批与验收口径较完整，具备可控试点的治理基础。',
    },
    action: {
      low: '明确可用数据范围、脱敏要求、人工审批人和停用条件。',
      mid: '把“谁复核、复核什么、异常如何退回”写进操作清单并留痕。',
      high: '保留审计账本与回放记录，按季度检查权限与规则有效性。',
    },
  },
]

export function maturity(answers, plans = []) {
  const a = Array.isArray(answers) ? answers : []
  const scale = Number((String(a[1] || '').match(/\d+/) || [])[0] || 0)
  const scaleScore =
    scale >= 500 ? 18 : scale >= 201 ? 16 : scale >= 51 ? 13 : scale >= 11 ? 10 : scale > 0 ? 6 : 8
  const budgetKnown =
    /[\d一二三四五六七八九十两]+\s*(?:万|千|元|w|k)/i.test(a[6] || '') &&
    !/尚未|未定|不确定|不限|以上|起步/.test(a[6] || '')
  const due = deadline(a)
  const painLen = (a[2] || '').length
  const goalSpecific = has(a[7], verifySignal)
  const dataPos = hits(a[4], dataPositive)
  const dataNeg = hits(a[4], dataNegative)
  const avgReady = plans.length ? plans.reduce((n, p) => n + (Number(p.ready) || 3), 0) / plans.length : 3
  const processLen = (a[3] || '').length
  const freq = has(a[3] + a[2], /每天|每日|每周|每月|每班|打烊后|每次|经常|频繁/)
  const roles = has(
    a[3] + a[2] + a[4],
    /销售|工艺|主管|店长|采购|调度|客服|财务|前台|仓管|经理|专员|厨师|技师|司机|教务/,
  )
  const handoff = has(a[3] + a[7], /交|复核|审核|确认|签字|审批|核对|交接/)
  const systems = hits(a[4], systemSignal)
  const intranet = has(a[5], intranetSignal)
  const cloud = has(a[5], cloudSignal)
  const raw = {
    strategy:
      25 +
      scaleScore +
      (budgetKnown ? 12 : 0) +
      (due ? 10 : 0) +
      (painLen >= 8 ? 10 : 0) +
      (painLen >= 16 ? 8 : 0) +
      (goalSpecific ? 12 : 0),
    data: 25 + Math.min(32, dataPos * 8) - Math.min(24, dataNeg * 6) + Math.round(avgReady * 4),
    process:
      30 +
      (processLen >= 15 ? 10 : 0) +
      (processLen >= 30 ? 10 : 0) +
      (freq ? 10 : 0) +
      (roles ? 10 : 0) +
      (handoff ? 10 : 0) +
      (plans.length >= 3 ? 10 : 0),
    tech:
      25 +
      Math.min(30, systems * 10) +
      (intranet ? 8 : 0) +
      (cloud ? 5 : 0) +
      (budgetKnown ? 15 : 5) +
      (due ? 7 : 0),
    governance:
      25 +
      (has(a[5], desensitizeSignal) ? 12 : 0) +
      (intranet ? 12 : 0) +
      (has(a[5], humanSignal) ? 12 : 0) +
      (has(a[5], forbidSignal) ? 8 : 0) +
      (/未明确|不清楚|不确定/.test(a[5] || '') ? -12 : 0) +
      (goalSpecific ? 10 : 0) +
      (plans.length > 0 && plans.every((p) => p?.detail?.stop) ? 8 : 0),
  }
  const dims = dimDefs.map((def) => {
    const score = clamp(round(raw[def.key]), 10, 100)
    const band = score >= 75 ? 'high' : score >= 50 ? 'mid' : 'low'
    const target = clamp(score + (score < 50 ? 20 : score < 65 ? 16 : score < 80 ? 12 : 6), 0, 100)
    return {
      key: def.key,
      name: def.name,
      weight: def.weight,
      score,
      target,
      level: score >= 80 ? '引领' : score >= 65 ? '进阶' : score >= 50 ? '探索' : '起步',
      insight: def.insight[band],
      action: def.action[band],
    }
  })
  const overall = round(dims.reduce((n, d) => n + d.score * d.weight, 0))
  const level = overall >= 80 ? '引领期' : overall >= 65 ? '进阶期' : overall >= 50 ? '探索期' : '起步期'
  const sorted = [...dims].sort((x, y) => y.score - x.score)
  return {
    overall,
    level,
    dims,
    strengths: sorted.slice(0, 2).map((d) => d.name),
    gaps: sorted.slice(-2).map((d) => d.name),
    summary:
      overall >= 80
        ? '整体基础较好，建议把已验证场景固化为可复制的标准流程。'
        : overall >= 65
          ? '具备单点试点的数据与流程条件，优先补齐治理细节与场景扩展计划。'
          : overall >= 50
            ? '处于单点探索阶段，建议先用小样本回放建立信心，再补齐数据与规则。'
            : '基础能力仍在起步，建议先明确目标、整理样本并控制试点范围。',
  }
}

export function roadmap(r) {
  const plans = r?.plans || []
  const [p0, p1, p2] = plans
  if (!p0) return null
  const top = assessment(r, p0)
  const offline = top.label !== '优先试点'
  const prep = (p0.estimate.items[0]?.[1] || 1) + (p0.estimate.items[1]?.[1] || 1) + 2
  const phase1End = Math.max(7, prep)
  const core = p0.estimate.duration[0] || p0.estimate.labor + 2
  const phase2End = phase1End + core
  const scale = (p1?.estimate.duration[0] || 10) + (p2?.estimate.duration[0] || 10) + (offline ? 5 : 0)
  const phase3End = phase2End + scale
  const phases = [
    {
      id: 1,
      name: '对齐与速赢验证',
      window: '第 1–' + phase1End + ' 天',
      start: 1,
      end: phase1End,
      owner: p0.detail.owner,
      labor: (p0.estimate.items[0]?.[1] || 1) + (p0.estimate.items[1]?.[1] || 1),
      focus: '确认样本字段与人工复核规则，用少量样本做一次可对照的回放。',
      tasks: [
        '与' + p0.detail.owner + '确认触发时机与原始记录来源',
        '整理脱敏或模拟样本，标注人工预期结果',
        '回放正常、缺项与冲突样本，记录差异',
      ],
      deliverables: ['字段与规则确认单', '样本与预期对照表', '回放差异记录'],
      gate: '三类样本回放结果与人工预期一致；不一致项已形成处理规则。',
    },
    {
      id: 2,
      name: offline ? '核心场景离线回放' : '核心试点验收',
      window: '第 ' + (phase1End + 1) + '–' + phase2End + ' 天',
      start: phase1End + 1,
      end: phase2End,
      owner: p0.detail.owner,
      labor: p0.estimate.labor,
      focus: offline
        ? '在已有获批环境完成离线回放，控制范围，不部署或接入业务系统。'
        : '完成首个智能体的最小可行试点，按验收条件逐项确认。',
      tasks: p0.detail.steps,
      deliverables: [p0.detail.output, '人工复核记录', '验收结论与停用条件'],
      gate: p0.detail.accept,
    },
    {
      id: 3,
      name: '横向复制与全链路扩展',
      window: '第 ' + (phase2End + 1) + '–' + phase3End + ' 天',
      start: phase2End + 1,
      end: phase3End,
      owner: '项目负责人 + 各方案负责人',
      labor: (p1?.estimate.labor || 0) + (p2?.estimate.labor || 0),
      focus: '按全链路场景地图，扩展输入准备与异常交接，逐步覆盖生产、运营、管理与决策。',
      tasks: [
        p1 ? '上线输入准备：' + p1.title : '整理输入准备清单',
        p2 ? '上线异常交接：' + p2.title : '整理异常交接清单',
        '复盘回放数据，更新治理清单与扩展优先级',
      ],
      deliverables: [
        p1?.detail.output || '输入准备清单',
        p2?.detail.output || '异常交接清单',
        '数据与治理清单',
        '扩展复盘记录',
      ],
      gate: '三项方案分别回放验收通过；异常均有明确人工复核岗位与记录。',
    },
  ]
  const milestones = [
    { day: Math.max(3, Math.round(phase1End * 0.5)), title: '样本与规则确认' },
    { day: phase1End, title: '速赢回放通过' },
    { day: phase2End, title: offline ? '离线回放验收' : '核心试点验收' },
    { day: phase3End, title: '全链路扩展复盘' },
  ]
  return {
    phases,
    milestones,
    totalDays: phase3End,
    totalLabor: plans.reduce((n, p) => n + (p.estimate.labor || 0), 0),
    mode: top.label,
    note:
      '按工作日估算，未含节假日；如预算或期限受限，第二阶段先采用离线回放，不部署系统。' +
      (offline ? '当前预算、工期或内网模型条件触发离线回放/人工验证建议。' : ''),
  }
}

export function costBreakdown(plan, rates = [1000, 1500]) {
  const e = plan.estimate
  return {
    labor: e.labor,
    total: e.cost,
    rows: e.items.map(([name, days]) => ({
      name,
      days,
      pct: round((days / e.labor) * 100),
      cost: [days * rates[0], days * rates[1]],
    })),
  }
}

const kindLevers = {
  retrieve: {
    name: '查找与引用效率',
    metric: '单次查找平均耗时、引用准确率',
    method: '抽取同类任务样本，记录人工查找与核对耗时，与回放结果逐条比对',
  },
  extract: {
    name: '字段完整与漏项控制',
    metric: '关键字段完整率、漏项数、单件处理时长',
    method: '从历史单据抽检正常与缺项样本，统计字段缺失与退回次数',
  },
  compare: {
    name: '跨表核对与差异检出',
    metric: '差异检出数、误报数、单笔核对时长',
    method: '用已知结果的历史样本回放，与人工对照记录逐项比对',
  },
  route: {
    name: '异常流转与交接',
    metric: '异常闭环时长、交接遗漏数、责任岗位匹配率',
    method: '选取已结案异常台账回放，核对分派岗位与材料清单',
  },
}

const slotLevers = {
  core: {
    name: '核心任务一次通过率',
    metric: '一次通过率、返工次数、处理时长',
    method: '用验收样本回放，统计一次通过数量与人工退回原因',
  },
  intake: {
    name: '上游资料一次通过率',
    metric: '资料一次通过率、退回补全次数',
    method: '统计回放中因缺项或格式问题被退回的样本比例',
  },
  followup: {
    name: '异常闭环与交接完整性',
    metric: '异常闭环率、交接遗漏数',
    method: '核对异常台账与交接记录，检查是否每项都有责任人与结论',
  },
}

export function valueLevers(plan) {
  const slot = slotLevers[plan.slot] || slotLevers.core
  const kind = kindLevers[plan.kind] || kindLevers.extract
  return slot.name === kind.name ? [slot] : [slot, kind]
}

export const sandboxDefaults = { people: 10, hours: 6, wage: 60, release: 20 }

const num = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

export function sandbox(report, input = {}) {
  const people = clamp(round(num(input.people, sandboxDefaults.people)), 1, 500)
  const hours = clamp(round(num(input.hours, sandboxDefaults.hours)), 1, 60)
  const wage = clamp(round(num(input.wage, sandboxDefaults.wage)), 10, 500)
  const release = clamp(round(num(input.release, sandboxDefaults.release)), 1, 80)
  const first = report?.plans?.[0]
  const investment = first ? round((first.estimate.cost[0] + first.estimate.cost[1]) / 2) : 0
  const monthlyHoursTotal = people * hours * 4.33
  const scenario = (rate) => {
    const saved = monthlyHoursTotal * (rate / 100)
    const monthlyValue = saved * wage
    return {
      rate,
      monthlyHours: round(saved),
      monthlyValue: round(monthlyValue),
      annualValue: round(monthlyValue * 12),
      payback: monthlyValue > 0 && investment > 0 ? Math.round((investment / monthlyValue) * 10) / 10 : null,
    }
  }
  const base = scenario(release)
  const conservative = scenario(Math.max(1, round(release * 0.6)))
  const optimistic = scenario(Math.min(95, round(release * 1.3)))
  return {
    input: { people, hours, wage, release },
    investment,
    investmentRange: first?.estimate.cost || [0, 0],
    totalInvestment: report?.totals?.cost || [0, 0],
    conservative,
    base,
    optimistic,
    note: '以上仅根据您填写的假设参数做算术测算，用于内部讨论，不构成平台对收益、投入回收期或节约金额的承诺；请以试点回放和验收数据校准。',
  }
}

export function governance(r) {
  const a = r?.answers || []
  const plans = r?.plans || []
  const intranet = has(a[5], intranetSignal)
  const lacksModel =
    intranet && !/已有.{0,9}模型|有可用的?本地模型|内网有.{0,8}模型|已部署.{0,10}模型/.test(a[4] + a[5])
  const dataMissing = has(a[4], dataNegative) || has(a[4], /暂无|没有可用|无可用|完全无数据/)
  const readiness = [
    {
      key: 'sample',
      label: '可用样本',
      status: dataMissing ? 'todo' : 'ok',
      detail: dataMissing
        ? '资料存在缺失或分散，需先整理字段并用模拟样本演练。'
        : '已有可导出记录，可整理脱敏样本做回放。',
    },
    {
      key: 'permission',
      label: '数据与操作权限',
      status: has(a[5], /内网|脱敏|只读|人工|审批|禁止|不能/) ? 'ok' : 'partial',
      detail: a[5] || '待确认可使用的数据范围与操作限制。',
    },
    {
      key: 'budget',
      label: '试点预算',
      status: r?.limit != null ? 'ok' : 'partial',
      detail:
        r?.limit != null
          ? '已记录预算上限 ¥' + r.limit.toLocaleString('zh-CN')
          : '预算上限待确认，需先明确费用边界。',
    },
    {
      key: 'accept',
      label: '验收口径',
      status: has(a[7], verifySignal) ? 'ok' : 'partial',
      detail: has(a[7], verifySignal)
        ? '已包含可回放的验收条件。'
        : '建议补充样本数量、预期结果与不通过条件。',
    },
    {
      key: 'model',
      label: '内网模型与算力',
      status: lacksModel ? 'todo' : 'ok',
      detail: lacksModel
        ? '内网模型与算力条件待确认，确认前仅做本地规则或人工回放。'
        : '部署环境与模型条件需在试点前复核。',
    },
    {
      key: 'owner',
      label: '人工复核岗位',
      status: plans.length && plans.every((p) => p?.detail?.owner) ? 'ok' : 'partial',
      detail: plans.length ? plans.map((p) => p.detail.owner).join('、') : '待明确责任岗位。',
    },
  ]
  const top = plans[0] ? assessment(r, plans[0]) : null
  const risks = []
  risks.push({
    id: 'R1',
    risk: '数据质量与字段缺失',
    level: dataMissing ? '高' : '中',
    impact: '缺项或口径不一致会导致回放结果失真。',
    mitigation: '先做字段盘点与单位统一，回放正常、缺项、冲突三类样本；缺失字段由业务方补齐后再扩大范围。',
    owner: plans[0]?.detail?.owner || '业务负责人',
  })
  risks.push({
    id: 'R2',
    risk: '数据外发与隐私合规',
    level: /未明确|不清楚|不确定/.test(a[5] || '') ? '高' : '中',
    impact: '原始业务资料或个人信息外发可能违反内部制度与合规要求。',
    mitigation: intranet
      ? '仅在企业内网处理，使用本地模型与只读文件导入，不向外部发送原始资料。'
      : '使用获授权的脱敏副本，最小权限只读，导出前人工确认。',
    owner: '信息安全负责人',
  })
  if (has(a[4] + a[3], snapshotSignal))
    risks.push({
      id: 'R3',
      risk: '快照时效与变更漏判',
      level: '中',
      impact: '导出时点之后的变更无法自动感知，可能据此做出过时判断。',
      mitigation: '报告标明快照时间；快照后的变更由人工核对最新记录，不据此确认实时状态。',
      owner: plans[0]?.detail?.owner || '业务负责人',
    })
  risks.push({
    id: 'R' + (risks.length + 1),
    risk: '模型误判与表述偏差',
    level: '中',
    impact: '模型可能遗漏字段或生成不准确表述。',
    mitigation: '模型只做理解、提取、解释或起草；比较、计价与时间判定由确定性规则完成；异常全部转人工复核。',
    owner: '业务复核人',
  })
  if (top && (top.label === '先做离线回放' || top.label === '先做人工验证' || top.label === '先整理样本'))
    risks.push({
      id: 'R' + (risks.length + 1),
      risk: '预算或工期约束',
      level: top.label === '先做人工验证' ? '高' : '中',
      impact: '完整试点可能超出首期预算或期限。',
      mitigation: '先执行离线回放或人工验证，缩小范围后再评估完整试点；硬件、接口与长期运维另计。',
      owner: '项目发起人',
    })
  risks.push({
    id: 'R' + (risks.length + 1),
    risk: '组织采纳与责任落空',
    level: '中',
    impact: '业务人员不使用或复核责任不清，试点难以固化。',
    mitigation: '每项方案绑定责任岗位与回放培训；验收前由业务人员确认，未通过则回到人工流程。',
    owner: '项目负责人',
  })
  risks.push({
    id: 'R' + (risks.length + 1),
    risk: '供应商与模型锁定',
    level: '低',
    impact: '更换模型或服务商成本高，后续扩展受制。',
    mitigation: '支持多服务商切换与本地模型离线运行，配置与审计留在本机，报告与规则可迁移。',
    owner: '技术负责人',
  })
  const boundaries = [
    '不自动发送消息、下单、审批、付款或写回业务系统。',
    '不替代医疗、法律或财务等专业决策，相关事项转人工。',
    '不使用真实监控画面或未授权个人数据，访谈与样本均需脱敏或虚构。',
    '关键字段必须来自明确记录，缺失时退回补齐，不默认填补。',
    '每次试点保留人工复核记录与停用条件，验收不通过即回到人工流程。',
  ]
  return {
    readiness,
    risks,
    boundaries,
    summary: {
      ok: readiness.filter((i) => i.status === 'ok').length,
      partial: readiness.filter((i) => i.status === 'partial').length,
      todo: readiness.filter((i) => i.status === 'todo').length,
    },
  }
}
