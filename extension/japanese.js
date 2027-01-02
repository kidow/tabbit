// Each target owns its spelling, distractors and explanation. Nano supplies context only.
const japaneseCourse = (() => {
  const targets = [
    ['jaTalk', 'おはよう こんばんは こんにちは', '___ございます。'],
    ['jaTalk', 'こんにちは こんばんは おやすみ', '___。'],
    ['jaTalk', 'こんばんは こんにちは おやすみ', '___。'],
    ['jaTalk', 'もう一度 ゆっくり 大きな声で', '___お願いします。'],
    ['jaTalk', 'ゆっくり もう一度 早く', '___話してください。'],
    ['jaTalk', '書いて 読んで 聞いて', '___ください。'],
    ['jaReading', 'いえ うえ いけ', '___に帰ります。'],
    ['jaReading', 'うえ した そと', '机の___にあります。'],
    ['jaReading', 'ねこ いぬ とり', '___がいます。'],
    ['jaReading', 'コーヒー コヒー コーヒ', '___を飲みます。'],
    ['jaReading', 'ケーキ ケキ ケキー', '___を食べます。'],
    ['jaReading', 'アイス イス アス', '___を食べます。'],
    ['jaTalk', 'から まで よりも', '韓国___来ました。'],
    ['jaTalk', 'です でした ではありません', '学生___。'],
    ['jaTalk', 'と で の', '田中___申します。'],
    ['jaReading', '出口 入口 駅', '___はどこですか。'],
    ['jaReading', '入口 出口 駅', '___はどこですか。'],
    ['jaReading', '駅 店 家', '___はどこですか。'],
    ['jaEveryday', '一つ 二つ 三つ', 'これを___ください。'],
    ['jaEveryday', '二つ 三つ 一つ', '水を___ください。'],
    ['jaEveryday', '三つ 一つ 二つ', 'りんごを___ください。'],
    ['jaEveryday', '半 前 頃', '七時___です。'],
    ['jaEveryday', '円 時 分', '五百___です。'],
    ['jaEveryday', '分 円 時', '十___待ちます。'],
    ['jaGrammar', 'に で を', '駅の前___います。'],
    ['jaGrammar', 'に で を', '机の上___あります。'],
    ['jaGrammar', 'に を へ', '東京___住んでいます。'],
    ['jaGrammar', 'で に を', '駅の前___友達と会います。'],
    ['jaGrammar', 'で に を', '図書館___勉強します。'],
    ['jaGrammar', 'で に を', '公園___遊びます。'],
    ['jaGrammar', 'で に を', 'バス___学校に行きます。'],
    ['jaGrammar', 'で に を', '電車___帰ります。'],
    ['jaGrammar', 'で に を', '自転車___通います。'],
    ['jaGrammar', 'な の い', '静か___部屋です。'],
    ['jaGrammar', 'な の い', 'きれい___花です。'],
    ['jaGrammar', 'な の い', '便利___道具です。']
  ]
  const contexts = [
    '田中さん、 山田さん、 みなさん、 先生、',
    'すみません、 では、 それでは、 先生、',
    ['これから そろそろ 今から もうすぐ', '本は 鍵は ペンは 時計は', '庭に 外に そこに 家に'],
    '今日は 私は あとで 明日、',
    ['私は 兄は 姉は 友達は', '私は 兄は 姉は 友達は', 'はじめまして、 私は こんにちは、 はい、'],
    'すみません、 あの、 先生、 では、',
    'すみません、 では、 あの、 あと、',
    ['今は 開始は 集合は 出発は', 'これは 合計は 料金は 値段は', 'あと ここで もう これから'],
    ['私は 友達は 今、 先生は', '本は 鍵は ペンは 時計は', '私は 兄は 姉は 友達は'],
    '今日は 明日は 私は 日曜日に',
    '今日は 明日は 私は いつも',
    ['ここは そこは あそこは これは', 'これは それは あれは とても', 'これは それは あれは とても']
  ]

  function prefixes(index) {
    const unit = contexts[Math.floor(index / 3)]
    return (Array.isArray(unit) ? unit[index % 3] : unit).split(' ')
  }

  const previousKey = 'tabbit.previous.ja'
  function select(data) {
    const recent = data.history.filter(q => q.frame?.startsWith('ja:'))
    const missed = recent.slice(2, 16).find(q => !q.correct && !recent.slice(0, recent.indexOf(q)).some(r => r.frame === q.frame))
    const count = learning.skills.slice(3).reduce((n, s) => n + data.skills[s].total, 0)
    const review = count % 4 === 3 && missed
    const unlocked = Math.min(36, 3 + Math.floor(count / 3) * 3)
    const weight = i => recent.filter(q => q.frame === 'ja:' + i).length + (recent.slice(0, 2).some(q => q.frame === 'ja:' + i) ? 5 : 0)
    const pool = targets.slice(0, unlocked).map((_, i) => i)
    const last = localStorage.getItem(previousKey)
    const next = pool.sort((a,b) => weight(a) - weight(b)).find(i => 'ja:' + i !== last)
    const index = review && missed.frame !== last ? Number(missed.frame.slice(3)) : next
    const skill = targets[index][0]
    const level = data.skills[skill].level
    const variant = recent.filter(q => q.frame === 'ja:' + index).length % 4
    return { skill, level, index, variant, frame: 'ja:' + index, mode: review ? 'review' : 'current' }
  }

  function build(plan) {
    const { index, variant } = plan
    const [skill, options, blank] = targets[index]
    const prefix = prefixes(index)[variant]
    const words = options.split(' ')
    return [skill, prefix + blank, words, words[0], null, 'jaReason' + index, null,
      { ...plan, cue: 'jaCue' + index }]
  }

  async function generate(model, signal, plan, recent) {
    const q = build(plan)
    const blank = targets[plan.index][2]
    const anchor = blank.replace('___', q[3])
    const samples = prefixes(plan.index)
    const limit = 6 + plan.level * 2
    for (let i = 0; i < 2; i++) {
      const guide = i ? 'Use this exact opening: ' + samples[plan.variant]
        : 'Add a Japanese opening like ' + samples.join(' or ') + ' (up to ' + limit + ' characters).'
      const raw = await model.prompt(`Write one natural beginner Japanese sentence ending exactly with "${anchor}". ${guide} Preserve spelling. Return the whole sentence as JSON.`, { signal, responseConstraint })
      let full
      try { full = JSON.parse(raw).sentence.trim().normalize('NFC') } catch { continue }
      if (!full.endsWith(anchor)) continue
      const prefix = full.slice(0, -anchor.length)
      if (!/^[ぁ-んァ-ヶー一-龯々、]{1,16}$/u.test(prefix) || prefix.includes(anchor.slice(0, -1))) continue
      if (prefix.length > limit || (prefix.includes(q[3]) && q[3].length > 1)) continue
      // A clock reading is a point in time, not a duration from now.
      if (plan.index === 21 && !samples.includes(prefix)) continue
      // Reject bare nouns before the fixed location phrase.
      if (plan.index === 25 && !/^[ぁ-んァ-ヶー一-龯々]+(?:は|が|も)$/u.test(prefix)) continue
      if (plan.index === 8 && !/に$/.test(prefix)) continue
      if (plan.index >= 33 && (prefix.includes('、') || !/(?:は|も|とても|使う|見る|ある|いる)$/.test(prefix))) continue
      if (recent.some(r => r.sentence === prefix + blank)) continue
      q[1] = prefix + blank
      return q
    }
    throw new QuizError('format')
  }
  function tiles(container, input, options) {
    container.hidden = false
    const letters = [...new Set(options.join(''))]
    const keys = curriculum.choices('', letters)
    for (const letter of [...keys, '⌫']) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = letter
      if (letter === '⌫') {
        button.dataset.label = 'erase'
        button.setAttribute('aria-label', t('erase'))
      }
      button.onclick = () => {
        if (letter === '⌫') input.value = input.value.slice(0, -1)
        else if (input.value.length < input.maxLength) input.value += letter
        input.dispatchEvent(new Event('input'))
      }
      container.append(button)
    }
  }
  return { select, build, generate, tiles, previousKey }
})()
