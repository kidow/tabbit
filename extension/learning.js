// All tabs of this extension share a profile. Serialize read-modify-write operations.
function createLearning(korean = false, japanese = false, spanish = false, german = false, french = false) {
  const englishKey = 'tabbit.learning.v1'
  const key = french ? 'tabbit.learning.fr.v1' : german ? 'tabbit.learning.de.v1' : spanish ? 'tabbit.learning.es.v1' : japanese ? 'tabbit.learning.ja.v1' : korean ? 'tabbit.learning.ko.v1' : englishKey
  const streakKey = 'tabbit.streak'
  const skills = french ? ['frMeaning','frListening','frDialogue','frSpelling','frSound','frArticle','frVerb','frLiaison','frOrder','frNeg'] : german ? ['deMeaning','deListening','deDialogue','deSpelling','deGender','dePlural','deCase','deOrder','deVerb'] : spanish ? ['esMeaning', 'esListening', 'esDialogue', 'esSpelling', 'esGrammar'] : japanese ? ['hiragana', 'katakana', 'jaWords', 'jaTalk', 'jaReading', 'jaEveryday', 'jaGrammar'] : korean ? ['hangul', 'vocabulary', 'particles', 'conjugation', 'order', 'links', 'honorifics', 'everyday'] : ['tense', 'vocabulary', 'preposition', 'modal', 'relative']
  const levels = korean || japanese || spanish || german || french ? ['1', '2', '3', '4', '5', '6'] : ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  const storage = globalThis.chrome?.storage?.local
  const empty = () => ({
    total: 0, correct: 0, streak: 0, day: 0, history: [],
    skills: Object.fromEntries(skills.map(name => [name, { level: korean || japanese || spanish || german || french ? 0 : 1, total: 0, correct: 0, sample: [] }]))
  })

  async function readKey(name) {
    return storage ? (await storage.get(name))[name] : JSON.parse(localStorage.getItem(name))
  }

  // Format proficiency is separate from CEFR. Evaluate each ten-answer window once.
  const cutoffs = [[100, 100], [60, 90], [20, 50], [10, 20]]
  function proficiency(data, skill) {
    const area = data.skills[skill]
    if (area.format) return area.format
    const recent = data.history.filter(q => q.skill === skill).slice(0, 10)
    const hits = recent.filter(q => q.correct).length
    // Existing 0.3 users already practiced free recall.
    const stage = recent.length < 10 || hits < 6 ? 0 : hits >= 8 ? 3 : 2
    return { stage, scores: [], ease: false }
  }

  function questionFormat(data, skill, roll = Math.random()) {
    const { stage, ease } = proficiency(data, skill)
    const [choice, guided] = cutoffs[ease ? Math.max(0, stage - 1) : stage]
    return roll * 100 < choice ? 'choice' : roll * 100 < guided ? 'guided' : 'direct'
  }

  function day(time) {
    const date = new Date(time)
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  }

  async function read() {
    // Local file previews have no extension APIs.
    const data = await readKey(key) || empty()
    const shared = await readKey(streakKey) || ((korean || japanese || spanish || german || french) && await readKey(englishKey))
    if (shared) {
      data.day = shared.day
      data.streak = shared.streak
    }
    if (!data.skills['시제']) return data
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
    const format = area.format = proficiency(data, skill)
    format.ease = false
    format.scores.push((correct ? 1 : result.solved ? 0.25 : 0) * (result.hintUsed ? 0.5 : 1))
    if (format.scores.length === 10) {
      const score = format.scores.reduce((sum, value) => sum + value, 0)
      if (score >= 8) format.stage = Math.min(3, format.stage + 1)
      else if (score < 6) format.stage = Math.max(0, format.stage - 1)
      format.scores = []
    }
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
    const size = data.total <= skills.length * 2 ? 2 : 8
    if (area.sample.length < size) return
    const rate = area.sample.filter(Boolean).length / area.sample.length
    if (rate > 0.85 && area.level < 5) {
      area.level++
      format.ease = true
    }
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
    if (data.total < skills.length * 2) mode = 'placement'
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

  function save(result, change) {
    return navigator.locks.request(englishKey, async () => {
      const data = await read()
      if (change && !change(data)) return false
      if (result) update(data, result)
      const shared = { day: data.day, streak: data.streak }
      if (storage) await storage.set({ [key]: data, [streakKey]: shared })
      else {
        localStorage.setItem(key, JSON.stringify(data))
        localStorage.setItem(streakKey, JSON.stringify(shared))
      }
      return true
    })
  }

  function reset() {
    return navigator.locks.request(englishKey, async () => {
      const { day, streak } = await read()
      if (storage) {
        await storage.set({ [streakKey]: { day, streak } })
        await storage.remove(key)
      } else {
        localStorage.setItem(streakKey, JSON.stringify({ day, streak }))
        localStorage.removeItem(key)
      }
      if (spanish || german || french) return
      if (japanese) return localStorage.removeItem('tabbit.previous.ja')
      if (korean) return localStorage.removeItem('tabbit.previous.ko')
      localStorage.removeItem('tabbit.previous')
      localStorage.removeItem('tabbit.last')
    })
  }
  return { read, save, reset, empty, plan, questionFormat, update, day, skills, levels }
}

const learning = createLearning(typeof i18n !== 'undefined' && i18n.study === 'ko',
  typeof i18n !== 'undefined' && i18n.study === 'ja',
  typeof i18n !== 'undefined' && i18n.study === 'es',
  typeof i18n !== 'undefined' && i18n.study === 'de',
  typeof i18n !== 'undefined' && i18n.study === 'fr')
