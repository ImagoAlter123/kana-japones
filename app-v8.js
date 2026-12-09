const $=id=>document.getElementById(id);
const readings='a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(' ');
const aliases={shi:['si'],chi:['ti'],tsu:['tu'],fu:['hu'],wo:['o']};
const makeKana=(chars,type)=>Array.from(chars).map((char,i)=>({char,type,answers:[readings[i],...(aliases[readings[i]]||[])],display:readings[i]}));
const hiragana=makeKana('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん','hiragana');
const katakana=makeKana('アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン','katakana');
const markedChars='がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ';
const markedReadings='ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po'.split(' ');
const makeMarkedKana=(type,chars)=>Array.from(chars).map((char,i)=>({char,type,answers:i===11?['ji','di']:i===12?['zu','du']:[markedReadings[i]],display:markedReadings[i]}));
const hiraganaMarked=makeMarkedKana('hiraganaMarked',markedChars);
const katakanaMarked=makeMarkedKana('katakanaMarked','ガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ');
const kanji=[['一','um|1'],['二','dois|2'],['三','três|3'],['四','quatro|4'],['五','cinco|5'],['六','seis|6'],['七','sete|7'],['八','oito|8'],['九','nove|9'],['十','dez|10'],['百','cem|100'],['千','mil|1000'],['日','sol|dia'],['月','lua|mês'],['火','fogo'],['水','água'],['木','árvore|madeira'],['金','ouro|dinheiro|metal'],['土','terra|solo'],['山','montanha'],['川','rio'],['人','pessoa|ser humano'],['口','boca'],['目','olho|olhos'],['耳','orelha|ouvido'],['手','mão'],['足','pé|perna'],['大','grande'],['小','pequeno'],['中','meio|centro|dentro']].map(([char,a])=>({char,type:'kanji',answers:a.split('|'),display:a.split('|').filter(x=>!/^\d+$/.test(x)).join(' / ')}));
const sets={hiragana,katakana,hiraganaMarked,katakanaMarked,kanji,mixed:[...hiragana,...katakana,...hiraganaMarked,...katakanaMarked,...kanji]};
const titles={hiragana:'HIRAGANA',katakana:'KATAKANA',hiraganaMarked:'HIRAGANA · COM MARCAS',katakanaMarked:'KATAKANA · COM MARCAS',kanji:'KANJI BÁSICO'};
let mode='hiragana',current=null,answered=false,hits=0,total=0,bag=[],eliminateMode=false,remaining=[];
let area='practice',level='1',vocabLevel='1',vocabQ='meaning';
const tabAreas=['practice','kanji','vocab','cheatsheet','errors'];
const STATS_KEY='kana-error-stats-v1';
let errorStats={};try{errorStats=JSON.parse(localStorage.getItem(STATS_KEY))||{};}catch(e){errorStats={};}
const typeNames={vocab:'Vocabulário',hiragana:'Hiragana',katakana:'Katakana',hiraganaMarked:'Hiragana com marcas',katakanaMarked:'Katakana com marcas',kanji:'Kanji'};
function recordResult(item,correct){const key=item.type+':'+item.char;const st=errorStats[key]||{char:item.char,type:item.type,display:item.display,errors:0,attempts:0};st.attempts++;if(!correct){st.errors++;st.last=Date.now();}st.display=item.display;errorStats[key]=st;try{localStorage.setItem(STATS_KEY,JSON.stringify(errorStats));}catch(e){}}
function renderErrors(){
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const filter=$('errors-filter').value;
 const list=Object.values(errorStats).filter(s=>s.errors>0&&(filter==='all'||(filter==='kana'?/^(hira|kata)/.test(s.type):s.type===filter))).sort((a,b)=>b.errors-a.errors||b.errors/b.attempts-a.errors/a.attempts);
 const totalErr=Object.values(errorStats).reduce((n,s)=>n+s.errors,0);
 $('errors-summary').textContent=totalErr?totalErr+' erro'+(totalErr>1?'s':'')+' registrado'+(totalErr>1?'s':'')+' em '+Object.values(errorStats).filter(s=>s.errors).length+' caracteres.':'';
 if(!list.length){$('errors-content').innerHTML='<p class="errors-empty">Nenhum erro registrado'+(filter==='all'?'':' nesta categoria')+' ainda. Treine um pouco e volte aqui!</p>';return;}
 const max=list[0].errors;
 $('errors-content').innerHTML='<ol class="errors-list">'+list.map(s=>{const rate=Math.round(s.errors/s.attempts*100);return '<li><span class="err-char" lang="ja">'+esc(s.char)+'</span><span class="err-info"><strong>'+esc(s.display)+'</strong><small>'+esc(typeNames[s.type]||s.type)+'</small><span class="err-bar"><span style="width:'+Math.round(s.errors/max*100)+'%"></span></span></span><span class="err-num"><strong>'+s.errors+'</strong> erro'+(s.errors>1?'s':'')+'<small>'+s.attempts+' tentativa'+(s.attempts>1?'s':'')+' · '+rate+'%</small></span></li>';}).join('')+'</ol>';
}
const sessions={};
function pool(){if(area==='vocab')return vocabLevel==='all'?vocabLevels.flatMap(l=>l.entries):vocabLevels[Number(vocabLevel)-1].entries;return area==='practice'?sets[mode]:level==='all'?kanjiLevels.flatMap(l=>l.entries):kanjiLevels[Number(level)-1].entries;}
function sessionKey(){if(area==='vocab')return 'vocab-'+vocabLevel+'-'+vocabQ;return area==='practice'?'practice':'kanji-'+level;}
function saveSession(){sessions[sessionKey()]={hits,total};}
function restoreSession(){({hits,total}=sessions[sessionKey()]||{hits:0,total:0});bag=[];current=null;score();next();}
function normalize(s){return s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');}
function shuffled(items){for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
function refill(){bag=shuffled([...(eliminateMode?remaining:pool())]);if(current&&bag.length>1&&bag[bag.length-1]===current)[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];}
function score(){$('hits').textContent=hits;$('total').textContent=total;$('accuracy').textContent=total?Math.round(hits/total*100)+'%':'—';}
function next(){let restarted=false;if(eliminateMode&&!remaining.length){remaining=[...pool()];bag=[];restarted=true;}if(!bag.length)refill();current=bag.pop();answered=false;const isKanji=current.type==='kanji';$('character').textContent=current.char;$('category').textContent=(area==='kanji'?'KANJI · NÍVEL '+current.level:titles[current.type]);$('counter').textContent=eliminateMode?remaining.length+' restantes':pool().length+(area==='vocab'?' palavras':' caracteres');$('prompt').textContent=isKanji?'Qual é o significado em português?':'Qual é a leitura em romaji?';$('response').placeholder=isKanji?'Digite o significado':'Digite a leitura';$('hint').textContent=isKanji?'Basta um significado. Acentos são opcionais.':'Use letras latinas, como a, ka ou shi.';$('response').value='';$('response').disabled=false;$('response').className='';$('check').disabled=false;$('next').hidden=true;$('reveal').hidden=area!=='kanji';$('feedback').className=restarted?'success':'';$('feedback').textContent=restarted?'Todos concluídos! A lista foi reiniciada.':'Observe o caractere e tente lembrar.';if(current.type==='vocab')vocabNext();}
function answer(reveal=false){if(answered)return;const value=normalize($('response').value);if(!value&&!reveal){$('feedback').textContent='Digite uma resposta para conferir.';$('response').focus();return;}answered=true;total++;const correct=!reveal&&isCorrect(current,value);recordResult(current,correct);if(correct){hits++;if(eliminateMode)remaining=remaining.filter(item=>item!==current);}score();$('response').disabled=true;$('check').disabled=true;$('response').className=correct?'correct':'wrong';$('feedback').className=correct?'success':'error';$('feedback').textContent=correct&&eliminateMode&&!remaining.length?'Você acertou todos! Continue para reiniciar a lista.':(correct?'Isso! ':'A resposta é ')+(current.type==='vocab'&&vocabQ==='reading'?current.kana+' ('+current.romaji+')':current.display)+'.';if(current.type==='vocab'){const r=document.createElement('span');r.className='kanji-reading';r.lang='ja';r.textContent=current.char+' — '+current.kana+' ('+current.romaji+') · '+current.display;$('feedback').appendChild(r);}if(current.type==='kanji'&&kanjiReadingText(current.char)){const r=document.createElement('span');r.className='kanji-reading';r.lang='ja';r.textContent=current.char+' — '+kanjiReadingText(current.char);$('feedback').appendChild(r);}$('counter').textContent=eliminateMode?remaining.length+' restantes':pool().length+(area==='vocab'?' palavras':' caracteres');$('reveal').hidden=true;$('next').hidden=false;$('next').focus();}
$('form').onsubmit=e=>{e.preventDefault();answer();};$('next').onclick=()=>{next();$('response').focus();};document.querySelectorAll('input[name="mode"]').forEach(r=>r.onchange=()=>{mode=r.value;bag=[];remaining=eliminateMode?[...pool()]:[];next();$('response').focus();});$('eliminate-mode').onchange=()=>{eliminateMode=$('eliminate-mode').checked;remaining=eliminateMode?[...pool()]:[];bag=eliminateMode?shuffled([...remaining]):[];next();$('response').focus();};$('reset').onclick=()=>{hits=0;total=0;bag=[];remaining=eliminateMode?[...pool()]:[];score();next();$('response').focus();};

function updateArea(){updateAreaBase();$('original-modes').hidden=area!=='practice';$('vocab-controls').hidden=area!=='vocab';if(area==='vocab'){$('vocab-description').textContent=vocabLevel==='all'?'Revisão completa: '+pool().length+' palavras.':pool().length+' palavras · '+vocabLevels[Number(vocabLevel)-1].description;$('footnote').textContent='Depois de responder, aparecem a leitura em kana, o romaji e o significado.';}}
function updateAreaBase(){const course=area==='kanji';$('original-modes').hidden=course;$('level-controls').hidden=!course;$('tab-practice').setAttribute('aria-selected',String(!course));$('tab-kanji').setAttribute('aria-selected',String(course));$('tab-practice').tabIndex=course?-1:0;$('tab-kanji').tabIndex=course?0:-1;$('study-panel').setAttribute('aria-labelledby',course?'tab-kanji':'tab-practice');$('level-description').textContent=level==='all'?'Revisão completa: 150 kanji dos cinco níveis.':'30 kanji · '+kanjiLevels[Number(level)-1].description;$('footnote').textContent=course?'Os acertos são separados por nível nesta sessão. Os significados podem variar conforme a palavra; basta uma das respostas aceitas.':'Kana: 46 básicos e 25 com dakuten/handakuten por alfabeto. Kanji: 30 significados iniciais em português.';}
function changeArea(target){
 const cheat=target==='cheatsheet',errs=target==='errors',side=cheat||errs;$('study-panel').hidden=side;$('cheatsheet-panel').hidden=!cheat;$('errors-panel').hidden=!errs;if(errs)renderErrors();
 if(!side&&area!==target){saveSession();area=target;updateArea();remaining=eliminateMode?[...pool()]:[];restoreSession();}
 for(const name of tabAreas){const selected=name===target;$('tab-'+name).setAttribute('aria-selected',String(selected));$('tab-'+name).tabIndex=selected?0:-1;}
}
$('tab-practice').onclick=()=>changeArea('practice');$('tab-kanji').onclick=()=>changeArea('kanji');
$('tab-cheatsheet').onclick=()=>changeArea('cheatsheet');$('tab-vocab').onclick=()=>changeArea('vocab');$('tab-errors').onclick=()=>changeArea('errors');
tabAreas.forEach((name,i)=>$('tab-'+name).onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const index=e.key==='Home'?0:e.key==='End'?tabAreas.length-1:(i+(e.key==='ArrowRight'?1:tabAreas.length-1))%tabAreas.length;changeArea(tabAreas[index]);$('tab-'+tabAreas[index]).focus();});
$('level').onchange=()=>{saveSession();level=$('level').value;updateArea();remaining=eliminateMode?[...pool()]:[];restoreSession();$('response').focus();};
$('reveal').onclick=()=>answer(true);
updateArea();next();
$('errors-filter').onchange=renderErrors;
$('errors-clear').onclick=()=>{if(!Object.keys(errorStats).length)return;errorStats={};try{localStorage.removeItem(STATS_KEY);}catch(e){}renderErrors();};

function renderCheatsheet(){
 const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const cards=entries=>entries.map(e=>'<div class="cheat-card"><dt lang="ja">'+escape(e.char)+'</dt><dd>'+escape(e.answers.join(' / '))+'</dd></div>').join('');
 let html='<section id="cheat-hiragana" class="cheat-group"><h3>Hiragana <span>46 básicos + 25 com marcas</span></h3><p>Leituras em romaji. As alternativas também são aceitas no treino.</p><dl class="kana-grid">'+cards(hiragana)+cards(hiraganaMarked)+'</dl></section>';
 html+='<section id="cheat-katakana" class="cheat-group"><h3>Katakana <span>46 básicos + 25 com marcas</span></h3><p>As mesmas leituras, com outra forma de escrever.</p><dl class="kana-grid">'+cards(katakana)+cards(katakanaMarked)+'</dl></section>';
 html+='<section id="cheat-kanji" class="cheat-group"><h3>Kanji <span>150 caracteres</span></h3><p>Aqui estão os significados em português aceitos no jogo. Kanji podem ter várias leituras em japonês, conforme a palavra.</p>';
 kanjiLevels.forEach((l,i)=>{html+='<h4>Nível '+(i+1)+' · '+escape(l.name)+'</h4><dl class="kanji-grid">'+cards(l.entries)+'</dl>';});
 $('cheatsheet-content').innerHTML=html+'</section>';
}
renderCheatsheet();

function romajiKey(s){return normalize(s).replace(/[\s'-]/g,'').replace(/ou/g,'o').replace(/oo/g,'o').replace(/uu/g,'u').replace(/aa/g,'a').replace(/ee/g,'e').replace(/ii/g,'i');}
function isCorrect(item,value){if(item.type==='vocab'&&vocabQ==='reading'){const v=$('response').value.replace(/\s/g,'').normalize('NFC');return v===item.kana||romajiKey(value)===romajiKey(item.romaji);}return item.answers.some(a=>normalize(a)===value);}
function vocabNext(){const r=vocabQ==='reading';$('category').textContent='VOCABULÁRIO · NÍVEL '+current.level;$('prompt').textContent=r?'Como se lê esta palavra?':'Qual é o significado em português?';$('response').placeholder=r?'Digite a leitura':'Digite o significado';$('hint').textContent=r?'Em romaji (taberu) ou em kana (たべる). Vogais longas podem ser digitadas de qualquer jeito.':'Basta um significado. Acentos são opcionais.';$('counter').textContent=eliminateMode?remaining.length+' restantes':pool().length+' palavras';$('reveal').hidden=false;}
const _origNext=$('next').textContent;
$('vocab-level').onchange=()=>{saveSession();vocabLevel=$('vocab-level').value;updateArea();remaining=eliminateMode?[...pool()]:[];restoreSession();$('response').focus();};
$('vocab-q').onchange=()=>{saveSession();vocabQ=$('vocab-q').value;updateArea();restoreSession();$('response').focus();};
