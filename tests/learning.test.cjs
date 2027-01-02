const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const test = require('node:test')
const context = vm.createContext({})
for (const name of ['learning', 'curriculum']) {
  vm.runInContext(fs.readFileSync(__dirname + '/../extension/' + name + '.js', 'utf8'), context)
}
const { learning, curriculum } = vm.runInContext('({ learning, curriculum })', context)
function record(data, plan, correct, day = 1) {
  const frame = curriculum.frame(plan, [])
  learning.update(data, { ...plan, ...frame, correct, time: new Date(2026, 0, day, 12).getTime() })
}

test('initial ten cover every skill twice at A2, with independent placement', () => {
  const data = learning.empty()
  for (let i = 0; i < 10; i++) {
    const plan = learning.plan(data)
    assert.equal(plan.level, 1)
    record(data, plan, plan.skill !== 'preposition')
  }
  for (const [name, area] of Object.entries(data.skills)) {
    assert.equal(area.total, 2)
    assert.equal(area.level, name === 'preposition' ? 0 : 2)
  }
  assert.equal(learning.plan(data, 0.4).mode, 'current')
  assert.equal(learning.plan(data, 0.6).skill, 'preposition')
  const challenge = learning.plan(data, 0.81)
  assert.equal(challenge.level, data.skills[challenge.skill].level + 1)
  const review = learning.plan(data, 0.95)
  assert.equal(review.mode, 'review')
  assert.equal(review.skill, 'preposition')
  assert.equal(curriculum.frame(review, []).frame, review.frame)
  record(data, review, true)
  assert.notEqual(learning.plan(data, 0.95).frame, review.frame)
})

test('75% holds level, 87.5% advances and weaker performance lowers the level', () => {
  const data = learning.empty()
  data.total = 30
  const area = data.skills.tense
  for (const [score, expected] of [[6, 1], [7, 2], [5, 1], [0, 0], [0, 0]]) {
    for (let i = 0; i < 8; i++) record(data, { skill: 'tense', level: area.level }, i < score)
    assert.equal(area.level, expected)
  }
})

test('history is bounded independently of totals, local day streak resets after a gap', () => {
  const data = learning.empty()
  for (let i = 0; i < 1001; i++) record(data, learning.plan(data), true)
  assert.equal(data.history.length, 1000)
  assert.equal(data.correct, 1001)
  assert.equal(data.streak, 1)
  record(data, learning.plan(data), false, 2)
  assert.equal(data.streak, 2)
  record(data, learning.plan(data), false, 4)
  assert.equal(data.streak, 1)
  assert.equal(data.total, 1003)
})

test('local extension storage survives a new tab and resets only this profile', async () => {
  function profile() {
    const items = {}
    let writes = Promise.resolve()
    const api = {
      chrome: { storage: { local: {
        get: async key => ({ [key]: structuredClone(items[key]) }),
        set: async values => Object.assign(items, structuredClone(values)),
        remove: async key => { delete items[key] }
      } } },
      localStorage: { removeItem() {} },
      navigator: { locks: { request(name, task) {
        writes = writes.then(task)
        return writes
      } } }
    }
    return () => vm.runInNewContext(fs.readFileSync(__dirname + '/../extension/learning.js', 'utf8') + '\nlearning', { ...api })
  }
  const openTab = profile()
  const other = profile()()
  const answer = { skill: 'tense', level: 1, correct: true, time: Date.now(), input: 'writing' }
  await Promise.all([openTab().save(answer), openTab().save(answer)])
  assert.equal((await openTab().read()).total, 2)
  assert.equal((await other.read()).total, 0)
  await other.save(answer)
  await openTab().reset()
  assert.equal((await openTab().read()).total, 0)
  assert.equal((await other.read()).total, 1)
})

test('formats advance and regress independently with the proposed probabilities', () => {
  const data = learning.empty()
  function batch(hits, extra = {}) {
    for (let i = 0; i < 10; i++) {
      learning.update(data, { skill: 'tense', level: 5, correct: i < hits, time: Date.now(), ...extra })
    }
  }
  function rates(expected) {
    const counts = { choice: 0, guided: 0, direct: 0 }
    for (let i = 0; i < 100; i++) counts[learning.questionFormat(data, 'tense', (i + 0.5) / 100)]++
    assert.deepEqual(Object.values(counts), expected)
    assert.equal(learning.questionFormat(data, 'modal', 0.99), 'choice')
  }
  rates([100, 0, 0])
  batch(8)
  rates([60, 30, 10])
  batch(6)
  rates([60, 30, 10])
  batch(10)
  rates([20, 30, 50])
  batch(10)
  rates([10, 10, 80])
  batch(5)
  rates([20, 30, 50])
  batch(10, { hintUsed: true })
  rates([60, 30, 10])
  batch(0, { solved: true })
  rates([100, 0, 0])
})

test('legacy history seeds the matching skill and a CEFR increase eases one question', () => {
  const data = learning.empty()
  data.total = 10
  data.history = Array.from({ length: 10 }, () => ({ skill: 'tense', correct: true }))
  assert.equal(learning.questionFormat(data, 'tense', 0.3), 'direct')
  assert.equal(learning.questionFormat(data, 'relative', 0.3), 'choice')
  for (let i = 0; i < 8; i++) record(data, { skill: 'tense', level: 1 }, true)
  assert.equal(data.skills.tense.level, 2)
  assert.equal(learning.questionFormat(data, 'tense', 0.3), 'guided')
  record(data, { skill: 'tense', level: 2 }, true)
  assert.equal(learning.questionFormat(data, 'tense', 0.3), 'direct')
})

test('every generated answer has exactly two distinct distractors', () => {
  const source = fs.readFileSync(__dirname + '/../extension/curriculum.js', 'utf8')
  const templates = source.split('\n').filter(line => line.trim().startsWith("['")).join('\n')
  for (const [, answer] of templates.matchAll(/\[([a-z]+)\]/g)) {
    const choices = curriculum.choices(answer)
    assert.equal(choices.length, 3)
    assert.equal(new Set(choices).size, 3)
    assert.ok(choices.includes(answer))
  }
})

test('every level and skill has a fillable single answer', () => {
  for (const skill of learning.skills) for (let level = 0; level < 6; level++) {
    const q = curriculum.frame({ skill, level }, [])
    assert.equal(q.blank.replace('___', q.answer), q.start)
    assert.match(q.answer, /^[a-z]{1,24}$/)
    assert.ok(q.reason && q.clue)
    const fresh = curriculum.frame({ skill, level }, [q.answer])
    assert.notEqual(fresh.answer, q.answer)
    assert.equal(curriculum.frame({ skill, level, frame: q.frame }, [q.answer]).frame, q.frame)
  }
})
