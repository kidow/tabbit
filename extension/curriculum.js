// Brackets mark the assessed word. Nano completes the context, never the answer key.
const curriculum = (() => {
  const rows = {
    시제: [
      ['She [plays]|He [eats]', '현재형', '현재시제에서 주어가 3인칭 단수이면 동사에 -s를 붙여요.'],
      ['I am [writing]|We are [making]', '현재진행형', '진행형은 be동사 뒤에 동사의 -ing형을 써요.'],
      ['They have already [chosen]|She has just [written]', '현재완료', '현재완료는 have나 has 뒤에 과거분사를 써요.'],
      ['By the time we arrived, they had [taken]|Before the guests arrived, I had [made]', '과거완료', '과거의 한 시점보다 먼저 끝난 일은 had와 과거분사로 나타내요.'],
      ['By next spring, we will have [built]|By Friday, she will have [written]', '미래완료', '미래의 특정 시점까지 완료될 일에는 will have 뒤에 과거분사를 써요.'],
      ['Had we known earlier, we would have [chosen]|Had I been consulted, I would have [taken]', '가정법 과거완료', '과거에 실현되지 않은 결과를 나타낼 때 would have 뒤에 과거분사를 써요.']
    ],
    어휘: [
      ['I drink [water]|She drinks [water]', '물', '물은 영어로 water예요.'],
      ['May I [borrow] your|Could I [borrow] your', '빌리다', '물건을 빌려 올 때는 borrow, 빌려줄 때는 lend를 써요.'],
      ['We need to [make] a decision|They had to [make] a decision', '결정을 내리다', '결정을 내리다는 make a decision이라고 해요.'],
      ['We must [meet] the deadline|They struggled to [meet] the deadline', '기한을 맞추다', '기한을 지키다는 meet the deadline이라고 해요.'],
      ['We need to [weigh] the risks|The board must [weigh] the risks', '위험을 저울질하다', 'weigh는 무게를 재거나 신중히 따져 본다는 뜻이에요.'],
      ['The findings [cast] doubt on|These discrepancies [cast] doubt on', '의문을 제기하다', 'cast doubt on은 어떤 주장의 신빙성에 의문을 제기한다는 뜻이에요.']
    ],
    전치사: [
      ['We meet [at] noon|I wake up [at] seven', '시각 앞의 전치사', '구체적인 시각 앞에는 at을 써요.'],
      ['We meet [on] Mondays|She works [on] Fridays', '요일 앞의 전치사', '요일 앞에는 on을 써요.'],
      ['They are interested [in]|She is interested [in]', '관심이 있다', 'be interested in 뒤에 관심의 대상을 써요.'],
      ['Our success depends [on]|The outcome depends [on]', '의존하다', 'depend on은 ~에 달려 있다는 뜻이에요.'],
      ['The committee objected [to]|Residents strongly objected [to]', '반대하다', 'object to 뒤에는 명사나 동명사가 와요.'],
      ['His explanation was at odds [with]|Their findings were at odds [with]', '상충하다', 'at odds with는 ~와 일치하지 않는다는 뜻이에요.']
    ],
    조동사: [
      ['I can [play]|We can [make]', 'can', '조동사 can 뒤에는 동사원형이 와요.'],
      ['We should [take]|He should [bring]', 'should', '조동사 should 뒤에는 동사원형이 와요.'],
      ['They might [choose]|She might [buy]', 'might', '가능성을 나타내는 might 뒤에는 동사원형을 써요.'],
      ['She must have [taken]|They must have [eaten]', 'must have', '과거에 대한 강한 추측은 must have 뒤에 과거분사를 써요.'],
      ['We need not have [bought]|They need not have [brought]', 'need not have', '굳이 하지 않아도 됐던 일에는 need not have 뒤에 과거분사를 써요.'],
      ['We might well have [chosen]|They might well have [made]', 'might well have', '과거의 가능성을 강조하는 might well have 뒤에는 과거분사가 와요.']
    ],
    관계사: [
      ['I know a boy [who] likes|I have a friend [who] loves', '사람을 가리키는 주격 관계대명사', '사람을 설명하는 절에서 주어 역할을 하는 who를 써요.'],
      ['This is the park [where] we|This is the place [where] I', '장소를 나타내는 관계부사', '장소를 설명할 때 관계부사 where를 써요.'],
      ['I remember the day [when] we|She remembers the day [when] she', '시간을 나타내는 관계부사', '시간을 설명할 때 관계부사 when을 써요.'],
      ['I met a writer [whose] book|We hired an engineer [whose] work', '소유격 관계대명사', '소유 관계를 나타낼 때 명사 앞에 whose를 써요.'],
      ['The person to [whom] I spoke|The colleague with [whom] I worked', '전치사 뒤의 목적격 관계대명사', '전치사 바로 뒤에서 사람을 가리킬 때 whom을 써요.'],
      ['The extent to [which] we can|The degree to [which] this policy', '정도나 범위를 설명하는 관계대명사', 'the extent 또는 the degree 뒤에서 to which는 어느 정도인지를 나타내요.']
    ]
  }
  const bases = { plays: 'play', eats: 'eat', writing: 'write', making: 'make', chosen: 'choose',
    written: 'write', taken: 'take', made: 'make', built: 'build', eaten: 'eat', bought: 'buy', brought: 'bring' }

  // A second focus at each level keeps two consecutive items from testing the same word.
  const alternatives = {
    어휘: [
      ['We eat [breakfast]|She makes [breakfast]', '아침 식사', '아침 식사는 breakfast라고 해요.'],
      ['I will [lend] you|She can [lend] you', '빌려주다', '빌려주는 사람이 주어라면 lend를 써요.'],
      ['We need to [take] a break|She decided to [take] a break', '잠깐 쉬다', '잠시 쉬다는 take a break라고 해요.'],
      ['We should [raise] awareness of|They hope to [raise] awareness of', '인식을 높이다', 'raise awareness of는 어떤 문제에 대한 인식을 높인다는 뜻이에요.'],
      ['We need to [address] the issue|The board agreed to [address] the issue', '문제를 다루다', 'address an issue는 문제를 다루거나 해결에 나선다는 뜻이에요.'],
      ['The report sheds [light] on|This research sheds [light] on', '실마리를 제공하다', 'shed light on은 어떤 문제를 이해하는 데 도움을 준다는 뜻이에요.']
    ],
    전치사: [
      ['She lives [in] London|We live [in] Seoul', '도시 안에', '도시 안에 산다고 할 때는 in을 써요.'],
      ['I was born [in] May|The course starts [in] June', '월 앞의 전치사', '달 이름 앞에는 in을 써요.'],
      ['The town is famous [for]|The restaurant is famous [for]', '무엇으로 유명하다', '유명한 이유나 특징 앞에 for를 써요.'],
      ['She is responsible [for]|They are responsible [for]', '책임을 지다', 'be responsible for 뒤에는 책임지는 대상을 써요.'],
      ['We must comply [with]|All applicants must comply [with]', '준수하다', '법이나 규칙을 따르다는 comply with라고 해요.'],
      ['The decision was made in lieu [of]|They accepted compensation in lieu [of]', '~ 대신에', 'in lieu of는 격식 있는 표현으로 ~ 대신에라는 뜻이에요.']
    ],
    관계사: [
      ['I have a dog [that] loves|I see a cat [that] likes', '동물을 가리키는 관계대명사', '동물을 설명하는 절을 that으로 연결할 수 있어요.'],
      ['I know a teacher [who] helps|She has a cousin [who] works', '사람을 가리키는 주격 관계대명사', '사람이 관계절의 주어일 때 who를 쓸 수 있어요.'],
      ['This is the reason [why] I|That is the reason [why] we', '이유를 나타내는 관계부사', '이유를 설명하는 관계부사 why는 the reason 뒤에 올 수 있어요.'],
      ['She missed the train, [which] meant|The meeting was cancelled, [which] gave', '앞 절 전체를 받는 관계대명사', '쉼표 뒤에서 앞 절 전체를 가리킬 때 which를 써요.'],
      ['The conditions under [which] we work|The circumstances in [which] the decision', '전치사 뒤에서 상황을 받는 관계대명사', '전치사 뒤에서 사물이나 상황을 가리킬 때 which를 써요.'],
      ['The witnesses, some of [whom] had|The delegates, many of [whom] were', '여럿 중 일부를 가리키는 목적격 관계대명사', '사람 중 일부를 가리킬 때 some of whom처럼 표현해요.']
    ]
  }

  function frame(plan, avoid) {
    const { skill, level } = plan
    const primary = rows[skill][level]
    const other = alternatives[skill]?.[level]
    const id = skill + ':' + level
    const age = row => {
      const index = avoid.indexOf(row[0].match(/\[(\w+)\]/)[1])
      return index < 0 ? Infinity : index
    }
    const alternate = other && (plan.frame ? plan.frame === id + ':2'
      : age(primary) === age(other) ? Math.random() < 0.5 : age(primary) < age(other))
    const [variants, topic, reason] = alternate ? other : primary
    const choices = variants.split('|')
    const fresh = choices.filter(s => !avoid.includes(s.match(/\[(\w+)\]/)[1]))
    const pool = fresh.length ? fresh : choices
    const template = pool[Math.floor(Math.random() * pool.length)]
    const [, answer] = template.match(/\[(\w+)\]/)
    const verb = skill === '시제' || skill === '조동사'
    const clue = verb ? topic + ' · 알맞은 형태를 써 보세요.'
      : topic + ' · ' + answer[0] + '로 시작하는 ' + answer.length + '글자'
    return { start: template.replace(/\[|\]/g, ''), blank: template.replace(/\[\w+\]/, '___'),
      answer, reason, clue, base: verb ? bases[answer] || answer : null,
      frame: alternate ? id + ':2' : id }
  }
  return { frame }
})()
