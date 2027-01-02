const questions = [
  ['회화', "So, what's ___?", ['newly', 'new', 'newness'], 'new',
    '그래, 요즘 별일 없어?', '근황을 물을 때는 형용사 new를 써요. newly는 부사, newness는 명사예요.',
    'https://learnenglish.britishcouncil.org/free-resources/speaking/b1/keeping-conversation-going'],
  ['문법', "I've lived here ___ 2020.", ['for', 'since', 'during'], 'since',
    '나는 2020년부터 여기 살고 있어요.', '시작 시점 앞에는 since를 써요. 기간을 말할 때는 for three years처럼 for를 써요.'],
  ['어휘', 'We need to ___ a decision.', ['make', 'do', 'give'], 'make',
    '우리 결정을 내려야 해요.', '‘결정을 내리다’는 make a decision이라고 해요.'],
  ['구동사', 'Please ___ the lights. It’s too dark.', ['turn off', 'turn down', 'turn on'], 'turn on',
    '불 좀 켜 주세요. 너무 어두워요.', 'turn on은 ‘켜다’, turn off는 ‘끄다’, turn down은 ‘밝기를 낮추다’예요.'],
  ['회화', 'How ___ you been lately?', ['do', 'have', 'are'], 'have',
    '요즘 어떻게 지냈어요?', '최근까지 어떻게 지냈는지 물을 때는 현재완료형인 have you been을 써요.'],
  ['문법', 'She enjoys ___ after work.', ['swim', 'to swim', 'swimming'], 'swimming',
    '그녀는 퇴근 후에 수영하는 걸 즐겨요.', 'enjoy 뒤에 동작이 오면 동사에 -ing를 붙여요.'],
  ['표현', 'I’m ___ my way home.', ['on', 'at', 'by'], 'on',
    '나 집에 가는 중이야.', 'on my way는 ‘가는 중’이라는 뜻이에요. home 앞에는 to를 붙이지 않아요.'],
  ['문법', 'I ___ my keys yesterday.', ['lose', 'lost', 'have lost'], 'lost',
    '어제 열쇠를 잃어버렸어요.', 'yesterday처럼 끝난 과거 시점이 명확하면 단순과거를 써요. lose의 과거형은 lost예요.'],
  ['어휘', 'Could I ___ your pen for a minute?', ['borrow', 'lend', 'owe'], 'borrow',
    '펜 좀 잠깐 빌릴 수 있을까요?', '빌리는 사람은 borrow, 빌려주는 사람은 lend를 써요.']
]

const el = selector => document.querySelector(selector)
const entry = el('#entry')
const solve = el('#solve')
const skip = el('#skip')
const feedback = el('section')
const next = el('#next')
let index = -1

function savedQuestion() {
  // Only share the most recent question number across tabs.
  const last = Number(localStorage.getItem('tabbit.last') ?? -1)
  const pool = questions.map((_, i) => i).filter(i => i !== last && i !== index)
  index = last === -1 && index === -1 ? 0 : pool[Math.floor(Math.random() * pool.length)]
  localStorage.setItem('tabbit.last', String(index))
  return questions[index]
}

const statusLine = el('#status')
const enable = el('#enable')
const config = { expectedOutputs: [{ type: 'text', languages: ['en'] }] }
const responseConstraint = {
  type: 'object', required: ['sentence'],
  properties: { sentence: { type: 'string' } }
}

class QuizError extends Error {}

async function timed(milliseconds, message, run) {
  const signal = AbortSignal.timeout(milliseconds)
  try {
    return await run(signal)
  } catch (error) {
    if (signal.aborted || error.name === 'TimeoutError') throw new QuizError(message)
    throw error
  }
}

