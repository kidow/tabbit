const prompts = [
  ['school', 'She goes to school every day.'],
  ['movie', 'I watched a movie with my friend yesterday.'],
  ['home', 'I’m on my way home.'],
  ['pen', 'Could I borrow your pen for a minute?'],
  ['residence', 'I’ve lived here since 2020.'],
  ['lights', 'Could you turn on the lights?']
]
const $ = selector => document.querySelector(selector)
const record = $('#record')
const skip = $('#skip')
const statusLine = $('[role=status]')
const options = {
  expectedInputs: [{ type: 'audio', languages: ['en'] }, { type: 'text', languages: ['en'] }],
  expectedOutputs: [{ type: 'text', languages: ['en'] }]
}
let index = 0
let recorder, stream, timer, model, pending

function showPrompt() {
  playback.clear()
  say($('h1'), prompts[index][0])
  $('section').hidden = true
  $('#example').textContent = prompts[index][1]
}

async function check() {
  showPrompt()
  record.disabled = true
  try {
    if (!globalThis.LanguageModel || !navigator.mediaDevices?.getUserMedia ||
        await LanguageModel.availability(options) === 'unavailable') {
      say(statusLine, 'audioUnavailable')
      return
    }
    record.disabled = false
    say(statusLine, 'startSpeaking')
  } catch {
    say(statusLine, 'audioCheck')
  }
}

let meterContext, frame
const canvas = $('canvas')
function drawInput() {
  meterContext = new AudioContext()
  const analyser = meterContext.createAnalyser()
  meterContext.createMediaStreamSource(stream).connect(analyser)
  const data = new Uint8Array(analyser.fftSize)
  const bars = Array(27).fill(0)
  const pen = canvas.getContext('2d')
  const waveform = getComputedStyle(canvas).getPropertyValue('--waveform').trim()
  canvas.hidden = false
  let last = 0
  function draw(time) {
    frame = requestAnimationFrame(draw)
    if (time - last < 50) return
    last = time
    analyser.getByteTimeDomainData(data)
    const peak = data.reduce((m, v) => Math.max(m, Math.abs(v - 128)), 0)
    bars.shift()
    bars.push(Math.min(80, peak * 2))
    pen.clearRect(0, 0, 400, 88)
    pen.fillStyle = waveform
    bars.forEach((value, i) => pen.fillRect(14 + i * 14, 41 - value / 2, 8, 6 + value))
  }
  frame = requestAnimationFrame(draw)
}

function showCorrection(heard, suggestion) {
  const before = heard.split(/\s+/)
  const after = suggestion.split(/\s+/)
  const line = $('#heard')
  line.replaceChildren()
  const lengths = Array.from({ length: before.length + 1 }, () => new Uint16Array(after.length + 1))
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      lengths[i][j] = before[i] === after[j] ? 1 + lengths[i + 1][j + 1] :
        Math.max(lengths[i + 1][j], lengths[i][j + 1])
    }
  }
  let i = 0, j = 0
  while (i < before.length || j < after.length) {
    if (before[i] === after[j]) {
      line.append(before[i++] + ' ')
      j++
    } else {
      const remove = j === after.length || (i < before.length && lengths[i+1][j] >= lengths[i][j+1])
      const mark = document.createElement(remove ? 'del' : 'ins')
      mark.textContent = remove ? before[i++] : after[j++]
      line.append(mark, ' ')
    }
  }
  say($('#suggestion'), heard === suggestion ? 'unchanged' : 'change')
}

function releaseMic() {
  cancelAnimationFrame(frame)
  canvas.hidden = true
  meterContext?.close()
  meterContext = null
  clearTimeout(timer)
  stream?.getTracks().forEach(track => track.stop())
  stream = null
  record.classList.remove('recording')
  record.querySelector('use').setAttribute('href', '#mic')
}

function reset(message) {
  releaseMic()
  model?.destroy()
  model = null
  skip.disabled = record.disabled = false
  say(record.querySelector('span'), 'repeat')
  say(statusLine, message)
}

