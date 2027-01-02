// Static artwork shared by both extension pages.
;(() => {
  const get = id => document.getElementById(id)
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute"><defs>
<symbol id="mic" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/></symbol>
<symbol id="voice" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></symbol>
<symbol id="mute" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m-5 0 5-5"/></symbol>
<symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6"/></symbol>
<symbol id="stop" viewBox="0 0 24 24"><rect fill="currentColor" x="6" y="6" width="12" height="12" rx="2"/></symbol>
</defs></svg>
<header><b class="brand"><svg viewBox="0 0 100 100">
<rect width="100" height="100" rx="26" fill="currentColor"/>
<path fill="white" d="M25 40L31 18Q35 6 44 11Q51 14 48 24L46 32H54L52 24Q49 14 56 11Q65 6 69 18L75 40Q97 77 63 83H42L22 91L23 78Q8 65 25 40"/>
<path stroke="#ffb45c" stroke-width="6" stroke-linecap="round" d="M39 20l-4 13M61 20l4 13"/>
<g fill="currentColor"><ellipse cx="35" cy="54" rx="4" ry="5"/><ellipse cx="65" cy="54" rx="4" ry="5"/></g>
<path d="M44 61Q50 69 56 61" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>Tabbit</b>
<nav><button id="quiz" aria-pressed="true"><svg class="i" viewBox="0 0 24 24"><path d="M4 20l4.5-1L20 7.5a2.8 2.8 0 0 0-4-4L4.8 15zM13.5 6l4 4M13 20h7"/></svg><span data-msg="quiz"></span></button><button id="speak" aria-pressed="false"><svg class="i"><use href="#mic"/></svg><span data-msg="speak"></span></button></nav>
<div class="tools"><button id="sound" title="소리 끄기" data-label="mute"><svg class="i"><use href="#voice"/></svg></button><button id="keys" data-label="keys" title="단축키"><svg class="i" viewBox="0 0 24 24"><rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8"/></svg></button></div></header>
<dialog id="help"><button class="circle" data-label="close">✕</button><h2><span data-msg="keys"></span></h2><p><span data-msg="check"></span> <kbd>Enter</kbd></p><p><span data-msg="toggle"></span> <kbd>Space</kbd></p><p><span data-msg="next"></span> <kbd>Enter</kbd></p><p><span data-msg="closeKeys"></span> <kbd>Esc</kbd></p></dialog>`)
  document.querySelector('main').insertAdjacentHTML('afterbegin', `<svg id="bunny" viewBox="0 0 340 225" data-label="bunny" role="img">
<ellipse cx="170" cy="209" rx="118" ry="9" fill="#e8e2f2"/>
<g stroke="#392b60" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<path fill="white" d="M101 202q-1-43 29-62h80q30 19 29 62z"/>
<path fill="#fff" d="M112 85C103 65 84 20 104 11Q130-2 150 71Q168 67 190 71C197 40 212-1 233 11Q256 22 228 85C250 101 262 140 235 160C207 183 132 183 105 160C78 140 90 101 112 85Z"/>
<path d="M113 30q9 14 15 36M227 30q-10 16-15 36" fill="none" stroke="#ffb45c" stroke-width="14"/>
<g stroke="none" fill="#ffc5b8"><ellipse cx="122" cy="139" rx="12" ry="6"/><ellipse cx="218" cy="139" rx="12" ry="6"/></g>
<g fill="#392b60" stroke="none" class="normal"><g class="eyes"><ellipse cx="139" cy="122" rx="6.4" ry="8.8"/><ellipse cx="201" cy="122" rx="6.4" ry="8.8"/><g fill="white"><circle cx="141" cy="119" r="2"/><circle cx="203" cy="119" r="2"/></g></g><path d="M160 133q10 14 20 0" stroke="#392b60" fill="none"/></g>
<g class="happy" fill="none"><path d="M129 124q9-18 19 0m44 0q9-18 19 0"/><path fill="#ff9f8e" d="M159 133h22q-10 28-22 0Z"/></g>
<g class="oops" fill="#392b60"><path fill="none" d="M130 116l14 7-14 6m80-13-14 7 14 6"/><ellipse cx="170" cy="139" rx="4" ry="5"/></g>
<g class="quiz">
<path fill="#7856db" d="M88 152l82 14 82-14-9 53-73 11-73-11Z"/>
<path fill="#fefaff" d="M170 166q-21-16-73-20l1 9q37 0 72 12 35-12 72-12l1-9q-52 4-73 20Z"/>
<path fill="#6044c8" d="M90 154q44 2 80 13 36-11 80-13l-7 51-73 11-73-11Z"/>
<path d="M170 169v43" stroke="#40298f"/><path fill="#ffb45c" d="M213 159v23l7-6 7 4v-23z" stroke-width="2.6"/>
<path fill="white" d="M98 168c-21-4-20 30 3 26 16-3 11-24-3-26ZM242 168c21-4 20 30-3 26-16-3-11-24 3-26Z"/>
</g>
<g class="speech">
<path d="M88 127Q90 58 170 58T252 127" fill="none" stroke-width="15"/><path d="M88 127Q90 58 170 58T252 127" fill="none" stroke="#997df1" stroke-width="8"/>
<g fill="#7655dc"><rect x="75" y="106" width="29" height="49" rx="13"/><rect x="236" y="106" width="29" height="49" rx="13"/></g>
<path d="M85 119v13m161-13v13" stroke="#cdbaff"/>
<path d="M250 151q-2 16-45 8" fill="none"/><rect x="190" y="152" width="20" height="12" rx="6" fill="#6044c8"/>
<path d="M101 202q68 11 138 0" fill="white"/><path d="M112 206q0-27 21-18 11 3 9 19zM228 206q0-27-21-18-11 3-9 19z" fill="white"/>
</g></g></svg>`)
  const speaking = document.body.classList.contains('speak')
  for (const mode of ['quiz', 'speak']) {
    const selected = speaking === (mode === 'speak')
    get(mode).setAttribute('aria-pressed', selected)
    if (!selected) get(mode).onclick = () => location.href = mode === 'quiz' ? 'index.html' : 'speak.html'
  }
  get('keys').onclick = () => get('help').showModal()
  get('help').querySelector('button').onclick = () => get('help').close()
  const sound = get('sound')
  function updateSound() {
    const muted = localStorage.getItem('tabbit.muted') === '1'
    sound.dataset.label = muted ? 'unmute' : 'mute'
    sound.title = t(sound.dataset.label)
    sound.setAttribute('aria-label', sound.title)
    sound.querySelector('use').setAttribute('href', muted ? '#mute' : '#voice')
    if (muted) playback.stop()
  }
  sound.onclick = () => {
    localStorage.setItem('tabbit.muted', localStorage.getItem('tabbit.muted') === '1' ? '0' : '1')
    updateSound()
  }
  window.addEventListener('storage', updateSound)
  updateSound()
  document.addEventListener('localechange', updateSound)
})()
