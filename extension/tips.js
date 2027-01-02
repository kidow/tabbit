const bc = 'https://learnenglish.britishcouncil.org/'
const sources = [
  'free-resources/grammar/english-grammar-reference/present-perfect',
  'free-resources/grammar/english-grammar-reference/verbs-followed-ing-form',
  'free-resources/grammar/a1-a2/adjectives-ending-ed-ing',
  'sites/podcasts/files/LearnEnglish-Speaking-B1-Asking-a-favour.pdf',
  'sites/podcasts/files/LearnEnglish-Speaking-B1-Agreeing-and-disagreeing.pdf'
]
const facts = [
  [1, 'tip0'],
  [0, 'tip1'],
  [0, 'tip2'],
  [0, 'tip3'],
  [0, 'tip4'],
  [0, 'tip5'],
  [1, 'tip6'],
  [1, 'tip7'],
  [1, 'tip8'],
  [1, 'tip9'],
  [2, 'tip10'],
  [2, 'tip11'],
  [2, 'tip12'],
  [3, 'tip13'],
  [3, 'tip14'],
  [3, 'tip15'],
  [3, 'tip16'],
  [4, 'tip17'],
  [4, 'tip18'],
  [4, 'tip19'],
  [4, 'tip20'],
  [4, 'tip21']
]

const lessonTips = ['ko', 'ja', 'es', 'de','fr'].includes(i18n.study)
  ? Array.from({ length: ['es','de','fr'].includes(i18n.study) ? 12 : 6 }, (_, i) => [null, i18n.study + 'Tip' + i])
  : facts
let remainingTips = []
let lastTip
let tipTimer
let tipAnimation
const tipText = document.createElement('span')
document.getElementById('fact').append(tipText)

function changeTip() {
  if (!remainingTips.length) remainingTips = lessonTips.filter(item => item !== lastTip)
  const index = Math.floor(Math.random() * remainingTips.length)
  lastTip = remainingTips.splice(index, 1)[0]
  const [source, text] = lastTip
  // Only the bundled, reviewed text contains markup.
  tipText.innerHTML = t(text)
  if (source !== null) document.getElementById('source').href = bc + sources[source]
}

document.addEventListener('localechange', () => {
  if (lastTip) tipText.innerHTML = t(lastTip[1])
})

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
