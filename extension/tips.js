const bc = 'https://learnenglish.britishcouncil.org/'
const sources = [
  'free-resources/grammar/english-grammar-reference/present-perfect',
  'free-resources/grammar/english-grammar-reference/verbs-followed-ing-form',
  'free-resources/grammar/a1-a2/adjectives-ending-ed-ing',
  'sites/podcasts/files/LearnEnglish-Speaking-B1-Asking-a-favour.pdf',
  'sites/podcasts/files/LearnEnglish-Speaking-B1-Agreeing-and-disagreeing.pdf'
]
const facts = [
  [1, '<b>enjoy</b> 뒤에 동사가 오면 <b>-ing</b> 형태로 써요.'],
  [0, '다녀왔으면 <b>have been to</b>, 아직 돌아오지 않았다면 <b>have gone to</b>를 써요.'],
  [0, '<b>yesterday</b>처럼 이미 끝난 시간을 말할 때는 현재완료를 쓰지 않아요.'],
  [0, '지금까지의 경험을 물어볼 때는 <b>Have you ever …?</b>를 써요.'],
  [0, '현재완료에서 <b>yet</b>은 주로 의문문과 부정문에 써요.'],
  [0, '<b>this week</b>처럼 아직 끝나지 않은 기간에는 현재완료를 쓸 수 있어요.'],
  [1, '<b>avoid</b> 뒤에 동사를 쓸 때는 <b>-ing</b>를 붙여요.'],
  [1, '부탁할 때 <b>Would you mind …?</b> 뒤에는 동명사를 써요.'],
  [1, '<b>I don’t mind waiting.</b>은 기다려도 괜찮다는 뜻이에요.'],
  [1, '<b>suggest</b> 바로 뒤에 동사가 오면 <b>-ing</b> 형태로 써요.'],
  [2, '<b>I’m bored.</b>는 내가 지루하다는 뜻이고, <b>I’m boring.</b>은 내가 남을 지루하게 한다는 뜻이에요.'],
  [2, '흥미를 느끼면 <b>interested</b>, 흥미를 불러일으키면 <b>interesting</b>을 써요.'],
  [2, '감정을 나타내는 형용사에서 <b>-ed</b>는 주로 감정 상태를, <b>-ing</b>은 그 원인을 나타내요.'],
  [3, '부탁하기 전에 <b>Have you got a minute?</b>으로 잠깐 시간이 있는지 물어보세요.'],
  [3, '부탁할 일이 있다면 <b>I need a favour.</b>로 말을 꺼내 보세요.'],
  [3, '<b>Would you be able to …?</b>로 부탁을 들어줄 수 있는지 공손하게 물어보세요.'],
  [3, '부담스러운 부탁은 <b>I’m really sorry about this, but …</b>으로 시작해 보세요.'],
  [4, '조심스럽게 반대할 때는 <b>I’m not so sure.</b>라고 해 보세요.'],
  [4, '<b>You’ve got a point.</b>는 상대의 말에 일리가 있다는 뜻이에요.'],
  [4, '<b>I’m not convinced.</b>는 아직 상대의 주장에 설득되지 않았다는 뜻이에요.'],
  [4, '오해를 피하며 다른 의견을 꺼낼 때는 <b>Don’t get me wrong, but …</b>을 써요.'],
  [4, '상대의 말에 적극 동의할 때는 <b>Yes, definitely.</b>라고 답해 보세요.']
]

let remainingTips = []
let lastTip
let tipTimer
let tipAnimation
const tipText = document.createElement('span')
document.getElementById('fact').append(tipText)

function changeTip() {
  if (!remainingTips.length) remainingTips = facts.filter(item => item !== lastTip)
  const index = Math.floor(Math.random() * remainingTips.length)
  lastTip = remainingTips.splice(index, 1)[0]
  const [source, text] = lastTip
  // Only the bundled, reviewed text contains markup.
  tipText.innerHTML = text.replace(/<\/b>(?=\S)/g, '</b> ')
  document.getElementById('source').href = bc + sources[source]
}

function rotateTip() {
  if (document.hidden) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return changeTip()
  const center = { opacity: 1, transform: 'translateX(0)' }
  tipAnimation = tipText.animate([center, { opacity: 0, transform: 'translateX(-28%)' }],
    { duration: 230, easing: 'ease-in', fill: 'forwards' })
  tipAnimation.onfinish = () => {
    changeTip()
    tipAnimation.cancel()
    tipAnimation = tipText.animate([{ opacity: 0, transform: 'translateX(28%)' }, center],
      { duration: 350, easing: 'cubic-bezier(.2,.75,.25,1)' })
  }
}

function stopLoadingTip() {
  clearInterval(tipTimer)
  if (tipAnimation) {
    tipAnimation.onfinish = null
    tipAnimation.cancel()
    tipAnimation = null
  }
  document.body.classList.remove('loading')
}

function showLoadingTip() {
  stopLoadingTip()
  changeTip()
  document.body.classList.add('loading')
  tipTimer = setInterval(rotateTip, 3000)
}
