// French A1. Dialogue rows hold a prompt, the reply, two distractors and a scene.
const french = (() => {
  const units = [
    { cards: [["Bonjour !","frGloss0","","Bonjour"], ["Au revoir !","frGloss1","","revoir"], ["Merci !","frGloss2","","Merci"]],
      dialogues: [["Bonjour, madame !","Bonjour !","Deux euros.","À demain !","entre dans un magasin"], ["Au revoir, à demain !","À demain !","Oui, merci.","Il est midi.","quitte le bureau"], ["Merci beaucoup !","De rien !","Deux cafés.","Huit heures.","reçoit un cadeau"]] },
    { cards: [["tu","frGloss3","","tu"], ["rue","frGloss4","","rue"], ["beau","frGloss5","","beau"]],
      dialogues: [["Tu viens ?","Oui, j’arrive.","Trois euros.","À gauche.","attend devant le cinéma"], ["Où habites-tu ?","Rue Victor-Hugo.","Un thé.","À midi.","fait connaissance avec une voisine"], ["Il fait beau ?","Oui, il y a du soleil.","Un livre.","Au revoir !","regarde par la fenêtre"]] },
    { cards: [["C’est bon !","frGloss6","","bon"], ["Du pain, s’il vous plaît.","frGloss7","","pain"], ["Un petit café ?","frGloss8","","café"]],
      dialogues: [["Tu aimes la soupe ?","Oui, c’est bon !","Il est huit heures.","À la gare.","déjeune au restaurant"], ["Vous désirez ?","Du pain, s’il vous plaît.","Je m’appelle Tom.","À demain.","entre dans une boulangerie"], ["Un petit café ?","Oui, merci.","Elle est grande.","À Paris.","prend une pause"]] },
    { cards: [["Je m’appelle Léa.","frGloss9","","appelle"], ["Et vous ?","frGloss10","","vous"], ["J’habite à Paris.","frGloss11","","habite"]],
      dialogues: [["Comment vous appelez-vous ?","Je m’appelle Léa.","À demain !","Il est midi.","rencontre une collègue"], ["Je suis de Nice. Et vous ?","Je suis de Lyon.","Deux euros.","Un thé.","arrive dans une nouvelle classe"], ["Vous habitez où ?","À Paris.","À huit heures.","Un café.","rencontre un voisin"]] },
    { cards: [["une pomme","frGloss12","","une"], ["une lampe","frGloss13","","une"], ["un livre","frGloss14","","un"]],
      dialogues: [["Quel fruit veux-tu ?","Une pomme.","Une lampe.","Un livre.","fait les courses"], ["Qu’est-ce qui éclaire la pièce ?","Une lampe.","Une pomme.","Un livre.","entre dans la chambre"], ["Qu’est-ce que tu lis ?","Un livre.","Une lampe.","Une pomme.","va à la bibliothèque"]] },
    { cards: [["les amis","frGloss15","","amis"], ["vous avez","frGloss16","","avez"], ["un ami","frGloss17","","ami"]],
      dialogues: [["Qui arrive ?","Les amis de Luc.","À Paris.","Trois euros.","attend des invités"], ["Vous avez un stylo ?","Oui, voilà.","À huit heures.","Au revoir.","remplit un formulaire"], ["Qui est Paul ?","Un ami.","Un café.","Deux euros.","regarde une photo"]] },
    { cards: [["Je suis à Paris.","frGloss18","","suis"], ["J’ai vingt ans.","frGloss19","","ai"], ["Tu es ici.","frGloss20","","es"]],
      dialogues: [["Tu es où ?","Je suis à Paris.","Demain.","Un livre.","téléphone à une amie"], ["Tu as quel âge ?","J’ai vingt ans.","Je suis à Paris.","Dix euros.","fait connaissance avec un étudiant"], ["Tu es à la maison ?","Oui, je suis ici.","Quatre euros.","Du pain.","appelle un ami"]] },
    { cards: [["Il est huit heures.","frGloss21","","huit"], ["Il est midi.","frGloss22","","midi"], ["Il est six heures.","frGloss23","","six"]],
      dialogues: [["Quelle heure est-il ?","Il est huit heures.","Un café.","À Paris.","regarde sa montre"], ["Quelle heure est-il ?","Il est midi.","À droite.","Du pain.","prépare le déjeuner"], ["À quelle heure pars-tu ?","À six heures.","À Paris.","Trois livres.","consulte les horaires"]] },
    { cards: [["Je voudrais un café.","frGloss24","","voudrais"], ["Je prends un thé.","frGloss25","","prends"], ["L’addition, s’il vous plaît.","frGloss26","","addition"]],
      dialogues: [["Vous désirez ?","Un café, s’il vous plaît.","À midi.","Je m’appelle Paul.","entre dans un café"], ["Vous buvez quoi ?","Je prends un thé.","Une pomme.","À gauche.","regarde la carte"], ["Vous voulez l’addition ?","Oui, s’il vous plaît.","À la gare.","Il est midi.","termine son repas"]] },
    { cards: [["Ça coûte combien ?","frGloss27","","coûte"], ["C’est cinq euros.","frGloss28","","cinq"], ["Je paie par carte.","frGloss29","","carte"]],
      dialogues: [["Ça coûte combien ?","Cinq euros.","À droite.","À midi.","regarde un sac"], ["Quel est le prix ?","C’est cinq euros.","À demain.","Un café.","choisit un cadeau"], ["Vous payez comment ?","Par carte.","À Lyon.","À midi.","passe à la caisse"]] },
    { cards: [["Où est la gare ?","frGloss30","","Où"], ["Tournez à gauche.","frGloss31","","gauche"], ["L’école est ici.","frGloss32","","école"]],
      dialogues: [["Où est la gare ?","À gauche.","Cinq euros.","Demain.","cherche son chemin"], ["Je tourne où ?","À gauche.","Un livre.","À midi.","regarde un plan"], ["Où est l’école ?","Ici.","Trois euros.","Bonjour !","cherche une école"]] },
    { cards: [["J’aime le cinéma.","frGloss33","","cinéma"], ["Je n’aime pas le thé.","frGloss34","","aime"], ["Je ne danse pas.","frGloss35","","danse"]],
      dialogues: [["Tu aimes le cinéma ?","Oui, beaucoup.","Deux euros.","À Paris.","parle de ses loisirs"], ["Tu aimes le thé ?","Non, pas du tout.","À droite.","Il est midi.","choisit une boisson"], ["Tu danses ?","Non, je ne danse pas.","Un livre.","À la gare.","va à une fête"]] }
  ]
  const names = ['Camille','Maxime','Lou','Alex','Sam','Dominique']
  async function generate(model,signal,unit,index) {
    const [line,reply,,,scene] = units[unit].dialogues[index]
    const actions = [scene,'parle avec une amie','discute avec un collègue']
    const prompt = `Dialogue : « ${line} » – « ${reply} ». Choisis un prénom et la situation la plus adaptée juste avant ce dialogue. Réponds en JSON avec name et action.`
    const responseConstraint = {
      type:'object',required:['name','action'],additionalProperties:false,
      properties:{name:{type:'string',enum:names},action:{type:'string',enum:actions}}
    }
    const raw = await model.prompt(prompt,{signal,responseConstraint})
    let lead
    try { lead = JSON.parse(raw) } catch { throw new QuizError('format') }
    if (!names.includes(lead?.name) || !actions.includes(lead?.action)) throw new QuizError('format')
    return lead.name+' '+lead.action+'. '+line
  }

  const sounds = [
    [['tu','ty','frGloss3','u'],['tout','tu','frAll','ou']],
    [['rue','ʁy','frGloss4','u'],['roue','ʁu','frWheel','ou']],
    [['beau','bo','frGloss5','eau'],['bon','bɔ̃','frGood','on']]
  ]
  const links = [['le','s','a','mis','le.','z','a.mi'],['vou','s','a','vez','vu.','z','a.ve'],['u','n','a','mi','œ̃.','n','a.mi']]
  const genders = ['deFem','deFem','deMasc']
  const plurals = ['des pommes','des lampes','des livres']
  function cardFace(unit,card,hero,play,icon) {
    const [text,gloss] = units[unit].cards[card]
    const meaning = '<div class="sound">'+t(gloss)+' '+play()+'</div>'
    const tip = '<p class="tip">'+t('frCard'+(unit*3+card))+'</p>'
    if (unit===1) {
      const buttons = sounds[card].map(([word,ipa,key,vowel],i)=>
        `<button data-sound="${i}"><span class="hero" lang="fr">${word.replace(vowel,'<strong>'+vowel+'</strong>')}</span>
          <small>/${ipa}/</small><b>${t(key)}</b><span class="audio">${icon}</span></button>`)
      return '<div class="art"></div><div class="compare">'+buttons.join('')+'</div>'+tip
    }
    if (unit===5) {
      const [a,b,c,d,start,sound,end] = links[card]
      const bridge = `<span class="bridge">${b} ${c}<svg viewBox="0 0 60 18" aria-hidden="true"><path d="M2 1 Q30 28 58 1" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/></svg></span>`
      return '<div class="art"></div>'+hero(a+bridge+d)+'<div class="ipa">/'+start+'<strong>'+sound+'</strong>'+end+'/</div>'+meaning+tip
    }
    return '<div class="art"></div>'+hero(text)+meaning+tip
  }

  const normalize = s => s.trim().normalize('NFC').replaceAll("'",'’').replace(/\s+/g,' ').toLowerCase()
  function compare(input,expected) {
    const a=normalize(input), b=normalize(expected)
    if (a===b) return 'hit'
    if ((b==='où' && a==='ou') || (b==='ou' && a==='où')) return 'frWhere'
    const plain = s=>s.normalize('NFD').replace(/\p{M}/gu,'').replaceAll('œ','oe')
    return plain(a)===plain(b) ? 'frAccentHint' : 'miss'
  }
  const focus = ['frSound','frArticle','frSpelling','frVerb','frLiaison','frOrder']
  const practice = {
    frSound: [[1,3],[1,7],[1,11]],
    frArticle: [[4,3],[4,7],[4,11],[10,11]],
    frSpelling: [[2,11],[9,3],[10,3],[11,3],[0,11],[3,3],[0,3],[0,7],[2,3],[2,7],
      [3,7],[3,11],[7,3],[7,7],[7,11],[9,7],[9,11],[10,7]],
    frVerb: [[6,3],[6,7],[6,11]],
    frLiaison: [[5,3],[5,7],[5,11]],
    frOrder: [[8,3],[8,7],[8,11]]
  }
  const order = [['Je','voudrais','un','café'],['Je','prends','un','thé'],['L’addition,','s’il','vous','plaît']]
  const negative = [['Je _aime _ le thé.','n’ … pas'],['Je _ danse _.','ne … pas']]
  function exercise(unit,step,data) {
    const index = Math.floor(step/4), kind = step%4
    const {cards,dialogues} = units[unit]
    const [phrase,gloss,,word] = cards[index]
    const [line,reply,bad1,bad2] = dialogues[index]
    const q = {unit,index,kind,phrase,gloss,word,line,mode:'current',frame:'fr:'+unit+':'+step,
      skill:['frMeaning','frListening','frDialogue','frSpelling'][kind],
      answer:[gloss,phrase,reply,word][kind],format:'choice',reason:kind===2?'frReply'+(unit*3+index):gloss}
    let options = kind===0?cards.map(c=>c[1]):kind===1?cards.map(c=>c[0]):kind===2?[reply,bad1,bad2]:[]
    const choose = (skill,prompt,answer,choices,cue) => {
      Object.assign(q,{skill,kind:4,prompt,answer,cue,reason:'frCard'+(unit*3+index)})
      options=choices
    }
    const input = (skill,format,prefix='',keys='éèêàç’') => {
      Object.assign(q,{kind:3,skill,format,prefix,keys})
    }
    if (kind===1 && unit===7) {
      options=['8','12','6']
      q.answer=options[index]
      q.time=true
    }
    if (kind===3) {
      if (unit===1) {
        const pair=sounds[index]
        options=pair.map(x=>x[0])
        const side=Number(Math.random()<.5)
        Object.assign(q,{kind:1,skill:'frSound',phrase:options[side],answer:options[side],gloss:pair[side][2],reason:pair[side][2]})
      } else if (unit===4) {
        choose('frArticle',phrase.replace(word,'_'),word,['un','une','des'],'frSingular')
      } else if (unit===5) {
        choose('frLiaison',phrase,'/'+links[index][5]+'/', ['/s/','/z/','/n/'],'frLinkQuestion')
      } else if (unit===6) {
        const ability=data.skills.frVerb.format
        const stage=Math.max(0,(ability?.stage||0)-Number(!!ability?.ease))
        if (!stage) choose('frVerb',phrase.replace(word,'_'),word,index===1?['ai','as','a']:['suis','es','est'],gloss)
        else if (stage===1) input('frVerb','guided',word[0])
        else input('frVerb','direct')
      } else if (unit===8) {
        const parts=order[index]
        Object.assign(q,{kind:5,skill:'frOrder',format:'frOrder',parts,placed:[],answer:parts.join(' '),reason:'frCard'+(unit*3+index)})
        options=parts
      } else if (unit===10 && index===2) {
        choose('frArticle','la + école','l’école',['la école','le école','l’école'],'frElide')
      } else if (unit===11 && index>0) {
        const [prompt,answer]=negative[index-1]
        choose('frNeg',prompt,answer,['ne … pas','n’ … pas','ne … jamais'],gloss)
      } else {
        const area=data.skills.frSpelling
        const guided=!(index===2 || unit===10 || (area.format?.stage>=2 && !area.format.ease))
        const prefix=unit===2 && index===2?'caf':guided?word.slice(0,unit===9 && index===0?1:Math.ceil(word.length/3)):''
        input('frSpelling',prefix?'guided':'direct',prefix,unit===9?'ûuùéèç':unit===10?'ùûéèçà':undefined)
      }
    }
    q.options=curriculum.choices('',options)
    if (q.kind===5 && q.options.join(' ')===q.answer) q.options.reverse()
    q.level=data.skills[q.skill].level
    return q
  }
  return {units,exercise,generate,compare,sounds,cardFace,genders,plurals,focus,practice}
})()
