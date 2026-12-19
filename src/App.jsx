import React, { useState, useRef, useEffect, useCallback } from 'react'
import { labels, question } from './interview.mjs'
import { blank, readDraft, readReports, save } from './storage.mjs'
import { requestDiagnosis } from './diagnosis.mjs'
import { Report } from './report'
import { Header, Hero, nav } from './Header'
import { Profile, Chat, Answers, Samples } from './Workspace'
import { Modal, Guide } from './Dialogs'
import { Library } from './Library'
import { Running } from './Progress'
import { Providers } from './Providers'
import { Value } from './Value'

export function App() {
  const [data, change] = useState(readDraft)
  const [reports, setReports] = useState(readReports)
  const [samples, setSamples] = useState([])
  const [view, setView] = useState(0),
    [report, showReport] = useState(null)
  const [dialog, popup] = useState(null),
    [status, setStatus] = useState(null),
    [stage, setStage] = useState('')
  const [toast, notify] = useState(''),
    timer = useRef(),
    job = useRef()
  function message(m) {
    clearTimeout(timer.current)
    notify(m)
    timer.current = setTimeout(() => notify(''), 4200)
  }
  const checkStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/status', { signal: AbortSignal.timeout(5000) })
      if (!response.ok) return { configured: false }
      const result = await response.json()
      return { ...result, configured: result.configured === true }
    } catch {
      return { configured: false }
    }
  }, [])
  useEffect(() => {
    checkStatus().then(setStatus)
    fetch('/samples.json')
      .then((r) => r.json())
      .then(setSamples)
      .catch(() => message('样例未加载，请刷新页面'))
    return () => {
      clearTimeout(timer.current)
      job.current?.abort()
    }
  }, [checkStatus])
  useEffect(() => {
    if (!save('work', data)) message('浏览器存储不可用，本次访谈仅临时保留')
  }, [data])
  function store(rows) {
    setReports(rows)
    if (!save('reports', rows)) message('浏览器存储已满，请下载本次报告')
  }
  function go(i) {
    if (stage) {
      message('正在生成报告，请先完成或取消生成')
      return
    }
    setView(i)
    showReport(null)
    popup(null)
    window.scrollTo(0, 0)
  }
  function open(r) {
    if (!r) return message('正在加载，请稍后重试')
    showReport(r)
    window.scrollTo(0, 0)
  }
  function edit(i) {
    popup({ type: 'edit', i, value: data.answers[i] })
  }
  function confirm(title, text, action, label = '确认') {
    popup({ type: 'confirm', title, text, action, label })
  }
  function reset() {
    if (!data.answers.length && !data.draft) {
      go(0)
      message('已准备好新一轮访谈')
      return
    }
    confirm(
      '重新开始诊断',
      '当前访谈内容将被清空，已生成的报告仍保留在报告中心。',
      () => {
        change(blank())
        go(0)
      },
      '重新开始',
    )
  }
  function reuse() {
    const load = () => {
      change({
        ...blank(),
        name: report.name,
        answers: report.answers,
        offline: report.reason === '已选择本地规则',
      })
      go(0)
    }
    if (data.answers.length || data.draft)
      confirm('载入访谈记录', '将用该报告的访谈内容替换工作台中的草稿，您可以逐项修改。', load, '载入记录')
    else load()
  }
  async function analyze() {
    if (job.current) return
    const controller = new AbortController()
    job.current = controller
    setStage('analysis')
    window.scrollTo(0, 0)
    const timeout = setTimeout(() => controller.abort('timeout'), 150000)
    try {
      const result = await requestDiagnosis(
        { name: data.name, answers: data.answers, offline: data.offline || !status?.configured },
        controller.signal,
        setStage,
      )
      store([result, ...reports].slice(0, 30))
      change(blank())
      setView(1)
      open(result)
    } catch {
      if (!controller.signal.aborted || controller.signal.reason === 'timeout')
        message('未能生成报告，访谈记录已保留，请检查本地服务后重试。')
    } finally {
      clearTimeout(timeout)
      job.current = null
      setStage('')
    }
  }
  const openSample = (i) => {
    if (samples[i]) {
      setView(2)
      open(samples[i])
    } else message('请稍后重试')
  }
  const close = () => popup(null)
  return (
    <>
      <Header
        {...{ view, go, status }}
        help={() => popup({ type: 'guide' })}
        model={() => popup({ type: 'providers' })}
      />
      <main className="wrap">
        {stage ? (
          <Running stage={stage} cancel={() => job.current.abort()} />
        ) : report ? (
          <Report
            key={report.id}
            r={report}
            back={() => go(view)}
            backLabel={nav[view][0]}
            reuse={reuse}
            message={message}
            reset={reset}
          />
        ) : !view ? (
          <>
            <Hero />
            <div className="workspace">
              <Chat {...{ data, change, edit, reset, analyze, status }} />
              <div className="side">
                <Profile {...{ data, edit }} />
                <Samples open={openSample} />
              </div>
            </div>
          </>
        ) : view === 3 ? (
          <Value samples={samples} go={go} open={openSample} />
        ) : (
          <Library
            key={view}
            samples={view === 2}
            items={view === 1 ? reports : samples}
            {...{ open, go }}
            remove={(r) =>
              confirm(
                '删除报告',
                '确认从本浏览器删除「' + r.name + '」的这份诊断报告？',
                () => store(reports.filter((x) => x.id !== r.id)),
                '删除',
              )
            }
          />
        )}
      </main>
      {dialog?.type === 'guide' && <Guide close={close} />}
      {dialog?.type === 'providers' && <Providers close={close} message={message} onSaved={checkStatus} />}
      {dialog?.type === 'confirm' && (
        <Modal close={close} title={dialog.title}>
          <p>{dialog.text}</p>
          <div className="actions">
            <button className="secondary" onClick={close}>
              取消
            </button>
            <button
              className="primary"
              onClick={() => {
                close()
                dialog.action()
              }}
            >
              {dialog.label}
            </button>
          </div>
        </Modal>
      )}
      {dialog?.type === 'edit' && (
        <Modal close={close} title={dialog.i === -1 ? '访谈记录' : '修改' + labels[dialog.i]}>
          {dialog.i === -1 ? (
            <Answers {...{ data, edit }} />
          ) : (
            <>
              <p>{question(data.answers, dialog.i)[0]}</p>
              <textarea
                className="editInput"
                aria-label="修改回答"
                maxLength={300}
                rows="4"
                autoFocus
                value={dialog.value}
                onChange={(e) => popup({ ...dialog, value: e.target.value })}
              />
              <small>修改后请核对其他回答是否仍适用。</small>
              <div className="actions">
                <button className="secondary" onClick={close}>
                  取消
                </button>
                <button
                  className="primary"
                  disabled={!dialog.value.trim()}
                  onClick={() => {
                    change({
                      ...data,
                      answers: data.answers.map((s, i) => (i === dialog.i ? dialog.value.trim() : s)),
                    })
                    close()
                  }}
                >
                  保存修改
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </>
  )
}
