const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const values = new Map()
const context = vm.createContext({
  i18n: { study:'es' }, QuizError:Error, responseConstraint:{},
  navigator:{locks:{request:(_,run)=>run()}},
  localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}
})
for (const file of ['locales/en','locales/ko','learning','curriculum','course','spanish']) {
  vm.runInContext(fs.readFileSync(__dirname+'/../extension/'+file+'.js','utf8'),context)
}
const {spanish:es, learning, createLearning, messagesEN, messagesKO} =
  vm.runInContext('({spanish,learning,createLearning,messagesEN,messagesKO})',context)

test('Spanish has 36 bilingual cards and 144 distinct tasks',()=>{
  const frames = new Set()
  assert.equal(es.units.length,12)
  for(let i=0;i<12;i++){
    for(let j=0;j<12;j++){
      const q = es.exercise(i,j,learning.empty())
      frames.add(q.frame)
      for (const lang of [messagesEN,messagesKO]) {
        for (const k of [q.reason,q.gloss,q.skill,'esUnit'+i,'esTip'+i]) assert.ok(lang[k],k)
      }
      if(q.kind===3) assert.equal(q.phrase.split(q.word).length,2,q.phrase)
      else {
        assert.equal(new Set(q.options).size,3)
        assert.ok(q.options.includes(q.answer))
      }
    }
  }
  assert.equal(frames.size,144)
})
test('Spanish accents require correction without conflating ñ, n, sí and si',()=>{
  assert.equal(es.compare(' CAFE\u0301 ','café'),'hit')
  assert.equal(es.compare('cafe','café'),'accent')
  assert.equal(es.compare('si','sí'),'miss')
  assert.equal(es.compare('ano','año'),'miss')
})
test('Spanish review schedule and first misses',()=>{
  const s=es.initial(1)
  assert.equal(s.unit,4)
  for(const [day,due] of [[10,11],[10,11],[11,14],[14,21],[21,35]]){
    s.step=0
    for(let j=0;j<12;j++)es.advance(s,true,day)
    assert.equal(s.units[4].due,due)
  }
  s.step=0
  es.advance(s,false,22)
  assert.equal(s.units[4].due,22)
})
test('Spanish save and reset leave three other courses intact',async()=>{
  const others=[createLearning(),createLearning(true),createLearning(false,true)]
  for(const c of others)await c.save({skill:c.skills[0],level:0,time:Date.now(),correct:true})
  await learning.save(null,d=>{d.es=es.initial(2);return true})
  assert.equal((await learning.read()).es.unit,8)
  assert.equal((await learning.read()).total,0)
  await learning.reset()
  for(const c of others)assert.equal((await c.read()).total,1)
  assert.equal((await learning.read()).es,undefined)
})
test('Nano context keeps the target fixed and cannot insert an answer or markup',async()=>{
  const model=sentence=>({prompt:async()=>sentence})
  const ok='Luis llega a clase.'
  assert.equal(await es.generate(model(ok),null,1,0),ok+' ¿Cómo te llamas?')
  for(const s of ['<b>Hola</b>. ¿Cómo te llamas?', 'Me llamo Ana. ¿Cómo te llamas?', 'Soy Luis. ¿Dónde vives?']) {
    await assert.rejects(es.generate(model(s),null,1,0),/format/)
  }
})
