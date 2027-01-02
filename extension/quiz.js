const questions = [
  ['conversation', "So, what's ___?", ['newly', 'new', 'newness'], 'new',
    '그래, 요즘 별일 없어?', 'basicReason0',
    'https://learnenglish.britishcouncil.org/free-resources/speaking/b1/keeping-conversation-going'],
  ['grammar', "I've lived here ___ 2020.", ['for', 'since', 'during'], 'since',
    '나는 2020년부터 여기 살고 있어요.', 'basicReason1'],
  ['vocabulary', 'We need to ___ a decision.', ['make', 'do', 'give'], 'make',
    '우리 결정을 내려야 해요.', 'basicReason2'],
  ['phrasal', 'Please ___ the lights. It’s too dark.', ['turn off', 'turn down', 'turn on'], 'turn on',
    '불 좀 켜 주세요. 너무 어두워요.', 'basicReason3'],
  ['conversation', 'How ___ you been lately?', ['do', 'have', 'are'], 'have',
    '요즘 어떻게 지냈어요?', 'basicReason4'],
  ['grammar', 'She enjoys ___ after work.', ['swim', 'to swim', 'swimming'], 'swimming',
    '그녀는 퇴근 후에 수영하는 걸 즐겨요.', 'basicReason5'],
  ['expression', 'I’m ___ my way home.', ['on', 'at', 'by'], 'on',
    '나 집에 가는 중이야.', 'basicReason6'],
  ['grammar', 'I ___ my keys yesterday.', ['lose', 'lost', 'have lost'], 'lost',
    '어제 열쇠를 잃어버렸어요.', 'basicReason7'],
  ['vocabulary', 'Could I ___ your pen for a minute?', ['borrow', 'lend', 'owe'], 'borrow',
    '펜 좀 잠깐 빌릴 수 있을까요?', 'basicReason8']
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
    ['vocabulary', 1], ['preposition', 2], ['vocabulary', 2], ['vocabulary', 1], ['tense', 2],
    ['vocabulary', 1], ['preposition', 1], ['tense', 1], ['vocabulary', 1]
  ][index]
  return [...questions[index].slice(0, 6), questions[index][6], { skill, level, mode: 'basic' }]
}

