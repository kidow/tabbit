const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const test = require('node:test')
const context = vm.createContext({})
for (const file of ['locales/en', 'locales/ko', 'learning', 'curriculum']) {
  vm.runInContext(fs.readFileSync(__dirname + '/../extension/' + file + '.js', 'utf8'), context)
}
const { messagesEN, messagesKO, learning, curriculum } = vm.runInContext(
  '({ messagesEN, messagesKO, learning, curriculum })', context)

test('both catalogs cover the same keys and placeholders', () => {
  assert.deepEqual(Object.keys(messagesEN).sort(), Object.keys(messagesKO).sort())
  const fields = text => (text.match(/\{\w+\}/g) || []).sort()
  for (const [id, english] of Object.entries(messagesEN)) {
    assert.ok(english && messagesKO[id], id)
    // Korean study tips deliberately include examples in Hangul.
    if (!id.startsWith('koTip')) assert.doesNotMatch(english, /[가-힣]/)
    assert.deepEqual(fields(english), fields(messagesKO[id]), id)
  }
  for (const skill of learning.skills) for (let level = 0; level < 6; level++) {
    for (const suffix of ['', ':2']) {
      const frame = skill + ':' + level + suffix
      const q = curriculum.frame({ skill, level, frame }, [])
      assert.ok(messagesEN[q.reason] && messagesEN[q.clue.topic], frame)
    }
  }
})

test('Korean legacy history keeps levels, review concepts and explanations', async () => {
  const legacy = learning.empty()
  legacy.skills.tense.level = 4
  legacy.skills = Object.fromEntries(learning.skills.map(k => [messagesKO[k], legacy.skills[k]]))
  legacy.history.push({ skill: '시제', mode: '진단', frame: '시제:1', reason: messagesKO.reason1, input: 'wrote', correct: false })
  legacy.total = 31
  context.localStorage = { getItem: () => JSON.stringify(legacy) }
  const data = await learning.read()
  assert.equal(data.skills.tense.level, 4)
  assert.equal(data.history[0].input, 'wrote')
  assert.equal(data.history[0].mode, 'placement')
  assert.equal(data.history[0].reason, 'reason1')
  assert.equal(learning.plan(data, 0.95).frame, 'tense:1')
})
