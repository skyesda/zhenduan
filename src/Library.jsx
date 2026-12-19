import React, { useState } from 'react'
import { FolderOpen, ArrowUpRight, Search, Trash2, FileText, ArrowRight } from 'lucide-react'
import { cut, stamp, agentName, sourceLine } from './format.mjs'
import { sampleIcons } from './sampleIcons.mjs'

export function Library({ samples, items, open, remove, go }) {
  const [search, setSearch] = useState('')
  const list = items.filter((r) =>
    [r.name, r.answers[0], r.answers[2], ...r.plans.map((p) => p.title)]
      .join(' ')
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  )
  return (
    <div className="library">
      <div className="sectionTitle">
        <div>
          <h1>{samples ? '样例报告' : '报告中心'}</h1>
          <p>
            {samples
              ? '三家虚构企业的完整访谈与试点方案，可直接下载或修改后重新分析。'
              : '本浏览器保留最近 30 份诊断报告。'}
          </p>
        </div>
        {!samples && (
          <label className="search">
            <Search size={17} />
            <input
              aria-label="搜索企业、行业或方案"
              placeholder="搜索企业、行业或方案"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        )}
      </div>
      <div className="libGrid">
        {list.map((r, i) => {
          const Icon = samples ? sampleIcons[i] : FileText
          return (
            <article className="card libCard" key={r.id}>
              <div className="libTitle">
                <span className={'tile tile' + (samples ? i : 0)}>
                  <Icon />
                </span>
                <div>
                  <h3>{r.name}</h3>
                  <small>
                    {samples ? '虚构样例' : stamp(r.created)}　·　{sourceLine(r)}
                  </small>
                </div>
                {!samples && (
                  <button title="删除报告" onClick={() => remove(r)}>
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
              <p>{cut(r.answers[2], 80)}</p>
              <ol>
                {r.plans.map((p, j) => (
                  <li key={j}>
                    <span>0{j + 1}</span>
                    {agentName(p)}
                  </li>
                ))}
              </ol>
              <button className="see" onClick={() => open(r)}>
                查看诊断报告 <ArrowUpRight size={17} />
              </button>
            </article>
          )
        })}
      </div>
      {!list.length && (
        <div className="empty card">
          <FolderOpen size={38} />
          <h3>{search ? '没有匹配的报告' : '暂时没有诊断报告'}</h3>
          {search ? (
            <button className="secondary" onClick={() => setSearch('')}>
              清空搜索
            </button>
          ) : (
            <button className="primary" onClick={() => go(0)}>
              前往诊断工作台 <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