const statusLine = el('#status')
const enable = el('#enable')
const studyingKorean = i18n.study === 'ko'
const studyingJapanese = i18n.study === 'ja'
const asianCourse = studyingJapanese ? japaneseCourse : studyingKorean ? koreanCourse : null
const config = ['es','de'].includes(i18n.study) ? { expectedOutputs: [{ type: 'text', languages: [i18n.study] }] }
  : studyingJapanese ? { expectedOutputs: [{ type: 'text', languages: ['ja'] }] }
  : studyingKorean ? { expectedInputs: [{ type: 'text' }], expectedOutputs: [{ type: 'text' }] } : { expectedOutputs: [{ type: 'text', languages: ['en'] }] }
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
    failure = 'format'
    let data
    try { data = JSON.parse(raw) } catch { continue }
    if (typeof data?.sentence !== 'string') continue
    const full = data.sentence.trim().replace(/\s+/g, ' ')
    if (!full.startsWith(start + ' ') || full.length > 185 || !/^[A-Za-z][A-Za-z ’',;:–—-]+[.!?]$/.test(full)) continue
    const tail = full.slice(start.length)
    if (tail.trim().split(' ').length < 2 || full.split(' ').length > max + 4) continue
    const sentence = blank + tail
    if (sentence === previous || recent.some(q => q.sentence === sentence)) {
      failure = 'duplicate'
      continue
    }
    const meaning = i18n.lang === 'ko' ? await translateQuiz(full) : null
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
  fallbackMessage = message
  statusLine.textContent = t('fallback', { message: t(message) })
  enable.hidden = !action
  if (!action) return
  say(enable, action === 'download' ? 'download' : 'retry')
  enable.onclick = () => showQuestion(action === 'download')
}

// Discard any unused question left by older versions.
localStorage.removeItem('tabbit.next.v1')

let fallbackMessage, refreshQuestion
document.addEventListener('localechange', () => {
  if (fallbackMessage) statusLine.textContent = t('fallback', { message: t(fallbackMessage) })
  refreshQuestion?.()
})

async function showQuestion(download = false) {
  if (studyingJapanese) kana.busy(true)
  fallbackMessage = refreshQuestion = null
  playback.clear()
  feedback.hidden = enable.hidden = el('h1').hidden = true
  solve.hidden = skip.disabled = true
  document.body.classList.remove('correct', 'incorrect')
  el('#meaning').textContent = ''
  say(statusLine, download ? 'downloading' : 'generating')
  if (!download) showLoadingTip()
  let question
  try {
    if (asianCourse) {
      await pendingSave
      const data = await learning.read().catch(() => learning.empty())
      const plan = asianCourse.select(data)
      if (plan.skill !== 'hangul') {
        question = await requestQuestion(download, plan, data.history.slice(0, 12))
      }
      if (!question) {
        question = asianCourse.build(plan)
        if (plan.skill === 'hangul') statusLine.textContent = ''
        else question[7].mode = 'basic'
      } else statusLine.textContent = ''
      localStorage.setItem(asianCourse.previousKey, question[7].frame)
    } else question = await requestQuestion(download)
  } finally {
    if (studyingJapanese) kana.busy(false)
    stopLoadingTip()
  }
  if (question && !asianCourse) {
    localStorage.setItem('tabbit.previous', question[1])
    statusLine.textContent = ''
  }
  question ||= savedQuestion()
  await pendingSave
  const data = await learning.read().catch(() => learning.empty())
  const meta = question[7]
  meta.format = learning.questionFormat(data, meta.skill)
  if (studyingJapanese && question[3].length === 1 && meta.format === 'guided') meta.format = 'choice'
  renderQuestion(question)
}

async function requestQuestion(download, plan, recent) {
  let model
  let phase = 'check'
  try {
    const state = !globalThis.LanguageModel?.availability ? 'unsupported'
      : download ? 'downloadable'
      : await LanguageModel.availability(config)
    if (state === 'unsupported') {
      notice('unsupported')
    } else if (state === 'unavailable') {
      notice('unavailable')
    } else if (state === 'downloadable' && !download) {
      notice('needModel', 'download')
    } else {
      if (state === 'downloading' || download) {
        phase = 'download'
        stopLoadingTip()
        say(statusLine, 'downloading')
        model = await timed(300000, 'downloadTimeout',
          signal => LanguageModel.create({ ...config, signal }))
      }
      phase = 'session'
      if (download || state === 'downloading') showLoadingTip()
      say(statusLine, 'generating')
      return await timed(25000, 'quizTimeout', async signal => {
        model ??= await LanguageModel.create({ ...config, signal })
        phase = 'generate'
        return asianCourse ? asianCourse.generate(model, signal, plan, recent) : generate(model, signal)
      })
    }
  } catch (error) {
    const reasons = {
      check: 'checkModel',
      download: 'downloadError',
      session: 'startError',
      generate: 'generateError'
    }
    if (error.name === 'NotSupportedError') {
      notice('notAvailable')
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
  const [type, sentence, options, answer, meaning, reason, source, meta] = question
  let firstInput = ''
  const choice = meta.format === 'choice'
  const guided = meta.format === 'guided'
  const choices = el('#choices')
  choices.replaceChildren()
  choices.hidden = !choice
  el('#actions').hidden = choice
  const mask = studyingJapanese ? (answer.length === 1 ? '＿' : answer[0] + '＿'.repeat(answer.length - 1))
    : studyingKorean ? koreanCourse.initials(answer) : answer.split(' ').map(w => w[0] + '＿'.repeat(w.length - 1)).join(' ')
  const [start, end] = sentence.split('___')
  let translation = meaning
  el('#type').hidden = !source
  if (source) {
    const link = document.createElement('a')
    link.href = source
    link.target = '_blank'
    link.rel = 'noopener'
    say(link, 'source')
    el('#type').replaceChildren(link)
  }
  el('#start').textContent = start
  el('#end').textContent = end
  const clue = el('#clue')
  clue.hidden = choice || !!asianCourse
  const hint = el('#hint')
  const notice = el('#notice')
  hint.hidden = guided && answer.length <= 2
  hint.disabled = skip.disabled = solve.hidden = entry.readOnly = false
  const tiles = el('#tiles')
  tiles.replaceChildren()
  tiles.hidden = true
  entry.value = ''
  entry.readOnly = choice
  entry.disabled = choice
  entry.placeholder = guided ? mask.replaceAll('＿', '·') : ''
  if (asianCourse && !choice) {
    koreanCourse.tiles(tiles, entry, options)
    hint.hidden = guided || (studyingJapanese && answer.length === 1)
  }
  if (choice) {
    for (const word of curriculum.choices(answer, options)) {
      const button = document.createElement('button')
      button.type = 'button'
      button.lang = i18n.study
      button.textContent = word
      button.onclick = () => {
        entry.value = word
        solve.requestSubmit()
        if (!solve.hidden) {
          button.disabled = true
          choices.querySelector('button:enabled')?.focus({ preventScroll: true })
        }
      }
      choices.append(button)
    }
  }
  entry.removeAttribute('aria-invalid')
  entry.style.setProperty('--width', (asianCourse ? answer.length + 0.55 : Math.max(3.35, answer.length * 0.58 + 0.5)) + 'em')
  notice.replaceChildren()
  say(el('#checkText'), 'check')
  refreshQuestion = async () => {
    if (asianCourse) {
      el('#meaning').textContent = t(meta.cue)
      if (!hint.disabled) clue.textContent = ''
      return
    }
    if (!hint.disabled) {
      const topic = meta.clue
      const label = topic ? t(topic.topic) : t(type)
      clue.textContent = choice ? t('chooseWord', { topic: label })
        : topic?.verb ? t('form', { topic: label })
        : topic ? t(guided ? 'letters' : 'wordLength', { topic: label, first: answer[0], count: answer.length })
        : label + ' · ' + t(answer.includes(' ') ? 'two' : 'one')
      if (meta.base && !choice) {
        const base = document.createElement('b')
        base.textContent = meta.base
        clue.prepend(base, ' · ')
      }
    }
    el('#meaning').textContent = i18n.lang === 'ko' ? translation || '' : ''
    if (translation === null && i18n.lang === 'ko') {
      const current = refreshQuestion
      translation = ''
      translation = await translateQuiz(start + answer + end)
      if (refreshQuestion === current && i18n.lang === 'ko') el('#meaning').textContent = translation
    }
  }
  refreshQuestion()
  hint.onclick = () => {
    if (asianCourse) {
      clue.hidden = false
      clue.textContent = mask
    } else say(clue, 'masked', { mask: guided ? answer.slice(0, 2) + '＿'.repeat(Math.max(0, answer.length - 2)) : mask, count: answer.replaceAll(' ', '').length })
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
      format: meta.format, hintUsed: hint.disabled,
      sentence, answer, reason, input: firstInput, correct: firstInput.toLowerCase() === answer.toLowerCase(),
      solved: correct, time: Date.now()
    }).catch(() => { say(statusLine, 'saveError') })
    solve.hidden = skip.hidden = true
    feedback.hidden = false
    document.body.classList.remove('incorrect')
    document.body.classList.toggle('correct', correct)
    entry.removeAttribute('aria-invalid')
    entry.value = answer
    entry.readOnly = true
    say(el('#result strong'), correct ? 'correct' : 'solution', { answer })
    say(el('#reason'), reason)
    playback.read(meta.skill === 'hangul' ? answer : start + answer + end)
    next.focus({ preventScroll: true })
  }
  solve.onsubmit = event => {
    event.preventDefault()
    if (solve.hidden) return
    const input = entry.value.normalize(studyingJapanese ? 'NFKC' : 'NFC').trim().replace(/\s+/g, ' ')
    if (input && !firstInput) firstInput = input
    const value = input.toLowerCase()
    if (value === answer.toLowerCase()) return finish(true)
    if (!choice) entry.focus()
    if (!value) {
      say(notice, 'typeFirst')
      return
    }
    document.body.classList.add('incorrect')
    entry.setAttribute('aria-invalid', 'true')
    if (!choice) entry.select()
    const reveal = document.createElement('button')
    reveal.id = 'reveal'
    reveal.type = 'button'
    say(reveal, 'reveal')
    reveal.onclick = () => finish(false)
    const message = document.createElement('span')
    say(message, choice ? 'wrongChoice' : 'wrong')
    notice.replaceChildren(message, reveal)
    say(el('#checkText'), 'again')
  }
  skip.hidden = false
  focusPending = true
  requestAnimationFrame(focusQuestion)
}

let focusPending = false
function focusQuestion() {
  if (!focusPending || document.hidden || solve.hidden || el('dialog[open]')) return
  const target = entry.readOnly ? el('#choices button:enabled') : entry
  target?.focus({ preventScroll: true })
  if (document.hasFocus() && document.activeElement === target) focusPending = false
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
document.addEventListener('DOMContentLoaded', async () => {
  await i18n.init()
  if (i18n.study === 'de') await createCourseView(german).init()
  else if (i18n.study === 'es') await createCourseView(spanish).init()
  else if (studyingJapanese) await kana.init()
  else if (i18n.study) showQuestion()
})
