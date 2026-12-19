import { assessment, rollout } from './feasibility.mjs'
export const num = (n) => n.toLocaleString('zh-CN')
export const money = (pair) => '¥' + pair.map(num).join(' – ')
export const days = (pair) => pair.join('–') + ' 个工作日'
export const stamp = (date) =>
  new Date(date)
    .toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
    .replaceAll('/', '.')
export const cut = (s, size) => (s.length > size ? s.slice(0, size) + '…' : s)
export const agentName = (p) => p.title + '智能体'
export const sourceLine = (r) =>
  r.mode === 'local' ? '本地规则初筛' : (r.providerLabel || 'DeepSeek') + ' 分析'
export const basis =
  '按一名工程师每月综合成本 2–3 万元、20 个工作日测算，每人天 1,000–1,500 元。工期按串行实施另加 2–4 个工作日确认验收。以上为项目假设。'
export const scope =
  '范围限单岗位、单流程、只读文件导入和一次验收。假设已有运行环境，不含硬件、模型调用、软件授权、接口开发及长期运维。'
export const boundary = '本报告用于试点讨论，不构成正式报价或收益承诺。'
export const role = (p) =>
  ({ core: '核心任务', intake: '输入准备', followup: '异常交接' })[p.slot] || '业务建议'
export const fitText = (r, p) => assessment(r, p).note
export const firstStep = (r, p) => rollout(r, p)
export const guard = (p) =>
  p.estimate.intranet
    ? '仅在企业内网处理，部署前确认本地模型与算力可用。'
    : '使用获授权的脱敏副本，权限未明确时仅用模拟数据。'
export function stages(p) {
  const [first, second, third, fourth] = p.estimate.items.map((i) => i[1])
  return [
    ['样本确认', first + second, '核对字段和规则，标注样本'],
    ['开发试跑', third + fourth, '配置权限并回放样本'],
    ['验收移交', 2, '核对异常，确认停用条件'],
  ]
}
