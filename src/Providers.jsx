import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Pencil,
  Plus,
  ServerCog,
  ShieldCheck,
  Trash2,
  Zap,
} from 'lucide-react'
import { Modal } from './Dialogs'

const blank = { label: '', baseUrl: '', model: '', key: '', timeoutMs: 45000, maxTokens: 3600 }
const stageName = {
  analysis: '需求分析',
  ranking: '排序核算',
  workflow: '流程设计',
  'self-check': '报告自检',
}
const stamp = (iso) => {
  try {
    return new Date(iso).toLocaleString('zh-CN', { hour12: false })
  } catch {
    return ''
  }
}
export function Providers({ close, message, onSaved }) {
  const notify = useRef(message),
    saved = useRef(onSaved)
  notify.current = message
  saved.current = onSaved
  const [state, setState] = useState(null),
    [preset, setPreset] = useState('deepseek'),
    [form, setForm] = useState(blank),
    [editing, setEditing] = useState(null),
    [show, setShow] = useState(false),
    [advanced, setAdvanced] = useState(false),
    [busy, setBusy] = useState(''),
    [note, setNote] = useState(null),
    [confirming, setConfirming] = useState(null),
    [audit, setAudit] = useState([])
  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/providers', { signal: AbortSignal.timeout(8000) })
      const data = await response.json()
      setState(data)
      const current = data.items.find((item) => item.id === data.active)
      if (current) {
        setEditing(current.id)
        setPreset(current.preset)
        setForm({
          label: current.label,
          baseUrl: current.baseUrl,
          model: current.model,
          key: '',
          timeoutMs: current.timeoutMs,
          maxTokens: current.maxTokens,
        })
      } else if (!data.items.length) {
        const first = data.presets.find((item) => item.id === 'deepseek') || data.presets[0]
        setEditing(null)
        setPreset(first.id)
        setForm({ ...blank, label: first.label, baseUrl: first.baseUrl, model: first.models[0] || '' })
      }
    } catch {
      notify.current('无法读取本机配置，请确认服务已启动')
    }
    try {
      const response = await fetch('/api/audit', { signal: AbortSignal.timeout(8000) })
      setAudit((await response.json()).items || [])
    } catch {
      setAudit([])
    }
  }, [])
  useEffect(() => {
    load()
  }, [load])
  const presetInfo = state?.presets.find((item) => item.id === preset)
  const stored = state?.items.find((item) => item.id === editing)
  const keyRequired = !presetInfo?.keyOptional && !stored?.hasKey
  const ready = Boolean(form.baseUrl.trim() && form.model.trim() && (form.key.trim() || !keyRequired))
  const change = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  function choose(id) {
    const info = state?.presets.find((item) => item.id === id)
    setPreset(id)
    setEditing(null)
    setNote(null)
    setForm({
      ...blank,
      label: info?.label || '',
      baseUrl: info?.baseUrl || '',
      model: info?.models?.[0] || '',
    })
  }
  function fill(item) {
    setEditing(item.id)
    setPreset(item.preset)
    setShow(false)
    setNote(null)
    setForm({
      label: item.label,
      baseUrl: item.baseUrl,
      model: item.model,
      key: '',
      timeoutMs: item.timeoutMs,
      maxTokens: item.maxTokens,
    })
  }
  async function send(path, body) {
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || '请求未完成')
    return data
  }
  async function test() {
    if (!ready) return setNote({ ok: false, text: '请先补全接口地址、模型名称和密钥' })
    setBusy('test')
    setNote(null)
    try {
      const result = await send('/api/providers/test', { ...form, preset, id: editing || undefined })
      setNote({
        ok: true,
        text: '连接成功，响应 ' + result.latencyMs + ' 毫秒，模型 ' + result.model,
      })
    } catch (error) {
      setNote({ ok: false, text: error.message })
    } finally {
      setBusy('')
    }
  }
  async function save() {
    if (!ready) return setNote({ ok: false, text: '请先补全接口地址、模型名称和密钥' })
    setBusy('save')
    setNote(null)
    try {
      await send('/api/providers/save', { ...form, preset, id: editing || undefined, activate: true })
      await saved.current?.()
      await load()
      setNote({ ok: true, text: '已保存并启用，新的诊断请求将使用该服务' })
      notify.current('模型配置已保存并启用')
    } catch (error) {
      setNote({ ok: false, text: error.message })
    } finally {
      setBusy('')
    }
  }
  async function activate(id) {
    setBusy('activate')
    try {
      await send('/api/providers/activate', { id })
      await saved.current?.()
      await load()
      notify.current('已切换当前模型服务')
    } catch (error) {
      setNote({ ok: false, text: error.message })
    } finally {
      setBusy('')
    }
  }
  async function remove(id) {
    setBusy('delete')
    try {
      await send('/api/providers/delete', { id })
      setConfirming(null)
      await saved.current?.()
      await load()
      notify.current('已删除该配置')
    } catch (error) {
      setNote({ ok: false, text: error.message })
    } finally {
      setBusy('')
    }
  }
  return (
    <Modal title="模型配置" close={close} wide>
      <div className="settings">
        <section className="settingsBlock">
          <h4>
            <ServerCog size={17} />
            当前生效
          </h4>
          {!state ? (
            <p>正在读取本机配置…</p>
          ) : state.current ? (
            <div className="currentModel">
              <b>{state.current.label}</b>
              <span>{state.current.model}</span>
              <small>
                {state.current.source === 'env' ? '来自环境变量' : '来自本机加密配置'}　·　
                {state.breaker?.state === 'open' ? '连续失败，暂时熔断' : '调用正常'}
              </small>
            </div>
          ) : (
            <p className="muted">尚未配置云端模型，诊断会自动使用本地规则初筛，访谈内容只在本机处理。</p>
          )}
        </section>
        <section className="settingsBlock">
          <h4>
            <Plus size={17} />
            接入第三方模型服务
          </h4>
          <div className="providerGrid" role="group" aria-label="服务商">
            {state?.presets.map((item) => (
              <button key={item.id} aria-pressed={preset === item.id} onClick={() => choose(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          {presetInfo?.note && <p className="hint">{presetInfo.note}</p>}
          <label className="field">
            <span>配置名称</span>
            <input
              maxLength={30}
              value={form.label}
              placeholder="例如「生产环境网关」"
              onChange={(event) => change('label', event.target.value)}
            />
          </label>
          <label className="field">
            <span>接口地址</span>
            <input
              className="mono"
              value={form.baseUrl}
              spellCheck="false"
              autoComplete="off"
              placeholder="https://"
              onChange={(event) => change('baseUrl', event.target.value)}
            />
          </label>
          <label className="field">
            <span>模型名称</span>
            <input
              className="mono"
              list="modelOptions"
              value={form.model}
              spellCheck="false"
              autoComplete="off"
              placeholder="服务商控制台中的模型或部署名"
              onChange={(event) => change('model', event.target.value)}
            />
          </label>
          <datalist id="modelOptions">
            {presetInfo?.models.map((model) => (
              <option key={model} value={model} />
            ))}
          </datalist>
          <div className="field">
            <span>API 密钥{keyRequired ? '' : '（留空表示沿用已保存的密钥）'}</span>
            <div className="keyRow">
              <input
                type={show ? 'text' : 'password'}
                className="mono"
                value={form.key}
                spellCheck="false"
                autoComplete="off"
                maxLength={200}
                placeholder={stored?.maskedKey || '粘贴服务商控制台生成的密钥'}
                onChange={(event) => change('key', event.target.value)}
              />
              <button
                type="button"
                aria-label={show ? '隐藏密钥' : '显示密钥'}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          <button className="advancedToggle" aria-expanded={advanced} onClick={() => setAdvanced(!advanced)}>
            超时与输出上限
            <ChevronDown size={15} className={advanced ? 'flip' : ''} />
          </button>
          {advanced && (
            <div className="advancedRow">
              <label className="field">
                <span>超时（毫秒）</span>
                <input
                  type="number"
                  min="5000"
                  max="90000"
                  step="1000"
                  value={form.timeoutMs}
                  onChange={(event) => change('timeoutMs', event.target.value)}
                />
              </label>
              <label className="field">
                <span>最大输出 token</span>
                <input
                  type="number"
                  min="256"
                  max="8000"
                  step="128"
                  value={form.maxTokens}
                  onChange={(event) => change('maxTokens', event.target.value)}
                />
              </label>
            </div>
          )}
        </section>
        <section className="settingsBlock">
          <h4>
            <KeyRound size={17} />
            已保存的配置
          </h4>
          {state?.items.length ? (
            <div className="savedList">
              {state.items.map((item) => (
                <div key={item.id} className={'savedRow' + (state.active === item.id ? ' active' : '')}>
                  <div>
                    <b>
                      {item.label}
                      {state.active === item.id && <span className="activeTag">使用中</span>}
                    </b>
                    <small>
                      {item.model}　·　{item.maskedKey || '无需密钥'}　·　
                      {item.verified ? '上次连通 ' + stamp(item.verified.at) : '尚未测试'}
                    </small>
                  </div>
                  <div className="spacer" />
                  {confirming === item.id ? (
                    <>
                      <button className="see danger" disabled={busy !== ''} onClick={() => remove(item.id)}>
                        确认删除
                      </button>
                      <button className="see" onClick={() => setConfirming(null)}>
                        取消
                      </button>
                    </>
                  ) : (
                    <>
                      {state.active !== item.id && (
                        <button className="see" disabled={busy !== ''} onClick={() => activate(item.id)}>
                          启用
                        </button>
                      )}
                      <button
                        className="iconButton"
                        aria-label={'编辑 ' + item.label}
                        onClick={() => fill(item)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="iconButton"
                        aria-label={'删除 ' + item.label}
                        onClick={() => setConfirming(item.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">还没有保存的配置。</p>
          )}
        </section>
        <section className="settingsBlock">
          <h4>
            <ShieldCheck size={17} />
            运行审计
          </h4>
          {audit.length ? (
            <div className="auditList">
              {audit.slice(0, 8).map((entry, i) => (
                <div key={i}>
                  <span>{new Date(entry.ts).toLocaleTimeString('zh-CN', { hour12: false })}</span>
                  <span>{stageName[entry.stage] || entry.stage}</span>
                  <span className={entry.status === 'ok' ? 'okText' : 'badText'}>
                    {entry.status === 'ok' ? '通过' : entry.code || '失败'}
                  </span>
                  <span>
                    {entry.provider}
                    {entry.model ? ' · ' + entry.model : ''}
                  </span>
                  <span>{entry.ms != null ? entry.ms + ' ms' : ''}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">暂无调用记录。</p>
          )}
          <small>审计只记录阶段、耗时、错误码和输入摘要，不保存访谈原文。</small>
        </section>
      </div>
      <div className="settingsFooter">
        {note && (
          <div role="status" className={'testResult ' + (note.ok ? 'ok' : 'bad')}>
            {note.text}
          </div>
        )}
        <div className="settingsActions">
          <button className="secondary" disabled={busy !== ''} onClick={test}>
            {busy === 'test' ? <LoaderCircle className="spin" size={16} /> : <Zap size={16} />}
            测试连接
          </button>
          <button className="primary" disabled={busy !== ''} onClick={save}>
            {busy === 'save' ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}
            保存并启用
          </button>
          <small>
            <ShieldCheck size={13} />
            密钥经 AES-256-GCM 加密后仅存本机
          </small>
        </div>
      </div>
    </Modal>
  )
}
