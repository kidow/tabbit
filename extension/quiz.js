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
  const [skill, level] = [
    ['어휘', 1], ['전치사', 2], ['어휘', 2], ['어휘', 1], ['시제', 2],
    ['어휘', 1], ['전치사', 1], ['시제', 1], ['어휘', 1]
  ][index]
  return [...questions[index].slice(0, 6), questions[index][6], { skill, level, mode: '기본' }]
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

let pendingSave = Promise.resolve()

async function generate(model, signal) {
  await pendingSave
  const data = await learning.read().catch(() => learning.empty())
  const plan = learning.plan(data)
  const previous = localStorage.getItem('tabbit.previous')
  const recent = data.history.slice(0, 15)
  const [min, max, context] = [
    [6, 9, 'very simple everyday words'], [7, 12, 'everyday activities'],
    [9, 14, 'a specific personal experience'], [11, 17, 'a clear cause or consequence'],
    [13, 18, 'a nuanced professional situation'], [15, 21, 'a precise, idiomatic academic or professional context']
  ][plan.level]
  const avoid = recent.map(q => q.answer)
  let failure
  for (let attempt = 0; attempt < 2; attempt++) {
    const { start, blank, answer, reason, clue, base, frame } = curriculum.frame(plan, avoid)
    avoid.unshift(answer)
    const length = attempt ? 'about ' + min : min + ' to ' + max
    const raw = await model.prompt(`Write one natural CEFR ${learning.levels[plan.level]} English sentence starting exactly with "${start} ". Use ${context}. Use ${length} words. Return the complete sentence in JSON. No blanks or explanations.`,
      { signal, responseConstraint })
    failure = '생성된 문장의 형식이 올바르지 않아요.'
    let data
    try { data = JSON.parse(raw) } catch { continue }
    if (typeof data?.sentence !== 'string') continue
    const full = data.sentence.trim().replace(/\s+/g, ' ')
    if (!full.startsWith(start + ' ') || full.length > 185 || !/^[A-Za-z][A-Za-z ’',;:–—-]+[.!?]$/.test(full)) continue
    const tail = full.slice(start.length)
    if (tail.trim().split(' ').length < 2 || full.split(' ').length > max + 4) continue
    const sentence = blank + tail
    if (sentence === previous || recent.some(q => q.sentence === sentence)) {
      failure = '최근에 푼 문장이 다시 생성됐어요.'
      continue
    }
    const meaning = await translateQuiz(full)
    return [plan.skill, sentence, null, answer, meaning, reason, null, { ...plan, frame, clue, base }]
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

// Discard any unused question left by older versions.
localStorage.removeItem('tabbit.next.v1')

async function showQuestion(download = false) {
  playback.clear()
  feedback.hidden = enable.hidden = el('h1').hidden = true
  solve.hidden = skip.disabled = true
  document.body.classList.remove('correct', 'incorrect')
  el('#meaning').textContent = ''
  statusLine.textContent = download ? 'Gemini Nano 다운로드 중…' : 'Gemini Nano로 문제를 만드는 중…'
  if (!download) showLoadingTip()
  let question
  try {
    question = await requestQuestion(download)
  } finally {
    document.body.classList.remove('loading')
  }
  if (question) {
    localStorage.setItem('tabbit.previous', question[1])
    statusLine.textContent = ''
  }
  renderQuestion(question || savedQuestion())
}

async function requestQuestion(download) {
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
  const [type, sentence, , answer, meaning, reason, source, meta] = question
  let firstInput = ''
  const [start, end] = sentence.split('___')
  el('#meaning').textContent = meaning === '빈칸에 들어갈 단어를 고르세요.' ? '' : meaning
  el('#type').hidden = !source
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
  const clue = el('#clue')
  clue.textContent = meta.clue || type + ' · ' + (answer.includes(' ') ? '두 단어' : '한 단어')
  if (meta.base) {
    const base = document.createElement('b')
    base.textContent = meta.base
    clue.prepend(base, ' · ')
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
    if (solve.hidden) return
    pendingSave = learning.save({
      skill: meta.skill, level: meta.level, mode: meta.mode, frame: meta.frame,
      sentence, answer, reason, input: firstInput, correct: firstInput.toLowerCase() === answer.toLowerCase(),
      solved: correct, time: Date.now()
    }).catch(() => { statusLine.textContent = '풀이 기록을 저장하지 못했어요.' })
    solve.hidden = skip.hidden = true
    feedback.hidden = false
    document.body.classList.remove('incorrect')
    document.body.classList.toggle('correct', correct)
    entry.removeAttribute('aria-invalid')
    entry.value = answer
    entry.readOnly = true
    el('strong').textContent = correct ? '정답이에요!' : '정답은 ‘' + answer + '’입니다.'
    el('#reason').textContent = reason
    playback.read(start + answer + end)
    next.focus({ preventScroll: true })
  }
  solve.onsubmit = event => {
    event.preventDefault()
    if (solve.hidden) return
    const input = entry.value.trim().replace(/\s+/g, ' ')
    if (input && !firstInput) firstInput = input
    const value = input.toLowerCase()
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
  focusPending = true
  requestAnimationFrame(focusQuestion)
}

let focusPending = false
function focusQuestion() {
  if (!focusPending || document.hidden || solve.hidden || entry.readOnly || el('dialog[open]')) return
  entry.focus({ preventScroll: true })
  if (document.hasFocus() && document.activeElement === entry) focusPending = false
}

window.addEventListener('focus', focusQuestion)
document.addEventListener('visibilitychange', focusQuestion)
document.addEventListener('close', focusQuestion, true)

next.onclick = skip.onclick = () => showQuestion()
document.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.isComposing || el('dialog[open]')) return
  if (event.repeat) event.preventDefault()
  else if (!feedback.hidden && !event.target.closest('button, a')) next.click()
})
showQuestion()
