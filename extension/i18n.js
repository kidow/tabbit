const i18n = (() => {
  const themeKey = 'tabbit.theme'
  const modes = ['system', 'light', 'dark']
  function syncTheme() {
    const value = localStorage.getItem(themeKey)
    const mode = modes.includes(value) ? value : 'system'
    document.documentElement.dataset.theme = mode
    const select = document.querySelector('#theme')
    if (select) select.value = mode
  }
  syncTheme()
  window.addEventListener('storage', event => {
    if (!event.key || event.key === themeKey) syncTheme()
  })
  window.addEventListener('pageshow', syncTheme)

  const key = 'tabbit.language'
  const storage = globalThis.chrome?.storage
  const studyKey = 'tabbit.study'
  const stored = localStorage.getItem(studyKey)
  let study = ['en', 'ko', 'ja', 'es', 'de'].includes(stored) ? stored : null
  let lang = 'en'
  function choose(value) {
    localStorage.setItem(studyKey, value)
    if (value !== study) location.replace('index.html')
  }
  const bindings = new WeakMap()

  function t(id, values = {}) {
    const template = (lang === 'ko' ? messagesKO : messagesEN)[id] ?? messagesEN[id] ?? id
    return template.replace(/\{(\w+)\}/g, (_, name) => values[name])
  }

  // Repaint dynamic labels without restarting a quiz, recording or model session.
  function say(node, id, values) {
    node.textContent = t(id, values)
    node.dataset.localized = ''
    bindings.set(node, { id, values, text: node.textContent })
  }

  function apply(value) {
    lang = value === 'ko' ? 'ko' : 'en'
    document.documentElement.lang = lang
    for (const node of document.querySelectorAll('[data-msg]')) node.textContent = t(node.dataset.msg)
    for (const node of document.querySelectorAll('[data-label]')) {
      node.setAttribute('aria-label', t(node.dataset.label))
      if (node.hasAttribute('title')) node.title = t(node.dataset.label)
    }
    for (const node of document.querySelectorAll('[data-localized]')) {
      const item = bindings.get(node)
      if (item && node.textContent === item.text) say(node, item.id, item.values)
      else delete node.dataset.localized
    }
    document.dispatchEvent(new Event('localechange'))
  }

  async function init() {
    const picker = document.createElement('div')
    picker.className = 'language'
    picker.innerHTML = `<button type="button" data-label="language" title="" aria-expanded="false" aria-controls="languages">
      <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
      </button><div id="languages" hidden>
      <h3 data-msg="studyLabel"></h3>
      <button data-study="en"><span class="tile">Aa</span><span data-msg="enName"></span></button>
      <button data-study="ko"><span class="tile ko">가</span><span data-msg="koName"></span></button>
      <button data-study="ja"><span class="tile ja">あ</span><span data-msg="jaName"></span></button>
      <button data-study="es"><span class="tile es">Ñ</span><span data-msg="esName"></span></button>
      <button data-study="de"><span class="tile de">Ä</span><span data-msg="deName"></span></button>
      <hr><h3 data-msg="uiLabel"></h3>
      <button lang="en">English</button><button lang="ko">한국어</button>
      </div>`
    const settings = document.createElement('div')
    settings.className = 'settings'
    settings.innerHTML = `<button type="button" data-label="settings" title="" aria-expanded="false" aria-controls="settings">
      <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3h4l.6 2.3 2 .9 2.1-1.1 2.2 3.6-1.8 1.7v3.2l1.8 1.7-2.2 3.6-2.1-1.1-2 .9L14 21h-4l-.6-2.3-2-.9-2.1 1.1-2.2-3.6 1.8-1.7v-3.2L3.1 8.7l2.2-3.6 2.1 1.1 2-.9Z"/><circle cx="12" cy="12" r="3.2"/></svg>
      </button><div id="settings" hidden>
      <label class="appearance"><span data-msg="appearance"></span>
      <select id="theme"><option value="system" data-msg="systemTheme"></option>
      <option value="light" data-msg="lightTheme"></option>
      <option value="dark" data-msg="darkTheme"></option></select></label>
      <hr><div class="appearance"><span data-msg="version"></span><span id="version"></span></div>
      <a href="mailto:wcgo2ling@gmail.com" data-msg="sendFeedback"></a></div>`
    document.querySelector('.tools').append(picker, settings)
    settings.querySelector('#version').textContent = globalThis.chrome?.runtime?.getManifest?.().version || '—'
    syncTheme()
    settings.querySelector('#theme').onchange = event => {
      try { localStorage.setItem(themeKey, event.target.value) }
      catch { alert(t('storageError')) }
      syncTheme()
    }
    function bindMenu(container) {
      const toggle = container.firstElementChild
      const menu = container.lastElementChild
      function expand(show) {
        menu.hidden = !show
        toggle.setAttribute('aria-expanded', String(show))
      }
      toggle.onclick = () => expand(menu.hidden)
      document.addEventListener('click', e => { if (!container.contains(e.target) && !(container === picker && e.target.closest('#interface'))) expand(false) })
      container.onfocusout = e => { if (e.relatedTarget && !container.contains(e.relatedTarget)) expand(false) }
      container.onkeydown = e => {
        if (e.key === 'Escape') {
          expand(false)
          toggle.focus()
        }
      }
      return {toggle, menu, expand}
    }
    bindMenu(settings)
    const {toggle, menu, expand} = bindMenu(picker)
    for (const button of document.querySelectorAll('[data-study]')) {
      button.onclick = async () => {
        expand(false)
        if (typeof pendingSave !== 'undefined') await pendingSave
        choose(button.dataset.study)
      }
    }
    const control = document.querySelector('#interface')
    if (control) {
      control.onclick = () => {
        expand(true)
        menu.querySelector('button[lang]').focus()
      }
      document.addEventListener('localechange', () => {
        control.querySelector('b').textContent = lang === 'ko' ? '한국어' : 'English'
        document.querySelector('#cards [data-study=en] small').textContent = lang === 'en' ? '영어' : 'English'
        document.querySelector('#cards [data-study=ko] small').textContent = lang === 'ko' ? 'Korean' : '한국어'
      })
    }
    for (const button of menu.querySelectorAll('button[lang]')) {
      document.addEventListener('localechange', () => button.setAttribute('aria-pressed', String(lang === button.lang)))
      button.onclick = async () => {
        expand(false)
        toggle.focus()
        apply(button.lang)
        try {
          if (storage) await storage.local.set({ [key]: lang })
          else localStorage.setItem(key, lang)
        } catch { alert(t('storageError')) }
      }
    }
    if (storage) storage.local.onChanged.addListener(changes => {
      if (changes[key] && changes[key].newValue !== lang) apply(changes[key].newValue)
    })
    else window.addEventListener('storage', e => { if (e.key === key) apply(e.newValue) })
    let saved
    try { saved = storage ? (await storage.local.get(key))[key] : localStorage.getItem(key) } catch {}
    if (!study) {
      const existing = stored !== 'pending' && (saved || localStorage.getItem('tabbit.previous')
        || localStorage.getItem('tabbit.last') || localStorage.getItem('tabbit.muted')
        || localStorage.getItem('tabbit.learning.v1') || (await storage?.local.get('tabbit.learning.v1').catch(() => null))?.['tabbit.learning.v1'])
      if (existing || document.body.classList.contains('speak')) {
        study = 'en'
        localStorage.setItem(studyKey, study)
      } else localStorage.setItem(studyKey, 'pending')
    }
    for (const b of menu.querySelectorAll('[data-study]')) b.setAttribute('aria-pressed', String(study === b.dataset.study))
    document.body.classList.toggle('onboarding', !study)
    document.body.classList.toggle('korean', study === 'ko')
    document.body.classList.toggle('japanese', study === 'ja')
    document.body.classList.toggle('spanish', study === 'es' || study === 'de')
    document.body.classList.toggle('german', study === 'de')
    if (study === 'es' || study === 'de') document.querySelector('#speak').hidden = true
    if (study === 'ko' || study === 'ja') {
      document.querySelector('#speak').hidden = true
      const entry = document.querySelector('#entry')
      if (entry) {
        entry.dataset.label = study + 'Entry'
        entry.lang = document.querySelector('h1').lang = study
      }
    }
    apply(saved)
    document.body.removeAttribute('data-localizing')
  }
  return { init, t, say, get study() { return study }, get lang() { return lang } }
})()
const { t, say } = i18n
