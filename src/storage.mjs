import { labels } from './interview.mjs'
export const blank = () => ({ name: '', answers: [], draft: '' })

function read(key, init) {
  try {
    return JSON.parse(localStorage.getItem('zx-' + key)) ?? init
  } catch {
    return init
  }
}
export function save(key, data) {
  try {
    localStorage.setItem('zx-' + key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

const validAnswers = (answers) =>
  Array.isArray(answers) &&
  answers.length <= labels.length &&
  answers.every((s) => typeof s === 'string' && s.trim() && s.length <= 300)

export function readDraft() {
  const data = read('work', null)
  if (!validAnswers(data?.answers) || typeof data.name !== 'string' || typeof data.draft !== 'string')
    return blank()
  return data
}

export function readReports() {
  const reports = read('reports', [])
  if (!Array.isArray(reports)) return []
  return reports
    .filter(
      (r) =>
        typeof r?.name === 'string' &&
        validAnswers(r.answers) &&
        r.answers.length === labels.length &&
        Array.isArray(r.plans) &&
        r.plans.length === 3 &&
        r.plans.every(
          (p) =>
            p?.detail &&
            Array.isArray(p.detail.steps) &&
            Array.isArray(p.estimate?.items) &&
            Array.isArray(p.estimate.cost) &&
            Array.isArray(p.estimate.duration),
        ) &&
        Array.isArray(r.rates) &&
        Array.isArray(r.totals?.cost) &&
        Array.isArray(r.totals?.duration),
    )
    .slice(0, 30)
}
