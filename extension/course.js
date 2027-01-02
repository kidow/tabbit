const courseProgress = (() => {
  const days = [1,3,7,14]
  function initial(stage) {
    return { stage, unit: stage * 4, card: 0, step: 0, units: {}, revision: 0 }
  }
  function advance(s, correct, day) {
    const info = s.units[s.unit] ||= { count: 0, rank: 0 }
    info.count = Math.max(info.count, ++s.step)
    if (!correct) {
      info.rank = 0
      info.missed = true
      info.due = day
    }
    if (s.step === 12) {
      if (!info.missed) {
        if (info.last != null && day >= info.due) info.rank = Math.min(3,info.rank+1)
        info.due = day + days[info.rank]
        info.last = day
      }
      info.missed = false
      s.card = 0
      s.step = 0
      s.complete = true
    }
  }

  return {initial,advance}
})()

function nounArt(index) {
  const icons=['<path fill="#81be83" d="M60 33Q60 7 90 12Q84 34 60 33Z"/><path d="M57 46Q59 28 48 18" fill="none"/><path fill="#ff866c" d="M57 40C15 18 5 71 32 99Q41 109 57 102Q77 111 86 96C110 60 94 20 57 40Z"/><path d="M30 63q0-10 8-12" stroke="#ffddd0" stroke-width="7" fill="none"/>','<path d="M60 54V96M36 98H84M82 56V76"/><path fill="#ffbc6b" d="M37 19H83L103 62H17Z"/><circle cx="82" cy="79" r="4" fill="#ffbc6b"/>','<rect x="23" y="14" width="74" height="92" rx="10" fill="#8362df"/><path fill="white" d="M97 86H34a10 10 0 0 0 0 20h63Z"/><path fill="#ffb45c" d="M65 15V53L74 44L83 53V15Z"/>']
  return '<svg class="apple" viewBox="0 0 120 120" stroke="#392b60" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+icons[index]+'</svg>'
}

