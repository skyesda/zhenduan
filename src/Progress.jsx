import React, { useState, useEffect } from 'react'
import { Sparkles, LoaderCircle, CheckCircle2, Clock3 } from 'lucide-react'

const tasks = [
  ['analysis', '提取访谈证据，分析流程卡点'],
  ['ranking', '核对核心任务、首期预算与交付期限'],
  ['workflow', '设计三个智能体的实施流程'],
  ['check', '核算工期与费用，检查报告内容'],
]
export function Running({ stage, cancel }) {
  const [s, set] = useState(0)
  useEffect(() => {
    const t = setInterval(() => set((v) => v + 1), 1000)
    return () => clearInterval(t)
  }, [])
  const k = tasks.findIndex((t) => t[0] === stage)
  return (
    <section className="card running">
      <div className="avatar">
        <Sparkles />
      </div>
      <h2>正在生成诊断报告</h2>
      <p>已用时 {s} 秒</p>
      {tasks.map(([id, label], i) => (
        <div key={id} className={'task ' + (i <= k ? 'doing' : '')}>
          {i < k ? <CheckCircle2 /> : i === k ? <LoaderCircle className="spin" /> : <Clock3 />}
          {label}
        </div>
      ))}
      <button className="see" onClick={cancel}>
        取消生成，返回核对
      </button>
    </section>
  )
}
