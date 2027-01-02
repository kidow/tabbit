const prompts = [
  ['그녀는 매일 학교에 가요.', 'She goes to school every day.'],
  ['어제 친구랑 영화 봤어.', 'I watched a movie with my friend yesterday.'],
  ['나 지금 집에 가는 중이야.', 'I’m on my way home.'],
  ['펜 좀 잠깐 빌릴 수 있을까요?', 'Could I borrow your pen for a minute?'],
  ['나 2020년부터 여기 살고 있어.', 'I’ve lived here since 2020.'],
  ['불 좀 켜 줄래?', 'Could you turn on the lights?']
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
  $('h1').textContent = prompts[index][0]
  $('section').hidden = true
  $('#example').textContent = prompts[index][1]
}

async function check() {
  showPrompt()
  record.disabled = true
  try {
    if (!globalThis.LanguageModel || !navigator.mediaDevices?.getUserMedia ||
        await LanguageModel.availability(options) === 'unavailable') {
      statusLine.textContent = '이 환경에서는 Gemini Nano 음성 입력을 사용할 수 없어요.'
      return
    }
    record.disabled = false
    statusLine.textContent = '영어로 말해 보세요 · 최대 12초'
  } catch {
    statusLine.textContent = 'Chrome에서 음성 입력 지원 여부를 확인할 수 없어요.'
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
  $('#suggestion').textContent = heard === suggestion ? '제안된 수정이 없어요.' : '초록색으로 표시된 표현으로 바꿔 보세요.'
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
  record.querySelector('span').textContent = '다시 말하기'
  statusLine.textContent = message
}

async function analyze(blob) {
  record.disabled = true
  record.querySelector('span').textContent = '분석 중…'
  statusLine.textContent = '말한 문장을 확인하고 있어요.'
  const context = new AudioContext({ sampleRate: 16000 })
  try {
    const audio = await context.decodeAudioData(await blob.arrayBuffer())
    if (audio.duration < 0.4 || !audio.getChannelData(0).some(x => Math.abs(x) > 0.01)) {
      reset('음성이 잘 들리지 않아요. 다시 말해 주세요.')
      return
    }
    const signal = AbortSignal.timeout(45000)
    const heard = (await model.prompt([{ role: 'user', content: [
      { type: 'text', value: 'Verbatim transcription of English learner audio. Preserve every grammatical mistake, including missing verb endings. Do not fix grammar. Return only the exact words spoken, or [unclear] for unintelligible audio.' },
      { type: 'audio', value: audio }
    ] }], { signal })).trim()
    if (!heard || heard.includes('[unclear]')) {
      reset('문장을 인식하지 못했어요. 다시 말해 주세요.')
      return
    }
    $('#heard').textContent = heard
    $('#suggestion').textContent = '확인 중…'
    $('section').hidden = false
    statusLine.textContent = '문법을 확인하고 있어요.'
    model.destroy()
    model = await LanguageModel.create({ expectedOutputs: options.expectedOutputs, signal })
    const suggestion = await model.prompt('Correct the English grammar of this sentence, including subject-verb agreement and tense. Return only the corrected sentence without commentary. If already correct, repeat it unchanged. Sentence: ' + JSON.stringify(heard), { signal })
    if (suggestion.trim()) {
      showCorrection(heard, suggestion.trim())
      playback.read(suggestion.trim())
    } else $('#suggestion').textContent = '제안을 받을 수 없어요.'
    reset('AI의 문법 제안을 예시 답안과 비교해 보세요.')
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
  statusLine.textContent = 'Gemini Nano 준비 중…'
  pending = new AbortController()
  const { signal } = pending
  try {
    model = await LanguageModel.create({ ...options, signal, monitor(m) {
      m.addEventListener('downloadprogress', e => {
        statusLine.textContent = '모델 다운로드 ' + Math.round(e.loaded * 100) + '%'
      })
    } })
    statusLine.textContent = '마이크 사용을 허용해 주세요.'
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
        $('#suggestion').textContent = '교정 제안을 받을 수 없어요.'
        reset('음성 분석에 실패했어요. 다시 시도해 주세요.')
      })
    }
    drawInput()
    active.start()
    record.disabled = false
    record.querySelector('span').textContent = '녹음 끝내기'
    record.classList.add('recording')
    record.querySelector('use').setAttribute('href', '#stop')
    statusLine.textContent = '듣고 있어요. 12초 후 자동으로 종료돼요.'
    timer = setTimeout(() => record.click(), 12000)
  } catch (error) {
    if (!signal.aborted) reset(error.name === 'NotAllowedError' ? 'Chrome에서 마이크 권한을 허용해 주세요.' :
      model ? '마이크를 사용할 수 없어요.' : '음성 모델을 시작할 수 없어요.')
  }
}
skip.onclick = () => {
  index = (index + 1) % prompts.length
  record.querySelector('span').textContent = '말하기'
  check()
}
window.addEventListener('pagehide', () => {
  pending?.abort()
  releaseMic()
  model?.destroy()
})
window.addEventListener('pageshow', check)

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
