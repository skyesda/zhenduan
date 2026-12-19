import {
  money,
  days,
  agentName,
  stamp,
  basis,
  scope,
  boundary,
  fitText,
  guard,
  firstStep,
  stages,
  num,
  sourceLine,
  cut,
} from './format.mjs'
import { assessment, freshness } from './feasibility.mjs'
import { labels } from './interview.mjs'
import { fullChain, maturity, roadmap, governance, costBreakdown, valueLevers } from './insight.mjs'
import { evidence, evidenceNote } from './evidence.mjs'

const esc = (x) =>
  String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const TOTAL = 7
const statusText = { pilot: '本次试点', next: '下一阶段', explore: '可探索' }

export function printReport(r) {
  const page = (
    i,
    content,
  ) => `<section><header><strong>◈　知序 AI</strong>　 /　企业 AI 转型快速诊断 <span>${r.sample ? '虚构企业样例　' : ''}${esc(stamp(r.created))}　　0${i + 1} / 0${TOTAL}</span></header>
  <main>${content}</main><footer>${esc(sourceLine(r))}　·　${r.mode === 'local' ? '须人工复核' : 'AI 辅助生成，请人工复核'} <span>${boundary}</span></footer></section>`
  const block = (label, val) => '<div class="row"><b>' + label + '</b><div>' + esc(val) + '</div></div>'
  const first = r.plans[0],
    top = assessment(r, first)
  const chain = fullChain(r.answers, r.plans)
  const mat = maturity(r.answers, r.plans)
  const road = roadmap(r)
  const gov = governance(r)
  const intro = page(
    0,
    `<small>01　/　诊断总览</small><h1>${esc(r.name)} · AI 转型诊断报告</h1>
    <div class="box"><b>${esc(top.label)}　${esc(agentName(first))}</b><p>${esc(top.constraint)}。${esc(first.reason)}${esc(top.note)}${top.pilot ? '<br><b>回放验证　' + esc(top.pilot.quote) + '</b>（范围及费用见报价页）' : ''}</p></div>
    <h2>企业现状与判断</h2>${block('当前流程', r.summary)}${block('卡点分析', r.cause)}${block('有待核实', r.gap)}
    <h2>三个智能体的完整试点估算</h2>
    <table><thead><tr><th>方案</th><th>负责人</th><th>工期（工作日）</th><th>实施费（元）</th></tr></thead><tbody>
    ${r.plans.map((p, i) => `<tr><td>0${i + 1}　${esc(agentName(p))}</td><td>${esc(p.detail.owner)}</td><td>${esc(p.estimate.duration.join('–'))}</td><td>${esc(money(p.estimate.cost))}</td></tr>`).join('')}
    <tr><td colspan="2">全部串行实施合计</td><td>${esc(r.totals.duration.join('–'))}</td><td>${esc(money(r.totals.cost))}</td></tr></tbody></table>
    <p class="muted">首期只评估一项。合计未扣复用，离线回放与完整试点分开估算。</p>
    <h2>AI 成熟度五维评估</h2>
    <div class="stats"><div><b>${mat.overall}</b><span>综合得分 · ${esc(mat.level)}</span></div><div><b>${chain.summary.score}</b><span>全链路覆盖指数</span></div><div><b>${chain.summary.identified}</b><span>已识别相关场景</span></div><div><b>${chain.summary.covered}</b><span>本次方案已覆盖</span></div></div>
    <table class="compact"><thead><tr><th>维度</th><th>得分</th><th>等级</th><th>诊断</th></tr></thead><tbody>
    ${mat.dims.map((d) => `<tr><td>${esc(d.name)}</td><td>${d.score}</td><td>${esc(d.level)}</td><td>${esc(d.insight)}</td></tr>`).join('')}</tbody></table>
    <p class="muted">${esc(mat.summary)} 评分由访谈回答确定性计算，提升建议见价值测算页与产品界面。</p>
    <h2>访谈依据</h2>${[0, 1, 2, 4, 5, 6, 7].map((i) => block(labels[i], cut(r.answers[i], i === 7 ? 145 : 72))).join('')}
    <p class="muted">${basis}</p>`,
  )
  const chainPage = page(
    1,
    `<small>02　/　全链路场景</small><h1>四域全链路场景地图</h1>
    <p>结合行业、访谈痛点、资料就绪度与本次方案，逐域梳理可落地的 AI 场景。优先级用于讨论排序，不替代业务调研。</p>
    ${chain.domains
      .map(
        (
          domain,
        ) => `<div class="domain"><h2>${esc(domain.name)}　${esc(domain.title)}　·　覆盖指数 ${domain.score}</h2>
      <p class="muted">${esc(domain.question)}　｜　本次覆盖 ${domain.covered} 项，已识别 ${domain.identified} / ${domain.total} 项</p>
      <table><thead><tr><th>场景</th><th>能力</th><th>状态</th><th>数据需求</th><th>价值杠杆</th></tr></thead><tbody>
      ${domain.scenarios
        .map(
          (s) =>
            `<tr><td>${esc(s.name)}</td><td>${esc(s.capability)}</td><td>${esc(statusText[s.status])}</td><td>${esc(s.data)}</td><td>${esc(s.lever)}</td></tr>`,
        )
        .join('')}</tbody></table>
      <p class="muted">${esc(domain.gap)}</p></div>`,
      )
      .join('')}
    <p class="muted">${esc(chain.note)}</p>`,
  )
  const roadmapPage = page(
    2,
    `<small>03　/　路线图与治理</small><h1>三阶段转型路线图</h1>
    <p>按首个试点的工作量拆分自动生成排期与门禁；如预算或期限受限，第二阶段采用离线回放，不部署系统。</p>
    ${
      road
        ? `<div class="stats">${road.milestones
            .map((m) => `<div><b>第 ${m.day} 天</b><span>${esc(m.title)}</span></div>`)
            .join('')}</div>
    ${road.phases
      .map(
        (
          phase,
        ) => `<div class="phase"><h2>0${phase.id}　${esc(phase.name)}　<span>${esc(phase.window)}</span></h2>
      <p class="muted">负责人：${esc(phase.owner)}　·　投入约 ${phase.labor} 人天</p>
      <p>${esc(phase.focus)}</p>
      <div class="row"><b>关键任务</b><div>${phase.tasks.map((t) => esc(t)).join('；')}</div></div>
      <div class="row"><b>交付物</b><div>${phase.deliverables.map((t) => esc(t)).join('；')}</div></div>
      <div class="row"><b>阶段门禁</b><div>${esc(phase.gate)}</div></div></div>`,
      )
      .join('')}
    <p class="muted">${esc(road.note)}</p>`
        : ''
    }
    <h2>试点就绪度检查</h2>
    <p class="muted">已就绪 ${gov.summary.ok} 项 · 待补充 ${gov.summary.partial} 项 · 待确认 ${gov.summary.todo} 项</p>
    ${gov.readiness.map((item) => block(item.label, item.detail)).join('')}
    <h2>风险登记</h2>
    <table class="risk"><thead><tr><th>风险</th><th>等级</th><th>缓解措施</th><th>责任人</th></tr></thead><tbody>
    ${gov.risks.map((risk) => `<tr><td>${esc(risk.risk)}</td><td>${esc(risk.level)}</td><td>${esc(risk.mitigation)}</td><td>${esc(risk.owner)}</td></tr>`).join('')}</tbody></table>
    <h2>人工复核边界</h2>
    <ul>${gov.boundaries.map((item) => '<li>' + esc(item) + '</li>').join('')}</ul>`,
  )
  const detail = r.plans
    .map((p, i) => {
      const d = p.detail,
        e = p.estimate,
        decision = assessment(r, p),
        trial = decision.pilot
      return page(
        i + 3,
        `<small>方案 0${i + 1}　/　${esc(r.name)}</small><h1>${esc(agentName(p))}</h1>
    <div class="box"><b>完整试点　${esc(days(e.duration))}　　 ${esc(money(e.cost))}　　 ${esc(d.owner)}负责</b><p>${esc(p.reason)}</p></div>
    <h2>业务工作流</h2>${block('触发时机', d.trigger)}${block('所需资料', d.source)}
    <ol>${d.steps.map((s) => '<li>' + esc(s) + '</li>').join('')}</ol>${d.ai ? block('AI 负责', d.ai) + block('判断规则', d.rule) : ''}${block('交付结果', d.output)}${block('人工复核', d.stop)}${block('数据边界', guard(p) + ' 不自动发送或写回。' + freshness(r))}
    <h2>价值验证指标</h2>${valueLevers(p)
      .map((lever) => block(lever.name, '指标：' + lever.metric + '；验证：' + lever.method))
      .join('')}
    <h2>试点与验收</h2>${d.example ? block('虚构用例', d.example) : ''}${block('启动准备', firstStep(r, p))}${block('通过条件', d.accept)}
    <div class="phases">${stages(p)
      .map(([n, t, a]) => '<div><b>' + esc(n) + '　' + esc(t) + ' 人天</b><p>' + esc(a) + '</p></div>')
      .join('')}</div>
    <h2>完整试点报价依据</h2>
    <p>${e.items.map(([k, v]) => esc(k) + ' ' + esc(v) + ' 人天').join(' ＋ ')}。</p>
    <b>共 ${esc(e.labor)} 人天 × ${esc(r.rates.map(num).join('–'))} 元 / 人天 ＝ ${esc(money(e.cost))}</b>
    <p>${esc(fitText(r, p))}</p>${trial ? '<div class="trial"><b>首期离线回放　' + esc(trial.quote) + '</b><p>' + esc(trial.breakdown) + esc(trial.scope) + '</p></div>' : ''}<p class="muted">${basis}${scope}</p>`,
      )
    })
    .join('')
  const cost = costBreakdown(first, r.rates)
  const valuePage = page(
    6,
    `<small>07　/　价值与投入</small><h1>投入产出测算口径与价值验证</h1>
    <h2>成本结构（首个方案）</h2>
    <table><thead><tr><th>工作段</th><th>人天</th><th>占比</th><th>实施费（元）</th></tr></thead><tbody>
    ${cost.rows.map((row) => `<tr><td>${esc(row.name)}</td><td>${row.days}</td><td>${row.pct}%</td><td>${esc(money(row.cost))}</td></tr>`).join('')}
    <tr><td>合计</td><td>${cost.labor}</td><td>100%</td><td>${esc(money(cost.total))}</td></tr></tbody></table>
    <h2>投入产出测算方法（由企业自填假设）</h2>
    <div class="box"><p><b>月释放工时</b> ＝ 参与人数 × 每人每周重复性工时 × 4.33 × 可释放比例</p><p><b>月度测算值</b> ＝ 月释放工时 × 综合人力成本</p><p><b>首期试点投入</b> ＝ 首个方案费用区间中值（${esc(money(first.estimate.cost))} 的中值）；<b>静态投入回收期</b> ＝ 首期试点投入 ÷ 月度测算值</p></div>
    <p class="muted">平台不预设、不承诺任何收益、节约金额或投入回收期数字。测算仅作企业内部讨论，实际结果以试点回放、验收样本与人工对照记录为准；硬件、模型调用、软件授权、接口开发及长期运维另计。</p>
    <h2>价值验证指标</h2>
    <table><thead><tr><th>方案</th><th>价值维度</th><th>指标口径</th><th>验证方式</th></tr></thead><tbody>
    ${r.plans
      .flatMap((p, i) =>
        valueLevers(p).map(
          (lever) =>
            `<tr><td>0${i + 1}　${esc(p.title)}</td><td>${esc(lever.name)}</td><td>${esc(lever.metric)}</td><td>${esc(lever.method)}</td></tr>`,
        ),
      )
      .join('')}</tbody></table>
    <p class="muted">建议在试点前后用同一批样本、同一统计周期各采集一次数据，由业务负责人确认后再判断是否扩大范围。</p>
    <h2>公开研究参考</h2>
    ${evidence.map((item) => `<div class="row"><b>${esc(item.tag)}</b><div><b>${esc(item.source)}（${esc(item.year)}）</b>：${esc(item.finding)}</div></div>`).join('')}
    <p class="muted">${esc(evidenceNote)}</p>`,
  )
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="color-scheme" content="light"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(r.name)} AI 转型诊断报告</title><style>
  @page{size:A4;margin:0}*{box-sizing:border-box}body{color:#162e2b;background:#edf3f1;font:14px/1.55 "Microsoft YaHei","PingFang SC",sans-serif;margin:0;overflow-wrap:anywhere;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  section{display:flex;flex-direction:column;width:210mm;min-height:296mm;margin:15px auto;background:white;padding:12mm 15mm;break-after:page}section:last-child{break-after:auto}
  header,footer{color:#58716c;font-size:12px;padding:0 0 13px;border-bottom:1px solid #ccddd8}header strong{color:#00795a;font-size:17px}span{float:right}
  footer{margin-top:auto;border:none;border-top:1px solid #ccddd8;padding:12px 0 0;font-size:11px}main{padding:22px 0 12px}
  h1{font-size:26px;line-height:1.3;letter-spacing:-.5px;margin:6px 0 18px}small,b{color:#006c51}small{font-weight:bold;letter-spacing:1px}
  h2{font-size:17px;margin:21px 0 10px;padding-left:10px;border-left:4px solid #0a9470;line-height:1.2}p{margin:6px 0}
  .box,.phases{background:#ebf7f2;border-radius:10px;padding:14px 18px}.box b{font-size:16px}.box p,.phases p{margin-bottom:0}
  .row{display:flex;margin:6px 0}.row b{flex:0 0 80px;color:#4e6b64}.row div{min-width:0}table{font-size:13px;width:100%;border-collapse:collapse;text-align:left}
  td,th{padding:10px 8px;border-bottom:1px solid #e0e9e6}th,.phases{background:#f2f6f5}tr:last-child{font-weight:bold;color:#006c51}
  .muted{color:#627671;font-size:12px;margin-top:10px}ol{background:#f6f9f8;padding:10px 15px 10px 36px;border-radius:8px;margin:12px 0}li{padding:3px 0}li::marker{color:#008565;font-weight:bold}
  .phases{display:flex;gap:18px;font-size:13px;margin-top:14px}.phases div{flex:1}
  .trial{padding:9px 12px;background:#edf8f4;border-left:3px solid #06916a;font-size:13px}.trial p{margin:2px 0}
  .stats{display:flex;gap:10px;margin:10px 0}.stats div{flex:1;background:#f2f6f5;border-radius:9px;padding:10px 12px}.stats b{display:block;font-size:19px;color:#00795a}.stats span{float:none;display:block;font-size:11px;color:#58716c;font-weight:400}
  .domain,.phase{margin-top:8px}.domain h2,.phase h2{font-size:15px;margin:12px 0 6px}.phase span{float:none;font-size:12px;color:#58716c;font-weight:400}
  section:not(:first-child) main{font-size:12.5px;line-height:1.45;padding:12px 0 8px}
  section:not(:first-child) h1{margin:4px 0 8px;font-size:22px}section:not(:first-child) h2{margin:11px 0 6px;font-size:14.5px}
  section:not(:first-child) .row{margin:4px 0}section:not(:first-child) .box{padding:9px 13px}ol{margin:6px 0;padding:6px 11px 6px 32px}
  table.compact{font-size:12px}table.compact td,table.compact th{padding:6px 7px}
  table.risk th:nth-child(2),table.risk td:nth-child(2){white-space:nowrap;width:34px}
  section:not(:first-child) table{font-size:11.5px}section:not(:first-child) td,section:not(:first-child) th{padding:5px 6px}
  section:not(:first-child) .row b{flex-basis:72px}
  .phases{margin-top:9px;padding:10px 12px}.phases p{margin-top:3px}
  @media print{body{background:white}section{margin:0}.row,ol,table,.phases,.phase,.domain{break-inside:avoid}}
  @media screen and (max-width:800px){section{width:100%;padding:20px}.phases{flex-wrap:wrap}span{float:none;display:block}td,th{padding:4px}}
  </style>${intro + chainPage + roadmapPage + detail + valuePage}</html>`
}
