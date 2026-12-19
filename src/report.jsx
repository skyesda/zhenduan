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
const tabs = ['诊断总览', '智能体方案', '工期与报价', '访谈记录']
export function Report({ r, back, backLabel, reuse, message, reset }) {
  const [tab, setTab] = useState(0),
    [sel, select] = useState(0),
    [busy, setBusy] = useState(false)
  const p = r.plans[sel],
    d = p.detail,
    e = p.estimate,
    first = r.plans[0]
  const top = assessment(r, first),
    decision = assessment(r, p)
  function jump(t, i = sel) {
    setTab(t)
    select(i)
    window.scrollTo(0, 0)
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
                <button className="see" onClick={() => jump(2, 0)}>
                  查看回放范围与费用 <ChevronRight />
                </button>
              )}
              <button className="see" onClick={() => jump(1, 0)}>
                查看实施流程 <ArrowRight />
              </button>
            </div>
          </section>
          <div className="planHead">
            <h2>3 个智能体建议</h2>
            <button className="see" onClick={() => jump(2)}>
              查看报价依据 <ChevronRight />
            </button>
          </div>
          <div className="libGrid">
            {r.plans.map((item, i) => (
              <button key={i} className="card planCard" onClick={() => jump(1, i)}>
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
            <button className="see" onClick={() => jump(2)}>
              查看工期与费用测算 <ArrowRight />
            </button>
          </section>
        </div>
      )}
      {tab === 2 && (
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
      {tab === 3 && (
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
