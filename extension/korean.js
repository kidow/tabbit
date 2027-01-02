// Each row fixes a single answer, two distractors, and bilingual cues and explanations.
const koreanCourse = (() => {
  const rows = {
    hangul: [
      ["ㄱ + ㅏ = [가]","나 고","Combine g and a","ㄱ과 ㅏ를 합쳐요","ㄱ + ㅏ makes 가 (ga).","ㄱ과 ㅏ를 모아 가를 써요."],
      ["ㅁ + ㅜ + ㄹ = [물]","문 말","Build mul","‘물’의 음절 조합","ㄹ is the final sound in 물 (water).","물의 받침은 ㄹ이에요."],
      ["ㄲ + ㅗ + ㅊ = [꽃]","꼭 곳","Double consonant","된소리","꽃 (flower) starts with ㄲ and ends in ㅊ.","꽃은 ㄲ으로 시작하고 받침은 ㅊ이에요."],
      ["ㄱ + ㅘ + ㄴ = [관]","간 권","Compound vowel","겹모음","ㅗ and ㅏ combine to form ㅘ in 관.","관의 모음 ㅘ는 ㅗ와 ㅏ를 합친 소리예요."],
      ["ㄷ + ㅏ + ㄺ = [닭]","달 닥","Final consonant cluster","겹받침","닭 (chicken) is spelled with ㄺ.","닭은 겹받침 ㄺ을 써요."],
      ["ㅇ + ㅣ + ㄺ = [읽]","익 일","Stem of “to read”","읽다의 어간","The stem of 읽다 retains both ㄹ and ㄱ.","읽다의 어간은 겹받침이 있는 읽이에요."]
    ],
    vocabulary: [
      ["저는 [사과]를 먹어요.","우산 의자","Apple","빨간 과일","사과 means apple.","사과는 과일 이름이에요."],
      ["아침에 [우유]를 마셔요.","구두 나무","Milk","흰색 유제품","우유 means milk.","우유는 소의 젖으로 만든 음료예요."],
      ["저는 [도서관]에서 책을 읽어요.","수영장 공항","Library","책을 빌리는 곳","도서관 is a library.","도서관은 책을 읽거나 빌리는 곳이에요."],
      ["저는 [약속]을 지켰어요.","예약 소음","Promise","다른 사람과 한 다짐","약속을 지키다 means to keep a promise.","약속을 지키다는 정한 대로 행동한다는 뜻이에요."],
      ["우리는 [의견]을 나누었어요.","온도 속도","Opinion","어떤 일에 대한 생각","의견을 나누다 means to exchange views.","의견은 어떤 주제에 대한 생각이에요."],
      ["그는 [편견]을 버렸어요.","편의 편지","Prejudice","한쪽으로 치우친 생각","편견 means a biased view.","편견은 공정하지 못한 생각이에요."]
    ],
    particles: [
      ["저는 사과[를] 먹어요.","을 에","Object marker","목적격 조사","Use 를 after a vowel, as in 사과를.","사과에는 받침이 없어서 ‘를’을 붙여요."],
      ["저는 책[을] 읽어요.","를 에","Object marker","목적격 조사","책 ends in a consonant, so use 을.","책에는 받침이 있어서 ‘을’을 붙여요."],
      ["친구와 도서관[에서] 공부해요.","에게 를","Place of action","행동이 일어나는 곳","에서 marks where an action takes place.","행동하는 장소에는 ‘에서’를 붙여요."],
      ["저는 동생[에게] 선물을 줬어요.","에서 이","Recipient · formal written form","받는 사람을 나타내는 조사","에게 marks the person receiving something.","받는 사람 뒤에 ‘에게’를 붙여요."],
      ["저는 버스[로] 출근해요.","으로 에게","Means of travel","이동 수단","Use 로 after a vowel to express means.","버스는 받침이 없어 수단을 나타낼 때 ‘로’를 써요."],
      ["친구는 연필[로] 썼어요.","으로 에게","Instrument ending in ㄹ","ㄹ 받침 뒤의 수단 조사","After ㄹ, use 로 rather than 으로.","ㄹ 받침 뒤에는 으로 대신 ‘로’를 써요."]
    ],
    conjugation: [
      ["저는 학교에 [가요].","가어요 가입니다","가다 · present polite","가다 · 현재 해요체","가다 becomes 가요 in polite speech.","가다에 아요가 붙으면 가요로 줄어요."],
      ["어제 친구를 [만났어요].","만나어요 만났아요","만나다 · past polite","만나다 · 과거 해요체","만나 + 았어요 contracts to 만났어요.","만나와 았어요가 만나 만났어요가 돼요."],
      ["어제 책을 [읽었어요].","읽았어요 읽였어요","읽다 · past polite","읽다 · 과거 해요체","읽다 takes 었어요 in the past.","읽다의 과거형은 읽었어요예요."],
      ["저는 음악을 [들어요].","듣어요 듣아요","듣다 · present polite","듣다 · 현재 해요체","The ㄷ in 듣다 changes to ㄹ before 어요.","듣다의 ㄷ은 어요 앞에서 ㄹ로 바뀌어요."],
      ["어제 친구를 [도왔어요].","돕았어요 도웠어요","돕다 · past polite","돕다 · 과거 해요체","The past polite form of 돕다 is 도왔어요.","돕다의 ㅂ이 오로 바뀌어 도왔어요가 돼요."],
      ["그때는 이유를 [몰랐어요].","모르었어요 모랐어요","모르다 · past polite","모르다 · 과거 해요체","모르다 follows the 르 irregular pattern: 몰랐어요.","모르다는 르 불규칙 활용을 해요."]
    ],
    order: [
      ["저는 [학생이에요].","이에요학생 학생예요","I am a student","학생이라고 소개하기","Put 이에요 after 학생, which ends in a consonant.","학생은 받침이 있으므로 이에요를 붙여요."],
      ["저는 [밥을] 먹어요.","을밥 밥를","Rice as the object","밥을 목적어로","The object marker comes after 밥.","목적격 조사는 명사 뒤에 와요."],
      ["저는 [학교에] 가요.","에학교 학교를에","To school","학교를 목적지로","Put 에 after the destination 학교.","목적지 뒤에 에를 붙여요."],
      ["저는 [작은] 가방을 샀어요.","작다 작고서","Small · modify a noun","작다 · 명사 꾸미기","작은 comes before the noun it describes.","작다는 명사 앞에서 작은이 돼요."],
      ["저는 어제 [산] 책을 읽었어요.","사다 샀다","Bought · modify a noun","사다 · 과거 관형형","산 before a noun means bought.","사다의 과거 관형형은 산이에요."],
      ["저는 내일 [만날] 친구에게 전화했어요.","만나다 만나고","Will meet · modify a noun","만나다 · 미래 관형형","Use 만날 before a noun for a future meeting.","앞으로 만나는 사람은 만날 친구라고 해요."]
    ],
    links: [
      ["비가 [와서] 우산을 써요.","오아서 오어서","오다 · because","오다 · 이유","오다 + 아서 becomes 와서.","오다와 아서가 만나 와서가 돼요."],
      ["밥을 [먹고] 학교에 가요.","먹이고서 먹고를","먹다 · and then","먹다 · 순서","Attach 고 to 먹 to link actions.","먹다의 어간에 고를 붙여 행동을 이어요."],
      ["날씨가 [춥지만] 산책해요.","추우지만 춥지면","춥다 · although","춥다 · 대조","지만 marks contrast and keeps the ㅂ in 춥다.","지만 앞에서는 춥다의 ㅂ을 유지해요."],
      ["음악을 [들으면서] 공부해요.","듣으면서 듣면서","듣다 · while","듣다 · 동시 동작","듣다 becomes 들으면서 for simultaneous actions.","듣다에 으면서를 붙이면 들으면서가 돼요."],
      ["시간이 [있으면] 같이 가요.","있면 있어면","있다 · if","있다 · 조건","Use 으면 after the consonant in 있.","있에는 받침이 있어 으면을 붙여요."],
      ["길이 [막히더라도] 꼭 갈게요.","막히드라도 막힐더라도","막히다 · even if","막히다 · 양보","더라도 introduces a condition that will not change the outcome.","더라도는 앞의 상황과 관계없이 뒤의 행동을 한다는 뜻이에요."]
    ],
    honorifics: [
      ["선생님[께서] 오세요.","께 에게","Honorific subject marker","높임 주격 조사","께서 is the honorific subject marker.","‘께서’는 ‘이/가’의 높임 표현이에요."],
      ["할머니께서 집에 [계세요].","가세요 오세요","있다 · honorific location","있다 · 높임말","Use 계세요 for someone’s presence.","위치를 나타내는 ‘있다’의 높임말은 ‘계시다’예요."],
      ["할아버지께서 밥을 [드세요].","들으세요 읽으세요","먹다 · honorific","먹다 · 높임말","드세요 is a respectful way to say eat.","드시다는 먹다의 높임말이에요."],
      ["어머니께서 [주무세요].","걸으세요 앉으세요","자다 · honorific","자다 · 높임말","주무시다 is the respectful form of 자다.","주무시다는 자다의 높임말이에요."],
      ["저는 교수님께 책을 [드렸어요].","드리었아요 줬으세요","Give respectfully · past","드리다 · 과거","드리다 is humble and 드렸어요 is its past form.","드리다는 주다의 낮춤말이에요."],
      ["제가 선생님을 [뵈었어요].","봬었어요 뵈였어요","뵈다 · uncontracted past","뵈다 · 줄이지 않은 과거형","뵈다 takes 었어요. This also contracts to 뵀어요.","뵈었어요는 뵀어요로 줄일 수 있어요."]
    ],
    everyday: [
      ["커피 한 잔 [주세요].","자세요 보세요","Ask for coffee politely","커피 주문하기","주세요 is a polite request for something.","무언가를 요청할 때 주세요를 써요."],
      ["이거 [얼마예요]?","얼마이에요 얼마에요","Ask the price","가격 묻기","얼마 ends in a vowel, so add 예요.","얼마 뒤에는 예요를 붙여요."],
      ["처음 [뵙겠습니다].","봽겠습니다 뵙겠읍니다","Formal first greeting","첫 만남의 격식 있는 인사","처음 뵙겠습니다 is a formal first greeting.","처음 만난 사람에게 정중하게 하는 인사예요."],
      ["늦어서 [죄송합니다].","죄송함니다 죄송합니디","Apologize formally","격식 있게 사과하기","죄송합니다 is a formal apology.","정중하게 사과할 때 죄송합니다라고 해요."],
      ["다시 한번 [말씀해] 주세요.","말씀이 말씀을해요","Please say it again","다시 말해 달라고 요청하기","말씀해 주세요 asks someone to speak politely and respectfully.","말씀해 주세요는 상대에게 말을 요청하는 정중한 표현이에요."],
      ["잠시 [기다려] 주시겠어요?","기다리어라 기다려서요","Ask someone to wait","기다리다 · 정중한 요청","기다리다 becomes 기다려 before 주시겠어요.","기다려 주시겠어요는 정중하게 기다림을 요청하는 표현이에요."]
    ]
  }
  const previousKey = 'tabbit.previous.ko'
  const spelling = [
    ['ㄴ + ㅏ', '나', '너 다', 'na'], ['ㅂ + ㅏ', '바', '파 버', 'ba'],
    ['ㅁ + ㅣ', '미', '무 니', 'mi'], ['ㅎ + ㅏ', '하', '허 아', 'ha'],
    ['ㅅ + ㅏ + ㄴ', '산', '선 상', 'san'], ['ㅁ + ㅜ + ㄴ', '문', '물 민', 'mun'],
    ['ㄸ + ㅏ + ㄹ', '딸', '달 땅', 'ttal'], ['ㅃ + ㅏ + ㅇ', '빵', '방 빤', 'ppang'],
    ['ㄱ + ㅝ + ㄴ', '권', '관 건', 'gwon'], ['ㅅ + ㅟ + ㄴ', '쉰', '신 순', 'swin'],
    ['ㅎ + ㅡ + ㄺ', '흙', '흑 흘', 'heuk'], ['ㅅ + ㅏ + ㄻ', '삶', '삼 살', 'sam'],
    ['ㄱ + ㅏ + ㅄ', '값', '갑 갓', 'gap'], ['ㄴ + ㅓ + ㄳ', '넋', '넉 넛', 'neok']
  ]
  spelling.forEach(([parts, answer, , sound], n) => {
    messagesEN['spell' + n] = parts + ' makes ' + answer + ' (' + sound + ').'
    messagesKO['spell' + n] = parts + ' → ' + answer
  })
  for (const [skill, group] of Object.entries(rows)) {
    group.forEach(([, , en, ko, reason, explanation], level) => {
      const id = skill + level
      messagesEN[id + 'Cue'] = en
      messagesKO[id + 'Cue'] = ko
      messagesEN[id + 'Why'] = reason
      messagesKO[id + 'Why'] = explanation
    })
  }

  function select(data) {
    const plan = learning.plan(data)
    const last = localStorage.getItem(previousKey)
    if (!data.total && !last) Object.assign(plan, { skill: 'hangul', level: 0 })
    if (last && last.split(':')[0] === plan.skill && plan.mode !== 'review') {
      const pool = learning.skills.filter(s => s !== plan.skill)
      const skill = pool[Math.floor(Math.random() * pool.length)]
      return { skill, level: data.skills[skill].level, mode: 'current' }
    }
    if (plan.skill === 'hangul' && !plan.frame) {
      const count = data.skills.hangul.total
      if (count) {
        const n = plan.level === 0 ? (count - 1) % 4 : 2 * plan.level + 2 + count % 2
        plan.frame = 'hangul:' + plan.level + ':' + n
      }
    }
    return plan
  }

  function build(plan) {
    const { skill, level } = plan
    if (skill === 'hangul' && plan.frame?.split(':').length === 3) {
      const n = Number(plan.frame.split(':')[2])
      const [parts, answer, others] = spelling[n]
      return [skill, parts + ' = ___', [answer, ...others.split(' ')], answer, '', 'spell' + n, null, { ...plan, cue: 'hangul' }]
    }
    const [pattern, others] = rows[skill][level]
    const [, answer] = pattern.match(/\[(.+?)\]/)
    const id = skill + level
    const frame = skill + ':' + level
    return [skill, pattern.replace('[' + answer + ']', '___'), [answer, ...others.split(' ')],
      answer, '', id + 'Why', null, { ...plan, frame, cue: id + 'Cue' }]
  }

  async function generate(model, signal, plan, recent) {
    const question = build(plan)
    const [before, after] = question[1].split('___')
    const answer = question[3]
    const fixed = before + answer
    const ending = /^[.!?]$/.test(after)
    // A fixed ending retains the required register and tense. For particles keep the noun.
    const anchor = ending ? fixed + after : fixed + after.split(' ')[0]
    const instruction = ending ? 'ending exactly with' : 'starting exactly with'
    for (let attempt = 0; attempt < 2; attempt++) {
      const raw = await model.prompt(`Write one natural level ${plan.level + 1} of 6 Korean sentence in Hangul ${instruction} "${anchor}". ${ending ? 'Add a short time or place before it.' : 'Complete it with a natural predicate in polite speech.'} Keep the meaning of "${before + answer + after}". Use at most 12 words. Return the whole sentence in JSON.`,
        { signal, responseConstraint })
      let full
      try { full = JSON.parse(raw)?.sentence?.trim().normalize('NFC') } catch { continue }
      if (!full || !/^[가-힣][가-힣 ,]{2,78}[.!?]$/.test(full)) continue
      if (ending ? !full.endsWith(anchor) : !full.startsWith(anchor + ' ')) continue
      if (full === anchor || full.split(anchor).length !== 2) continue
      const sentence = full.replace(anchor, anchor.replace(fixed, before + '___'))
      if (recent.some(q => q.sentence === sentence)) continue
      question[1] = sentence
      return question
    }
    throw new QuizError('format')
  }

  function initials(word) {
    return Array.from(word, char => 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((char.charCodeAt(0) - 44032) / 588)] || char).join('')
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
  return { build, select, generate, initials, tiles, previousKey }
})()
