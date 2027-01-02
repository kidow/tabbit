// Brackets mark the assessed word. Nano completes the context, never the answer key.
const curriculum = (() => {
  const rows = {
    tense: [
      ['She [plays]|He [eats]', 'topic0', 'reason0'],
      ['I am [writing]|We are [making]', 'topic1', 'reason1'],
      ['They have already [chosen]|She has just [written]', 'topic2', 'reason2'],
      ['By the time we arrived, they had [taken]|Before the guests arrived, I had [made]', 'topic3', 'reason3'],
      ['By next spring, we will have [built]|By Friday, she will have [written]', 'topic4', 'reason4'],
      ['Had we known earlier, we would have [chosen]|Had I been consulted, I would have [taken]', 'topic5', 'reason5']
    ],
    vocabulary: [
      ['I drink [water]|She drinks [water]', 'topic6', 'reason6'],
      ['May I [borrow] your|Could I [borrow] your', 'topic7', 'reason7'],
      ['We need to [make] a decision|They had to [make] a decision', 'topic8', 'reason8'],
      ['We must [meet] the deadline|They struggled to [meet] the deadline', 'topic9', 'reason9'],
      ['We need to [weigh] the risks|The board must [weigh] the risks', 'topic10', 'reason10'],
      ['The findings [cast] doubt on|These discrepancies [cast] doubt on', 'topic11', 'reason11']
    ],
    preposition: [
      ['We meet [at] noon|I wake up [at] seven', 'topic12', 'reason12'],
      ['We meet [on] Mondays|She works [on] Fridays', 'topic13', 'reason13'],
      ['They are interested [in]|She is interested [in]', 'topic14', 'reason14'],
      ['Our success depends [on]|The outcome depends [on]', 'topic15', 'reason15'],
      ['The committee objected [to]|Residents strongly objected [to]', 'topic16', 'reason16'],
      ['His explanation was at odds [with]|Their findings were at odds [with]', 'topic17', 'reason17']
    ],
    modal: [
      ['I can [play]|We can [make]', 'topic18', 'reason18'],
      ['We should [take]|He should [bring]', 'topic19', 'reason19'],
      ['They might [choose]|She might [buy]', 'topic20', 'reason20'],
      ['She must have [taken]|They must have [eaten]', 'topic21', 'reason21'],
      ['We need not have [bought]|They need not have [brought]', 'topic22', 'reason22'],
      ['We might well have [chosen]|They might well have [made]', 'topic23', 'reason23']
    ],
    relative: [
      ['I know a boy [who] likes|I have a friend [who] loves', 'topic24', 'reason24'],
      ['This is the park [where] we|This is the place [where] I', 'topic25', 'reason25'],
      ['I remember the day [when] we|She remembers the day [when] she', 'topic26', 'reason26'],
      ['I met a writer [whose] book|We hired an engineer [whose] work', 'topic27', 'reason27'],
      ['The person to [whom] I spoke|The colleague with [whom] I worked', 'topic28', 'reason28'],
      ['The extent to [which] we can|The degree to [which] this policy', 'topic29', 'reason29']
    ]
  }
  const bases = { plays: 'play', eats: 'eat', writing: 'write', making: 'make', chosen: 'choose',
    written: 'write', taken: 'take', made: 'make', built: 'build', eaten: 'eat', bought: 'buy', brought: 'bring' }

  // A second focus at each level keeps two consecutive items from testing the same word.
  const alternatives = {
    vocabulary: [
      ['We eat [breakfast]|She makes [breakfast]', 'topic30', 'reason30'],
      ['I will [lend] you|She can [lend] you', 'topic31', 'reason31'],
      ['We need to [take] a break|She decided to [take] a break', 'topic32', 'reason32'],
      ['We should [raise] awareness of|They hope to [raise] awareness of', 'topic33', 'reason33'],
      ['We need to [address] the issue|The board agreed to [address] the issue', 'topic34', 'reason34'],
      ['The report sheds [light] on|This research sheds [light] on', 'topic35', 'reason35']
    ],
    preposition: [
      ['She lives [in] London|We live [in] Seoul', 'topic36', 'reason36'],
      ['I was born [in] May|The course starts [in] June', 'topic37', 'reason37'],
      ['The town is famous [for]|The restaurant is famous [for]', 'topic38', 'reason38'],
      ['She is responsible [for]|They are responsible [for]', 'topic39', 'reason39'],
      ['We must comply [with]|All applicants must comply [with]', 'topic40', 'reason40'],
      ['The decision was made in lieu [of]|They accepted compensation in lieu [of]', 'topic41', 'reason41']
    ],
    relative: [
      ['I have a dog [that] loves|I see a cat [that] likes', 'topic42', 'reason42'],
      ['I know a teacher [who] helps|She has a cousin [who] works', 'topic43', 'reason43'],
      ['This is the reason [why] I|That is the reason [why] we', 'topic44', 'reason44'],
      ['She missed the train, [which] meant|The meeting was cancelled, [which] gave', 'topic45', 'reason45'],
      ['The conditions under [which] we work|The circumstances in [which] the decision', 'topic46', 'reason46'],
      ['The witnesses, some of [whom] had|The delegates, many of [whom] were', 'topic47', 'reason47']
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
    const verb = skill === 'tense' || skill === 'modal'
    const clue = { topic, verb }
    return { start: template.replace(/\[|\]/g, ''), blank: template.replace(/\[\w+\]/, '___'),
      answer, reason, clue, base: verb ? bases[answer] || answer : null,
      frame: alternate ? id + ':2' : id }
  }
  // Keep distractors tied to the tested construction, not to generated prose.
  const distractors = {
    plays: 'play playing', eats: 'eat eating', writing: 'write writes', making: 'make makes',
    chosen: 'choose choosing', written: 'write writing', taken: 'take taking', made: 'make making',
    built: 'build building', eaten: 'eat eating', bought: 'buy buying', brought: 'bring bringing',
    play: 'plays playing', make: 'makes making', take: 'takes taking', bring: 'brings bringing',
    choose: 'chooses choosing', buy: 'buys buying',
    water: 'weather waiter', breakfast: 'breakthrough bedroom', borrow: 'borrows borrowing', lend: 'lends lending',
    meet: 'do arrive', weigh: 'weight wait', cast: 'throw put', raise: 'rise grow',
    address: 'arrive reply', light: 'lamp bright',
    at: 'in on', on: 'at in', in: 'on at', to: 'on at', with: 'at of', for: 'at by', of: 'to at',
    who: 'whose whom', where: 'whose whom', when: 'whose whom', whose: 'whom where',
    whom: 'who whose', which: 'whose whom', that: 'whose whom', why: 'whose whom'
  }
  function choices(answer, options) {
    const items = options ? [...options] : [answer, ...distractors[answer].split(' ')]
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[items[i], items[j]] = [items[j], items[i]]
    }
    return items
  }
  return { frame, choices }
})()
