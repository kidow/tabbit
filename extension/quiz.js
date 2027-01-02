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
const choices = el('#choices')
const feedback = el('section')
const next = el('#next')
let index = -1

function showQuestion() {
  playback.clear()
  // Only share the most recent question number across tabs.
  const last = Number(localStorage.getItem('tabbit.last') ?? -1)
  const pool = questions.map((_, i) => i).filter(i => i !== last && i !== index)
  index = last === -1 && index === -1 ? 0 : pool[Math.floor(Math.random() * pool.length)]
  localStorage.setItem('tabbit.last', String(index))
  const [type, sentence, options, answer, meaning, reason, source] = questions[index]
  const [start, end] = sentence.split('___')
  el('#meaning').textContent = meaning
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
  el('#gap').textContent = ''
  el('#gap').setAttribute('aria-label', 'blank')
  feedback.hidden = true
  choices.replaceChildren()
  options.forEach((option, i) => {
    const button = document.createElement('button')
    button.textContent = option
    button.setAttribute('aria-keyshortcuts', String(i + 1))
    button.onclick = () => {
      const correct = option === answer
      for (const [j, item] of Array.from(choices.children).entries()) {
        item.disabled = true
        if (options[j] === answer) item.className = 'good'
      }
      if (!correct) button.className = 'bad'
      el('#gap').removeAttribute('aria-label')
      el('#gap').textContent = answer
      el('strong').textContent = correct ? '정답이에요!' : '아쉬워요. 정답은 ‘' + answer + '’예요.'
      el('#reason').textContent = reason
      feedback.hidden = false
      playback.read(start + answer + end)
      next.focus({ preventScroll: true })
    }
    choices.append(button)
  })
}

next.onclick = () => {
  showQuestion()
  el('h1').focus()
}
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.repeat && event.key === 'Enter') event.preventDefault()
  if (event.repeat) return
  if (feedback.hidden && /^[123]$/.test(event.key)) choices.children[event.key - 1].click()
  if (!feedback.hidden && event.key === 'Enter' && !event.target.closest('.replay, a')) {
    event.preventDefault()
    next.click()
  }
})
showQuestion()
