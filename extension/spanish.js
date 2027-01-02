// Each unit has three expressions. Dialogues keep the target and reply fixed.
const spanish = (() => {
  const units = [
    { cards: [["Hola.","esGloss0_0","올라","Hola"],["Hasta luego.","esGloss0_1","아스타 루에고","luego"],["Gracias.","esGloss0_2","그라시아스","Gracias"]],
      dialogues: [["Gracias.","De nada."],["Hasta luego.","Hasta mañana."],["¡Hola!","¡Hola!"]] },
    { cards: [["Me llamo Ana.","esGloss1_0","메 야모 아나","llamo"],["Mucho gusto.","esGloss1_1","무초 구스토","gusto"],["Igualmente.","esGloss1_2","이구알멘테","Igualmente"]],
      dialogues: [["¿Cómo te llamas?","Me llamo Ana."],["Mucho gusto.","Igualmente."],["¿Quién es ella?","Es Ana."]] },
    { cards: [["Soy de Corea.","esGloss2_0","소이 데 코레아","Soy"],["Hablo español.","esGloss2_1","아블로 에스파뇰","Hablo"],["Vivo en Seúl.","esGloss2_2","비보 엔 세울","Vivo"]],
      dialogues: [["¿De dónde eres?","Soy de Corea."],["¿Hablas español?","Sí, un poco."],["¿Dónde vives?","En Seúl."]] },
    { cards: [["No entiendo.","esGloss3_0","노 엔티엔도","entiendo"],["Más despacio.","esGloss3_1","마스 데스파시오","despacio"],["Otra vez.","esGloss3_2","오트라 베스","vez"]],
      dialogues: [["¿Entiendes?","No entiendo."],["¿Hablo demasiado rápido?","Más despacio, por favor."],["¿Lo repito?","Sí, otra vez."]] },
    { cards: [["Tengo veinte años.","esGloss4_0","텡고 베인테 아뇨스","Tengo"],["Tengo dos libros.","esGloss4_1","텡고 도스 리브로스","dos"],["Son las tres.","esGloss4_2","손 라스 트레스","tres"]],
      dialogues: [["¿Cuántos años tienes?","Tengo veinte años."],["¿Cuántos libros tienes?","Dos libros."],["¿Qué hora es?","Son las tres."]] },
    { cards: [["La mesa","esGloss5_0","라 메사","La"],["El libro","esGloss5_1","엘 리브로","El"],["La silla","esGloss5_2","라 시야","silla"]],
      dialogues: [["¿Qué es esto?","Una mesa."],["¿Qué lees?","Un libro."],["¿Dónde me siento?","En la silla."]] },
    { cards: [["Un café, por favor.","esGloss6_0","운 카페 포르 파보르","café"],["Agua, por favor.","esGloss6_1","아구아 포르 파보르","Agua"],["La cuenta, por favor.","esGloss6_2","라 쿠엔타 포르 파보르","cuenta"]],
      dialogues: [["¿Qué desea tomar?","Un café, por favor."],["¿Agua o zumo?","Agua, por favor."],["¿Algo más?","La cuenta, por favor."]] },
    { cards: [["¿Cuánto cuesta?","esGloss7_0","쿠안토 쿠에스타","Cuánto"],["Es caro.","esGloss7_1","에스 카로","caro"],["Es barato.","esGloss7_2","에스 바라토","barato"]],
      dialogues: [["¿Cuánto cuesta?","Tres euros."],["¿Cuesta mucho?","Sí, es caro."],["¿Cuesta poco?","Sí, es barato."]] },
    { cards: [["¿Dónde está la estación?","esGloss8_0","돈데 에스타 라 에스타시온","Dónde"],["Está cerca.","esGloss8_1","에스타 세르카","cerca"],["Está lejos.","esGloss8_2","에스타 레호스","lejos"]],
      dialogues: [["¿Dónde está la estación?","Está aquí."],["¿Está cerca?","Sí, muy cerca."],["¿Está lejos?","Sí, muy lejos."]] },
    { cards: [["Estoy bien.","esGloss9_0","에스토이 비엔","Estoy"],["Soy estudiante.","esGloss9_1","소이 에스투디안테","Soy"],["Tengo hambre.","esGloss9_2","텡고 암브레","hambre"]],
      dialogues: [["¿Cómo estás?","Estoy bien."],["¿A qué te dedicas?","Soy estudiante."],["¿Tienes hambre?","Sí, quiero comer."]] },
    { cards: [["Me gusta el café.","esGloss10_0","메 구스타 엘 카페","gusta"],["Me gusta leer.","esGloss10_1","메 구스타 레에르","leer"],["Me gustan los libros.","esGloss10_2","메 구스탄 로스 리브로스","gustan"]],
      dialogues: [["¿Qué te gusta beber?","Me gusta el café."],["¿Te gusta leer?","Sí, mucho."],["¿Qué te gusta leer?","Libros."]] },
    { cards: [["Estudio español.","esGloss11_0","에스투디오 에스파뇰","español"],["Como a las dos.","esGloss11_1","코모 아 라스 도스","Como"],["Trabajo aquí.","esGloss11_2","트라바호 아키","Trabajo"]],
      dialogues: [["¿Qué estudias?","Estudio español."],["¿A qué hora comes?","A las dos."],["¿Dónde trabajas?","Aquí."]] }
  ]
  // Each pair answers a different intent from its dialogue.
  const distractors = [
    ["Hasta luego.","Mucho gusto.","De nada.","Soy de Corea.","Dos libros.","Un café, por favor."],
    ["Soy de Perú.","Tengo veinte años.","Hasta luego.","No entiendo.","En casa.","A las dos."],
    ["Soy estudiante.","Me llamo Luis.","Es barato.","A las tres.","Tengo veinte años.","Tres euros."],
    ["Son tres euros.","Vivo en Lima.","Es una mesa.","Soy estudiante.","Un libro.","En Madrid."],
    ["Me llamo Rosa.","Vivo en Lima.","Tengo hambre.","Está lejos.","Soy de Perú.","Muchas gracias."],
    ["A las tres.","Tengo hambre.","Es viernes.","Vivo aquí.","Me llamo Ana.","Dos euros."],
    ["Estoy bien.","Soy de Perú.","Es lunes.","Son las tres.","Hasta mañana.","Vivo en Lima."],
    ["Me llamo Luis.","En la mesa.","Es martes.","Soy de Perú.","Hasta luego.","A las dos."],
    ["Son las diez.","Tengo hambre.","Es mi libro.","Tengo veinte años.","Me llamo Rosa.","Tres euros."],
    ["Un libro.","A las dos.","Está cerca.","Dos cafés.","Vivo en Lima.","Son las tres."],
    ["Me gusta leer.","Dos libros.","Es martes.","A las cinco.","Un café.","En la mesa."],
    ["A las dos.","En el café.","Soy de Perú.","Me llamo Ana.","Son cinco euros.","A las tres."]
  ]
  const normalize = s => s.normalize('NFC').trim().toLowerCase()
  const vowelMarks = s => s.normalize('NFD').replace(/\u0301/g, '').normalize('NFC')
  function compare(input, answer) {
    const value = normalize(input), expected = normalize(answer)
    if (value === expected) return 'hit'
    if (vowelMarks(value) === vowelMarks(expected) && !['sí','si'].includes(expected)) return 'accent'
    return 'miss'
  }

  // Retain the exact utterance. A short Spanish lead-in provides a new situation.
  async function generate(model, signal, unit, item) {
    const line = units[unit].dialogues[item][0]
    const reply = units[unit].dialogues[item][1]
    // Ask only for context. The app owns the exact target, distractors and answer.
    const prompt = `Escribe una frase breve en español (nivel A1) que describa dónde están dos personas o qué hacen antes de este diálogo: «${line}» «${reply}». Usa tercera persona, de 3 a 9 palabras. Solo una oración, sin preguntas ni diálogo. Ejemplo: Ana está en una cafetería.`
    const raw = await model.prompt(prompt, {signal})
    const text = raw.trim().normalize('NFC').replace(/^[«“"]|[»”"]$/g,'').trim()
    const lead = text.split(/[.\n]/)[0].trim()
    const valid = /^[A-ZÁÉÍÓÚÑÜ][a-záéíóúñü]+(?: [A-Za-zÁÉÍÓÚÑÜáéíóúñü]+){2,9}$/u
    if (!valid.test(lead) || lead.length > 72 ||
        [line,reply].some(s => normalize(lead).includes(normalize(s).replace(/[¡¿!?.]/g,'')))) {
      throw new QuizError('format')
    }
    return lead + '. ' + line
  }

  function exercise(unit, step, data) {
    const { cards, dialogues } = units[unit]
    const index = Math.floor(step / 4)
    const [phrase, gloss,, word] = cards[index]
    const kind = step % 4
    const grammar = ['llamo','Soy','Hablo','Vivo','entiendo','Tengo','La','El','Estoy','gusta','gustan','Como','Trabajo']
    const skill = ['esMeaning','esListening','esDialogue',grammar.includes(word) ? 'esGrammar' : 'esSpelling'][kind]
    const [line,reply] = dialogues[index]
    const level = data.skills[skill].level
    // First pass demonstrates both input styles. Review removes prompts as proficiency grows.
    const practice = data.skills[skill].format
    const independent = practice?.stage >= 2 && !practice.ease
    const recall = word.length <= 2 || index === 2 || independent || (kind === 3 && learning.questionFormat(data,skill) === 'direct')
    const format = kind !== 3 ? 'choice' : recall ? 'direct' : 'guided'
    const options = kind === 0 ? cards.map(c => c[1]) : kind === 1 ? cards.map(c => c[0])
      : kind === 2 ? [reply, ...distractors[unit].slice(index*2,index*2+2)] : []
    return { skill, level, format, kind, unit, index, phrase, gloss, word, line, options: curriculum.choices('', options),
      answer: [gloss,phrase,reply,word][kind], reason: kind===2 ? 'esReply'+unit+'_'+index : gloss,
      frame: 'es:'+unit+':'+step, mode: 'current' }
  }

  return {units, exercise, compare, generate, ...courseProgress}
})()
