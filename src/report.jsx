import React, { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  FileDown,
  Download,
  RotateCcw,
  Plus,
  ClipboardCheck,
  Waypoints,
  Calculator,
  Flag,
  Lightbulb,
  ChevronRight,
  ClipboardList,
  LoaderCircle,
  ShieldCheck,
  CalendarDays,
  Wallet,
  UserRound,
  Compass,
  Radar,
  Route,
  TrendingUp,
  CircleCheck,
  CircleDashed,
  FileCheck2,
  Layers,
  Info,
} from 'lucide-react'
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
  role,
} from './format.mjs'
import { printReport } from './print.mjs'
import { assessment, freshness } from './feasibility.mjs'
import { labels } from './interview.mjs'
import {
  fullChain,
  maturity,
  roadmap,
  costBreakdown,
  valueLevers,
  sandbox,
  sandboxDefaults,
  governance,
} from './insight.mjs'
import { evidence, evidenceNote } from './evidence.mjs'
import { Radar as RadarChart, DomainMeters, CostBar, ScenarioBars } from './Charts'

const tabs = ['诊断总览', '全链路场景', '智能体方案', '转型路线图', '工期与报价', '价值测算', '访谈记录']
const statusLabel = { pilot: '本次试点', next: '下一阶段', explore: '可探索' }
const statusTone = { pilot: '', next: 'blue', explore: 'plain' }

