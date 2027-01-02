// All tabs of this extension share a profile. Serialize read-modify-write operations.
const learning = (() => {
  const key = 'tabbit.learning.v1'
  const skills = ['tense', 'vocabulary', 'preposition', 'modal', 'relative']
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  const storage = globalThis.chrome?.storage?.local
  const empty = () => ({
    total: 0, correct: 0, streak: 0, day: 0, history: [],
    skills: Object.fromEntries(skills.map(name => [name, { level: 1, total: 0, correct: 0, sample: [] }]))
  })

  function day(time) {
    const date = new Date(time)
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  }

  async function read() {
    // Local file previews have no extension APIs.
    const data = storage ? (await storage.get(key))[key] : JSON.parse(localStorage.getItem(key))
    if (!data?.skills?.['시제']) return data || empty()
    // Convert legacy Korean labels on read. The next locked save persists the IDs.
    const names = {"시제":"tense","어휘":"vocabulary","전치사":"preposition","조동사":"modal","관계사":"relative","현재":"current","진단":"placement","취약":"weak","도전":"challenge","복습":"review","기본":"basic"}
    const reasons = new Map(Object.entries(messagesKO).filter(([id]) =>
      /^(reason|basicReason)\d+$/.test(id)).map(([id, text]) => [text, id]))
    data.skills = Object.fromEntries(Object.entries(data.skills).map(([name, area]) => [names[name] || name, area]))
    for (const q of data.history) {
      q.skill = names[q.skill] || q.skill
      q.mode = names[q.mode] || q.mode
      q.frame = q.frame?.replace(/^[^:]+/, name => names[name] || name)
      q.reason = reasons.get(q.reason) || q.reason
    }
    return data
  }

  function update(data, result) {
    const { skill, level, correct, time } = result
    const area = data.skills[skill]
    data.total++
    data.correct += Number(correct)
    area.total++
    area.correct += Number(correct)
    const today = day(time)
    if (today > data.day) {
      data.streak = today === data.day + 1 ? data.streak + 1 : 1
      data.day = today
    }
    data.history.unshift(result)
    data.history.length = Math.min(1000, data.history.length)
    // Challenge and review items at other levels shouldn't skew placement.
    if (level !== area.level) return
    area.sample.push(correct)
    const size = data.total <= 10 ? 2 : 8
    if (area.sample.length < size) return
    const rate = area.sample.filter(Boolean).length / area.sample.length
    if (rate > 0.85 && area.level < 5) area.level++
    if (rate < 0.75 && area.level > 0) area.level--
    area.sample = []
  }

  const choose = items => items[Math.floor(Math.random() * items.length)]
  function plan(data, roll = Math.random()) {
    const stats = data.skills
    const least = Math.min(...skills.map(s => stats[s].total))
    const balanced = () => choose(skills.filter(s => stats[s].total === least))
    const recent = data.history.slice(0, 40)
    const weak = skills.filter(s => {
      const attempts = recent.filter(q => q.skill === s).slice(0, 8)
      return attempts.length && attempts.filter(q => q.correct).length / attempts.length < 0.75
    })
    let skill = balanced()
    let mode = 'current'
    if (data.total < 10) mode = 'placement'
    else if (roll >= 0.5 && roll < 0.8 && weak.length) {
      skill = choose(weak)
      mode = 'weak'
    } else if (roll >= 0.8 && roll < 0.9) {
      if (stats[skill].level < 5) mode = 'challenge'
    } else if (roll >= 0.9) {
      const missed = recent.filter((q, i) => !q.correct && q.frame &&
        !recent.slice(0, i).some(newer => newer.frame === q.frame))
      if (missed.length) {
        const { skill, level, frame } = choose(missed)
        return { skill, level, frame, mode: 'review' }
      }
    }
    if (data.total >= 30 && mode === 'current') skill = choose(skills)
    return { skill, level: stats[skill].level + Number(mode === 'challenge'), mode }
  }

  function save(result) {
    return navigator.locks.request(key, async () => {
      const data = await read()
      update(data, result)
      if (storage) await storage.set({ [key]: data })
      else localStorage.setItem(key, JSON.stringify(data))
    })
  }

  function reset() {
    return navigator.locks.request(key, async () => {
      if (storage) await storage.remove(key)
      else localStorage.removeItem(key)
      localStorage.removeItem('tabbit.previous')
      localStorage.removeItem('tabbit.last')
    })
  }
  return { read, save, reset, empty, plan, update, day, skills, levels }
})()
