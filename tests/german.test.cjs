const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const values = new Map()
const ctx = vm.createContext({
  i18n: {study:'de'}, QuizError:Error,
  navigator:{locks:{request:(_,run)=>run()}},
  localStorage:{getItem:key=>values.get(key)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}
})
for (const file of ['locales/en','locales/ko','learning','curriculum','course','german']) {
  vm.runInContext(fs.readFileSync(__dirname+'/../extension/'+file+'.js','utf8'),ctx)
}
const {german:de,learning,createLearning,courseProgress,messagesEN,messagesKO} =
  vm.runInContext('({german,learning,createLearning,courseProgress,messagesEN,messagesKO})',ctx)
const exercise = (unit,step) => de.exercise(unit,step,learning.empty())

test('German decks cover 144 tasks, 9 skills and both interface languages',()=>{
  const frames=new Set(), skills=new Set()
  for (let unit=0;unit<12;unit++) {
    for(let step=0;step<12;step++){
      const q=exercise(unit,step)
      frames.add(q.frame)
      skills.add(q.skill)
      for(const lang of [messagesEN,messagesKO]){
        for(const k of [q.skill,q.reason,q.gloss,'deUnit'+unit,'deTip'+unit])assert.ok(lang[k],k)
        if(q.kind===0)assert.equal(new Set(q.options.map(x=>lang[x])).size,3)
      }
      if (q.format==='choice'){
        assert.equal(new Set(q.options).size,3,q.frame)
        assert.ok(q.options.includes(q.answer))
      }
      if(q.kind===3||q.kind===4)assert.equal(q.phrase.split(q.word).length,2,q.frame)
      if(q.kind===5){
        assert.equal(q.start+' '+q.answer+'.',q.phrase)
        assert.deepEqual([...q.parts].sort(),[...q.options].sort())
        assert.notEqual(q.options.join(' '),q.answer)
      }
    }
  }
  assert.equal(frames.size,144)
  assert.equal(skills.size,9)
})
test('article, plural, case and verb forms are assessed separately',()=>{
  for(const [unit,targets] of [[4,['der','die','das']],[5,['Brüder','Bücher','Äpfel']],[6,['einen','eine','ein']],[10,['auf','ein','an']]]){
    assert.deepEqual([3,7,11].map(n=>exercise(unit,n).answer),targets)
  }
  assert.equal(exercise(1,3).prefix,'hei')
  assert.equal(exercise(2,3).format,'direct')
  assert.equal(exercise(3,1).answer,'13')
})
test('preserve noun capitalization, formal Sie and umlauts; accept Swiss ss',()=>{
  assert.equal(de.compare('heisse','heiße'),'hit')
  assert.equal(de.compare('sie','Sie'),'deCapital')
  assert.equal(de.compare('buch','Buch'),'deCapital')
  assert.equal(de.compare('Bruder','Brüder'),'deUmlaut')
  assert.equal(de.compare('A\u0308pfel','Äpfel'),'hit')
})
test('progress, concurrent saves and reset stay independent for five languages',async()=>{
  const courses=[createLearning(),createLearning(true),createLearning(false,true),createLearning(false,false,true)]
  for(const c of courses)await c.save({skill:c.skills[0],correct:true,level:0,time:Date.now()})
  await learning.save(null,data=>{data.de=courseProgress.initial(2);return true})
  const state=(await learning.read()).de
  assert.equal(state.unit,8)
  assert.equal(await learning.save(null,()=>false),false)
  for(let n=0;n<12;n++)courseProgress.advance(state,true,10)
  assert.equal(state.units[8].due,11)
  assert.equal(state.complete,true)
  await learning.reset()
  assert.equal((await learning.read()).de,undefined)
  for(const c of courses)assert.equal((await c.read()).total,1)
})
test('German generation preserves the prompt and rejects leaked answers and markup',async()=>{
  const model=text=>({prompt:async()=>text})
  const scene=(name,action)=>JSON.stringify({name,action})
  assert.equal(await de.generate(model(scene('Lea','trifft Tom')),null,1,0),'Lea trifft Tom. Wie heißt du?')
  for (let unit=0;unit<12;unit++) {
    for (let card=0;card<3;card++) {
      const sample = {prompt:async (_, {responseConstraint:{properties}})=>
        scene(properties.name.enum[0],properties.action.enum[0])}
      const line=await de.generate(sample,null,unit,card)
      assert.ok(line.endsWith('. '+de.units[unit].dialogues[card][0]))
      assert.ok(!line.includes('undefined'))
    }
  }
  for(const raw of ['Ich heiße Mina.','<b>Anna</b> trifft Tom.','Wie heißt du?',
    'null',scene('<b>Anna</b>','trifft Tom'),scene('Lea','trägt Kopfhörer'),
    scene('Lea','trifft Tom. Ich heiße Mina.'),scene('Mina und Tom','kennenlernen sich beim Essen')]){
    await assert.rejects(de.generate(model(raw),null,1,0),/format/)
  }
})
