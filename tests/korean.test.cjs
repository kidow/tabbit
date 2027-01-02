const assert = require('node:assert/strict')
const test = require('node:test')
const { readFileSync } = require('node:fs')
const vm = require('node:vm')

function setup() {
  const memory = new Map()
  const context = vm.createContext({
    i18n: { study: 'ko' },
    localStorage: {
      getItem: key => memory.get(key) ?? null,
      setItem: (key, value) => memory.set(key, value),
      removeItem: key => memory.delete(key)
    },
    navigator: { locks: { request: (_, callback) => callback() } },
    responseConstraint: {}, QuizError: Error
  })
  for (const file of ['locales/en', 'locales/ko', 'learning', 'korean']) {
    vm.runInContext(readFileSync(__dirname + '/../extension/' + file + '.js', 'utf8'), context)
  }
  return vm.runInContext('({ koreanCourse, learning, createLearning, messagesEN, messagesKO })', context)
}

test('Korean curriculum covers eight skills and six levels with bilingual feedback', () => {
  const { koreanCourse, learning, messagesEN, messagesKO } = setup()
  assert.equal(learning.skills.length, 8)
  assert.equal(koreanCourse.initials('만났어요'), 'ㅁㄴㅇㅇ')
  for (const skill of learning.skills) for (let level = 0; level < 6; level++) {
    const [, sentence, options, answer, , reason, , meta] = koreanCourse.build({ skill, level })
    assert.equal(sentence.split('___').length, 2)
    assert.equal(new Set(options).size, 3)
    assert.ok(options.includes(answer))
    for (const catalog of [messagesEN, messagesKO]) assert.ok(catalog[meta.cue] && catalog[reason])
  }
})

test('Korean sentence validation preserves the tested particle and rejects invalid output', async () => {
  const { koreanCourse } = setup()
  const plan = { skill: 'particles', level: 0 }
  const model = text => ({ prompt: async () => JSON.stringify({ sentence: text }) })
  const q = await koreanCourse.generate(model('저는 사과를 자주 먹어요.'), null, plan, [])
  assert.equal(q[1], '저는 사과___ 자주 먹어요.')
  assert.equal(q[3], '를')
  for (const bad of ['저는 사과을 먹어요.', 'I eat an apple.', '저는 사과를 ___.']) {
    await assert.rejects(koreanCourse.generate(model(bad), null, plan, []), /format/)
  }
})

test('different histories share consecutive days and reset independently', async () => {
  const { createLearning, learning } = setup()
  const english = createLearning(false)
  const time = day => new Date(2026, 5, day, 12).getTime()
  await english.save({ skill: 'tense', level: 1, time: time(1), correct: true })
  assert.equal((await learning.read()).total, 0)
  await learning.save({ skill: 'hangul', level: 0, time: time(2), correct: true })
  assert.equal((await english.read()).streak, 2)
  await learning.reset()
  assert.equal((await learning.read()).total, 0)
  assert.equal((await english.read()).total, 1)
  assert.equal((await learning.read()).streak, 2)
})
