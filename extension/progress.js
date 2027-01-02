;(() => {
  const dialog = el('#progress')
  const summary = el('#summary')
  const more = el('#more')
  const reset = el('#reset')
  const open = document.createElement('button')
  open.title = '학습 기록'
  open.setAttribute('aria-label', open.title)
  open.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h16M6 16v-5m6 5V4m6 12V8"/></svg>'
  el('.tools').prepend(open)
  dialog.querySelector('.circle').onclick = () => dialog.close()

  function display(data) {
    const rate = data.total ? Math.round(data.correct / data.total * 100) : 0
    const streak = learning.day(Date.now()) - data.day > 1 ? 0 : data.streak
    summary.textContent = data.total
      ? data.total + '문제 중 ' + data.correct + '개 정답 · ' + rate + '% · ' + streak + '일 연속'
      : '아직 푼 문제가 없어요.'
    el('#levels').replaceChildren()
    for (const skill of learning.skills) {
      const area = data.skills[skill]
      if (!area.total) continue
      const label = document.createElement('span')
      label.textContent = skill + ' ' + learning.levels[area.level] + ' (' + area.correct + '/' + area.total + ')'
      el('#levels').append(label)
    }
    reset.hidden = !data.total
    const list = el('#attempts')
    list.replaceChildren()
    let count = 0
    more.onclick = () => {
      for (const q of data.history.slice(count, count + 10)) {
        const row = document.createElement('details')
        const title = document.createElement('summary')
        const answer = document.createElement('small')
        const info = document.createElement('small')
        const result = q.correct ? '정답' : q.solved ? '재도전 성공' : '정답 확인'
        title.textContent = q.sentence
        answer.textContent = result + ' · 첫 답 ' + q.input + ' · 정답 ' + q.answer
        info.textContent = [q.skill, learning.levels[q.level], q.mode, new Date(q.time).toLocaleString('ko-KR')].join(' · ')
        row.append(title, answer, q.reason, info)
        list.append(row)
        count++
      }
      more.hidden = count >= data.history.length
    }
    more.onclick()
  }

  open.onclick = async () => {
    await pendingSave
    try { display(await learning.read()) }
    catch {
      display(learning.empty())
      summary.textContent = '학습 기록을 불러오지 못했어요.'
    }
    dialog.showModal()
    dialog.scrollTop = 0
  }
  reset.onclick = async () => {
    if (!confirm('이 브라우저의 풀이 기록과 누적 통계를 모두 삭제하고 수준을 A2로 초기화할까요?')) return
    try {
      await learning.reset()
      display(learning.empty())
    } catch { summary.textContent = '기록을 삭제하지 못했어요.' }
  }
})()