// Shared controller for three-card lessons.
function createCourseView(course) {
  const {units,exercise,generate,compare} = course
  const lang = i18n.study
  const de = lang === 'de'
  const fr = lang === 'fr'
  const drills = fr ? course.focus : de ? [4,5,6,8,10] : []
  const today = () => learning.day(Date.now())
  const normalize = s => s.normalize('NFC').trim().toLowerCase()
  const {initial,advance} = courseProgress
  let drill = null
  let root, learn, stats, change, profile, state, view, selected, q, first, finished, hint, busy = false
  const title = unit => t(lang+'Unit'+unit)
  const icon = '<svg class="i"><use href="#voice"/></svg>'
  const button = (action, label, style='primary') =>
    `<button type="button" class="${style}" data-action="${action}">${t(label)}</button>`
  const play = () => `<button class="audio" data-action="play" aria-label="${t(lang+'Replay')}">${icon}</button>`
  const tag = n => `<div class="tag">${String(n+1).padStart(2,'0')}　${title(n)}</div>`
  const hero = text => `<div class="hero" lang="${lang}">${text}</div>`
  const due = n => state?.units[n]?.due <= today()
  function lock(value) {
    busy = learn.disabled = stats.disabled = change.disabled = value
    root.inert = value
  }
  async function load() {
    profile = await learning.read()
    state = profile[lang]
  }
  async function save(update,result) {
    const revision = state?.revision || 0
    lock(true)
    pendingSave = learning.save(result, data => {
      if ((data[lang]?.revision || 0) !== revision) return false
      const s = data[lang] ||= initial(selected)
      update(s)
      s.revision++
      return true
    })
    try {
      const saved = await pendingSave
      await load()
      if (!saved) {
        lock(false)
        await resume()
        say(statusLine,'jaStale')
      }
      return saved
    } catch {
      pendingSave = Promise.resolve()
      say(statusLine,'saveError')
      return false
    } finally { lock(false) }
  }
  function stages() {
    return `<h2>${t(lang+'Title')}</h2><p>${t('esIntro')}</p><div class="row">` +
      (fr?['É','un','Ça']:de?['Aa','der','Uhr']:['¡Hola!','20','¿?']).map((symbol,i)=>`<button class="box" data-stage="${i}" aria-pressed="${selected===i}">
      <span>${symbol}</span><b>${t('esStage'+i)}</b><small>${t(lang+'Desc'+i)}</small></button>`).join('') +
      '</div>'+button('start','jaStart')
  }
  function cards() {
    const {unit,card} = state
    const [text,gloss,pron] = units[unit].cards[card]
    const noun = (de || fr) && unit===4
    const dots = [0,1,2].map(i=>`<button aria-label="${t('esCard')} ${i+1}" class="${i===card?'on':''}" data-card="${i}"></button>`).join('')
    const face = noun ? nounArt(card)+hero('<strong>'+text.split(' ')[0]+'</strong> '+text.split(' ')[1])+
      `<div class="sound">${t(gloss)} ${play()}</div><div class="pair">
      <div><small>${t('deSex')}</small><b>${t(course.genders[card])}</b></div>
      <div><small>${t('dePlural')}</small><button data-action="plural" lang="${lang}">${course.plurals[card]}${icon}</button></div></div>`
      : fr ? course.cardFace(unit,card,hero,play,icon)
      : `<div class="art"></div>${hero(text)}<div class="sound"><strong>${pron && i18n.lang==='ko'?pron:t(lang+'Replay')}</strong>${play()}</div>
      <div class="translation">${t(gloss)}</div><p class="tip">${t(card?'esFollow':lang+'Tip'+unit)}</p>`
    return tag(unit)+`<div class="deck"><div class="between"><small>${t(noun?'deNoun':fr && unit===1?'frCompare':fr && unit===5?'frLiaison':'esCard')}</small><strong>${card+1} / 3</strong></div>
      ${face}</div><div class="dots">${dots}</div><div class="actions">
      ${button(card?'prev':'stage',card?fr?'frPrev':noun?'dePrev':'esPrev':'jaChange','light')}
      ${button('forward',card===2?'jaPractice':fr?'frNext':noun?'deNext':'esNext')}</div>`
  }
  function practice(group) {
    const items = fr ? course.practice[group] : [3,7,11].map(step=>[group,step])
    return items.map(([unit,step])=>({unit,step,frame:lang+':'+unit+':'+step}))
  }
  function mistakes(group) {
    return practice(group).filter(item=>state?.weak?.[item.frame])
  }
  function grid() {
    const count = units.filter((_,i)=>state?.units[i]?.count===12).length
    const cells = units.map((_,i)=>{
      const n = state?.units[i]?.count || 0
      const style = due(i)?'due':n===12?'done':n?'now':''
      const status = due(i)?t('esDue'):n===12?t('esDone'):n?t('esCurrent')+' · '+Math.round(n/12*100)+'%':t('jaNew')
      return `<button data-unit="${i}" class="${style}"><span>${style==='done'?'✓':String(i+1).padStart(2,'0')}</span>
        <div><b>${title(i)}</b><small>${status}</small></div></button>`
    }).join('')
    const focus = drills.length ? '<div class="focus">'+t('deFocus')+
      drills.map((n,i)=>{
        const pending = mistakes(n).length
        const label = t(fr?n:['deGender','dePlural','deCase','deOrder','deSplit'][i])
        return `<button data-action="focus${n}" class="chip ${pending?'weak':''}">${label}${pending?' · '+pending:''}</button>`
      }).join('')+'</div>' : ''
    const reviews = units.filter((_,i)=>due(i)).length
    return `<h2>${t(lang+'Progress')}</h2><div class="between"><b>${t('esComplete')}　<strong>${count} / 12</strong></b>
      <small>${t('esDue')} · ${reviews}</small></div><progress value="${count}" max="12"></progress>
      <div class="units">${cells}</div>${focus}<div class="actions">${button('stage','jaChange','light')}
      ${button('continue',reviews?'jaReview':'esContinue')}</div>`
  }
  function quiz() {
    let html = tag(q.unit)
    if (q.kind===0) html += hero(q.phrase)+play()
    if (q.kind===1) html += `<h2>${t(q.time?'frTime':q.numeric?'deNumbers':'esListen')}</h2><button class="audio listen" data-action="play" aria-label="${t(lang+'Replay')}">${icon}
      <svg width="116" height="64" stroke="currentColor" stroke-width="5" stroke-linecap="round">
      ${[13,28,39,14,46,56,29,39,20,10].map((h,i)=>`<path d="M${8+i*11} ${32-h/2}v${h}"/>`).join('')}</svg></button>`
    if (q.kind===2) {
      html += `<p>${t('esResponse')}</p><div class="hero" lang="${lang}" id="es-dialogue"></div>`+play()
    }
    if (q.kind===4) {
      const prompt = (q.prompt ?? q.phrase.replace(q.word,'_')).replaceAll('_','<span class="gap">&nbsp;</span>')
      const cue = q.skill==='frNeg' ? t(q.gloss)+' · ne … pas' : q.cue?t(q.cue):q.skill==='deGender'?t('deArticle'):q.skill==='deCase'?t('deObject'):t(q.gloss)
      html += hero(prompt)+(q.skill==='frLiaison'?play():'')+'<p>'+cue+'</p>'
      if (q.skill==='deCase' || q.skill==='dePlural') html += '<small>'+q.clue+'</small>'
    }
    if (q.kind===5) {
      html += '<h2>'+t(q.gloss)+'</h2><p>'+t('dePick')+'</p><div class="slotline"></div><div class="bank"></div>'+
        '<div class="actions">'+button('clear','deClear','light')+button('verify','check')+'</div>'
    } else if (q.kind===3) {
      const [before,after] = q.phrase.split(q.word)
      const prefix = de || fr ? q.prefix : q.format==='guided'?q.word.slice(0,Math.ceil(q.word.length/3)):''
      q.prefix = prefix
      const gap = `<input class="blank" aria-label="${t(lang+'Blank')}" autocomplete="off" autocapitalize="none" maxlength="24" spellcheck="false">`
      const keys = [...(fr?q.keys:de?'äöüßÄÖÜ':'áéíóúüñ¿¡')].map(c=>`<button type="button" data-key="${c}">${c}</button>`).join('')
      const instruction = lang==='es' && q.unit===5 && q.index<2 ? 'esArticle' : 'esRecall'
      html += '<form>'+hero(before+prefix+gap+after)+'<p>'+t(q.gloss)+'</p><small>'+t(instruction)+'</small><div class="keys">'+keys+
        '</div><div class="actions">'+button('hint','hint','light')+'<button class="primary">'+t('check')+' ↵</button></div></form>'
    } else {
      html += '<div class="choices">'+q.options.map((x,i)=>`<button data-answer="${i}">${q.kind?x:t(x)}</button>`).join('')+'</div>'
    }
    return html+'<div class="result" role="status"></div>'+(q.kind===1?button('switch','jaSwitch','plain'):'')
  }
  function paintOrder() {
    root.querySelector('.slotline').innerHTML = (q.start?'<b>'+q.start+'</b>':'')+q.parts.map((_,i)=>
      `<button class="slot" data-remove="${i}" aria-label="${q.placed[i]||t('deSlot')}">${q.placed[i]||''}</button>`).join('')+'.'
    root.querySelector('.bank').innerHTML = q.options.map(x=>
      `<button data-part="${x}" ${q.placed.includes(x)?'disabled':''}>${x}</button>`).join('')
  }
  function draw(page) {
    view = page
    playback.clear()
    const bunny = el('#bunny')
    root.before(bunny)
    bunny.toggleAttribute('hidden',view==='grid'||((de || fr) && view==='card' && state.unit===4))
    learn.setAttribute('aria-pressed',view!=='grid')
    stats.setAttribute('aria-pressed',view==='grid')
    root.className = page
    root.innerHTML = page==='grid'?grid():page==='stage'?stages():page==='card'?cards():quiz()
    if (view==='card') root.querySelector('.art')?.append(bunny)
    if (view==='question') {
      if (q.kind===5) paintOrder()
      if (q.kind===2) {
        const dialog = root.querySelector('#es-dialogue')
        const target = units[q.unit].dialogues[q.index][0]
        dialog.lang = lang
        dialog.textContent = target
        if (q.line !== target) {
          const lead = document.createElement('p')
          lead.className = 'context'
          lead.lang = lang
          lead.textContent = q.line.slice(0,-target.length).trim()
          dialog.before(lead)
        }
      }
      const input = root.querySelector('input')
      if (input) {
        input.style.width = Math.max(1.7,(q.word.length-q.prefix.length)*.56+.48)+'em'
        if (!finished) input.focus()
      }
      if (first || finished) feedbackView()
    }
  }
  async function dialogue(download=false) {
    lock(true)
    let model, action
    try {
      const available = globalThis.LanguageModel ? await LanguageModel.availability(config) : 'unsupported'
      if (available==='unsupported'||available==='unavailable') throw new QuizError(available)
      if (available==='downloadable' && !download) {
        action='download'
        throw new QuizError('needModel')
      }
      const downloading = download || available==='downloading'
      say(statusLine,downloading?'downloading':'generating')
      if (!downloading) showLoadingTip()
      model = await timed(downloading?300000:25000,downloading?'downloadTimeout':'quizTimeout',
        signal=>LanguageModel.create({...config,signal}))
      q.line = await timed(25000,'quizTimeout',signal=>generate(model,signal,q.unit,q.index))
      q.mode = 'current'
      statusLine.textContent = ''
    } catch (e) {
      q.mode = 'basic'
      const reason = e instanceof QuizError ? e.message : 'generateError'
      say(statusLine,'fallback',{message:t(reason)})
      if (!['unsupported','unavailable'].includes(reason)) {
        enable.hidden = false
        say(enable,action || 'retry')
        enable.onclick = () => resume(action==='download')
      }
    } finally {
      stopLoadingTip()
      model?.destroy()
      lock(false)
    }
  }
  async function resume(download=false) {
    enable.hidden = true
    statusLine.textContent = ''
    document.body.classList.remove('correct','incorrect')
    if (drill !== null) {
      const items = practice(drill)
      const previous = profile.history.find(row=>items.some(x=>x.frame===row.frame))
      const next = items.findIndex(x=>x.frame===previous?.frame)+1
      const item = mistakes(drill)[0] || items[next%items.length]
      q = exercise(item.unit,item.step,profile)
      q.mode = 'review'
      first = finished = null
      hint = false
      return draw('question')
    }
    if (!state) return draw('stage')
    if (state.complete) return draw('grid')
    if (state.card<3) return draw('card')
    q = exercise(state.unit,state.step,profile)
    first = finished = null
    hint = false
    if (q.kind===2) {
      view = 'loading'
      playback.clear()
      root.before(el('#bunny'))
      root.replaceChildren()
      el('#bunny').removeAttribute('hidden')
      learn.setAttribute('aria-pressed','true')
      stats.setAttribute('aria-pressed','false')
      await dialogue(download)
    }
    draw('question')
  }

  function feedbackView() {
    const result = root.querySelector('.result')
    const input = root.querySelector('input')
    if (finished) {
      if (q.kind===4) root.querySelectorAll('.gap').forEach((slot,i)=>slot.textContent=q.answer.split(' … ')[i])
      if (q.kind===5) {
        q.placed = [...q.parts]
        paintOrder()
        root.querySelectorAll('.slot,.bank button,.actions button').forEach(b=>b.disabled=true)
      }
      root.querySelectorAll('form button, input, [data-answer], [data-action=switch]').forEach(b=>b.disabled=true)
      if (input) input.value = q.word.slice(q.prefix.length)
      root.querySelectorAll('[data-answer]').forEach(b=>{
        if (q.options[+b.dataset.answer]===q.answer) b.classList.add('good')
      })
      result.innerHTML = '<span></span>'+button('next',drill!==null?'deDrill':state.complete?'jaProgress':'jaContinue')
      const explanation = q.kind===2 ? q.answer + '　' + t(q.reason) + (lang==='es' && q.index===0?' · '+t('esWhy'+q.unit):'')
        : q.phrase+'　'+t(q.gloss)+(q.kind>=4?' · '+(q.skill==='deVerb'?q.clue:t(q.reason)):'')
      result.firstChild.textContent = (finished==='hit'?t('correct')+' ':'')+explanation
      result.lastChild.focus({preventScroll:true})
    } else {
      result.innerHTML = '<span></span>'+button('reveal','reveal','light')
      result.firstChild.textContent = t(q.message || 'jaRetry')
      input?.select()
    }
  }
  async function check(value,reveal=false) {
    if (busy || finished) return
    if (!value && !reveal) {
      if (!first) say(root.querySelector('.result'),'typeFirst')
      return
    }
    first ||= value
    const match = compare(value,q.answer)
    q.message = match==='accent' ? 'esAccent'
      : match.startsWith('de') || match.startsWith('fr') ? match
      : q.kind===5 ? (fr?'frOrderHint':'deV2') : 'jaRetry'
    if (!reveal && match!=='hit') {
      document.body.classList.add('incorrect')
      return feedbackView()
    }
    const correct = compare(first,q.answer)==='hit'
    const {skill,level,format,frame,reason,mode} = q
    const result = {skill,level,format,frame,reason,mode,correct,solved:!reveal,hintUsed:hint,time:Date.now(),
      sentence:q.kind===2?q.line:q.prompt?q.prompt.replaceAll('_','___'):[3,4].includes(q.kind)?q.phrase.replace(q.word,'___'):q.phrase,
      input:q.kind===0?t(first):first,answer:q.kind===0?t(q.answer):q.answer}
    if (await save(s=>{
      if (drill === null) advance(s,correct&&!hint,today())
      if (de || (fr && course.focus.includes(skill))) {
        const weak = s.weak ||= {}
        if (!correct || hint) weak[frame] = skill
        else delete weak[frame]
      }
    },result)) {
      enable.hidden = true
      finished = reveal?'shown':'hit'
      document.body.classList.toggle('correct',!reveal)
      document.body.classList.toggle('incorrect',reveal)
      feedbackView()
      if (localStorage.getItem('tabbit.muted')!=='1') playback.listen(q.kind===2?q.answer:q.phrase)
    }
  }
  async function move(fn) {
    if (await save(fn)) await resume()
  }
  function open(unit,stage) {
    return move(s=>{
      if (stage!=null) s.stage = stage
      s.unit = unit
      const count = s.units[unit]?.count || 0
      s.card = count > 0 && count < 12 && stage == null ? 3 : 0
      s.step = s.card===3 ? count : 0
      s.complete = false
    })
  }
  function show(page) {
    drill = null
    enable.hidden = true
    statusLine.textContent = ''
    document.body.classList.remove('correct','incorrect')
    selected = state?.stage || 0
    draw(page)
  }
  async function click(event) {
    const b = event.target.closest('button')
    if (busy || !b || b.disabled) return
    const d = b.dataset
    if (d.action?.startsWith('focus')) {
      drill = fr ? d.action.slice(5) : Number(d.action.slice(5))
      return resume()
    }
    if ('sound' in d) return playback.listen(course.sounds[state.card][+d.sound][0])
    if (d.action==='plural') return playback.listen(course.plurals[state.card])
    if (d.action==='verify') {
      if (q.placed.length!==q.parts.length) return say(root.querySelector('.result'),'dePick')
      return check(q.placed.join(' '))
    }
    if ('part' in d || 'remove' in d || d.action==='clear') {
      if (finished) return
      if (d.part) q.placed.push(d.part)
      else if ('remove' in d) q.placed.splice(+d.remove,1)
      else q.placed=[]
      paintOrder()
      root.querySelector('.result').replaceChildren()
      return
    }
    if ('stage' in d) {
      selected = +d.stage
      root.querySelectorAll('.box').forEach((x,i)=>x.setAttribute('aria-pressed',i===selected))
    } else if ('card' in d) await move(s=>{s.card = +d.card})
    else if ('unit' in d) await open(+d.unit)
    else if ('answer' in d) {
      const value = q.options[+d.answer]
      b.classList.add(value===q.answer?'good':'bad')
      await check(value)
    } else if ('key' in d) {
      const input = root.querySelector('input')
      input.setRangeText(d.key,input.selectionStart,input.selectionEnd,'end')
      input.focus()
    } else if (d.action==='start') await open(selected*4,selected)
    else if (d.action==='stage') show('stage')
    else if (d.action==='prev') await move(s=>{s.card--})
    else if (d.action==='forward') await move(s=>{s.card++})
    else if (d.action==='next') {
      if (drill!==null) show('grid')
      else await resume()
    }
    else if (d.action==='continue') {
      const review = units.findIndex((_,i)=>due(i))
      if (!state) return show('stage')
      if (review >= 0 && (state.complete || review !== state.unit)) return open(review)
      if (!state.complete) return resume()
      await open((state.unit+1)%units.length)
    } else if (d.action==='reveal') await check('',true)
    else if (d.action==='switch') {
      if (fr && q.skill==='frSound') {
        const [,ipa] = course.sounds[q.index].find(([word])=>word===q.answer)
        q = {...q,kind:4,prompt:'/'+ipa+'/',cue:'frReadSound'}
      } else q = exercise(q.unit,q.index*4,profile)
      first = null
      document.body.classList.remove('incorrect')
      draw('question')
    } else if (d.action==='hint') {
      hint = true
      root.querySelector('.result').textContent = q.word.slice(0,q.prefix.length+1)+' ·'.repeat(Math.max(0,q.word.length-q.prefix.length-1))
      root.querySelector('input').focus()
    } else if (d.action==='play') {
      playback.listen(view==='card'?units[state.unit].cards[state.card][0]:q.kind===2?units[q.unit].dialogues[q.index][0]:q.phrase)
    }
  }
  async function init() {
    root = el('#spanish')
    root.hidden = false
    el('#tips').hidden = el('#keys').hidden = true
    learn = el('#quiz')
    learn.innerHTML = '<span data-msg="jaLearn"></span>'
    stats = document.createElement('button')
    stats.dataset.msg = 'jaProgress'
    learn.after(stats)
    change = document.createElement('button')
    change.dataset.msg = 'jaChange'
    el('#languages hr').before(change)
    for (const item of [learn.firstChild,stats,change]) item.textContent = t(item.dataset.msg)
    learn.onclick = () => {
      if (view==='grid'||view==='stage'||drill!==null) {
        drill = null
        resume()
      }
    }
    stats.onclick = async () => {
      lock(true)
      try { await load(); show('grid') }
      catch { say(statusLine,'readError') }
      finally { lock(false) }
    }
    change.onclick = () => { el('.language > button').click(); show('stage') }
    root.onclick = click
    root.addEventListener('keydown', e=>{
      if (e.key==='Enter' && e.isComposing) e.preventDefault()
    })
    root.onsubmit = e=>{
      e.preventDefault()
      let value = root.querySelector('input').value.trim()
      if (fr) value = value.replace(/[.!?]+$/,'').trim()
      const whole = q.prefix && normalize(value).startsWith(normalize(q.prefix)) &&
        compare(value,q.word)!=='miss'
      check(value && !whole ? q.prefix+value : value)
    }
    document.addEventListener('localechange',()=>{
      if (!view || view==='loading') return
      const text = root.querySelector('input')?.value
      draw(view)
      if (text && !finished) root.querySelector('input').value = text
    })
    selected = 0
    try { await load(); await resume() }
    catch { show('stage'); say(statusLine,'readError') }
  }
  return {init}
}
