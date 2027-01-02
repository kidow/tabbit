const kana = (() => {
  const chars = [
    'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん',
    'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'
  ]
  const names = ['hiragana', 'katakana']
  const roman = 'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(' ')
  const ko = '아이우에오카키쿠케코사시스세소타치츠테토나니누네노하히후헤호마미무메모야유요라리루레로와오응'
  const aliases = { shi: 'si', chi: 'ti', tsu: 'tu', fu: 'hu', wo: 'o', n: 'nn' }
  const examples = [
    `あお blue 파랑|いえ home 집|うえ above 위|え picture 그림|おに ogre 도깨비
かお face 얼굴|き tree 나무|くち mouth 입|いけ pond 연못|こえ voice 목소리
さかな fish 물고기|しお salt 소금|すし sushi 초밥|せかい world 세계|そと outside 밖
たこ octopus 문어|ちち father 아버지|つき moon 달|て hand 손|とけい clock 시계
なつ summer 여름|にく meat 고기|いぬ dog 개|ねこ cat 고양이|のり seaweed 김
はな flower 꽃|ひ fire 불|ふね boat 배|へや room 방|ほし star 별
まめ bean 콩|みみ ear 귀|むし insect 곤충|あめ rain 비|もも peach 복숭아
やま mountain 산|ゆき snow 눈|よる night 밤
そら sky 하늘|とり bird 새|さる monkey 원숭이|これ this 이것|いろ color 색
わたし I 나|ほんをよむ read-a-book 책읽기|ほん book 책`,
    `アイス ice-cream 아이스크림|インク ink 잉크|ウイルス virus 바이러스|エア air 공기|オイル oil 기름
カメラ camera 카메라|キウイ kiwi 키위|クラス class 반|ケーキ cake 케이크|ココア cocoa 코코아
サラダ salad 샐러드|シール sticker 스티커|イス chair 의자|セーター sweater 스웨터|ソース sauce 소스
タイヤ tire 타이어|チーズ cheese 치즈|ツアー tour 투어|テスト test 시험|トマト tomato 토마토
ナイフ knife 칼|ニット knitwear 니트|カヌー canoe 카누|ネクタイ tie 넥타이|ノート notebook 공책
ハム ham 햄|ヒント hint 힌트|フルーツ fruit 과일|ヘルメット helmet 헬멧|ホテル hotel 호텔
マイク microphone 마이크|ミルク milk 우유|ゴム rubber 고무|メモ memo 메모|モモ peach 복숭아
タイヤ tire 타이어|ユニフォーム uniform 유니폼|ヨガ yoga 요가
カメラ camera 카메라|リンゴ apple 사과|タオル towel 수건|レモン lemon 레몬|メロン melon 멜론
ワイン wine 와인|ヲ particle 조사|パン bread 빵`
  ].map(s => s.trim().split(/[|\n]/).map(line => line.split(' ')))

  // Restrict word drills to spellings introduced by the end of the current group.
  const boundaries = [0,5,10,15,20,25,30,35,38,43,46]
  const wordSets = [
    'いえ あお うえ|かお こえ いけ|すし しお あさ|たこ つき て|ねこ いぬ なつ|はな ほし ふね|みみ もも あめ|やま ゆき よむ|そら とり さる|わたし ほん ほんをよむ',
    'エア ウエア アイ|キウイ ココア カカオ|アイス イス スイカ|テスト スイカ タコ|テニス ネクタイ ネコ|ハチ サイフ ナイフ|マイク メモ トマト|タイヤ ユキ ヨコ|カメラ タオル クラス|ワイン メロン レモン'
  ].map(s => s.split('|').map(row => row.split(' ')))
  const meanings = new Map(examples.flat().map(([word,en,ko]) => [word, [en.replaceAll('-', ' '),ko]]))
  for (const [word,en,ko] of [
    ['あさ','morning','아침'], ['よむ','read','읽다'], ['ウエア','clothing','의류'], ['アイ','eye','눈'],
    ['カカオ','cacao','카카오'], ['スイカ','watermelon','수박'], ['タコ','octopus','문어'],
    ['テニス','tennis','테니스'], ['ネコ','cat','고양이'], ['ハチ','bee','벌'], ['サイフ','wallet','지갑'],
    ['ユキ','snow','눈'], ['ヨコ','side','옆']
  ]) meanings.set(word, [en,ko])

  const pairs = ['ぬめ','われ','ねれ','はほ','さき','シツ','ソン','クケ','スマ','ヌス']
  const group = i => boundaries.findIndex(n => n > i) - 1
  const key = (k,i) => chars[k][i]
  const sample = list => list[Math.floor(Math.random() * list.length)]
  const shuffle = list => curriculum.choices('', list)
  const today = () => learning.day(Date.now())
  const modes = ['jaRead','jaChoose','jaListen','jaType']
  function initial(stage) {
    return { stage, reviewDay: today(), k: stage % 2, index: 0, page: stage === 2 ? 'words' : 'card', queue: [], words: 0 }
  }
  function grade(item, correct, day) {
    if (!correct) return { rank: 0, due: day, last: day, missed: true }
    const rank = item?.last === day ? Math.max(1, item.rank) : Math.min(4, (item?.rank || 0) + 1)
    return { rank, due: day + [0,1,3,7,14][rank], last: day }
  }
  function due(letters, k) {
    return [...chars[k]].map((_, i) => i).filter(i => letters[key(k,i)]?.due <= today())
      .sort((a,b) => letters[key(k,a)].due - letters[key(k,b)].due)
  }
  function practice(k, indices, review = false) {
    const queue = shuffle(indices).map((i,n) => {
      const rank = letters?.[key(k,i)]?.rank || 0
      const mode = review ? modes[Math.min(rank, 3)] : modes[n % modes.length]
      return { k, i, mode }
    })
    if (!review) queue.push({ k, i: indices[0], mode: 'jaWord', word: sample(wordSets[k][group(indices[0])]) })
    return queue
  }
  function reading(k, word) {
    return [...word].map(c => roman[chars[k].indexOf(c)]).join('')
  }
  function question({k,i,mode,word}, letters) {
    const glyph = key(k,i)
    if (mode === 'jaWord') {
      const answer = reading(k,word)
      const row = wordSets[k][group(i)]
      return { prompt: word, answer, options: shuffle(row.map(w => reading(k,w))) }
    }
    const pair = pairs.find(p => p.includes(glyph))
    const known = [...chars[k]].filter(c => letters[c] || group(chars[k].indexOf(c)) === group(i))
    const mistake = letters[glyph]?.confusedWith
    const similar = [mistake, ...(pair || '')].filter(c => known.includes(c))
    const pool = [...new Set([glyph, ...similar, ...shuffle(known)])]
    const reverse = mode === 'jaChoose' || mode === 'jaListen'
    // お and を sound alike. Never offer both for the same listening question.
    const soundsLikeO = c => ['o', 'wo'].includes(roman[chars[k].indexOf(c)])
    const options = pool.filter(c => mode !== 'jaListen' || c === glyph || !soundsLikeO(glyph) || !soundsLikeO(c))
      .slice(0,3).map(c => reverse ? c : roman[chars[k].indexOf(c)])
    return { prompt: reverse ? roman[i] : glyph, answer: reverse ? glyph : roman[i], options: shuffle(options) }
  }
  function pronunciation(i) {
    // Isolated hiragana can be read as particles by a speech engine.
    return roman[i] === 'wo' ? 'オ' : chars[1][i]
  }

  let root, learn, progress, state, letters, revision, panel, selected, viewKind, peek
  let task, current, first, finished, switching = false
  function busy(value) {
    switching = learn.disabled = progress.disabled = value
    el('#languages [data-stage]').disabled = value
  }
  async function commit(change, result) {
    if (switching) return false
    busy(true)
    const expected = revision
    pendingSave = learning.save(result, data => {
      if ((data.kanaRevision || 0) !== expected) return false
      const map = data.letters ||= {}
      const updated = change(data.kana, map)
      if (updated?.page === 'card' && !updated.queue.length) map[key(updated.k,updated.index)] ||= { rank: 0 }
      data.kana = updated
      data.kanaRevision = expected + 1
      return true
    })
    try {
      const saved = await pendingSave
      await load()
      if (!saved) {
        resume()
        say(statusLine, 'jaStale')
      }
      return saved
    } catch {
      pendingSave = Promise.resolve()
      say(statusLine, 'saveError')
      return false
    } finally { busy(false) }
  }
  async function load() {
    const data = await learning.read()
    letters = data.letters || {}
    state = data.kana
    revision = data.kanaRevision || 0
  }
  function button(action, label, style = 'primary') {
    return '<button class="' + style + '" data-action="' + action + '">' + t(label) + '</button>'
  }
  function label(k) { return t(names[k]) }
  const voice = '<svg class="i"><use href="#voice"/></svg>'
  function stageView() {
    return `<h2>${t('jaTitle')}</h2><p>${t('jaIntro')}</p><div class="row">` +
      ['あ','ア','いえ'].map((c,i) => `<button class="box" data-stage-index="${i}" aria-pressed="${selected === i}">
        <span class="jp" lang="ja">${c}</span><b>${t('jaStage'+i)}</b><small>${t('jaDesc'+i)}</small></button>`).join('') +
      '</div>' + button('start','jaStart')
  }
  function card(k,i) {
    const g = group(i)
    const base = boundaries[g]
    const end = boundaries[g+1]
    const c = key(k,i)
    const word = examples[k][i]
    const steps = [...chars[k].slice(base,end)].map((x,n) =>
      `<button lang="ja" class="jp ${n+base===i?'on':''}" data-index="${n+base}">${x}</button>`).join('')
    const controls = peek != null ? button('back','jaBack','light') + button('practice','jaPractice')
      : button(i?'prev':'change',i?'jaPrevious':'jaChange','light') + button('forward',i===end-1?'jaPractice':'jaNext')
    return `<div class="tag">${label(k)} · ${i+1} / 46</div><div class="steps">${steps}</div>
      <div class="paper"><div class="glyph jp" lang="ja">${c}</div>
      <div class="read row">${roman[i]} ${i18n.lang==='ko'?'<em>'+ko[i]+'</em>':''}
      <button class="audio" data-action="play" aria-label="${t('jaReplay')}">${voice}</button></div>
      <div class="example"><span class="jp" lang="ja">${word[0].replace(c,'<strong>'+c+'</strong>')}</span>　
      ${word[i18n.lang==='ko'?2:1].replaceAll('-',' ')}</div></div><div class="actions">${controls}</div>`
  }
  function grid() {
    const k = viewKind
    const review = due(letters,k)
    const status = i => {
      const item = letters[key(k,i)]
      return !item ? 'jaNew' : review.includes(i) ? 'jaDue' : item.rank >= 2 ? 'jaDone' : 'jaSeen'
    }
    const counts = [...chars[k]].filter((_,i) => status(i)==='jaDone').length
    const percent = Math.round(counts/46*100)
    const tabs = names.map((name,i)=>`<button data-kind="${i}" aria-pressed="${k===i}">${t(name)}</button>`).join('')
    const cells = [...chars[k]].map((x,i)=>`<button lang="ja" title="${t(status(i))}" class="jp ${status(i)}" data-index="${i}">${x}</button>`).join('')
    const legend = ['jaDone','jaSeen','jaDue','jaNew'].map(s=>`<span><i class="${s}"></i>${t(s)}</span>`).join('')
    return `<h2>${t('jaGrid')}</h2><nav>${tabs}</nav>
      <div class="between"><b>${t('jaDone')} <strong>${counts} / 46</strong></b><small>${percent}%</small></div>
      <progress max="46" value="${counts}"></progress><div class="cells">${cells}</div>
      <div class="legend">${legend}</div><div class="actions">${button('change','jaChange','light')}
      ${review.length ? button('review','jaReview') : button('resume','jaContinue')}</div>`
  }
  function exercise() {
    const {mode,k} = task
    const listen = mode === 'jaListen'
    const title = task.word ? t('jaWords') : label(k)
    const long = current.options.some(x=>x.length>5)
    const prompt = listen ? `<button class="audio listen" data-action="play" aria-label="${t('jaReplay')}">${voice}
      <svg width="120" height="60" viewBox="0 0 120 60" stroke="currentColor" stroke-width="5" stroke-linecap="round">
      ${[12,25,42,28,52,36,18,32,22,12].map((y,i)=>`<path d="M${8+i*11} ${30-y/2}v${y}"/>`).join('')}</svg></button>`
      : `<div class="glyph jp" lang="ja">${current.prompt}</div>`
    const options = mode === 'jaType'
      ? `<form class="actions"><input aria-label="${t(mode)}" placeholder="${t('jaExample')}" autocomplete="off" maxlength="8"><button class="primary">${t('check')}</button></form>`
      : '<div class="choices">'+current.options.map(x=>`<button class="jp ${long?'long':''}" data-answer="${x}">${x}</button>`).join('')+'</div>'
    return `<div class="tag">${title}</div><h2>${t(mode)}</h2>${prompt}${options}
      <div class="result" role="status"></div>${listen ? button('switch','jaSwitch','plain') : ''}`
  }

  function draw(view) {
    panel = view
    playback.clear()
    statusLine.textContent = ''
    enable.hidden = skip.hidden = feedback.hidden = solve.hidden = el('h1').hidden = true
    refreshQuestion = fallbackMessage = null
    el('#meaning').textContent = ''
    document.body.classList.remove('correct','incorrect')
    const stats = panel==='grid' || peek != null
    learn.setAttribute('aria-pressed', !stats)
    progress.setAttribute('aria-pressed', stats)
    root.hidden = view === 'sentences'
    el('#bunny').toggleAttribute('hidden', view === 'card' || view === 'grid')
    document.body.classList.toggle('kana-mode', !root.hidden)
    root.className = view
    if (root.hidden) {
      root.replaceChildren()
      showQuestion()
      return
    }
    // Only bundled character data and catalog strings enter this markup.
    root.innerHTML = view === 'stage' ? stageView() : view === 'grid' ? grid()
      : view === 'card' ? card(peek == null ? state.k : viewKind, peek ?? state.index) : exercise()
    if (view === 'question') {
      if (first || finished) showResult()
      if (!finished) root.querySelector('input')?.focus()
    }
  }
  function resume() {
    peek = null
    if (!state) return draw('stage')
    if (state.queue.length || state.page === 'words') {
      if (state.queue.length) task = state.queue[0]
      else {
        const k = state.words % 2
        const g = Math.floor(state.words / 2) % 10
        task = { k, i: boundaries[g], mode: 'jaWord', word: sample(wordSets[k][g]) }
      }
      current = question(task,letters)
      first = finished = null
      draw('question')
    } else draw(state.page)
  }
  function showResult() {
    const result = root.querySelector('.result')
    if (finished) {
      root.querySelectorAll('form button, input, [data-answer], [data-action=switch]').forEach(b=>b.disabled=true)
      result.innerHTML = '<span></span>' + button('resume','jaContinue')
      result.firstChild.textContent = (finished === 'hit' ? t('correct')+' ' : '') + (task.word || key(task.k,task.i)) + ' · ' + (task.word ? current.answer : roman[task.i])
      if (task.word) result.firstChild.textContent += ' · ' + meanings.get(task.word)[i18n.lang === 'ko' ? 1 : 0]
      result.lastChild.focus({preventScroll:true})
    } else {
      result.innerHTML = t('jaRetry') + button('reveal','reveal','light')
      root.querySelector('input')?.select()
    }
  }
  async function check(input, reveal = false) {
    if (switching || finished || !input && !reveal) return
    const matches = value => value === current.answer || (task.mode==='jaType' && value === aliases[current.answer])
    first ||= input
    if (!reveal && !matches(input)) {
      document.body.classList.add('incorrect')
      return showResult()
    }
    const correct = matches(first)
    const {k,i,mode,word} = task
    const skill = word ? 'jaWords' : names[k]
    const result = { skill, level: 0, mode:'current', frame:'kana:'+(word || key(k,i)), format:mode,
      sentence:word || key(k,i), answer:current.answer, input:first, reason:mode, correct, solved:!reveal, time:Date.now() }
    if (await commit((s,map) => {
      if (!word) {
        const c = key(k,i)
        map[c] = grade(map[c], correct, today())
        if (!correct) {
          const index = roman.indexOf(first)
          map[c].confusedWith = index < 0 ? first : key(k,index)
        }
      }
      if (s.queue.length) s.queue.shift()
      else if (++s.words >= 4) s.page = 'sentences'
      return s
    },result)) {
      finished = reveal ? 'shown' : 'hit'
      document.body.classList.toggle('correct', !reveal)
      document.body.classList.toggle('incorrect', reveal)
      showResult()
      if (localStorage.getItem('tabbit.muted') !== '1') playback.listen(word || pronunciation(i))
    }
  }

  async function advance(change) {
    if (await commit(change)) resume()
  }
  async function action(name) {
    if (name === 'play') {
      const index = panel === 'card' ? peek ?? state.index : task.i
      playback.listen(pronunciation(index))
    } else if (name === 'start') await advance(() => initial(selected))
    else if (name === 'change') {
      peek = null
      selected = state?.stage || 0
      draw('stage')
    } else if (name === 'resume') resume()
    else if (name === 'back') { peek = null; draw('grid') }
    else if (name === 'prev') await advance(s => { s.index--; return s })
    else if (name === 'forward') await advance((s,map) => {
      const g = group(s.index)
      if (++s.index === boundaries[g+1]) {
        const indices = Array.from({length:boundaries[g+1]-boundaries[g]},(_,j)=>boundaries[g]+j)
        const extra = due(map,s.k).filter(i=>!indices.includes(i)).slice(0,2)
        s.queue = practice(s.k,indices).concat(practice(s.k,extra,true))
        if (s.index === 46) {
          s.index = 0
          if (s.k === 1) s.page = 'words'
          else s.k = 1
        }
      }
      return s
    })
    else if (name === 'review' || name === 'practice') await advance(s => {
      s ||= initial(viewKind)
      const indices = name === 'review' ? due(letters,viewKind) : [peek]
      s.queue.unshift(...practice(viewKind,indices,true))
      return s
    })
    else if (name === 'reveal') await check('',true)
    else if (name === 'switch') {
      task = {...task, mode:'jaChoose'}
      current = question(task,letters)
      draw('question')
    }
  }
  async function init() {
    root = el('#kana')
    el('#keys').hidden = true
    learn = el('#quiz')
    learn.innerHTML = '<span data-msg="jaLearn"></span>'
    progress = document.createElement('button')
    progress.dataset.msg = 'jaProgress'
    learn.after(progress)
    const change = document.createElement('button')
    change.dataset.stage = ''
    change.dataset.msg = 'jaChange'
    el('#languages hr').before(change)
    for (const b of [learn.firstChild, progress, change]) b.textContent=t(b.dataset.msg)
    change.onclick = () => {
      el('.language > button').click()
      action('change')
    }
    learn.onclick = () => { if (panel !== 'sentences') resume() }
    progress.onclick = async () => {
      await pendingSave
      await load()
      peek = null
      viewKind = panel === 'question' ? task.k : state?.k ?? 0
      draw('grid')
    }
    root.onsubmit = event => {
      event.preventDefault()
      check(root.querySelector('input').value.trim().normalize('NFKC').toLowerCase())
    }
    root.onclick = async event => {
      const b = event.target.closest('button')
      if (!b || switching || b.disabled) return
      const d = b.dataset
      if ('stageIndex' in d) {
        selected = +d.stageIndex
        root.querySelectorAll('.box').forEach((node,i)=>node.setAttribute('aria-pressed', selected===i))
      } else if ('kind' in d) {
        viewKind = +d.kind
        draw('grid')
      } else if ('index' in d) {
        if (panel === 'grid' || peek != null) {
          peek = +d.index
          draw('card')
        } else await advance(s => { s.index = +d.index; return s })
      } else if (d.answer) {
        if (d.answer !== current.answer) b.classList.add('bad')
        else b.classList.add('good')
        await check(d.answer)
      } else if (d.action) await action(d.action)
    }
    document.addEventListener('localechange', () => {
      if (panel && panel !== 'sentences') draw(panel)
    })
    selected = 0
    try {
      await load()
      // Limit automatic review to four letters per day, never interrupt a queued exercise.
      if (state && state.queue.length === 0 && state.reviewDay !== today()) {
        const review = [0,1].flatMap(k => practice(k,due(letters,k).slice(0,2),true))
        if (review.length) {
          await advance(s => ({ ...s, queue: review, reviewDay: today() }))
          return
        }
      }
      resume()
    }
    catch { draw('stage'); say(statusLine,'readError') }
  }
  return { init, busy, chars, grade, question, practice, examples, meanings, reading, wordSets, boundaries }
})()
