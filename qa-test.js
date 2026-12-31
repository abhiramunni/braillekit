// BrailleKit QA — jsdom. Braille patterns hand-verified against standard Grade 1:
// a=1 b=12 c=14 ... j=245, k-t = a-j + dot3, u-z = a-j + dots3,6 (w=2456 exception),
// number sign 3456, capital sign 6, Unicode U+2800+bits(1,2,4,8,16,32).
const fs=require('fs');const{JSDOM}=require('../sundown/node_modules/jsdom');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m));};const errors=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://abhiramunni.github.io/braillekit/',pretendToBeVisual:true,
  beforeParse(w){w.addEventListener('error',e=>errors.push(e.message));
    w.HTMLElement.prototype.scrollIntoView=function(){};}});
const d=dom.window.document,$=id=>d.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const state=()=>JSON.parse(dom.window.localStorage.getItem('braillekit_v1')||'{}');
const fire=(el,type)=>el.dispatchEvent(new dom.window.Event(type,{bubbles:true}));

(async()=>{await sleep(120);
// intro + coach
ok($('introCell').querySelectorAll('span').length===6,'intro cell 6 dots');
ok($('introCell').querySelectorAll('span.on').length===2,'intro shows B = dots 1,2');
$('intro').click();ok($('intro').classList.contains('done'),'intro tap-skip');
await sleep(500);
ok($('coach').classList.contains('show'),'coach opens first visit');
$('coachBtn').click();ok($('coachStep').textContent==='Step 2 of 3','coach step2');
$('coachBtn').click();ok($('coachBtn').textContent==='Start touching dots','coach final label');
$('coachBtn').click();ok(!$('coach').classList.contains('show'),'coach closes');
ok(state().seen===true,'seen persisted');

// translator defaults: "Hello 2027" -> cap H e l l o space numsign b j b g
let out=$('brailleOut').textContent;
ok(out.length===12,'Hello 2027 = 12 cells got '+out.length+' '+out);
ok(out[0]==='⠠','capital sign first (dot6 U+2820)');
ok(out[1]==='⠓','H = dots 125');
ok(out[6]===' ','space preserved');
ok(out[7]==='⠼','number sign dots 3456');
ok(out[8]==='⠃','2 as b');ok(out[9]==='⠚','0 as j');ok(out[10]==='⠃','2 as b again');ok(out[11]==='⠛','7 as g');
ok($('metaLine').textContent.includes('10 characters'),'meta counts chars');
ok($('cellRow').querySelectorAll('.cellbox').length===12,'12 cell boxes');

// translator edits + punctuation + unknown
$('srcText').value='a?';fire($('srcText'),'input');
ok($('brailleOut').textContent==='⠁⠦','a? = dot1 + dots236');
$('srcText').value='Room 12';fire($('srcText'),'input');
ok($('brailleOut').textContent==='⠠⠗⠕⠕⠍⠀⠼⠁⠃'.replace('⠀',' '),'Room 12 exact: '+$('brailleOut').textContent);
$('srcText').value='x@y';fire($('srcText'),'input');
ok($('metaLine').textContent.includes('1 character not in Grade 1'),'unknown char noted');
// sample chip
d.querySelector('[data-sample="Thank you"]').click();
ok($('srcText').value==='Thank you','sample chip fills text');
ok($('brailleOut').textContent[0]==='⠠','sample capital sign');

// save phrase + dedupe
$('savePhrase').click();
ok(state().phrases.length===1&&state().phrases[0].text==='Thank you','phrase saved');
$('savePhrase').click();
ok(state().phrases.length===1,'duplicate phrase refused');
ok($('phraseList').querySelectorAll('.phrase').length===1,'phrase rendered');
ok($('stPhrases').textContent==='1','stat phrases=1');

// alphabet wall
ok($('wall').querySelectorAll('.letter-card').length===26,'wall 26 letters');
d.querySelector('[data-filter="aj"]').click();
ok($('wall').querySelectorAll('.letter-card').length===10,'a-j filter = 10');
d.querySelector('[data-filter="uz"]').click();
ok($('wall').querySelectorAll('.letter-card').length===6,'u-z filter = 6');
d.querySelector('[data-filter="all"]').click();
// select w, exception note
d.querySelector('[data-letter="w"]').click();
ok($('letterDetail').textContent.includes('exception'),'w exception explained');
ok($('letterDetail').textContent.includes('dots 2-4-5-6'),'w dots correct');
// mark learned
$('toggleLearned').click();
ok(state().learned.w===true,'w marked learned');
ok($('stLearned').textContent==='1/26','stat learned 1/26');
ok($('progressText').textContent.includes('1 of 26'),'progress text');
d.querySelector('[data-filter="todo"]').click();
ok($('wall').querySelectorAll('.letter-card').length===25,'todo filter excludes learned');
d.querySelector('[data-filter="all"]').click();

// dot builder: raise 1,3 -> k ; add to tray; raise 1 -> a; tray KA
const dot=n=>d.querySelector('[data-dot="'+n+'"]');
dot(1).click();dot(3).click();
ok($('builderVerdict').textContent.includes('That is K'),'builder identifies K');
ok($('addToTray').disabled===false,'add enabled for letter');
$('addToTray').click();
ok($('trayWord').textContent.includes('K'),'tray shows K');
dot(1).click();$('addToTray').click();
ok($('trayWord').textContent.includes('KA'),'tray spells KA');
// invalid pattern 3,6 alone? = hyphen punctuation, add disabled
dot(3).click();dot(6).click();
ok($('builderVerdict').textContent.includes('-'),'builder identifies hyphen');
ok($('addToTray').disabled===true,'add disabled for punctuation');
$('clearDots').click();
ok($('builderVerdict').textContent.includes('Tap some dots'),'clear resets verdict');
// truly unknown: dot 4 alone? no letter/punct (4 alone unused in grade1 letters)
dot(4).click();
ok($('builderVerdict').textContent.includes('No letter uses'),'unknown pattern message');
$('clearDots').click();
$('undoTray').click();ok($('trayWord').textContent.includes('K')&&!$('trayWord').textContent.includes('KA'),'undo tray');
$('clearTray').click();ok($('tray').textContent.includes('empty'),'clear tray');

// quiz: answer all correctly by reading feedback? We know options; find answer via dots label mapping
const DOTS={a:'dots 1',b:'dots 1-2',c:'dots 1-4',d:'dots 1-4-5',e:'dots 1-5',f:'dots 1-2-4',g:'dots 1-2-4-5',h:'dots 1-2-5',i:'dots 2-4',j:'dots 2-4-5',
k:'dots 1-3',l:'dots 1-2-3',m:'dots 1-3-4',n:'dots 1-3-4-5',o:'dots 1-3-5',p:'dots 1-2-3-4',q:'dots 1-2-3-4-5',r:'dots 1-2-3-5',s:'dots 2-3-4',t:'dots 2-3-4-5',
u:'dots 1-3-6',v:'dots 1-2-3-6',w:'dots 2-4-5-6',x:'dots 1-3-4-6',y:'dots 1-3-4-5-6',z:'dots 1-3-5-6'};
$('startQuiz').click();
for(let q=0;q<10;q++){
  const label=$('quizBody').textContent.match(/\((dots [0-9-]+)\)/)[1];
  const ans=Object.keys(DOTS).find(l=>DOTS[l]===label);
  ok(!!ans,'quiz q'+(q+1)+' answer identifiable '+label);
  ok($('quizBody').querySelectorAll('[data-opt]').length===4,'quiz q'+(q+1)+' 4 options');
  d.querySelector('[data-opt="'+ans+'"]').click();
  await sleep(1250);
}
ok($('quizScore').textContent.includes('10 / 10'),'perfect quiz score: '+$('quizScore').textContent);
ok(state().quizBest===10,'quiz best persisted');
ok($('stQuiz').textContent==='10','stat quiz best');

// daily word: hint reveals first letter + length; wrong guess feedback; another word changes
$('hintDaily').click();
const hint=$('dailyFeedback').textContent;
const m=hint.match(/First letter is ([A-Z]).*has (\d+) letters/);
ok(!!m,'hint format: '+hint);
ok($('dailyWord').querySelectorAll('.cellbox').length===+m[2],'daily cells = word length');
$('dailyInput').value='zzzzzzzz';$('checkDaily').click();
ok($('dailyFeedback').textContent.includes('Not quite'),'wrong guess feedback');
// brute force correct word from known word list via hint first letter + length + trying candidates is stateful;
// instead use Another word then read cells: decode cells from DOM dot patterns
function decodeDaily(){
  const cells=[...$('dailyWord').querySelectorAll('.bcell')];
  return cells.map(c=>{
    const order=[1,4,2,5,3,6];const dots=[];
    [...c.querySelectorAll('span')].forEach((s,i)=>{if(s.classList.contains('on'))dots.push(order[i]);});
    dots.sort((a,b)=>a-b);
    return Object.keys(DOTS).find(l=>DOTS[l]==='dots '+dots.join('-'));
  }).join('');
}
const word=decodeDaily();
ok(word.length===+m[2]&&word[0]===m[1].toLowerCase(),'decoded daily word consistent: '+word);
const before=state().wordsRead||0;
$('dailyInput').value=word;$('checkDaily').click();
ok($('dailyFeedback').textContent.includes('Exactly right'),'correct daily accepted');
ok(state().wordsRead===before+1,'wordsRead incremented');
ok($('dailyState').textContent==='Read today','daily marked read');

// guides + erase two-tap
ok($('guideGrid').querySelectorAll('.guide').length===6,'6 guides');
$('eraseAll').click();
ok($('eraseAll').textContent.includes('Tap again'),'erase arms');
ok(state().phrases.length===1,'first tap does not erase');
$('eraseAll').click();
ok(state().phrases.length===0&&Object.keys(state().learned).length===0,'erase clears');
ok($('stLearned').textContent==='0/26','stats reset');

ok(errors.length===0,'zero uncaught errors: '+errors.join(';'));
console.log(`\nBrailleKit QA: ${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