async function analyze(blob) {
  record.disabled = true
  say(record.querySelector('span'), 'analyzing')
  say(statusLine, 'checkingSpeech')
  const context = new AudioContext({ sampleRate: 16000 })
  try {
    const audio = await context.decodeAudioData(await blob.arrayBuffer())
    if (audio.duration < 0.4 || !audio.getChannelData(0).some(x => Math.abs(x) > 0.01)) {
      reset('quiet')
      return
    }
    const signal = AbortSignal.timeout(45000)
    const heard = (await model.prompt([{ role: 'user', content: [
      { type: 'text', value: 'Verbatim transcription of English learner audio. Preserve every grammatical mistake, including missing verb endings. Do not fix grammar. Return only the exact words spoken, or [unclear] for unintelligible audio.' },
      { type: 'audio', value: audio }
    ] }], { signal })).trim()
    if (!heard || heard.includes('[unclear]')) {
      reset('notHeard')
      return
    }
    $('#heard').textContent = heard
    say($('#suggestion'), 'checking')
    $('section').hidden = false
    say(statusLine, 'checkingGrammar')
    model.destroy()
    model = await LanguageModel.create({ expectedOutputs: options.expectedOutputs, signal })
    const suggestion = await model.prompt('Correct the English grammar of this sentence, including subject-verb agreement and tense. Return only the corrected sentence without commentary. If already correct, repeat it unchanged. Sentence: ' + JSON.stringify(heard), { signal })
    if (suggestion.trim()) {
      showCorrection(heard, suggestion.trim())
      playback.read(suggestion.trim())
    } else say($('#suggestion'), 'noAdvice')
    reset('compare')
  } finally {
    await context.close()
  }
}

record.onclick = async () => {
  playback.clear()
  record.disabled = true
  if (recorder?.state === 'recording') {
    recorder.stop()
    releaseMic()
    return
  }
  skip.disabled = true
  $('section').hidden = true
  say(statusLine, 'preparing')
  pending = new AbortController()
  const { signal } = pending
  try {
    model = await LanguageModel.create({ ...options, signal, monitor(m) {
      m.addEventListener('downloadprogress', e => {
        say(statusLine, 'percent', { value: Math.round(e.loaded * 100) })
      })
    } })
    say(statusLine, 'permission')
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    if (signal.aborted) return releaseMic()
    const chunks = []
    const active = recorder = new MediaRecorder(stream)
    active.ondataavailable = e => chunks.push(e.data)
    active.onstop = () => {
      recorder = null
      active.ondataavailable = null
      if (signal.aborted) return
      releaseMic()
      analyze(new Blob(chunks, { type: active.mimeType })).catch(() => {
        say($('#suggestion'), 'noCorrection')
        reset('analysisFailed')
      })
    }
    drawInput()
    active.start()
    record.disabled = false
    say(record.querySelector('span'), 'stop')
    record.classList.add('recording')
    record.querySelector('use').setAttribute('href', '#stop')
    say(statusLine, 'listening')
    timer = setTimeout(() => record.click(), 12000)
  } catch (error) {
    if (!signal.aborted) reset(error.name === 'NotAllowedError' ? 'denied' :
      model ? 'noMic' : 'noAudio')
  }
}
skip.onclick = () => {
  index = (index + 1) % prompts.length
  say(record.querySelector('span'), 'speak')
  check()
}
window.addEventListener('pagehide', () => {
  pending?.abort()
  releaseMic()
  model?.destroy()
})
document.addEventListener('DOMContentLoaded', async () => {
  await i18n.init()
  if (i18n.study !== 'en') return location.replace('index.html')
  say(record.querySelector('span'), 'speak')
  check()
})
window.addEventListener('pageshow', e => { if (e.persisted) check() })

for (const wave of document.querySelectorAll('.wave')) {
  for (const height of [6,12,8,20,14,29,18,8,36,47,24,12,26,40,19,32,15]) {
    const bar = document.createElement('i')
    bar.style.height = height + 'px'
    wave.append(bar)
  }
}
document.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.altKey || event.ctrlKey || event.metaKey ||
      $('#help').open || event.target.closest('button:not(#record), a')) return
  event.preventDefault()
  if (!event.repeat) record.click()
})
