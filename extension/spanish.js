// Each unit has three expressions. Dialogues keep the target and reply fixed.
const spanish = (() => {
  const units = [
    { cards: [["Hola.","esGloss0_0","올라","Hola"],["Hasta luego.","esGloss0_1","아스타 루에고","luego"],["Gracias.","esGloss0_2","그라시아스","Gracias"]],
      dialogues: [["Gracias.","De nada."],["Hasta luego.","Hasta mañana."],["¡Hola!","¡Hola!"]] },
    { cards: [["Me llamo Ana.","esGloss1_0","메 야모 아나","llamo"],["Mucho gusto.","esGloss1_1","무초 구스토","gusto"],["Igualmente.","esGloss1_2","이구알멘테","Igualmente"]],
      dialogues: [["¿Cómo te llamas?","Me llamo Ana."],["Mucho gusto.","Igualmente."],["¿Quién es ella?","Es Ana."]] },
    { cards: [["Soy de Corea.","esGloss2_0","소이 데 코레아","Soy"],["Hablo español.","esGloss2_1","아블로 에스파뇰","Hablo"],["Vivo en Seúl.","esGloss2_2","비보 엔 세울","Vivo"]],
      dialogues: [["¿De dónde eres?","Soy de Corea."],["¿Hablas español?","Sí, un poco."],["¿Dónde vives?","En Seúl."]] },
    { cards: [["No entiendo.","esGloss3_0","노 엔티엔도","entiendo"],["Más despacio.","esGloss3_1","마스 데스파시오","despacio"],["Otra vez.","esGloss3_2","오트라 베스","vez"]],
      dialogues: [["¿Entiendes?","No entiendo."],["¿Hablo demasiado rápido?","Más despacio, por favor."],["¿Lo repito?","Sí, otra vez."]] },
    { cards: [["Tengo veinte años.","esGloss4_0","텡고 베인테 아뇨스","Tengo"],["Tengo dos libros.","esGloss4_1","텡고 도스 리브로스","dos"],["Son las tres.","esGloss4_2","손 라스 트레스","tres"]],
      dialogues: [["¿Cuántos años tienes?","Tengo veinte años."],["¿Cuántos libros tienes?","Dos libros."],["¿Qué hora es?","Son las tres."]] },
    { cards: [["La mesa","esGloss5_0","라 메사","La"],["El libro","esGloss5_1","엘 리브로","El"],["La silla","esGloss5_2","라 시야","silla"]],
      dialogues: [["¿Qué es esto?","Una mesa."],["¿Qué lees?","Un libro."],["¿Dónde me siento?","En la silla."]] },
    { cards: [["Un café, por favor.","esGloss6_0","운 카페 포르 파보르","café"],["Agua, por favor.","esGloss6_1","아구아 포르 파보르","Agua"],["La cuenta, por favor.","esGloss6_2","라 쿠엔타 포르 파보르","cuenta"]],
      dialogues: [["¿Qué desea tomar?","Un café, por favor."],["¿Agua o zumo?","Agua, por favor."],["¿Algo más?","La cuenta, por favor."]] },
    { cards: [["¿Cuánto cuesta?","esGloss7_0","쿠안토 쿠에스타","Cuánto"],["Es caro.","esGloss7_1","에스 카로","caro"],["Es barato.","esGloss7_2","에스 바라토","barato"]],
      dialogues: [["¿Cuánto cuesta?","Tres euros."],["¿Cuesta mucho?","Sí, es caro."],["¿Cuesta poco?","Sí, es barato."]] },
    { cards: [["¿Dónde está la estación?","esGloss8_0","돈데 에스타 라 에스타시온","Dónde"],["Está cerca.","esGloss8_1","에스타 세르카","cerca"],["Está lejos.","esGloss8_2","에스타 레호스","lejos"]],
      dialogues: [["¿Dónde está la estación?","Está aquí."],["¿Está cerca?","Sí, muy cerca."],["¿Está lejos?","Sí, muy lejos."]] },
    { cards: [["Estoy bien.","esGloss9_0","에스토이 비엔","Estoy"],["Soy estudiante.","esGloss9_1","소이 에스투디안테","Soy"],["Tengo hambre.","esGloss9_2","텡고 암브레","hambre"]],
      dialogues: [["¿Cómo estás?","Estoy bien."],["¿A qué te dedicas?","Soy estudiante."],["¿Tienes hambre?","Sí, quiero comer."]] },
    { cards: [["Me gusta el café.","esGloss10_0","메 구스타 엘 카페","gusta"],["Me gusta leer.","esGloss10_1","메 구스타 레에르","leer"],["Me gustan los libros.","esGloss10_2","메 구스탄 로스 리브로스","gustan"]],
      dialogues: [["¿Qué te gusta beber?","Me gusta el café."],["¿Te gusta leer?","Sí, mucho."],["¿Qué te gusta leer?","Libros."]] },
    { cards: [["Estudio español.","esGloss11_0","에스투디오 에스파뇰","español"],["Como a las dos.","esGloss11_1","코모 아 라스 도스","Como"],["Trabajo aquí.","esGloss11_2","트라바호 아키","Trabajo"]],
      dialogues: [["¿Qué estudias?","Estudio español."],["¿A qué hora comes?","A las dos."],["¿Dónde trabajas?","Aquí."]] }
  ]
  // Each pair answers a different intent from its dialogue.
  const distractors = [
    ["Hasta luego.","Mucho gusto.","De nada.","Soy de Corea.","Dos libros.","Un café, por favor."],
    ["Soy de Perú.","Tengo veinte años.","Hasta luego.","No entiendo.","En casa.","A las dos."],
    ["Soy estudiante.","Me llamo Luis.","Es barato.","A las tres.","Tengo veinte años.","Tres euros."],
    ["Son tres euros.","Vivo en Lima.","Es una mesa.","Soy estudiante.","Un libro.","En Madrid."],
    ["Me llamo Rosa.","Vivo en Lima.","Tengo hambre.","Está lejos.","Soy de Perú.","Muchas gracias."],
    ["A las tres.","Tengo hambre.","Es viernes.","Vivo aquí.","Me llamo Ana.","Dos euros."],
    ["Estoy bien.","Soy de Perú.","Es lunes.","Son las tres.","Hasta mañana.","Vivo en Lima."],
    ["Me llamo Luis.","En la mesa.","Es martes.","Soy de Perú.","Hasta luego.","A las dos."],
    ["Son las diez.","Tengo hambre.","Es mi libro.","Tengo veinte años.","Me llamo Rosa.","Tres euros."],
    ["Un libro.","A las dos.","Está cerca.","Dos cafés.","Vivo en Lima.","Son las tres."],
    ["Me gusta leer.","Dos libros.","Es martes.","A las cinco.","Un café.","En la mesa."],
    ["A las dos.","En el café.","Soy de Perú.","Me llamo Ana.","Son cinco euros.","A las tres."]
  ]
  const days = [1,3,7,14]
  const today = () => learning.day(Date.now())
  const normalize = s => s.normalize('NFC').trim().toLowerCase()
  const vowelMarks = s => s.normalize('NFD').replace(/\u0301/g, '').normalize('NFC')
  function compare(input, answer) {
    const value = normalize(input), expected = normalize(answer)
    if (value === expected) return 'hit'
    if (vowelMarks(value) === vowelMarks(expected) && !['sí','si'].includes(expected)) return 'accent'
    return 'miss'
  }

  // Retain the exact utterance. A short Spanish lead-in provides a new situation.
  async function generate(model, signal, unit, item) {
    const line = units[unit].dialogues[item][0]
    const reply = units[unit].dialogues[item][1]
    // Ask only for context. The app owns the exact target, distractors and answer.
    const prompt = `Escribe una frase breve en español (nivel A1) que describa dónde están dos personas o qué hacen antes de este diálogo: «${line}» «${reply}». Usa tercera persona, de 3 a 9 palabras. Solo una oración, sin preguntas ni diálogo. Ejemplo: Ana está en una cafetería.`
    const raw = await model.prompt(prompt, {signal})
    const text = raw.trim().normalize('NFC').replace(/^[«“"]|[»”"]$/g,'').trim()
    const lead = text.split(/[.\n]/)[0].trim()
    const valid = /^[A-ZÁÉÍÓÚÑÜ][a-záéíóúñü]+(?: [A-Za-zÁÉÍÓÚÑÜáéíóúñü]+){2,9}$/u
    if (!valid.test(lead) || lead.length > 72 ||
        [line,reply].some(s => normalize(lead).includes(normalize(s).replace(/[¡¿!?.]/g,'')))) {
      throw new QuizError('format')
    }
    return lead + '. ' + line
  }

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
  function exercise(unit, step, data) {
    const { cards, dialogues } = units[unit]
    const index = Math.floor(step / 4)
    const [phrase, gloss,, word] = cards[index]
    const kind = step % 4
    const grammar = ['llamo','Soy','Hablo','Vivo','entiendo','Tengo','La','El','Estoy','gusta','gustan','Como','Trabajo']
    const skill = ['esMeaning','esListening','esDialogue',grammar.includes(word) ? 'esGrammar' : 'esSpelling'][kind]
    const [line,reply] = dialogues[index]
    const level = data.skills[skill].level
    // First pass demonstrates both input styles. Review removes prompts as proficiency grows.
    const practice = data.skills[skill].format
    const independent = practice?.stage >= 2 && !practice.ease
    const recall = word.length <= 2 || index === 2 || independent || (kind === 3 && learning.questionFormat(data,skill) === 'direct')
    const format = kind !== 3 ? 'choice' : recall ? 'direct' : 'guided'
    const options = kind === 0 ? cards.map(c => c[1]) : kind === 1 ? cards.map(c => c[0])
      : kind === 2 ? [reply, ...distractors[unit].slice(index*2,index*2+2)] : []
    return { skill, level, format, kind, unit, index, phrase, gloss, word, line, options: curriculum.choices('', options),
      answer: [gloss,phrase,reply,word][kind], reason: kind===2 ? 'esReply'+unit+'_'+index : gloss,
      frame: 'es:'+unit+':'+step, mode: 'current' }
  }

  let root, learn, stats, change, profile, state, view, selected, q, first, finished, hint, busy = false
  const title = unit => t('esUnit'+unit)
  const icon = '<svg class="i"><use href="#voice"/></svg>'
  const button = (action, label, style='primary') =>
    `<button type="button" class="${style}" data-action="${action}">${t(label)}</button>`
  const play = () => `<button class="audio" data-action="play" aria-label="${t('esReplay')}">${icon}</button>`
  const tag = n => `<div class="tag">${String(n+1).padStart(2,'0')}　${title(n)}</div>`
  const hero = text => `<div class="hero" lang="es">${text}</div>`
  const due = n => state?.units[n]?.due <= today()
  function lock(value) {
    busy = learn.disabled = stats.disabled = change.disabled = value
    root.inert = value
  }
  async function load() {
    profile = await learning.read()
    state = profile.es
  }
  async function save(update,result) {
    const revision = state?.revision || 0
    lock(true)
    pendingSave = learning.save(result, data => {
      if ((data.es?.revision || 0) !== revision) return false
      const s = data.es ||= initial(selected)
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
    return `<h2>${t('esTitle')}</h2><p>${t('esIntro')}</p><div class="row">` +
      ['¡Hola!','20','¿?'].map((symbol,i)=>`<button class="box" data-stage="${i}" aria-pressed="${selected===i}">
      <span>${symbol}</span><b>${t('esStage'+i)}</b><small>${t('esDesc'+i)}</small></button>`).join('') +
      '</div>'+button('start','jaStart')
  }
  function cards() {
    const {unit,card} = state
    const [text,gloss,pron] = units[unit].cards[card]
    const dots = [0,1,2].map(i=>`<button aria-label="${t('esCard')} ${i+1}" class="${i===card?'on':''}" data-card="${i}"></button>`).join('')
    return tag(unit)+`<div class="deck"><div class="between"><small>${t('esCard')}</small><strong>${card+1} / 3</strong></div>
      <div class="art"></div>${hero(text)}<div class="sound"><strong>${i18n.lang==='ko'?pron:t('esReplay')}</strong>${play()}</div>
      <div class="translation">${t(gloss)}</div><p class="tip">${t(card?'esFollow':'esTip'+unit)}</p></div>
      <div class="dots">${dots}</div><div class="actions">${button(card?'prev':'stage',card?'esPrev':'jaChange','light')}
      ${button('forward',card===2?'jaPractice':'esNext')}</div>`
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
    const reviews = units.filter((_,i)=>due(i)).length
    return `<h2>${t('esProgress')}</h2><div class="between"><b>${t('esComplete')}　<strong>${count} / 12</strong></b>
      <small>${t('esDue')} · ${reviews}</small></div><progress value="${count}" max="12"></progress>
      <div class="units">${cells}</div><div class="actions">${button('stage','jaChange','light')}
      ${button('continue',reviews?'jaReview':'esContinue')}</div>`
  }
  function quiz() {
    let html = tag(q.unit)
    if (q.kind===0) html += hero(q.phrase)+play()
    if (q.kind===1) html += `<h2>${t('esListen')}</h2><button class="audio listen" data-action="play" aria-label="${t('esReplay')}">${icon}
      <svg width="116" height="64" stroke="currentColor" stroke-width="5" stroke-linecap="round">
      ${[13,28,39,14,46,56,29,39,20,10].map((h,i)=>`<path d="M${8+i*11} ${32-h/2}v${h}"/>`).join('')}</svg></button>`
    if (q.kind===2) {
      html += '<p>'+t('esResponse')+'</p><div class="hero" lang="es" id="es-dialogue"></div>'+play()
    }
    if (q.kind===3) {
      const [before,after] = q.phrase.split(q.word)
      const prefix = q.format==='guided'?q.word.slice(0,Math.ceil(q.word.length/3)):''
      q.prefix = prefix
      const gap = `<input class="blank" aria-label="${t('esBlank')}" autocomplete="off" autocapitalize="none" maxlength="24" spellcheck="false">`
      const keys = [...'áéíóúüñ¿¡'].map(c=>`<button type="button" data-key="${c}">${c}</button>`).join('')
      const instruction = q.unit===5 && q.index<2 ? 'esArticle' : 'esRecall'
      html += '<form>'+hero(before+prefix+gap+after)+'<p>'+t(q.gloss)+'</p><small>'+t(instruction)+'</small><div class="keys">'+keys+
        '</div><div class="actions">'+button('hint','hint','light')+'<button class="primary">'+t('check')+' ↵</button></div></form>'
    } else {
      html += '<div class="choices">'+q.options.map((x,i)=>`<button data-answer="${i}">${q.kind?x:t(x)}</button>`).join('')+'</div>'
    }
    return html+'<div class="result" role="status"></div>'+(q.kind===1?button('switch','jaSwitch','plain'):'')
  }
  function draw(page) {
    view = page
    playback.clear()
    const bunny = el('#bunny')
    root.before(bunny)
    bunny.toggleAttribute('hidden',view==='grid')
    learn.setAttribute('aria-pressed',view!=='grid')
    stats.setAttribute('aria-pressed',view==='grid')
    root.className = page
    root.innerHTML = page==='grid'?grid():page==='stage'?stages():page==='card'?cards():quiz()
    if (view==='card') root.querySelector('.art').append(bunny)
    if (view==='question') {
      if (q.kind===2) {
        const dialog = root.querySelector('#es-dialogue')
        const target = units[q.unit].dialogues[q.index][0]
        dialog.textContent = target
        if (q.line !== target) {
          const lead = document.createElement('p')
          lead.className = 'context'
          lead.lang = 'es'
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
      root.querySelectorAll('form button, input, [data-answer], [data-action=switch]').forEach(b=>b.disabled=true)
      if (input) input.value = q.word.slice(q.prefix.length)
      root.querySelectorAll('[data-answer]').forEach(b=>{
        if (q.options[+b.dataset.answer]===q.answer) b.classList.add('good')
      })
      result.innerHTML = '<span></span>'+button('next',state.complete?'jaProgress':'jaContinue')
      const explanation = q.kind===2 ? q.answer + '　' + t(q.reason) + (q.index===0?' · '+t('esWhy'+q.unit):'')
        : q.phrase+'　'+t(q.gloss)
      result.firstChild.textContent = (finished==='hit'?t('correct')+' ':'')+explanation
      result.lastChild.focus({preventScroll:true})
    } else {
      result.innerHTML = '<span></span>'+button('reveal','reveal','light')
      result.firstChild.textContent = t(q.accent?'esAccent':'jaRetry')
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
    q.accent = match==='accent'
    if (!reveal && match!=='hit') {
      document.body.classList.add('incorrect')
      return feedbackView()
    }
    const correct = compare(first,q.answer)==='hit'
    const {skill,level,format,frame,reason,mode} = q
    const result = {skill,level,format,frame,reason,mode,correct,solved:!reveal,hintUsed:hint,time:Date.now(),
      sentence:q.kind===2?q.line:q.kind===3?q.phrase.replace(q.word,'___'):q.phrase,
      input:q.kind===0?t(first):first,answer:q.kind===0?t(q.answer):q.answer}
    if (await save(s=>advance(s,correct&&!hint,today()),result)) {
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
    else if (d.action==='next') await resume()
    else if (d.action==='continue') {
      const review = units.findIndex((_,i)=>due(i))
      if (!state) return show('stage')
      if (review >= 0 && (state.complete || review !== state.unit)) return open(review)
      if (!state.complete) return resume()
      await open((state.unit+1)%units.length)
    } else if (d.action==='reveal') await check('',true)
    else if (d.action==='switch') {
      q = exercise(q.unit,state.step-1,profile)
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
    learn.onclick = () => { if (view==='grid'||view==='stage') resume() }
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
      const value = root.querySelector('input').value.trim()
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
  return { init, units, exercise, compare, generate, initial, advance }
})()
