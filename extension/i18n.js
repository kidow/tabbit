const i18n = (() => {
  const key = 'tabbit.language'
  const storage = globalThis.chrome?.storage
  let lang = 'en'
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
      <button lang="en">English</button><button lang="ko">한국어</button></div>`
    document.querySelector('.tools').append(picker)
    const toggle = picker.firstElementChild
    const menu = picker.lastElementChild
    function expand(show) {
      menu.hidden = !show
      toggle.setAttribute('aria-expanded', String(show))
    }
    toggle.onclick = () => expand(menu.hidden)
    document.addEventListener('click', e => { if (!picker.contains(e.target)) expand(false) })
    picker.onfocusout = e => { if (e.relatedTarget && !picker.contains(e.relatedTarget)) expand(false) }
    picker.onkeydown = e => {
      if (e.key === 'Escape') {
        expand(false)
        toggle.focus()
      }
    }
    for (const button of menu.children) {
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
    apply(saved)
    document.body.removeAttribute('data-localizing')
  }
  return { init, t, say, get lang() { return lang } }
})()
const { t, say } = i18n
