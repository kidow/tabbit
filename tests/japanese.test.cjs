const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const test = require('node:test')
const values = new Map()
const ctx = vm.createContext({
  i18n: { study: 'ja' },
  localStorage: {
    getItem: k => values.get(k) || null,
    setItem: (k,v) => values.set(k,v),
    removeItem: k => values.delete(k)
  },
  navigator: { locks: { request: (_,run) => run() } },
  responseConstraint: {}, QuizError: Error
})
for (const f of ['locales/en','locales/ko','learning','curriculum','kana','japanese']) {
  vm.runInContext(fs.readFileSync(__dirname + '/../extension/' + f + '.js','utf8'),ctx)
}
const { kana, japaneseCourse: course, learning, createLearning, messagesEN, messagesKO } =
  vm.runInContext('({kana,japaneseCourse,learning,createLearning,messagesEN,messagesKO})',ctx)

test('92 kana cards, drill options and word sets use the right script and known letters', () => {
  for (const [k,alphabet] of kana.chars.entries()) {
    assert.equal(new Set(alphabet).size,46)
    assert.equal(kana.examples[k].length,46)
    for (const [i,c] of [...alphabet].entries()) {
      assert.ok(kana.examples[k][i][0].includes(c), c)
      for (const mode of ['jaRead','jaChoose','jaListen','jaType']) {
        const q = kana.question({k,i,mode},{})
        assert.equal(new Set(q.options).size,3,c)
        assert.ok(q.options.includes(q.answer),c)
      }
    }
    for (const [g,row] of kana.wordSets[k].entries()) {
      const known = alphabet.slice(0,kana.boundaries[g+1])
      for (const word of row) {
        assert.ok([...word].every(c => known.includes(c)), word)
        assert.ok(kana.meanings.has(word),word)
        const q = kana.question({k,i:kana.boundaries[g],mode:'jaWord',word},{})
        assert.ok(q.options.includes(q.answer))
        assert.equal(new Set(q.options).size,3)
      }
    }
  }
})

test('spaced review grows only across days, misses are due immediately', () => {
  let item = kana.grade(null,true,4)
  assert.equal(item.due,5)
  item = kana.grade(item,true,4)
  assert.equal(item.rank,1)
  for (const interval of [3,7,14,14]) {
    const now = item.due
    item = kana.grade(item,true,now)
    assert.equal(item.due,now+interval)
  }
  assert.equal(kana.grade(item,false,50).due,50)
})

test('Japanese uses a separate cursor, mastery, placements, formats and reset', async () => {
  const en = createLearning(), ko = createLearning(true)
  const save = async (course,skill) => {
    const data = await course.read()
    await course.save({skill,level:data.skills[skill].level,time:Date.now(),correct:true})
  }
  await save(en,'tense')
  await save(ko,'hangul')
  await learning.save(null,d=>{d.kana={stage:1,index:12};return true})
  for(let i=0;i<10;i++)await save(learning,'jaGrammar')
  const ja = await learning.read()
  assert.equal(ja.kana.index,12)
  assert.ok(ja.skills.jaGrammar.level>0)
  assert.equal(ja.skills.jaGrammar.format.stage,1)
  assert.equal((await en.read()).skills.tense.level,1)
  assert.equal((await ko.read()).skills.hangul.level,0)
  assert.equal(await learning.save(null,()=>false),false)
  await learning.reset()
  assert.equal((await learning.read()).kana,undefined)
  assert.equal((await en.read()).total,1)
  assert.equal((await ko.read()).total,1)
})

test('12 units × 3 targets × 4 contexts have one key and bilingual explanations', () => {
  const sentences = new Set()
  const data = learning.empty()
  for(let i=0;i<36;i++){
    const plan = course.select(data)
    assert.equal(plan.index,i)
    for(let variant=0;variant<4;variant++){
      const [skill,blank,opts,answer,,reason,,meta] = course.build({...plan,variant})
      assert.equal(skill,plan.skill)
      assert.equal(blank.split('___').length,2)
      assert.ok(!blank.includes('undefined'))
      assert.equal(new Set(opts).size,3)
      assert.ok(opts.includes(answer))
      for(const catalog of [messagesEN,messagesKO])assert.ok(catalog[reason] && catalog[meta.cue])
      sentences.add(blank.replace('___',answer))
    }
    learning.update(data,{...plan,time:Date.now(),correct:true})
  }
  assert.equal(sentences.size,144)
})

test('skipping rotates only the Japanese lesson and reset clears that pointer', async () => {
  const data = learning.empty()
  values.set('tabbit.previous.ja',course.select(data).frame)
  values.set('tabbit.previous','English')
  assert.notEqual(course.select(data).frame,values.get('tabbit.previous.ja'))
  await learning.reset()
  assert.equal(values.get('tabbit.previous.ja'),undefined)
  assert.equal(values.get('tabbit.previous'),'English')
})

test('listening never pairs お and を or their katakana counterparts', () => {
  for (const [k,alphabet] of kana.chars.entries()) {
    const all = Object.fromEntries([...alphabet].map(c=>[c,{}]))
    for(const i of [4,44]){
      all[alphabet[i]].confusedWith = alphabet[48-i]
      const q = kana.question({k,i,mode:'jaListen'},all)
      assert.equal(q.options.length,3)
      assert.ok(!q.options.includes(alphabet[48-i]))
    }
  }
})

test('Nano must preserve Japanese anchor and cannot inject markup', async () => {
  const plan = course.select(learning.empty())
  const fake = sentence => ({prompt:async()=>JSON.stringify({sentence})})
  const valid = await course.generate(fake('先生、おはようございます。'),null,plan,[])
  assert.equal(valid[1],'先生、___ございます。')
  await assert.rejects(course.generate(fake('集合は今から七時半です。'),null,{...plan,index:21},[]),/format/)
  const clock = await course.generate(fake('集合は七時半です。'),null,{...plan,index:21},[])
  assert.equal(clock[1],'集合は七時___です。')
  await assert.rejects(course.generate(fake('鉛筆、机の上にあります。'),null,{...plan,index:25},[]),/format/)
  await assert.rejects(course.generate(fake('とても、これは便利な道具です。'),null,{...plan,index:35},[]),/format/)
  for(const s of ['こんばんは。','<b>おはようございます。','おはようございます。']){
    await assert.rejects(course.generate(fake(s),null,plan,[]),/format/)
  }
})
