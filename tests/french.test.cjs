const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const storage = new Map()
const ctx = vm.createContext({
  i18n: {study:'fr'}, QuizError:Error,
  navigator:{locks:{request:(_,run)=>run()}},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
})
for (const file of ['locales/en','locales/ko','learning','curriculum','course','french']) {
  vm.runInContext(fs.readFileSync(__dirname+'/../extension/'+file+'.js','utf8'),ctx)
}
const {french:fr,learning,createLearning,courseProgress,messagesEN,messagesKO} =
  vm.runInContext('({french,learning,createLearning,courseProgress,messagesEN,messagesKO})',ctx)
const exercise=(u,s)=>fr.exercise(u,s,learning.empty())

test('French A1 covers all 36 cards and 144 unique bilingual exercises',()=>{
  const frames=new Set(), skills=new Set()
  const labels = key => {
    assert.ok(messagesKO[key],key)
    assert.ok(messagesEN[key],key)
  }
  for (let u=0;u<12;u++) {
    const {cards,dialogues}=fr.units[u]
    assert.equal(cards.length,3)
    assert.equal(dialogues.length,3)
    labels('frUnit'+u)
    labels('frTip'+u)
    for(let step=0;step<12;step++) {
      const q=exercise(u,step)
      labels('frCard'+(3*u+q.index))
      for(const key of [q.gloss,q.reason,q.skill,q.format,q.cue].filter(Boolean)) labels(key)
      frames.add(q.frame)
      skills.add(q.skill)
      assert.equal(q.level,0)
      if(q.kind===3) {
        assert.equal(q.phrase.split(q.word).length,2)
        assert.ok(q.word.startsWith(q.prefix) && q.prefix.length<q.word.length)
        for(const c of q.word.slice(q.prefix.length)) if (/[^a-z]/i.test(c)) assert.ok(q.keys.includes(c))
      } else if(q.kind===5) {
        assert.equal(q.parts.join(' '),q.answer)
        assert.notEqual(q.options.join(' '),q.answer)
        assert.equal(q.answer+'.',q.phrase)
      } else {
        assert.equal(q.options.filter(x=>x===q.answer).length,1)
        assert.equal(new Set(q.options).size,q.options.length)
        assert.ok(q.options.length>=2)
        if(q.kind===0) for(const lang of [messagesEN,messagesKO]) assert.equal(new Set(q.options.map(k=>lang[k])).size,3)
        if(q.prompt?.includes('_')){
          const words=q.answer.split(' … ')
          assert.equal(q.prompt.replaceAll('_',()=>words.shift()),q.phrase)
        }
      }
      if(fr.focus.includes(q.skill)) assert.ok(fr.practice[q.skill].some(([a,b])=>u===a && step===b),q.frame)
    }
  }
  assert.equal(frames.size,144)
  assert.equal(skills.size,learning.skills.length)
})
test('French accents and apostrophes distinguish a typo from a different meaning',()=>{
  assert.equal(fr.compare("l'ecole","l’école"),'frAccentHint')
  assert.equal(fr.compare("L'école","l’école"),'hit')
  assert.equal(fr.compare('ou','Où'),'frWhere')
  assert.equal(fr.compare('coute','coûte'),'frAccentHint')
  assert.equal(fr.compare('Merci','merci'),'hit')
  assert.equal(fr.compare('bon','beau'),'miss')
})
test('focused practice selects the right skill and verbs progress to free recall',()=>{
  for (const key of fr.focus) for(const [u,s] of fr.practice[key]) assert.equal(exercise(u,s).skill,key)
  const data=learning.empty()
  for(const [stage,format] of ['choice','guided','direct'].entries()){
    data.skills.frVerb.format={stage}
    assert.equal(fr.exercise(6,3,data).format,format)
  }
  data.skills.frVerb.format.ease=true
  assert.equal(fr.exercise(6,3,data).prefix,'s')
})
test('French dialogues only accept the locally constrained scene and preserve the question',async()=>{
  for (const [u,unit] of fr.units.entries()) {
    for (const [i,[line,reply,,,scene]] of unit.dialogues.entries()) {
      const model={prompt:async (prompt,{responseConstraint:{properties}})=>{
        assert.ok(prompt.includes(reply))
        assert.ok(properties.action.enum.includes(scene))
        return JSON.stringify({name:properties.name.enum[0],action:scene})
      }}
      assert.equal(await fr.generate(model,null,u,i),'Camille '+scene+'. '+line)
    }
  }
  for(const bad of ['<b>test</b>','null','{}',JSON.stringify({name:'Alex',action:'Bonjour !'})]){
    await assert.rejects(fr.generate({prompt:async()=>bad},null,0,0),/format/)
  }
})
test('French progress, review and reset are independent of the other four courses',async()=>{
  const others=[createLearning(),createLearning(false,true),createLearning(false,false,true),createLearning(false,false,false,true)]
  for(const x of others)await x.save({skill:x.skills[0],level:0,correct:true,time:Date.now()})
  const state=courseProgress.initial(1)
  assert.equal(state.unit,4)
  for(let i=0;i<12;i++)courseProgress.advance(state,i!==3,5)
  assert.equal(state.units[4].due,5)
  await learning.save(null,data=>{data.fr=state;return true})
  assert.equal((await learning.read()).fr.unit,4)
  assert.ok(storage.has('tabbit.learning.fr.v1'))
  await learning.reset()
  assert.equal((await learning.read()).fr,undefined)
  for (const x of others) assert.equal((await x.read()).total,1)
})
