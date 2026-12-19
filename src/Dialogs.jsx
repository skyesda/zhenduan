import React, { useRef, useEffect } from 'react'
import { X } from 'lucide-react'

export function Modal({ title, close, children, wide }) {
  const el = useRef()
  useEffect(() => {
    const d = el.current
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={el}
      className={wide ? 'wide' : undefined}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close()
      }}
    >
      <div>
        <div className="modalHead">
          <h2>{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Guide({ close }) {
  return (
    <Modal title="使用指南" close={close}>
      <div className="guide">
        <h4>01　完成 8 轮访谈</h4>
        <p>
          点选选项，或输入自己的回答。优先描述一个具体任务，写清谁在做、用什么资料、哪里容易出错。点击已回答的内容即可修改。
        </p>
        <h4>02　核对记录并生成报告</h4>
        <p>确认回答和分析方式。使用云端模型时请先脱敏，业务信息不能外发时请选择本地规则初筛。</p>
        <h4>03　确定试点范围</h4>
        <p>
          先查看优先建议，再比较三个方案的步骤、负责人、工期和费用。用历史样本验证后再决定是否实施。报告可以下载为
          PDF 或离线网页。
        </p>
        <h4>隐私与存储</h4>
        <p>
          企业代称不会发送给模型服务。访谈草稿和最近 30
          份报告保存在当前浏览器。使用公用电脑后，请重置访谈并删除报告。
        </p>
        <button className="primary" onClick={close}>
          我知道了
        </button>
      </div>
    </Modal>
  )
}