// Each frame fixes the required verb form. Nano supplies the context.
const verbs = [
  ['play', 'plays', 'playing', 'played'], ['make', 'makes', 'making', 'made'],
  ['write', 'writes', 'writing', 'written'], ['buy', 'buys', 'buying', 'bought'],
  ['cook', 'cooks', 'cooking', 'cooked'], ['visit', 'visits', 'visiting', 'visited'],
  ['watch', 'watches', 'watching', 'watched'], ['take', 'takes', 'taking', 'taken'],
  ['carry', 'carries', 'carrying', 'carried'], ['bring', 'brings', 'bringing', 'brought'],
  ['choose', 'chooses', 'choosing', 'chosen'], ['eat', 'eats', 'eating', 'eaten']
]
const frames = [
  ['She', [1, 0, 2], '현재시제에서 주어가 She이므로 동사의 3인칭 단수형을 써요.'],
  ['They often', [0, 1, 2], '현재시제에서 주어가 They이므로 동사원형을 써요.'],
  ['We should', [0, 1, 2], '조동사 should 뒤에는 동사원형을 써요.'],
  ['He wants to', [0, 1, 2], 'want to 뒤에는 동사원형을 써요.'],
  ['I am', [2, 0, 1], '현재진행형은 am 뒤에 동사의 -ing형을 써요.'],
  ['They have already', [3, 1, 2], '현재완료는 have 뒤에 과거분사를 써요.']
]
const pick = items => items[Math.floor(Math.random() * items.length)]

