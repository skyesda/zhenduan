import React from 'react'
import {
  LayoutDashboard,
  FolderOpen,
  BookOpen,
  CircleHelp,
  MessageSquareText,
  FileDown,
  Workflow,
  SlidersHorizontal,
  Target,
} from 'lucide-react'
import { City } from './art'
import { ThemeToggle } from './ThemeToggle'

export const nav = [
  ['诊断工作台', LayoutDashboard],
  ['报告中心', FolderOpen],
  ['样例报告', BookOpen],
  ['方案价值', Target],
]
export function Header({ view, go, help, model, status }) {
  const hint = status?.configured ? '当前模型：' + (status.providerLabel || status.model) : '尚未配置模型'
  return (
    <header className="top">
      <div className="wrap topWrap">
        <button className="brand" onClick={() => go(0)}>
          <img src="/brand.svg" alt="" />
          知序 <span>AI</span>
        </button>
        <nav aria-label="主导航">
          {nav.map(([label, Icon], i) => (
            <button
              key={label}
              aria-current={view === i ? 'page' : undefined}
              className={view === i ? 'active' : ''}
              onClick={() => go(i)}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button
            className={'modelButton' + (status?.configured ? ' on' : '')}
            onClick={model}
            aria-label="模型配置"
            title={hint}
          >
            <SlidersHorizontal size={18} />
            <span>模型配置</span>
            <i className="modelDot" aria-hidden="true" />
          </button>
          <ThemeToggle />
          <button className="helpButton" onClick={help} aria-label="使用指南">
            <CircleHelp size={18} />
            <span>使用指南</span>
          </button>
        </div>
      </div>
    </header>
  )
}
export function Hero() {
  return (
    <section className="hero">
      <City />
      <div className="intro">
        <h1>企业 AI 转型快速诊断</h1>
        <p>
          从一次访谈看清生产、运营、管理与决策全链路，<span>比较试点方案、路线图与投入。</span>
        </p>
        <div className="meta">
          <span>
            <MessageSquareText />8 轮对话
          </span>
          <span>
            <Workflow />
            四域全链路
          </span>
          <span>
            <FileDown />7 页报告
          </span>
        </div>
      </div>
    </section>
  )
}
