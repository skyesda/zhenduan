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
const esc = (x) =>
  String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export function printReport(r) {
  const page = (
    i,
    content,
  ) => `<section><header><strong>◈　知序 AI</strong>　 /　企业 AI 转型快速诊断 <span>${r.sample ? '虚构企业样例　' : ''}${esc(stamp(r.created))}　　0${i + 1} / 04</span></header>
  <main>${content}</main><footer>${esc(sourceLine(r))}　·　${r.mode === 'local' ? '须人工复核' : 'AI 辅助生成，请人工复核'} <span>${boundary}</span></footer></section>`
  const block = (label, val) => '<div class="row"><b>' + label + '</b><div>' + esc(val) + '</div></div>'
  const first = r.plans[0],
    top = assessment(r, first)
  const intro = page(
    0,
    `<small>01　/　诊断总览</small><h1>${esc(r.name)} · AI 转型诊断报告</h1>
    <div class="box"><b>${esc(top.label)}　${esc(agentName(first))}</b><p>${esc(top.constraint)}。${esc(first.reason)}${esc(top.note)}${top.pilot ? '<br><b>回放验证　' + esc(top.pilot.quote) + '</b>（范围及费用见下一页）' : ''}</p></div>
    <h2>企业现状与判断</h2>${block('当前流程', r.summary)}${block('卡点分析', r.cause)}${block('有待核实', r.gap)}
    <h2>三个智能体的完整试点估算</h2>
    <table><thead><tr><th>方案</th><th>负责人</th><th>工期（工作日）</th><th>实施费（元）</th></tr></thead><tbody>
    ${r.plans.map((p, i) => `<tr><td>0${i + 1}　${esc(agentName(p))}</td><td>${esc(p.detail.owner)}</td><td>${esc(p.estimate.duration.join('–'))}</td><td>${esc(money(p.estimate.cost))}</td></tr>`).join('')}
    <tr><td colspan="2">全部串行实施合计</td><td>${esc(r.totals.duration.join('–'))}</td><td>${esc(money(r.totals.cost))}</td></tr></tbody></table>
    <p class="muted">首期只评估一项。合计未扣复用，离线回放与完整试点分开估算。</p>
    <h2>访谈依据</h2>${[0, 1, 2, 4, 5, 6, 7].map((i) => block(labels[i], cut(r.answers[i], i === 7 ? 145 : 72))).join('')}
    <p class="muted">${basis}</p>`,
  )
  const detail = r.plans
    .map((p, i) => {
      const d = p.detail,
        e = p.estimate,
        decision = assessment(r, p),
        trial = decision.pilot
      return page(
        i + 1,
        `<small>方案 0${i + 1}　/　${esc(r.name)}</small><h1>${esc(agentName(p))}</h1>
    <div class="box"><b>完整试点　${esc(days(e.duration))}　　 ${esc(money(e.cost))}　　 ${esc(d.owner)}负责</b><p>${esc(p.reason)}</p></div>
    <h2>业务工作流</h2>${block('触发时机', d.trigger)}${block('所需资料', d.source)}
    <ol>${d.steps.map((s) => '<li>' + esc(s) + '</li>').join('')}</ol>${d.ai ? block('AI 负责', d.ai) + block('判断规则', d.rule) : ''}${block('交付结果', d.output)}${block('人工复核', d.stop)}${block('数据边界', guard(p) + ' 不自动发送或写回。' + freshness(r))}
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
  section:not(:first-child) main{font-size:13.5px;line-height:1.48;padding:14px 0 8px}
  section:not(:first-child) h1{margin:5px 0 10px;font-size:24px}section:not(:first-child) h2{margin:14px 0 8px;font-size:16px}
  section:not(:first-child) .row{margin:4px 0}section:not(:first-child) .box{padding:10px 14px}ol{margin:7px 0;padding:7px 12px 7px 34px}
  .phases{margin-top:9px;padding:10px 12px}.phases p{margin-top:3px}
  @media print{body{background:white}section{margin:0}.row,ol,table,.phases{break-inside:avoid}}
  @media screen and (max-width:800px){section{width:100%;padding:20px}.phases{flex-wrap:wrap}span{float:none;display:block}td,th{padding:4px}}
  </style>${intro + detail}</html>`
}
