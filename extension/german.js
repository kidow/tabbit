// German lesson content. All assessment keys remain local, including AI-assisted dialogues.
const german = (() => {
  const units = [
    { cards: [["Hallo!","deGloss0","","Hallo"],["Tschüss!","deGloss1","","Tschüss"],["Auf Wiedersehen!","deGloss2","","Wiedersehen"]],
      dialogues: [["Hallo!","Hallo!"],["Bis morgen!","Tschüss!"],["Auf Wiedersehen!","Auf Wiedersehen!"]] },
    { cards: [["Ich heiße Mina.","deGloss3","","heiße"],["Wie heißt du?","deGloss4","","heißt"],["Wie heißen Sie?","deGloss5","","Sie"]],
      dialogues: [["Wie heißt du?","Ich heiße Mina."],["Und du?","Ich bin Tom."],["Wie heißen Sie?","Ich heiße Kim."]] },
    { cards: [["Ich wohne in Seoul.","deGloss6","","wohne"],["Ich komme aus Korea.","deGloss7","","komme"],["Ich lerne Deutsch.","deGloss8","","lerne"]],
      dialogues: [["Wo wohnst du?","In Seoul."],["Woher kommst du?","Aus Korea."],["Was lernst du?","Deutsch."]] },
    { cards: [["Dreizehn.","deGloss9","","Dreizehn"],["Dreißig.","deGloss10","","Dreißig"],["Drei.","deGloss11","","Drei"]],
      dialogues: [["Wie alt bist du?","Dreizehn."],["Wie viele Tage hat der April?","Dreißig."],["Wie viele Kinder hast du?","Drei."]] },
    { cards: [["der Apfel","deGloss12","","der"],["die Lampe","deGloss13","","die"],["das Buch","deGloss14","","das"]],
      dialogues: [["Was ist das?","Ein Apfel."],["Was leuchtet?","Die Lampe."],["Was liest du?","Ein Buch."]] },
    { cards: [["Ich habe zwei Brüder.","deGloss15","","Brüder"],["Drei Bücher liegen hier.","deGloss16","","Bücher"],["Ich kaufe vier Äpfel.","deGloss17","","Äpfel"]],
      dialogues: [["Wie viele Brüder hast du?","Zwei."],["Was liegt hier?","Drei Bücher."],["Was kaufst du?","Vier Äpfel."]] },
    { cards: [["Ich möchte einen Apfel.","deGloss18","","einen"],["Ich nehme eine Brezel.","deGloss19","","eine"],["Ich kaufe ein Brot.","deGloss20","","ein"]],
      dialogues: [["Was möchten Sie?","Einen Apfel, bitte."],["Was nehmen Sie?","Eine Brezel, bitte."],["Was kaufen Sie?","Ein Brot."]] },
    { cards: [["Was kostet das?","deGloss21","","kostet"],["Das ist teuer.","deGloss22","","teuer"],["Ich brauche kein Brot.","deGloss23","","kein"]],
      dialogues: [["Was kostet das?","Drei Euro."],["Ist das billig?","Nein, das ist teuer."],["Brauchst du Brot?","Nein, danke."]] },
    { cards: [["Am Montag habe ich Zeit.","deGloss24","","habe"],["Um sieben Uhr komme ich.","deGloss25","","komme"],["Heute spiele ich Tennis.","deGloss26","","spiele"]],
      dialogues: [["Wann hast du Zeit?","Am Montag."],["Wann kommst du?","Um sieben Uhr."],["Was machst du heute?","Ich spiele Tennis."]] },
    { cards: [["Ich spiele gern Tennis.","deGloss27","","spiele"],["Ich lese gern.","deGloss28","","lese"],["Ich höre Musik.","deGloss29","","höre"]],
      dialogues: [["Spielst du gern Tennis?","Ja, sehr gern."],["Was machst du gern?","Ich lese gern."],["Was hörst du?","Musik."]] },
    { cards: [["Ich stehe um sieben Uhr auf.","deGloss30","","auf"],["Ich kaufe heute ein.","deGloss31","","ein"],["Ich rufe dich an.","deGloss32","","an"]],
      dialogues: [["Wann stehst du auf?","Um sieben Uhr."],["Was machst du heute?","Ich kaufe ein."],["Rufst du mich an?","Ja, gleich."]] },
    { cards: [["Ich kann nicht kommen.","deGloss33","","kommen"],["Ich muss arbeiten.","deGloss34","","arbeiten"],["Ja, gern!","deGloss35","","gern"]],
      dialogues: [["Kommst du zur Party?","Leider kann ich nicht kommen."],["Warum kommst du nicht?","Ich muss arbeiten."],["Kommst du mit?","Ja, gern!"]] }
  ]
  const icons=['<path fill="#81be83" d="M60 33Q60 7 90 12Q84 34 60 33Z"/><path d="M57 46Q59 28 48 18" fill="none"/><path fill="#ff866c" d="M57 40C15 18 5 71 32 99Q41 109 57 102Q77 111 86 96C110 60 94 20 57 40Z"/><path d="M30 63q0-10 8-12" stroke="#ffddd0" stroke-width="7" fill="none"/>','<path d="M60 54V96M36 98H84M82 56V76"/><path fill="#ffbc6b" d="M37 19H83L103 62H17Z"/><circle cx="82" cy="79" r="4" fill="#ffbc6b"/>','<rect x="23" y="14" width="74" height="92" rx="10" fill="#8362df"/><path fill="white" d="M97 86H34a10 10 0 0 0 0 20h63Z"/><path fill="#ffb45c" d="M65 15V53L74 44L83 53V15Z"/>']
  const art=n=>'<svg class="apple" viewBox="0 0 120 120" stroke="#392b60" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>'
  const genders = ['deMasc','deFem','deNeut']
  const plurals = ['die Äpfel','die Lampen','die Bücher']
  const distractors = [
    ['Zwei Euro.', 'Ein Buch.'], ['Aus Korea.', 'Um drei Uhr.'],
    ['Zwei Äpfel.', 'Am Montag.'], ['In Seoul.', 'Guten Tag!'],
    ['Um sieben Uhr.', 'Aus Korea.'], ['Am Montag.', 'In Berlin.'],
    ['In Berlin.', 'Am Dienstag.'], ['Am Montag.', 'In Seoul.'],
    ['Ein Buch.', 'Zwei Euro.'], ['Am Montag.', 'In Seoul.'],
    ['In Korea.', 'Ein Apfel.'], ['In Berlin.', 'Zwei Bücher.']
  ]
  const special = {
    4: ['deGender', ['der','die','das'], ['Apfel','Lampe','Buch']],
    5: ['dePlural', [['Brüder','Bruder','Brüdern'],['Bücher','Buch','Büchern'],['Äpfel','Apfel','Äpfeln']], ['der Bruder','das Buch','der Apfel']],
    6: ['deCase', ['ein','eine','einen'], ['der Apfel','die Brezel','das Brot']],
    10: ['deVerb', ['ein','auf','an'], ['aufstehen','einkaufen','anrufen']]
  }
  const orders = [
    ['Am Montag','habe','ich','Zeit'],
    ['Um sieben Uhr','komme','ich'],
    ['Heute','spiele','ich','Tennis']
  ]
  const normalize = s => s.normalize('NFC').trim().replace(/\s+/g,' ')
  function compare(input, expected) {
    const a = normalize(input), b = normalize(expected)
    if (a===b || (b.includes('ß') && a===b.replaceAll('ß','ss'))) return 'hit'
    if (a.toLowerCase()===b.toLowerCase()) return 'deCapital'
    const plain = s => s.normalize('NFD').replace(/\u0308/g,'')
    return plain(a)===plain(b) ? 'deUmlaut' : 'miss'
  }
  function exercise(unit,step,data) {
    const index = Math.floor(step/4), kind = step%4
    const {cards,dialogues} = units[unit]
    const [phrase,gloss,,word] = cards[index]
    const [line,reply] = dialogues[index]
    const numbers = ['13','30','3']
    const numeric = unit===3 && kind===1
    const task = { unit,index,kind,phrase,gloss,word,line, numeric,
      mode:'current', frame:'de:'+unit+':'+step, reason:kind===2?'deReply'+(3*unit+index):gloss,
      skill:['deMeaning','deListening','deDialogue','deSpelling'][kind],
      answer:[gloss,numeric?numbers[index]:phrase,reply,word][kind], format:'choice' }
    let options = kind===0 ? cards.map(c=>c[1]) : kind===1 ? numeric?numbers:cards.map(c=>c[0])
      : kind===2 ? [reply,...distractors[unit]] : []
    if (kind===3) {
      if (special[unit]) {
        const [skill,choices,clues] = special[unit]
        options = unit===5 ? choices[index] : choices
        Object.assign(task,{kind:4,skill,clue:clues[index],reason:'deTip'+unit})
      } else if (unit===8) {
        const [start,...parts] = orders[index]
        Object.assign(task,{kind:5,skill:'deOrder',format:'deOrder',start,parts,
          answer:parts.join(' '),reason:'deTip8',placed:[]})
        options = parts
      } else {
        if ([1,2,9,11].includes(unit) && word[0]===word[0].toLowerCase()) task.skill='deVerb'
        const area = data.skills[task.skill]
        task.format = unit===2 || index===2 || area.format?.stage>=2 || learning.questionFormat(data,task.skill)==='direct' ? 'direct':'guided'
        task.prefix = task.format==='guided' ? word.slice(0,unit===1 && index===0 ? 3 : Math.ceil(word.length/3)) : ''
      }
    }
    task.options = curriculum.choices('',options)
    if (task.kind===5 && task.options.join(' ')===task.answer) task.options.reverse()
    task.level = data.skills[task.skill].level
    return task
  }

  // Only show A1 sentences built from known names and complete predicates.
  // Free-form Nano output can have correct punctuation but incorrect verb order.
  const names = ['Lea','Anna','Ben','Max','Lisa','Paul','Lena','Jonas']
  const scenes = [
    ['trifft einen Freund', 'geht nach Hause', 'verlässt den Laden'],
    ['trifft Tom', 'ist neu im Kurs', 'ist auf einer Party'],
    ['ist im Sprachkurs', 'trifft eine Kollegin', 'ist neu in der Stadt'],
    ['hat Geburtstag', 'ist im Unterricht', 'spricht über Familie'],
    ['zeigt auf etwas', 'ist im Wohnzimmer', 'sitzt auf dem Sofa'],
    ['zeigt ein Familienfoto', 'ist im Zimmer', 'ist auf dem Markt'],
    ['steht an der Kasse', 'ist in der Bäckerei', 'kauft ein'],
    ['sieht ein Preisschild', 'ist im Laden', 'schreibt eine Einkaufsliste'],
    ['plant ein Treffen', 'wartet am Bahnhof', 'ruft einen Freund an'],
    ['ist im Sportverein', 'spricht über Hobbys', 'trägt Kopfhörer'],
    ['spricht über den Morgen', 'plant den Tag', 'braucht Hilfe'],
    ['plant eine Party', 'bekommt eine Absage', 'geht ins Kino']
  ]
  async function generate(model,signal,unit,index) {
    const [line,reply] = units[unit].dialogues[index]
    const actions = [scenes[unit][index],'trifft eine Freundin','spricht mit einem Freund']
    const prompt = `Dialog: „${line}“ – „${reply}“. Wähle die passendste Situation vor diesem Dialog und einen Namen für die Person. Antworte als JSON mit name und action.`
    const responseConstraint = {
      type:'object', required:['name','action'], additionalProperties:false,
      properties:{name:{type:'string',enum:names},action:{type:'string',enum:actions}}
    }
    const raw = await model.prompt(prompt,{signal,responseConstraint})
    let scene
    try { scene = JSON.parse(raw) } catch { throw new QuizError('format') }
    if (!names.includes(scene?.name) || !actions.includes(scene?.action)) throw new QuizError('format')
    return scene.name+' '+scene.action+'. '+line
  }
  return {units, exercise, generate, compare, art, genders, plurals}
})()
