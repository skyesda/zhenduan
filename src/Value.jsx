import React from 'react'
import {
  Compass,
  Radar,
  Workflow,
  Route,
  Calculator,
  ShieldCheck,
  LibraryBig,
  Target,
  AlertCircle,
  Layers,
  Lightbulb,
  ListChecks,
  Timer,
  ArrowRight,
  Sparkles,
  CircleAlert,
  Presentation,
  CircleDollarSign,
  FileCheck2,
  ChevronRight,
} from 'lucide-react'
import { shortcomings, modules, innovations, requirements } from './plan.mjs'
import { evidence, evidenceNote, judgeMap, comparison, demoPath, valueChain } from './evidence.mjs'
import { maturity } from './insight.mjs'
import { money, days, cut } from './format.mjs'

const moduleIcon = {
  compass: Compass,
  radar: Radar,
  workflow: Workflow,
  route: Route,
  calculator: Calculator,
  shield: ShieldCheck,
  library: LibraryBig,
  target: Target,
}

export function Value({ samples = [], go, open }) {
  return (
    <div className="valuePage">
      <section className="valueHero">
        <div>
          <span className="pill new">
            <Sparkles size={13} />
            方案深度优化版
          </span>
          <h1>让企业 AI 转型方案可诊断、可复算、可落地</h1>
          <p>
            从一次 8
            轮对话出发，给出四域全链路场景地图、五维成熟度基线、三个职责互补的智能体、分阶段路线图、治理清单与假设驱动的投入测算。模型只做语言理解与起草，排序、定价与测算全部由确定性规则完成。
          </p>
          <div className="pillRow">
            <span className="pill">8 轮对话 · 不超过 10 问</span>
            <span className="pill">生产 / 运营 / 管理 / 决策</span>
            <span className="pill">3 职责智能体</span>
            <span className="pill">7 页可下载报告</span>
            <span className="pill warn">不承诺收益数字</span>
          </div>
        </div>
        <div className="valueHeroStats">
          <div>
            <b>8</b>
            <span>核心功能模块（新增 6 / 增强 2）</span>
          </div>
          <div>
            <b>5</b>
            <span>差异化创新亮点</span>
          </div>
          <div>
            <b>20</b>
            <span>行业场景卡覆盖四域</span>
          </div>
          <div>
            <b>6</b>
            <span>公开研究与政策证据</span>
          </div>
        </div>
      </section>

      <section className="valueSection">
        <div className="sectionHead">
          <div>
            <h2>
              <AlertCircle
                size={18}
                style={{ verticalAlign: '-3px', marginRight: 6, color: 'var(--mint)' }}
              />
              现有功能短板与优化举措
            </h2>
            <p>逐项梳理旧版功能体系的缺口，并对应到本次新增或增强的模块。</p>
          </div>
        </div>
        <div className="shortGrid">
          {shortcomings.map((item) => (
            <article className="shortItem" key={item.area}>
              <header>
                <b>{item.area}</b>
                <span className="pill">{item.module}</span>
              </header>
              <p>{item.gap}</p>
              <p className="fix">优化：{item.fix}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="valueSection">
        <div className="sectionHead">
          <div>
            <h2>
              <Layers size={18} style={{ verticalAlign: '-3px', marginRight: 6, color: 'var(--mint)' }} />8
              个核心功能模块
            </h2>
            <p>每个模块均明确业务价值、实现路径与可验证的预期收益口径，不承诺具体收益数字。</p>
          </div>
        </div>
        <div className="moduleGrid">
          {modules.map((m) => {
            const Icon = moduleIcon[m.icon] || Target
            return (
              <article className="moduleCard" key={m.id}>
                <header>
                  <span className="moduleIcon">
                    <Icon />
                  </span>
                  <b>{m.name}</b>
                  <span className={'pill ' + (m.tag === '新增' ? 'new' : 'blue')}>{m.tag}</span>
                </header>
                <dl>
                  <dt>业务价值</dt>
                  <dd>{m.value}</dd>
                  <dt>实现路径</dt>
                  <dd>{m.path}</dd>
                  <dt>预期收益</dt>
                  <dd>{m.benefit}</dd>
                </dl>
                <div className="proof">验证：{m.proof}</div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="valueSection">
        <div className="sectionHead">
          <div>
            <h2>
              <Lightbulb size={18} style={{ verticalAlign: '-3px', marginRight: 6, color: 'var(--mint)' }} />5
              个差异化创新亮点
            </h2>
            <p>从应用创新、技术创新与模式创新三个维度形成可感知的竞争壁垒。</p>
          </div>
        </div>
        <div className="innovGrid">
          {innovations.map((item) => (
            <article className="innovCard" key={item.id}>
              <header>
                <b>{item.name}</b>
                <span className="pill blue">{item.type}</span>
              </header>
              <p>{item.desc}</p>
              <p className="edge">差异点：{item.edge}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="valueSection">
        <div className="sectionHead">
          <div>
            <h2>
              <ListChecks size={18} style={{ verticalAlign: '-3px', marginRight: 6, color: 'var(--mint)' }} />
              全链路需求拆解：生产 · 运营 · 管理 · 决策
            </h2>
            <p>围绕企业真实业务场景，逐域梳理典型痛点、AI 能力、价值杠杆与可验收指标。</p>
          </div>
        </div>
        <div className="reqGrid">
          {requirements.map((r) => (
            <article className="reqCard" key={r.key}>
              <header>
                <b>{r.name}</b>
                <span>{r.goal}</span>
              </header>
              <ul>
                {r.pain.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="scenarios">
                {r.scenarios.map((s) => (
                  <span className="pill plain" key={s}>
                    {s}
                  </span>
                ))}
              </div>
              <p>
                <b>AI 能力：</b>
                {r.ai}　·　<b>价值：</b>
                {r.value}
              </p>
              <div className="metric">验收指标口径：{r.metric}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="valueSection">
        <div className="sectionHead">
          <div>
            <h2>
              <Presentation
                size={18}
                style={{ verticalAlign: '-3px', marginRight: 6, color: 'var(--mint)' }}
              />
              数据支撑与案例佐证
            </h2>
            <p>公开研究、机构观点与政策文件为方案方法提供依据；内置三家虚构企业样例用于演示与复核。</p>
          </div>
        </div>
        <div className="evidenceGrid">
          {evidence.map((e) => (
            <article className="evidenceCard" key={e.id}>
              <header>
                <span className="pill plain">{e.tag}</span>
                <span className="pill">{e.year}</span>
              </header>
              <b>{e.source}</b>
              <p className="finding">{e.finding}</p>
              <p className="implication">对本方案的启示：{e.implication}</p>
            </article>
          ))}
        </div>
        <p className="valueNote">{evidenceNote}</p>
        <div className="caseGrid">
          {samples.map((r, i) => {
            const m = maturity(r.answers, r.plans)
            return (
              <article className="caseCard" key={r.id}>
                <header>
                  <b>{r.name}</b>
                  <span>虚构样例 · {r.answers[0]}</span>
                </header>
                <p>
                  <b>痛点：</b>
                  {cut(r.answers[2], 62)}
                </p>
                <p>
                  <b>方案：</b>
                  {r.plans.map((p) => p.title).join(' / ')}
                </p>
                <div className="caseMeta">
                  成熟度 {m.overall}（{m.level}）　·　首期估算 {money(r.plans[0].estimate.cost)}　·　
                  {days(r.plans[0].estimate.duration)}
                </div>
                <button className="see" onClick={() => open?.(i)}>
                  打开样例报告 <ChevronRight size={15} />
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <section className="valueSection">
        <div className="sectionHead">
          <div>
            <h2>
              <Target size={18} style={{ verticalAlign: '-3px', marginRight: 6, color: 'var(--mint)' }} />
              评委关注点与价值传递路径
            </h2>
            <p>把手册四项标准与红线逐条映射到可见功能与报告位置，让核心优势被快速感知。</p>
          </div>
        </div>
        <div className="compareWrap">
          <table className="judgeTable">
            <thead>
              <tr>
                <th>评委关注点</th>
                <th>分值</th>
                <th>我们的回答</th>
                <th>证据与位置</th>
              </tr>
            </thead>
            <tbody>
              {judgeMap.map((j) => (
                <tr key={j.focus}>
                  <td>
                    <b>{j.focus}</b>
                  </td>
                  <td>{j.weight ? j.weight + ' 分' : '红线'}</td>
                  <td>{j.answer}</td>
                  <td>
                    {j.proof}
                    <br />
                    <small>{j.where}</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="chain">
          {valueChain.map((c, i) => (
            <div className="chainStep" key={c.step}>
              <b>
                <i>{i + 1}</i>
                {c.step}
              </b>
              <p>{c.detail}</p>
            </div>
          ))}
        </div>
        <div className="compareWrap" style={{ marginTop: 16 }}>
          <table className="compareTable">
            <thead>
              <tr>
                <th>对比维度</th>
                <th>传统咨询</th>
                <th>通用大模型问答</th>
                <th>知序 AI</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.dimension}>
                  <td>{row.dimension}</td>
                  <td>{row.consulting}</td>
                  <td>{row.generic}</td>
                  <td>{row.ours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="valueSection">
        <div className="sectionHead">
          <div>
            <h2>
              <Timer size={18} style={{ verticalAlign: '-3px', marginRight: 6, color: 'var(--mint)' }} />5
              分钟演示路径
            </h2>
            <p>按评委观看节奏设计的完整演示动线，覆盖访谈、报告、全链路、方案、路线图、报价与价值测算。</p>
          </div>
        </div>
        <div className="demoList">
          {demoPath.map((d) => (
            <div className="demoStep" key={d.time}>
              <span className="time">{d.time}</span>
              <p>{d.action}</p>
              <p className="hl">{d.highlight}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="valueSection">
        <div className="sectionHead">
          <div>
            <h2>
              <CircleDollarSign
                size={18}
                style={{ verticalAlign: '-3px', marginRight: 6, color: 'var(--mint)' }}
              />
              落地可行性与红线合规
            </h2>
            <p>把“能落地”与“不越界”写进产品机制，而不是只写在说明里。</p>
          </div>
        </div>
        <div className="shortGrid">
          <article className="shortItem">
            <header>
              <b>投入产出比：透明、可调、不承诺</b>
              <span className="pill warn">红线合规</span>
            </header>
            <p>
              成本侧给出五段工作量、费率与工期缓冲，逐项可复算；价值侧由企业自填参与人数、每周重复工时、综合人力成本与可释放比例，平台只做算术测算，并展示保守
              / 基准 / 乐观三种情景。
            </p>
            <p className="fix">
              测算参数不保存、不上传；界面与报告均显著标注“不构成平台对收益或投入回收期的承诺”，以试点回放与验收数据校准。
            </p>
          </article>
          <article className="shortItem">
            <header>
              <b>落地保障：从建议到验收的闭环</b>
              <span className="pill new">可执行</span>
            </header>
            <p>
              每项方案绑定责任岗位、触发时机、资料字段、三步流程、人工复核、停用条件与回放验收；路线图给出阶段门禁，治理清单给出风险责任人与就绪度检查。
            </p>
            <p className="fix">
              预算或工期不足时自动切换为离线回放或人工验证；本地规则兜底与多模型切换确保无网络、无密钥时仍可完整演示。
            </p>
          </article>
        </div>
        <div className="valueNote">
          <FileCheck2 size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          红线护栏：访谈输入脱敏清理 · 模型输出字段级契约校验 · 报告发布前自检 ·
          价值测算假设驱动并声明不构成承诺 · 不自动外发、下单、审批或写回业务系统。
        </div>
      </section>

      <section className="valueCta">
        <div>
          <h3>从一次真实访谈开始，验证这套方法</h3>
          <p>8 轮对话即可得到一份包含全链路场景、成熟度、三个智能体、路线图、治理与投入测算的完整报告。</p>
        </div>
        <button className="primary" onClick={() => go?.(0)}>
          <Sparkles size={16} />
          前往诊断工作台
        </button>
        <button className="secondary" onClick={() => go?.(2)}>
          <CircleAlert size={16} />
          查看样例报告
        </button>
        <button className="secondary" onClick={() => go?.(0)}>
          <ArrowRight size={16} />
          开始 5 分钟演示
        </button>
      </section>
    </div>
  )
}
