// Public research and policy references used on the value page and in the
// printed report. They are third-party findings, not promises about a customer.
export const evidence = [
  {
    id: 'e1',
    tag: '行业趋势',
    source: 'McKinsey & Company《The State of AI in 2024》',
    year: '2024',
    finding: '调研显示，72% 的受访组织已在至少一个业务职能中应用 AI，生成式 AI 的日常使用率持续上升。',
    implication: 'AI 已进入业务职能落地阶段，关键不再是“要不要用”，而是“从哪里切入、如何验证”。',
  },
  {
    id: 'e2',
    tag: '落地风险',
    source: 'MIT NANDA《The GenAI Divide: State of AI in Business 2025》',
    year: '2025',
    finding:
      '约 95% 的企业生成式 AI 试点未带来可衡量的损益改善，只有少数把 AI 嵌入核心流程并获得组织支持的试点取得价值。',
    implication: '试点必须绑定具体流程、责任岗位与验收样本，避免“演示很惊艳、落地无结果”。',
  },
  {
    id: 'e3',
    tag: '实施方法',
    source: 'BCG Henderson Institute「10-20-70」法则',
    year: '2019 起持续引用',
    finding: 'AI 价值创造中约 10% 来自算法、20% 来自技术，约 70% 来自人员、流程与组织变革。',
    implication: '方案把工作量重点放在流程确认、样本整理、权限与培训，而不是只卖模型。',
  },
  {
    id: 'e4',
    tag: '技术趋势',
    source: 'Gartner 新闻稿（2023）',
    year: '2023',
    finding: '预计到 2026 年，超过 80% 的企业将使用生成式 AI 的 API 或模型，而 2023 年这一比例不足 5%。',
    implication: '企业 AI 能力将快速普及，先建立可复用的诊断与治理机制，能降低后续重复建设成本。',
  },
  {
    id: 'e5',
    tag: '政策依据',
    source: '国务院《关于深入实施“人工智能+”行动的意见》',
    year: '2025',
    finding: '提出推动人工智能与经济社会各行业各领域广泛深度融合，加快形成新质生产力。',
    implication: '中小企业开展 AI 场景诊断与轻量试点，与“人工智能+”行动方向一致，具备政策基础。',
  },
  {
    id: 'e6',
    tag: '政策依据',
    source: '工业和信息化部等四部门《中小企业数字化赋能专项行动方案（2025—2027年）》',
    year: '2024',
    finding: '提出面向中小企业提供“小快轻准”的数字化解决方案，推动数字化改造与智能化升级。',
    implication: '本方案按单岗位、单流程、低投入的轻量试点设计，契合中小企业“小步快跑”的转型路径。',
  },
]

export const evidenceNote =
  '以上为公开研究、机构观点与政策文件摘要，具体数据与表述以原始发布为准；平台仅作方法参考，不据此承诺企业收益。'

// How the four manual criteria and the red line map to visible product evidence.
export const judgeMap = [
  {
    focus: '20 分钟内出报告',
    weight: 30,
    answer: '8 轮对话（不超过 10 问）+ 两阶段生成 + 本地规则兜底；生成过程分阶段反馈，超时自动回退。',
    proof: '工作台对话进度、生成阶段提示、样例一键预览',
    where: '诊断工作台 / 诊断总览',
  },
  {
    focus: '建议具体可落地',
    weight: 35,
    answer:
      '3 个职责互补的智能体（核心任务、输入准备、异常交接），每项含触发时机、所需资料、三步工作流、AI/规则分工、人工复核与验收条件；并补充四域场景地图、成熟度评估、路线图与治理清单。',
    proof: '智能体方案、全链路场景、转型路线图',
    where: '报告第 2–5 页',
  },
  {
    focus: '价格区间有依据',
    weight: 15,
    answer:
      '五段工作量 × 1,000–1,500 元/人天 × 2–4 个工作日验收缓冲，逐项可点击复算；预算或工期受限时另列离线回放。',
    proof: '工期与报价、投入结构、价值测算口径',
    where: '工期与报价 / 价值测算',
  },
  {
    focus: '说明完整',
    weight: 20,
    answer: '7 页 PDF/HTML 报告 + 一页说明 + 3 份虚构样例 + 5 张关键截图 + 方案价值页与使用指南。',
    proof: '导出按钮、样例报告、交付材料',
    where: '报告导出 / 方案价值',
  },
  {
    focus: '红线：不承诺收益数字',
    weight: 0,
    answer:
      '输入脱敏、模型输出契约校验、导出前自检三重护栏；价值测算仅由企业自填假设驱动，并显著标注“不构成承诺”。',
    proof: '红线测试用例、审计账本、沙盘声明',
    where: '全流程',
  },
]