async function generate(model, signal) {
  const previous = localStorage.getItem('tabbit.previous')
  let failure
  for (let attempt = 0; attempt < 2; attempt++) {
    const [prefix, forms, reason] = pick(frames)
    const verbsForQuestion = pick(verbs)
    const [answer, a, b] = forms.map(i => verbsForQuestion[i])
    const start = prefix + ' ' + answer
    const raw = await model.prompt(`Write one natural beginner English sentence starting exactly with "${start} ". Add a concrete object and a vivid everyday detail. Use 7 to 12 words. Return the complete sentence in JSON. No blanks or explanations.`,
      { signal, responseConstraint })
    failure = '생성된 문장의 형식이 올바르지 않아요.'
    let data
    try { data = JSON.parse(raw) } catch { continue }
    if (typeof data?.sentence !== 'string') continue
    const full = data.sentence.trim().replace(/\s+/g, ' ')
    if (!full.startsWith(start + ' ') || full.length > 140 || !/^[A-Za-z][A-Za-z ’',-]+[.!]$/.test(full)) continue
    const tail = full.slice(start.length)
    if (tail.trim().split(' ').length < 2) continue
    const sentence = prefix + ' ___' + tail
    if (sentence === previous) {
      failure = '직전과 같은 문장이 생성됐어요.'
      continue
    }
    const options = [a, b]
    options.splice(Math.floor(Math.random() * 3), 0, answer)
    const meaning = await translateQuiz(full)
    return ['Gemini Nano · 문법', sentence, options, answer, meaning, reason]
  }
  throw new QuizError(failure)
}

async function translateQuiz(sentence) {
  const pair = { sourceLanguage: 'en', targetLanguage: 'ko' }
  let translator
  try {
    if (globalThis.Translator && await Translator.availability(pair) === 'available') {
      const signal = AbortSignal.timeout(5000)
      translator = await Translator.create({ ...pair, signal })
      return await translator.translate(sentence, { signal })
    }
  } catch {
    // Keep the English quiz usable without a local translation model.
  } finally {
    translator?.destroy()
  }
  return ''
}

function notice(message, action) {
  statusLine.textContent = message + ' 기본 문제를 표시해요.'
  enable.hidden = !action
  if (!action) return
  enable.textContent = action === 'download' ? 'Gemini Nano 다운로드' : '다시 시도'
  enable.onclick = () => showQuestion(action === 'download')
}

// One shared slot. A reader waits for an active writer, even across tabs.
const slot = 'tabbit.next.v1'

function prefetchQuestion() {
  if (!globalThis.LanguageModel?.availability) return
  navigator.locks.request(slot, { ifAvailable: true }, async lock => {
    if (!lock || localStorage.getItem(slot)) return
    if (await LanguageModel.availability(config) !== 'available') return
    const question = await timed(25000, '문제 생성 시간이 25초를 넘겼어요.', async signal => {
      const model = await LanguageModel.create({ ...config, signal })
      try {
        return await generate(model, signal)
      } finally {
        model.destroy()
      }
    })
    localStorage.setItem(slot, JSON.stringify(question))
  }).catch(() => {
    // Leave feedback visible. The next foreground request handles errors and retries.
  })
}

function takeQuestion() {
  return navigator.locks.request(slot, () => {
    const raw = localStorage.getItem(slot)
    if (!raw) return
    localStorage.removeItem(slot)
    let q
    try { q = JSON.parse(raw) } catch { return }
    if (Array.isArray(q) && q.length === 6 && [0, 1, 3, 4, 5].every(i => typeof q[i] === 'string') &&
        q[1].split('___').length === 2 && q[1] !== localStorage.getItem('tabbit.previous') &&
        Array.isArray(q[2]) && q[2].length === 3 && new Set(q[2]).size === 3 &&
        q[2].every(word => typeof word === 'string') && q[2].includes(q[3])) return q
  })
}

async function showQuestion(download = false) {
  playback.clear()
  feedback.hidden = enable.hidden = el('h1').hidden = true
  solve.hidden = skip.disabled = true
  document.body.classList.remove('correct', 'incorrect')
  el('#meaning').textContent = ''
  statusLine.textContent = download ? 'Gemini Nano 다운로드 중…' : 'Gemini Nano로 문제를 만드는 중…'
  // Avoid flashing the skeleton when a prefetched question is ready.
  const loadingTimer = download ? null : setTimeout(showLoadingTip, 120)
  let question
  try {
    question = (!download && await takeQuestion()) || await requestQuestion(download, loadingTimer)
  } finally {
    clearTimeout(loadingTimer)
    document.body.classList.remove('loading')
  }
  if (question) {
    localStorage.setItem('tabbit.previous', question[1])
    statusLine.textContent = ''
  }
  renderQuestion(question || savedQuestion())
}

async function requestQuestion(download, loadingTimer) {
  let model
  let phase = 'check'
  try {
    const state = !globalThis.LanguageModel?.availability ? 'unsupported'
      : download ? 'downloadable'
      : await LanguageModel.availability(config)
    if (state === 'unsupported') {
      notice('이 브라우저는 Gemini Nano API를 지원하지 않아요.')
    } else if (state === 'unavailable') {
      notice('현재 환경에서 Gemini Nano를 사용할 수 없어요. 기기 사양과 브라우저 설정을 확인해 주세요.')
    } else if (state === 'downloadable' && !download) {
      notice('새 문제를 만들려면 Gemini Nano를 다운로드해 주세요.', 'download')
    } else {
      if (state === 'downloading' || download) {
        phase = 'download'
        clearTimeout(loadingTimer)
        document.body.classList.remove('loading')
        statusLine.textContent = 'Gemini Nano 다운로드 중…'
        model = await timed(300000, 'Gemini Nano 다운로드가 5분을 넘겼어요.',
          signal => LanguageModel.create({ ...config, signal }))
      }
      phase = 'session'
      if (download || state === 'downloading') showLoadingTip()
      statusLine.textContent = 'Gemini Nano로 문제를 만드는 중…'
      return await timed(25000, '문제 생성 시간이 25초를 넘겼어요.', async signal => {
        model ??= await LanguageModel.create({ ...config, signal })
        phase = 'generate'
        return generate(model, signal)
      })
    }
  } catch (error) {
    const reasons = {
      check: 'Gemini Nano 사용 가능 여부를 확인하지 못했어요.',
      download: 'Gemini Nano 다운로드를 완료하지 못했어요. 네트워크와 저장 공간을 확인해 주세요.',
      session: 'Gemini Nano를 시작하지 못했어요.',
      generate: 'Gemini Nano가 문제를 생성하는 중 오류가 발생했어요.'
    }
    if (error.name === 'NotSupportedError') {
      notice('현재 환경에서 Gemini Nano를 사용할 수 없어요.')
    } else {
      notice(error instanceof QuizError ? error.message : reasons[phase],
        phase === 'download' ? 'download' : 'retry')
    }
  } finally {
    model?.destroy()
  }
}

function renderQuestion(question) {
  el('h1').hidden = false
  const [type, sentence, options, answer, meaning, reason, source] = question
  const [start, end] = sentence.split('___')
  el('#meaning').textContent = meaning === '빈칸에 들어갈 단어를 고르세요.' ? '' : meaning
  el('#type').textContent = 'Tabbit · ' + type
  if (source) {
    const link = document.createElement('a')
    link.href = source
    link.target = '_blank'
    link.rel = 'noopener'
    link.textContent = 'British Council · 원문 보기 ↗'
    el('#type').replaceChildren(link)
  }
  el('#start').textContent = start
  el('#end').textContent = end
  const verb = verbs.find(row => options.every(value => row.includes(value)))
  const clue = el('#clue')
  clue.replaceChildren()
  if (verb) {
    const base = document.createElement('b')
    base.textContent = verb[0]
    clue.append(base, '의 알맞은 형태를 써 보세요.')
  } else {
    clue.textContent = type + ' · ' + (answer.includes(' ') ? '두 단어' : '한 단어')
  }
  const hint = el('#hint')
  const notice = el('#notice')
  hint.disabled = skip.disabled = solve.hidden = entry.readOnly = false
  entry.value = ''
  entry.removeAttribute('aria-invalid')
  entry.style.setProperty('--width', Math.max(3.35, answer.length * 0.58 + 0.5) + 'em')
  notice.replaceChildren()
  el('#check').firstChild.nodeValue = '정답 확인 '
  hint.onclick = () => {
    const masked = answer.split(' ').map(w => w[0] + '＿'.repeat(w.length - 1))
    clue.textContent = '힌트 · ' + masked.join(' ') + ' (' + answer.replaceAll(' ', '').length + '글자)'
    hint.disabled = true
    entry.focus()
  }
  entry.oninput = () => {
    entry.removeAttribute('aria-invalid')
    document.body.classList.remove('incorrect')
    notice.replaceChildren()
  }
  function finish(correct) {
    solve.hidden = skip.hidden = true
    feedback.hidden = false
    document.body.classList.remove('incorrect')
    document.body.classList.toggle('correct', correct)
    entry.removeAttribute('aria-invalid')
    entry.value = answer
    entry.readOnly = true
    el('strong').textContent = correct ? '정답이에요!' : '정답은 ‘' + answer + '’입니다.'
    el('#reason').textContent = reason
    prefetchQuestion()
    playback.read(start + answer + end)
    next.focus({ preventScroll: true })
  }
  solve.onsubmit = event => {
    event.preventDefault()
    if (solve.hidden) return
    const value = entry.value.trim().replace(/\s+/g, ' ').toLowerCase()
    if (value === answer.toLowerCase()) return finish(true)
    entry.focus()
    if (!value) {
      notice.textContent = '먼저 답을 입력해 주세요.'
      return
    }
    document.body.classList.add('incorrect')
    entry.setAttribute('aria-invalid', 'true')
    entry.select()
    const reveal = document.createElement('button')
    reveal.id = 'reveal'
    reveal.type = 'button'
    reveal.textContent = '정답 보기'
    reveal.onclick = () => finish(false)
    notice.replaceChildren('아쉬워요. 다시 써 볼까요?', reveal)
    el('#check').firstChild.nodeValue = '다시 확인 '
  }
  skip.hidden = false
  entry.focus({ preventScroll: true })
}

next.onclick = skip.onclick = () => showQuestion()
document.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.isComposing || el('#help')?.open) return
  if (event.repeat) event.preventDefault()
  else if (!feedback.hidden && !event.target.closest('button, a')) next.click()
})
showQuestion()
