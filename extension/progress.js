;(() => {
  const dialog = el('#progress')
  const summary = el('#summary')
  const more = el('#more')
  const reset = el('#reset')
  const open = document.createElement('button')
  open.dataset.label = 'history'
  open.title = t('history')
  open.setAttribute('aria-label', open.title)
  open.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h16M6 16v-5m6 5V4m6 12V8"/></svg>'
  el('.tools').prepend(open)
  dialog.querySelector('.circle').onclick = () => dialog.close()

  function display(data) {
    const rate = data.total ? Math.round(data.correct / data.total * 100) : 0
    const streak = learning.day(Date.now()) - data.day > 1 ? 0 : data.streak
    summary.textContent = data.total ? t('languageStats', { ...data, rate }) : t('empty')
    const shared = document.createElement('small')
    shared.style.display = 'block'
    shared.textContent = t('sharedStreak', { days: streak })
    summary.append(shared)
    el('#levels').replaceChildren()
    for (const skill of learning.skills) {
      const area = data.skills[skill]
      if (!area.total) continue
      const label = document.createElement('span')
      label.textContent = t(skill) + ' ' + learning.levels[area.level] + ' (' + area.correct + '/' + area.total + ')'
      el('#levels').append(label)
    }
    reset.hidden = !data.total && !data.kana && !data.es && !data.de && !data.fr
    const list = el('#attempts')
    list.replaceChildren()
    let count = 0
    more.onclick = () => {
      for (const q of data.history.slice(count, count + 10)) {
        const row = document.createElement('details')
        const title = document.createElement('summary')
        const answer = document.createElement('small')
        const info = document.createElement('small')
        const result = t(q.correct ? 'right' : q.solved ? 'retried' : 'revealed')
        title.textContent = q.sentence
        answer.textContent = t('attempt', { ...q, result })
        info.textContent = [t(q.skill), learning.levels[q.level], t(q.mode), t(q.format === 'guided' && i18n.study === 'ko' ? 'initials' : q.format || 'direct'), new Date(q.time).toLocaleString(i18n.lang)].join(' · ')
        row.append(title, answer, t(q.reason), info)
        list.append(row)
        count++
      }
      more.hidden = count >= data.history.length
    }
    more.onclick()
  }

  document.addEventListener('localechange', async () => {
    if (dialog.open) display(await learning.read())
  })
  open.onclick = async () => {
    await pendingSave
    try { display(await learning.read()) }
    catch {
      display(learning.empty())
      summary.textContent = t('readError')
    }
    dialog.showModal()
    dialog.scrollTop = 0
  }
  reset.onclick = async () => {
    if (!confirm(t(i18n.study + 'Reset'))) return
    try {
      await learning.reset()
      if (['ja', 'es', 'de', 'fr'].includes(i18n.study)) return location.reload()
      display(learning.empty())
    } catch { summary.textContent = t('resetError') }
  }
})()