export const comparison = [
  {
    dimension: '交付速度',
    consulting: '数周调研与访谈，按项目排期',
    generic: '分钟级回答，但结构松散、不可复算',
    ours: '8 轮对话，分钟级生成结构化报告',
  },
  {
    dimension: '方案结构',
    consulting: '依赖顾问个人经验，口径不一',
    generic: '自由文本，缺少责任岗位与验收',
    ours: '核心任务 + 输入准备 + 异常交接三职责互补',
  },
  {
    dimension: '价格依据',
    consulting: '打包报价，工作量不透明',
    generic: '通常不涉及',
    ours: '五段工作量 × 费率 × 工期缓冲，逐项可复算',
  },
  {
    dimension: '全链路覆盖',
    consulting: '视项目范围而定，常聚焦单点',
    generic: '单点问答，缺少全局地图',
    ours: '生产、运营、管理、决策四域场景地图与缺口',
  },
  {
    dimension: '红线与治理',
    consulting: '依赖人工把关',
    generic: '容易给出收益承诺或越界建议',
    ours: '三重护栏 + 风险清单 + 人工复核边界',
  },
  {
    dimension: '数据与隐私',
    consulting: '资料需外发顾问团队',
    generic: '对话内容上传云端',
    ours: '本机回环服务、加密配置、离线规则兜底',
  },
  {
    dimension: '落地闭环',
    consulting: '报告交付即结束',
    generic: '缺少路线图与验收',
    ours: '路线图 + 治理清单 + 回放验收 + 可下载报告',
  },
]

export const demoPath = [
  {
    time: '0–1 分钟',
    action: '工作台选择行业、规模与痛点，体验 8 轮访谈与右侧企业画像实时更新。',
    highlight: '对话不超过 10 问；行业与资料改变后续追问；支持本地规则兜底。',
  },
  {
    time: '1–2 分钟',
    action: '生成报告，查看诊断总览与成熟度五维雷达。',
    highlight: '现状、瓶颈、三个试点与优先顺序；成熟度评分与短板一目了然。',
  },
  {
    time: '2–3 分钟',
    action: '打开全链路场景，查看生产、运营、管理、决策四域场景与缺口。',
    highlight: '本次试点、下一阶段、可探索三级标记；每项场景给出数据与价值杠杆。',
  },
  {
    time: '3–4 分钟',
    action: '依次查看三个智能体方案、转型路线图与治理清单。',
    highlight: '触发、资料、步骤、AI/规则分工、人工复核、验收条件、风险与边界。',
  },
  {
    time: '4–5 分钟',
    action: '切换工期与报价，调整价值测算参数，下载 PDF 或网页版报告。',
    highlight: '五段工作量可复算；沙盘仅按企业自填假设测算并明确不构成承诺。',
  },
]

export const valueChain = [
  { step: '痛点证据', detail: '8 项访谈回答与原始记录，先脱敏再进入分析' },
  { step: '全链路匹配', detail: '四域场景库对照行业与痛点，标出本次覆盖与下一步缺口' },
  { step: '方案设计', detail: '三个职责互补的智能体，明确 AI 与确定性规则的分工' },
  { step: '路线图', detail: '三阶段排期与验收门禁，先速赢验证再横向复制' },
  { step: '投入测算', detail: '五段工作量 × 费率 × 工期缓冲；价值测算由企业自填假设' },
  { step: '治理闭环', detail: '风险清单、人工复核边界、审计账本与停用条件' },
]
