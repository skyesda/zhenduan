import { diagnose, validateReport } from '../server/engine.mjs'
import { examples } from '../src/interview.mjs'
import { writeFile, readFile } from 'node:fs/promises'
const file = new URL('../public/samples.json', import.meta.url)
const prior = await readFile(file, 'utf8')
  .then(JSON.parse)
  .catch(() => [])
const reports = await Promise.all(
  examples.map(async (e, i) => {
    if (
      process.argv.includes('--resume') &&
      prior[i]?.version === 2 &&
      prior[i]?.mode !== 'local' &&
      JSON.stringify(prior[i]?.answers) === JSON.stringify(e.answers)
    )
      return prior[i]
    const result = await diagnose(e, (stage) => console.log(e.name, stage))
    console.log(
      e.name,
      result.mode,
      result.reason || '',
      result.ms,
      result.plans.map((p) => p.title),
    )
    return { ...result, sample: true }
  }),
)
if (reports.some((r) => r.mode === 'local')) throw new Error('样例生成有回退，保留原样例。')
reports.forEach(validateReport)
await writeFile(file, JSON.stringify(reports, null, 2))
