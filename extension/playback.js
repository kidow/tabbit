const playback = (() => {
  const synth = window.speechSynthesis
  const button = document.createElement('button')
  button.className = 'replay'
  button.title = t(['ko', 'ja', 'es', 'de', 'fr'].includes(i18n.study) ? i18n.study + 'Replay' : 'replay')
  document.addEventListener('localechange', () => {
    button.title = t(['ko', 'ja', 'es', 'de', 'fr'].includes(i18n.study) ? i18n.study + 'Replay' : 'replay')
    button.setAttribute('aria-label', button.title)
  })
  button.setAttribute('aria-label', button.title)
  button.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12"/></svg>'
  const notice = document.createElement('small')
  notice.setAttribute('role', 'status')
  const target = document.querySelector('#heard, h1[lang="en"]')
  target.after(notice)
  let text = ''
  let current
  let waiting
  synth?.getVoices()

  function stop() {
    clearTimeout(waiting)
    synth?.removeEventListener('voiceschanged', play)
    if (current) {
      current = null
      synth.cancel()
    }
    button.classList.remove('playing')
    notice.textContent = ''
  }

  function play() {
    stop()
    const voices = synth.getVoices().filter(v => v.localService && v.lang.toLowerCase().split('-')[0] === i18n.study)
    if (!voices.length) {
      synth.addEventListener('voiceschanged', play, { once: true })
      waiting = setTimeout(() => {
        synth.removeEventListener('voiceschanged', play)
        say(notice, ['ko', 'ja', 'es', 'de', 'fr'].includes(i18n.study) ? i18n.study + 'Voice' : 'voiceError')
      }, 1500)
      return
    }
    const utterance = new SpeechSynthesisUtterance(text)
    // macOS lists novelty voices such as Albert before standard English voices.
    const american = voices.filter(v => v.lang === 'en-US')
    const frenchVoice = voices.find(v=>v.lang==='fr-FR' && /^(Thomas|Marie|Audrey)$/.test(v.name)) || voices.find(v=>v.lang==='fr-FR')
    utterance.voice = frenchVoice || american.find(v => /^Samantha\b/i.test(v.name))
      || american.find(v => v.default)
      || american.find(v => /^(Alex|Ava|Allison|Tom|Zoe)\b/i.test(v.name))
      || american[0] || voices[0]
    utterance.lang = utterance.voice.lang
    utterance.rate = 0.9
    current = utterance
    utterance.onstart = () => {
      if (current === utterance) button.classList.add('playing')
    }
    utterance.onend = utterance.onerror = event => {
      if (current !== utterance) return
      current = null
      button.classList.remove('playing')
      if (event.error) say(notice, 'playError')
    }
    synth.speak(utterance)
  }

  function clear() {
    stop()
    button.remove()
    text = ''
  }
  button.onclick = play
  window.addEventListener('pagehide', stop)
  return {
    stop,
    clear,
    listen(sentence) {
      if (!synth) return say(notice, i18n.study + 'Voice')
      text = sentence
      play()
    },
    read(sentence) {
      if (!synth) return
      text = sentence
      target.append(button)
      if (localStorage.getItem('tabbit.muted') !== '1') play()
    }
  }
})()
