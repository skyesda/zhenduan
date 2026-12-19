import React, { useLayoutEffect, useRef } from 'react'
import {
  RotateCcw,
  Sparkles,
  Factory,
  Store,
  Utensils,
  Truck,
  GraduationCap,
  HeartPulse,
  BriefcaseBusiness,
  Ellipsis,
  Send,
  ShieldCheck,
  ScanLine,
  Building2,
  UsersRound,
  Target,
  Database,
  Wallet,
  ChevronRight,
  Pencil,
  Workflow,
  LockKeyhole,
  CheckCircle2,
  ListChecks,
  FileStack,
  MessageCircleMore,
} from 'lucide-react'
import { labels, question, examples } from './interview.mjs'
import { sampleIcons } from './sampleIcons.mjs'

const sectorIcons = [Factory, Store, Utensils, Truck, GraduationCap, HeartPulse, BriefcaseBusiness, Ellipsis]
const profileIcons = [Building2, UsersRound, Target, Workflow, Database, LockKeyhole, Wallet, ListChecks]
export function Profile({ data, edit }) {
  const a = data.answers
  const rows = [0, 1, 2, 4, 6]
  return (
    <aside className="card profile">
      <div className="subhead">
        <ScanLine />
        <h3>企业画像</h3>
      </div>
      <div className="prows">
        {rows.map((i) => {
          const I = profileIcons[i]
          return (
            <button key={i} disabled={!a[i]} onClick={() => edit(i)} className={a[i] ? 'filled' : ''}>
              <I size={17} />
              <span>{labels[i]}</span>
              <b title={a[i]}>{a[i] || '待采集'}</b>
              {a[i] && <Pencil size={12} />}
            </button>
          )
        })}
      </div>
      {!!a.length && (
        <button className="see" onClick={() => edit(-1)}>
          查看全部访谈记录 <ChevronRight size={15} />
        </button>
      )}
    </aside>
  )
}
export function Samples({ open }) {
  return (
    <aside className="card samples">
      <div className="subhead">
        <FileStack />
        <h3>样例报告</h3>
      </div>
      {examples.map(({ name, description }, i) => {
        const Icon = sampleIcons[i]
        return (
          <button className="sample" key={name} onClick={() => open(i)}>
            <span className={'tile tile' + i}>
              <Icon />
            </span>
            <div>
              <b>{name}</b>
              <small>{description}</small>
            </div>
            <ChevronRight size={17} />
          </button>
        )
      })}
    </aside>
  )
}
export function Answers({ data, edit }) {
  return (
    <div className="answers">
      {data.answers.map((a, i) => (
        <button key={i} onClick={() => edit(i)}>
          <span>{labels[i]}</span>
          <strong>{a}</strong>
          <Pencil size={14} />
        </button>
      ))}
    </div>
  )
}
export function Chat({ data, change, edit, reset, analyze, status }) {
  const a = data.answers,
    n = a.length
  const pane = useRef(),
    box = useRef()
  const localOnly = status?.configured === false
  const [q, options, placeholder, tip] = question(a) || []
  useLayoutEffect(() => {
    if (pane.current) pane.current.scrollTop = pane.current.scrollHeight
  }, [n, a])
  function send(s) {
    if (!s.trim() || n >= labels.length) return
    if (!n && s === '其他行业') {
      box.current.focus()
      change({ ...data, draft: '其他行业，' })
      return
    }
    change({ ...data, draft: '', answers: [...a, s.trim()] })
  }
  return (
    <section className="card chat">
      <div className="chatHeader">
        <MessageCircleMore size={22} />
        <h2>诊断对话</h2>
        <div className="steps" aria-hidden="true">
          {Array.from({ length: labels.length }, (_, i) => (
            <i className={i <= n ? 'on' : ''} key={i} />
          ))}
        </div>
        <span className="position">
          <b>{Math.min(n + 1, labels.length)}</b> / {labels.length} {n === labels.length ? '已完成' : '问'}
        </span>
        <button
          onClick={reset}
          className="reset"
          aria-label="重新开始"
          title="重新开始"
          disabled={!n && !data.draft}
        >
          <RotateCcw size={15} />
          <span>重新开始</span>
        </button>
      </div>
      {n < labels.length ? (
        <>
          <div
            className="thread"
            ref={pane}
            aria-live="polite"
            onScroll={(ev) => ev.currentTarget.classList.toggle('scrolled', ev.currentTarget.scrollTop > 10)}
          >
            {a.map((v, i) => (
              <React.Fragment key={i}>
                <div className="past">
                  <span className="avatar">
                    <Sparkles />
                  </span>
                  <p>{question(a, i)[0]}</p>
                </div>
                <div className="mine">
                  <button onClick={() => edit(i)}>
                    <Pencil size={13} />
                    {v}
                  </button>
                </div>
              </React.Fragment>
            ))}
            <div className="current" key={n}>
              <span className="avatar">
                <Sparkles />
              </span>
              <div className="prompt">
                <div className="author">
                  知序 AI <span>诊断顾问</span>
                </div>
                <div className="bubble">
                  {!n && <p>先了解一下您的企业。您可以点选行业，也可以直接输入。</p>}
                  <strong>{q}</strong>
                  {tip && <p>{tip}</p>}
                </div>
                <div className={'options ' + (!n ? 'industry' : '')}>
                  {options.map((text, i) => {
                    const Icon = !n ? sectorIcons[i] : null
                    return (
                      <button key={text} onClick={() => send(text)}>
                        {Icon && <Icon size={18} />}
                        {text}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
          <div className="compose">
            <div className="inputBox">
              <textarea
                aria-label="输入回答"
                ref={box}
                rows="2"
                value={data.draft}
                maxLength={300}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    e.preventDefault()
                    send(data.draft)
                  }
                }}
                placeholder={placeholder}
                onChange={(e) => change({ ...data, draft: e.target.value })}
              />
              <div>
                <small>{data.draft.length} / 300</small>
                <button className="primary" disabled={!data.draft.trim()} onClick={() => send(data.draft)}>
                  <Send size={16} />
                  发送
                </button>
              </div>
            </div>
            <div className="privacy">
              <ShieldCheck size={15} />
              请使用脱敏信息，避免填写个人隐私和商业机密
            </div>
          </div>
        </>
      ) : (
        <div className="reviewBody">
          <h3>
            <CheckCircle2 size={20} />
            访谈完成，请核对企业信息
          </h3>
          <label>
            企业代称
            <input
              maxLength={36}
              value={data.name}
              placeholder="选填，例如「某精密制造企业」"
              onChange={(e) => change({ ...data, name: e.target.value })}
            />
          </label>
          <Answers data={data} edit={edit} />
          {!localOnly && (
            <label className="mode">
              <input
                type="checkbox"
                checked={!!data.offline}
                onChange={(event) => change({ ...data, offline: event.target.checked })}
              />
              仅使用本地规则初筛
            </label>
          )}
          <div className="submit">
            <small>
              {!status
                ? '正在确认可用的分析方式…'
                : localOnly
                  ? '当前使用本地规则初筛，回答仅在本机处理。'
                  : data.offline
                    ? '回答仅在本机处理。'
                    : '将向' + (status.providerLabel || '云端模型') + '发送脱敏后的回答，不含企业代称。'}
            </small>
            <button disabled={!status} onClick={analyze} className="primary">
              <Sparkles size={17} />
              生成诊断报告
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