export function Report({ r, back, backLabel, reuse, message, reset }) {
  const [tab, setTab] = useState(0),
    [sel, select] = useState(0),
    [busy, setBusy] = useState(false),
    [assumptions, setAssumptions] = useState(sandboxDefaults)
  const p = r.plans[sel],
    d = p.detail,
    e = p.estimate,
    first = r.plans[0]
  const top = assessment(r, first),
    decision = assessment(r, p)
  const chain = fullChain(r.answers, r.plans)
  const mat = maturity(r.answers, r.plans)
  const road = roadmap(r)
  const gov = governance(r)
  const breakdown = costBreakdown(p, r.rates)
  const sb = sandbox(r, assumptions)
  const nextCount = chain.domains.reduce(
    (n, domain) => n + domain.scenarios.filter((s) => s.status === 'next').length,
    0,
  )
  function jump(t, i = sel) {
    setTab(t)
    select(i)
    window.scrollTo(0, 0)
  }
  function setAssumption(key, value) {
    setAssumptions({ ...assumptions, [key]: value })
  }
  async function download(pdf) {
    setBusy(true)
    try {
      let blob
      if (pdf) {
        const res = await fetch('/api/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(60000),
          body: JSON.stringify(r),
        })
        if (!res.ok) throw new Error()
        blob = await res.blob()
      } else blob = new Blob([printReport(r)], { type: 'text/html;charset=utf-8' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = r.name + '-AI转型诊断报告.' + (pdf ? 'pdf' : 'html')
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } catch {
      message('PDF 生成失败，请下载离线网页版，在浏览器中打印为 PDF。')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="report">
      <div className="reportBar">
        <button className="see" onClick={back}>
          <ArrowLeft />
          返回{backLabel}
        </button>
        <button className="see" onClick={reset}>
          <Plus />
          新建诊断
        </button>
      </div>
      <div className="sectionTitle">
        <div>
          <h1>
            {r.name} <span>AI 转型诊断报告</span>
          </h1>
          <div className="reportMeta">
            {r.sample && <b>虚构样例</b>}
            {stamp(r.created)}　·　{sourceLine(r)}
          </div>
        </div>
        <div className="downloads">
          <button className="secondary" onClick={() => download(false)} disabled={busy}>
            <Download />
            下载网页版
          </button>
          <button className="primary" disabled={busy} onClick={() => download(true)}>
            {busy ? <LoaderCircle className="spin" /> : <FileDown />}下载 PDF
          </button>
        </div>
      </div>
      {r.reason && (
        <div className="notice">
          {r.reason === '已选择本地规则' || r.reason === '未配置模型服务'
            ? '本次使用本地规则初筛，请核实资料和方案。'
            : '本次未能完成云端分析，已使用本地规则初筛。'}
          <button onClick={reuse}>返回访谈</button>
        </div>
      )}
      <div className="tabBar">
        {tabs.map((label, i) => (
          <button
            key={label}
            aria-pressed={i === tab}
            className={i === tab ? 'currentTab' : ''}
            onClick={() => jump(i)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <>
          <section className="summary card">
            <div className="observations">
              <h3>
                <ClipboardList />
                企业现状
              </h3>
              <p>{r.summary}</p>
              <h4>瓶颈分析</h4>
              <p>{r.cause}</p>
              <h4>待确认事项</h4>
              <p>{r.gap}</p>
            </div>
            <div className="recommend">
              <span className="badge">
                <Lightbulb size={16} />
                {top.label}
              </span>
              <h2>{agentName(first)}</h2>
              <p>{first.reason}</p>
              <p className="limits">{top.constraint}</p>
              <div className="quote">
                {top.pilot ? (
                  '离线回放 ' + top.pilot.quote
                ) : (
                  <>
                    完整试点 {money(first.estimate.cost)}
                    <span>{days(first.estimate.duration)}</span>
                  </>
                )}
              </div>
              <p>{top.note}</p>
              {top.pilot && (
                <button className="see" onClick={() => jump(4, 0)}>
                  查看回放范围与费用 <ChevronRight />
                </button>
              )}
              <button className="see" onClick={() => jump(2, 0)}>
                查看实施流程 <ArrowRight />
              </button>
            </div>
          </section>
          <div className="insightGrid">
            <section className="card insightCard">
              <h3>
                <Radar />
                AI 成熟度五维评估
              </h3>
              <small>评分由访谈回答确定性计算，虚线为试点后建议目标态</small>
              <div className="radarWrap">
                <RadarChart dims={mat.dims} />
                <div className="scorePanel">
                  <div className="scoreBig">
                    <strong>{mat.overall}</strong>
                    <span>/ 100　·　{mat.level}</span>
                  </div>
                  <p>{mat.summary}</p>
                  <div className="dimList">
                    {mat.dims.map((dim) => (
                      <div key={dim.key}>
                        <b>{dim.name}</b>
                        <div className="meterTrack" aria-hidden="true">
                          <i style={{ width: dim.score + '%' }} />
                        </div>
                        <strong>{dim.score}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="radarLegend">
                    <span>
                      <i />
                      当前画像
                    </span>
                    <span>
                      <i className="dashed" />
                      建议目标态
                    </span>
                  </div>
                  <button className="see" onClick={() => jump(3)}>
                    查看五维短板与建议 <ArrowRight />
                  </button>
                </div>
              </div>
            </section>
            <section className="card insightCard">
              <h3>
                <Compass />
                全链路场景覆盖
              </h3>
              <small>生产、运营、管理、决策四域场景地图与下一步缺口</small>
              <DomainMeters domains={chain.domains} />
              <div className="gapList">
                {chain.gaps.slice(0, 2).map((gap) => (
                  <div className="gapItem" key={gap.domain + gap.name}>
                    <b>{gap.domain}</b>
                    <span>{gap.name}</span>
                  </div>
                ))}
              </div>
              <button className="see" style={{ marginTop: 12 }} onClick={() => jump(1)}>
                打开四域场景地图 <ArrowRight />
              </button>
            </section>
          </div>
          <div className="planHead">
            <h2>3 个智能体建议</h2>
            <button className="see" onClick={() => jump(4)}>
              查看报价依据 <ChevronRight />
            </button>
          </div>
          <div className="libGrid">
            {r.plans.map((item, i) => (
              <button key={i} className="card planCard" onClick={() => jump(2, i)}>
                <div>
                  <strong>0{i + 1}</strong>
                  <h3>{agentName(item)}</h3>
                </div>
                <p>{item.detail.output}</p>
                <small>{role(item)}　·　完整试点估算</small>
                <footer>
                  {money(item.estimate.cost)}
                  <small>{days(item.estimate.duration)}</small>
                </footer>
              </button>
            ))}
          </div>
          <div className="how">
            {first.slot ? '首期建议先选一项，用样本验证后再扩展。' : '建议先确认样本和业务规则。'}
            各项单独估算，回放费用不叠加。{boundary}
          </div>
        </>
      )}
      {tab === 1 && (
        <>
          <section className="card detail">
            <h3>
              <Compass />
              四域全链路场景地图
            </h3>
            <p>
              结合行业、访谈痛点、资料就绪度与本次三个试点方案，逐域梳理可落地的 AI
              场景；优先级用于讨论排序，不替代业务调研。
            </p>
            <div className="chainSummary">
              <div className="chainStat">
                <b>{chain.summary.identified}</b>
                <span>已识别相关场景</span>
              </div>
              <div className="chainStat">
                <b>{chain.summary.covered}</b>
                <span>本次方案已覆盖</span>
              </div>
              <div className="chainStat">
                <b>{nextCount}</b>
                <span>下一阶段可扩展</span>
              </div>
              <div className="chainStat">
                <b>{chain.summary.score}</b>
                <span>全链路覆盖指数</span>
              </div>
            </div>
            <div className="domainGrid">
              {chain.domains.map((domain) => (
                <article className="card domainCard" key={domain.key}>
                  <header>
                    <span className="badgeName">{domain.name}</span>
                    <b>{domain.title}</b>
                    <strong>{domain.score}</strong>
                  </header>
                  <small>{domain.question}</small>
                  <div className="anchor">访谈依据：{domain.anchor}</div>
                  <div className="scenarioList">
                    {domain.scenarios.map((s) => (
                      <div className={'scenarioRow ' + s.status} key={s.id}>
                        <div className="scenarioTop">
                          <b>{s.name}</b>
                          <span className="pill plain">{s.capability}</span>
                          <span className={'pill ' + statusTone[s.status]}>{statusLabel[s.status]}</span>
                        </div>
                        <p>{s.lever}</p>
                        <div className="metaLine">
                          <span>数据：{s.data}</span>
                          <span>节奏：{s.stage}</span>
                          {s.coveredBy >= 0 && (
                            <span>
                              关联方案 0{s.coveredBy + 1}：{r.plans[s.coveredBy]?.title}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="domainGap">{domain.gap}</div>
                </article>
              ))}
            </div>
            <div className="valueNote">{chain.note}</div>
          </section>
          <section className="card detail" style={{ marginTop: 18 }}>
            <h3>
              <Layers />
              数据支撑与公开证据
            </h3>
            <p>以下为公开研究、机构观点与政策文件摘要，用于说明方法依据，不构成对企业收益的承诺。</p>
            <div className="evidenceGrid">
              {evidence.map((item) => (
                <article className="evidenceCard" key={item.id}>
                  <header>
                    <span className="pill plain">{item.tag}</span>
                    <span className="pill">{item.year}</span>
                  </header>
                  <b>{item.source}</b>
                  <p className="finding">{item.finding}</p>
                  <p className="implication">{item.implication}</p>
                </article>
              ))}
            </div>
            <div className="valueNote">{evidenceNote}</div>
          </section>
        </>
      )}
      {tab === 2 && (
        <div className="planLayout">
          <div className="chooser">
            {r.plans.map((item, i) => (
              <button
                key={item.title}
                aria-pressed={i === sel}
                className={'card ' + (i === sel ? 'chosen' : '')}
                onClick={() => select(i)}
              >
                <small>
                  方案 0{i + 1}　{'· ' + role(item)}
                </small>
                <h3>{agentName(item)}</h3>
                <span>{money(item.estimate.cost)}</span>
              </button>
            ))}
          </div>
          <section className="card detail">
            <h2>{agentName(p)}</h2>
            <div className="facts">
              <span>
                <UserRound />
                {d.owner}
              </span>
              <span>
                <CalendarDays />
                {days(e.duration)}
              </span>
              <span>
                <Wallet />
                完整试点 {money(e.cost)}
              </span>
            </div>
            <p>{p.reason}</p>
            <dl>
              <dt>触发时机</dt>
              <dd>{d.trigger}</dd>
              <dt>所需资料</dt>
              <dd>{d.source}</dd>
            </dl>
            <h3>
              <Waypoints />
              业务工作流
            </h3>
            <div className="flow">
              {d.steps.map((s, i) => (
                <div key={i}>
                  <b>{i + 1}</b>
                  <p>{s}</p>
                </div>
              ))}
            </div>
            <dl>
              {d.ai && (
                <>
                  <dt>AI 负责</dt>
                  <dd>{d.ai}</dd>
                  <dt>判断规则</dt>
                  <dd>{d.rule}</dd>
                </>
              )}
              <dt>交付结果</dt>
              <dd>{d.output}</dd>
              <dt>人工复核</dt>
              <dd>{d.stop}</dd>
              <dt>数据边界</dt>
              <dd>
                {guard(p)}禁止自动外发或写回。{freshness(r)}
              </dd>
              {d.example && (
                <>
                  <dt>虚构用例</dt>
                  <dd>{d.example}</dd>
                </>
              )}
              <dt>验收条件</dt>
              <dd>{d.accept}</dd>
            </dl>
            <h3>
              <TrendingUp />
              价值验证指标
            </h3>
            <div className="levers">
              {valueLevers(p).map((lever) => (
                <div className="lever" key={lever.name}>
                  <b>{lever.name}</b>
                  <p>指标口径：{lever.metric}</p>
                  <p>验证方式：{lever.method}</p>
                </div>
              ))}
            </div>
            <div className="kickoff">
              <Flag size={17} />
              <p>
                <b>第一步　</b>
                {firstStep(r, p)}
              </p>
            </div>
            <p className="decisionLine">
              {decision.note}
              {decision.pilot && '离线回放 ' + decision.pilot.quote + '。'}
            </p>
            <button className="see" onClick={() => jump(4)}>
              查看工期与费用测算 <ArrowRight />
            </button>
          </section>
        </div>
      )}
      {tab === 3 && road && (
        <>
          <section className="card detail">
            <h3>
              <Route />
              三阶段转型路线图
            </h3>
            <p>
              按首个试点的工作量拆分自动生成排期与门禁；如预算或期限受限，第二阶段自动采用离线回放，不部署系统。
            </p>
            <div className="milestoneBar">
              {road.milestones.map((m) => (
                <div className="milestone" key={m.title}>
                  <b>第 {m.day} 天</b>
                  {m.title}
                </div>
              ))}
            </div>
            <div className="roadmapPhases">
              {road.phases.map((phase) => (
                <article className="phaseCard" key={phase.id}>
                  <div className="phaseHead">
                    <b>
                      0{phase.id}　{phase.name}
                    </b>
                    <span>{phase.window}</span>
                  </div>
                  <small>
                    负责人：{phase.owner}　·　投入约 {phase.labor} 人天
                  </small>
                  <p>{phase.focus}</p>
                  <h4>关键任务</h4>
                  <ul>
                    {phase.tasks.map((task) => (
                      <li key={task}>{task}</li>
                    ))}
                  </ul>
                  <h4>交付物</h4>
                  <ul>
                    {phase.deliverables.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <div className="gate">
                    <b>阶段门禁　</b>
                    {phase.gate}
                  </div>
                </article>
              ))}
            </div>
            <div className="valueNote">{road.note}</div>
          </section>
          <div className="governanceGrid">
            <section className="card detail">
              <h3>
                <ShieldCheck />
                试点就绪度检查
              </h3>
              <small>
                已就绪 {gov.summary.ok} 项 · 待补充 {gov.summary.partial} 项 · 待确认 {gov.summary.todo} 项
              </small>
              <div className="checkList">
                {gov.readiness.map((item) => {
                  const Icon = item.status === 'ok' ? CircleCheck : CircleDashed
                  return (
                    <div className={'checkItem ' + item.status} key={item.key}>
                      <Icon />
                      <div>
                        <b>{item.label}</b>
                        <p>{item.detail}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
            <section className="card detail">
              <h3>
                <ShieldCheck />
                风险登记与人工复核边界
              </h3>
              <table className="riskTable">
                <thead>
                  <tr>
                    <th>风险</th>
                    <th>等级</th>
                    <th>缓解措施</th>
                    <th>责任人</th>
                  </tr>
                </thead>
                <tbody>
                  {gov.risks.map((risk) => (
                    <tr key={risk.id}>
                      <td>
                        <b>{risk.risk}</b>
                      </td>
                      <td>
                        <span
                          className={
                            'riskLevel ' +
                            (risk.level === '高' ? 'high' : risk.level === '中' ? 'mid' : 'low')
                          }
                        >
                          {risk.level}
                        </span>
                      </td>
                      <td>{risk.mitigation}</td>
                      <td>{risk.owner}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h4 style={{ marginTop: 14 }}>人工复核边界</h4>
              <ul className="boundaryList">
                {gov.boundaries.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
          <section className="card detail" style={{ marginTop: 18 }}>
            <h3>
              <Radar />
              五维成熟度明细与提升建议
            </h3>
            <div className="maturityCards">
              {mat.dims.map((dim) => (
                <article className="maturityCard" key={dim.key}>
                  <header>
                    <b>{dim.name}</b>
                    <strong>{dim.score}</strong>
                  </header>
                  <span className="level">
                    {dim.level}　·　建议目标 {dim.target}
                  </span>
                  <p>{dim.insight}</p>
                  <p className="action">下一步：{dim.action}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
      {tab === 4 && (
        <section className="card detail">
          <h3>
            <Calculator />
            完整试点费用测算
          </h3>
          <p>{basis}</p>
          <div className="priceTable">
            <table>
              <thead>
                <tr>
                  <th>方案</th>
                  <th>工作量</th>
                  <th>工期（工作日）</th>
                  <th>实施费（元）</th>
                </tr>
              </thead>
              <tbody>
                {r.plans.map((item, i) => (
                  <tr key={i} className={sel === i ? 'highlight' : ''} onClick={() => select(i)}>
                    <td>
                      <button aria-pressed={i === sel} onClick={() => select(i)}>
                        0{i + 1}　{agentName(item)}
                      </button>
                    </td>
                    <td data-label="工作量">{item.estimate.labor} 人天</td>
                    <td data-label="工作日">{item.estimate.duration.join('–')}</td>
                    <td data-label="实施费">{money(item.estimate.cost)}</td>
                  </tr>
                ))}
                <tr>
                  <td>全部串行实施合计</td>
                  <td data-label="工作量">
                    {r.plans.reduce((sum, item) => sum + item.estimate.labor, 0)} 人天
                  </td>
                  <td data-label="工作日">{r.totals.duration.join('–')}</td>
                  <td data-label="实施费">{money(r.totals.cost)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <small>{decision.constraint}。首期只评估一项。合计未扣复用，点击上表切换方案。</small>
          {decision.pilot && (
            <section className="pilot">
              <h3>{agentName(p)} · 离线回放</h3>
              <strong>{decision.pilot.quote}</strong>
              <p>{decision.pilot.breakdown}</p>
              <p>{decision.pilot.scope}</p>
            </section>
          )}
          <h3 className="costTitle">{agentName(p)} · 工作量</h3>
          <div className="costGrid">
            {e.items.map(([key, n]) => (
              <div key={key}>
                {key}
                <strong>{n} 人天</strong>
              </div>
            ))}
          </div>
          <div className="formula">
            <div>
              {e.labor} 人天 × {r.rates.map(num).join('–')} 元 / 人天 <strong>＝ {money(e.cost)}</strong>
            </div>
            <span>{fitText(r, p)}</span>
          </div>
          <h3 className="costTitle">投入结构</h3>
          <CostBar breakdown={breakdown} money={money} />
          <h3 className="costTitle">试点排期</h3>
          <div className="flow">
            {stages(p).map(([title, n, s]) => (
              <div key={title}>
                <strong>
                  {title} · {n} 人天
                </strong>
                <p>{s}</p>
              </div>
            ))}
          </div>
          <small>
            {scope}
            {boundary}
          </small>
        </section>
      )}
      {tab === 5 && (
        <>
          <section className="card detail">
            <h3>
              <Calculator />
              投入产出测算沙盘
            </h3>
            <p>
              成本侧已由工作量与费率确定；价值侧不预设、不承诺任何数字，请用企业自己的基线填写参数，平台只做算术测算并给出三种情景供内部讨论。
            </p>
            <div className="formulaBox">
              <div>
                <b>月释放工时</b> ＝ 参与人数 × 每人每周重复工时 × 4.33 × 可释放比例
              </div>
              <div>
                <b>月度测算值</b> ＝ 月释放工时 × 综合人力成本
              </div>
              <div>
                <b>首期试点投入</b> ＝ 首个方案费用区间中值（¥{num(sb.investment)}）；<b>静态投入回收期</b> ＝
                首期试点投入 ÷ 月度测算值
              </div>
            </div>
            <div className="sandbox">
              <div className="sandboxForm">
                <label className="sandboxField">
                  <span>
                    参与人数
                    <b>{sb.input.people} 人</b>
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={sb.input.people}
                    aria-label="参与人数"
                    onChange={(ev) => setAssumption('people', Number(ev.target.value))}
                  />
                </label>
                <label className="sandboxField">
                  <span>
                    每人每周重复性工时
                    <b>{sb.input.hours} 小时</b>
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="40"
                    value={sb.input.hours}
                    aria-label="每人每周重复性工时"
                    onChange={(ev) => setAssumption('hours', Number(ev.target.value))}
                  />
                </label>
                <label className="sandboxField">
                  <span>
                    综合人力成本
                    <b>¥{sb.input.wage} / 小时</b>
                  </span>
                  <input
                    type="range"
                    min="20"
                    max="300"
                    step="5"
                    value={sb.input.wage}
                    aria-label="综合人力成本"
                    onChange={(ev) => setAssumption('wage', Number(ev.target.value))}
                  />
                </label>
                <label className="sandboxField">
                  <span>
                    预计可释放比例
                    <b>{sb.input.release}%</b>
                  </span>
                  <input
                    type="range"
                    min="5"
                    max="80"
                    value={sb.input.release}
                    aria-label="预计可释放比例"
                    onChange={(ev) => setAssumption('release', Number(ev.target.value))}
                  />
                </label>
                <small>参数仅在当前页面内存中计算，不保存、不上传。</small>
              </div>
              <div className="sandboxOut">
                <div className="sandboxStats">
                  <div className="sandboxStat">
                    <span>首期试点投入（中值）</span>
                    <b>¥{num(sb.investment)}</b>
                    <small>首个方案 {money(sb.investmentRange)}</small>
                  </div>
                  <div className="sandboxStat">
                    <span>月释放工时（基准）</span>
                    <b>{num(sb.base.monthlyHours)} 小时</b>
                    <small>按每月 4.33 周折算</small>
                  </div>
                  <div className="sandboxStat">
                    <span>月度测算值（基准）</span>
                    <b>¥{num(sb.base.monthlyValue)}</b>
                    <small>年度测算参考 ¥{num(sb.base.annualValue)}</small>
                  </div>
                </div>
                <ScenarioBars
                  items={[
                    {
                      label: '保守',
                      value: sb.conservative.monthlyValue,
                      text: '¥' + num(sb.conservative.monthlyValue) + ' / 月',
                    },
                    {
                      label: '基准',
                      value: sb.base.monthlyValue,
                      text: '¥' + num(sb.base.monthlyValue) + ' / 月',
                    },
                    {
                      label: '乐观',
                      value: sb.optimistic.monthlyValue,
                      text: '¥' + num(sb.optimistic.monthlyValue) + ' / 月',
                    },
                  ]}
                />
                <div className="sandboxStats">
                  <div className="sandboxStat">
                    <span>静态投入回收期（保守）</span>
                    <b>{sb.conservative.payback == null ? '—' : sb.conservative.payback + ' 个月'}</b>
                    <small>释放比例 {sb.conservative.rate}%</small>
                  </div>
                  <div className="sandboxStat">
                    <span>静态投入回收期（基准）</span>
                    <b>{sb.base.payback == null ? '—' : sb.base.payback + ' 个月'}</b>
                    <small>释放比例 {sb.base.rate}%</small>
                  </div>
                  <div className="sandboxStat">
                    <span>静态投入回收期（乐观）</span>
                    <b>{sb.optimistic.payback == null ? '—' : sb.optimistic.payback + ' 个月'}</b>
                    <small>释放比例 {sb.optimistic.rate}%</small>
                  </div>
                </div>
                <div className="disclaimer">{sb.note}</div>
              </div>
            </div>
            <div className="valueNote">
              <Info size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              投入口径：首期投入取首个方案完整试点费用区间中值；硬件、模型调用、软件授权、接口开发与长期运维另计。若预算或期限受限，请参考“工期与报价”中的离线回放估算。
            </div>
          </section>
          <section className="card detail" style={{ marginTop: 18 }}>
            <h3>
              <FileCheck2 />
              价值验证指标（按方案）
            </h3>
            <p>试点验收时用回放样本与人工对照记录逐项核对，不采用主观感受或未经证实的收益数字。</p>
            <table className="metricTable">
              <thead>
                <tr>
                  <th>方案</th>
                  <th>价值维度</th>
                  <th>指标口径</th>
                  <th>验证方式</th>
                </tr>
              </thead>
              <tbody>
                {r.plans.flatMap((item, i) =>
                  valueLevers(item).map((lever) => (
                    <tr key={i + lever.name}>
                      <td>
                        <b>
                          0{i + 1} {item.title}
                        </b>
                      </td>
                      <td>{lever.name}</td>
                      <td>{lever.metric}</td>
                      <td>{lever.method}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
            <div className="valueNote">
              建议在试点前后各采集一次同口径数据（同一批样本、同一统计周期），由业务负责人确认后再判断是否扩大范围。
            </div>
          </section>
        </>
      )}
      {tab === 6 && (
        <section className="detail card">
          <h3>
            <ClipboardCheck />
            企业访谈记录
          </h3>
          <dl>
            {labels.map((l, i) => (
              <React.Fragment key={i}>
                <dt>{l}</dt>
                <dd>{r.answers[i]}</dd>
              </React.Fragment>
            ))}
          </dl>
          <button className="primary" onClick={reuse}>
            <RotateCcw />
            修改回答并重新诊断
          </button>
        </section>
      )}
      <div className="privacy">
        <ShieldCheck size={15} />
        {r.mode === 'local' ? '本地规则初筛' : 'AI 辅助生成'}，请结合实际业务人工复核
      </div>
    </div>
  )
}
