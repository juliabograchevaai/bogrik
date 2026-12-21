{

const $=id=>document.getElementById(id);

// ================= squares & positions =================
const F='abcdefgh';
const sq=s=>[8-+s[1],F.indexOf(s[0])], K=(r,c)=>r+','+c, ks=s=>K(...sq(s)), rc=k=>k.split(',').map(Number);
const row=n=>[...F].map(f=>f+n), col=f=>[1,2,3,4,5,6,7,8].map(n=>f+n);
const INIT='Ra1 Nb1 Bc1 Qd1 Ke1 Bf1 Ng1 Rh1 '+row(2).map(s=>'P'+s).join(' ')+' ra8 nb8 bc8 qd8 ke8 bf8 ng8 rh8 '+row(7).map(s=>'p'+s).join(' ');
function parse(p){const B=new Map(),S=new Set();let flag=null;(p||'').split(/\s+/).filter(Boolean).forEach(x=>{const k=ks(x.slice(1));
 if(x[0]==='*')S.add(k);else if(x[0]==='!')flag=k;else if(x[0]==='x')B.set(k,{t:'x',w:null});else B.set(k,{t:x[0].toLowerCase(),w:x[0]!==x[0].toLowerCase(),m:false})});return{B,S,flag}}
const GL={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const G=t=>GL[t]+'︎';
const V={p:1,n:3,b:3,r:5,q:9,k:40};

// ================= rules engine =================
const in8=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const RD=[[1,0],[-1,0],[0,1],[0,-1]],BD=[[1,1],[1,-1],[-1,1],[-1,-1]],ND=[[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
function pseudo(B,k,att){
 const p=B.get(k);if(!p||p.t==='x')return[];const[r,c]=rc(k),out=[];
 const free=(a,b)=>{const q=B.get(K(a,b));return!q||(q.t!=='x'&&q.w!==p.w)};
 const slide=ds=>ds.forEach(([dr,dc])=>{let a=r+dr,b=c+dc;while(in8(a,b)){const q=B.get(K(a,b));if(q){if(q.t!=='x'&&q.w!==p.w)out.push(K(a,b));break}out.push(K(a,b));a+=dr;b+=dc}});
 const step=ds=>ds.forEach(([dr,dc])=>{if(in8(r+dr,c+dc)&&free(r+dr,c+dc))out.push(K(r+dr,c+dc))});
 if(p.t==='r')slide(RD);if(p.t==='b')slide(BD);if(p.t==='q')slide(RD.concat(BD));
 if(p.t==='k'){step(RD.concat(BD));
  if(!att&&p.m===false&&!attacked(B,k,!p.w))[[7,1],[0,-1]].forEach(([rcI,d])=>{const R=B.get(K(r,rcI));if(!R||R.t!=='r'||R.w!==p.w||R.m!==false)return;
   for(let x=c+d;x!==rcI;x+=d)if(B.get(K(r,x)))return;if(attacked(B,K(r,c+d),!p.w)||attacked(B,K(r,c+2*d),!p.w))return;out.push(K(r,c+2*d))});}
 if(p.t==='n')step(ND);
 if(p.t==='p'){const d=p.w?-1:1;
  if(!att&&in8(r+d,c)&&!B.get(K(r+d,c))){out.push(K(r+d,c));if(r===(p.w?6:1)&&!B.get(K(r+2*d,c)))out.push(K(r+2*d,c))}
  [c-1,c+1].forEach(b=>{if(!in8(r+d,b))return;const q=B.get(K(r+d,b));if(att||(q&&q.t!=='x'&&q.w!==p.w))out.push(K(r+d,b))});}
 return out;
}
function apply(B,f,t){const N=new Map(B),p=N.get(f);N.delete(f);const[r,c]=rc(t),[,fc]=rc(f);
 N.set(t,p.t==='p'&&(r===0||r===7)?{t:'q',w:p.w,m:true}:{...p,m:true});
 if(p.t==='k'&&Math.abs(c-fc)===2){const rf=K(r,c>fc?7:0),R=N.get(rf);if(R){N.delete(rf);N.set(K(r,c>fc?5:3),{...R,m:true})}}
 return N}
function attacked(B,k,byW){for(const[f,p]of B)if(p.w===byW&&pseudo(B,f,true).includes(k))return true;return false}
function kingOf(B,w){for(const[k,p]of B)if(p.t==='k'&&p.w===w)return k;return null}
function inCheck(B,w){const k=kingOf(B,w);return!!k&&attacked(B,k,!w)}
function legalFrom(B,f){const p=B.get(f);return pseudo(B,f).filter(t=>!inCheck(apply(B,f,t),p.w))}
function allMoves(B,w){const ms=[];for(const[f,p]of B)if(p.w===w)for(const t of legalFrom(B,f))ms.push([f,t]);return ms}
const anyLegal=(B,w)=>allMoves(B,w).length>0;
const isMate=(B,w)=>inCheck(B,w)&&!anyLegal(B,w);
const isPat=(B,w)=>!inCheck(B,w)&&!anyLegal(B,w);
const pieces=(B,w)=>[...B].filter(([k,p])=>p.w===w);

// ================= helpers =================
const pickR=a=>a[Math.floor(Math.random()*a.length)],R8=()=>Math.floor(Math.random()*8),shuf=a=>a.slice().sort(()=>Math.random()-.5);
const talk=(id,pos,o)=>Object.assign({k:'talk',id,pos:pos||''},o);
const tap=(id,pos,t,o)=>Object.assign({k:'tap',id,pos:pos||'',t},o);
const mv=(id,pos,rule)=>({k:'move',id,pos,rule});
const game=(id,pos,mode,o)=>Object.assign({k:'game',id,pos,mode},o);
const goal=(id,pos,g,o)=>Object.assign({k:'goal',id,pos,g},o);
const gen=key=>({k:'gen',key});
const line=dir=>({k:'line',id:'ln_'+dir,dir});
const LIGHT=[],DARK=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++)((r+c)%2?DARK:LIGHT).push(K(r,c));

// ================= level 1: «Шахматы, первый год» =================
const L=[
{ic:'▦',s:[talk('b1'),talk('b2','',{hl:['h1']}),tap('b3','',['h1']),{k:'tap',id:'lt_sq',any:1,tk:LIGHT},{k:'tap',id:'dk_sq',any:1,tk:DARK}],c:['h1','light','dark','light','dark']},
{ic:'↔',s:[talk('b4','',{hl:row(4)}),line('h'),talk('b6','',{hl:col('d')}),line('v'),line('h')],c:['arr_h','arr_v','arr_h','arr_v','dark']},
{ic:'⤢',s:[talk('b8','',{hl:['a1','b2','c3','d4','e5','f6','g7','h8']}),line('d'),talk('ce1','',{hl:['d4','e4','d5','e5']}),tap('ce2','*d4 *e4 *d5 *e5'),line('d')],c:['arr_d','center','arr_h','arr_v','arr_d']},
{ic:'n',s:[talk('f1','Rb4 Nc4 Bd4 Qe4 Kf4 Pg4'),...'kqrbnp'.split('').map(t=>talk('f_'+t,t.toUpperCase()+'d4')),{k:'order',id:'ord'},{k:'match',id:'mt',n:6},gen('guess'),gen('guess'),{k:'match',id:'mt',n:6},gen('guess')],c:['guess','match','guess','pick','match']},
{ic:'♔',s:[talk('s1',INIT),talk('s2',INIT,{hl:['a1','h1','b1','g1','c1','f1']}),talk('s3',INIT,{hl:['d1','e1','d8','e8']}),talk('s4',INIT,{hl:row(2).concat(row(7))}),{k:'place',id:'bag'},gen('pair'),gen('pair'),gen('ball'),gen('ball'),gen('ball')],c:['setup','pair','ball','setup','pair']},
// rook
{ic:'r',s:[talk('r1','Rd4',{mv:'d4'}),talk('r3','Rd1 nd5',{mv:'d1'}),mv('one','Ra1 pa6 nf6 bf2','collect'),mv('mz','Ra1 !h8 xa5 xd1 xc3 xb4','maze'),game('kill','Rd1 pa6 pc6 pf6','kill')],c:['reach_r','reach_r','rev','reach_r','rev']},
{ic:'r',s:[talk('tr','Rd4',{mv:'d4'}),mv('gd','Ra1 !h8 nf6','guards'),mv('sh','Rb2 !g7 xb7 xg2','shortest'),mv('sn','Ra1 pa5 bc7 nf3','snipe'),game('flg','Ra1 rh8 !d5','flag')],c:['reach_r','reach_r','rev','reach_r','rev']},
// bishop
{ic:'b',s:[talk('sl1','Bd4',{mv:'d4'}),mv('one','Bc1 pe3 ng5 rd8','collect'),mv('mz','Bc1 !h6 xd2 xa3 xf4','maze'),game('kill','Bc1 pb6 pe6 pg6','kill')],c:['reach_b','reach_b','rev','reach_b','rev']},
{ic:'b',s:[talk('tr','Bd4',{mv:'d4'}),mv('gd','Bf1 !c8 ra3','guards'),mv('sh','Bc1 !a7 xb2','shortest'),mv('sn','Bc1 pg5 nd8 ra5','snipe'),game('flg','Bc1 bf8 !e5','flag')],c:['reach_b','reach_b','rev','reach_b','rev']},
{ic:'r',s:[talk('lb1','Rd4 bf6'),game('kill','Ra1 bf8','kill'),game('mng','Rh1 bc8 xd4 xe5 xd5 xe4','kill')],c:['reach_r','reach_b','reach_r','reach_b','rev']},
// queen
{ic:'q',s:[talk('fz1','Qd4',{mv:'d4'}),mv('one','Qd1 pd7 bh3 na4 rg7','collect'),mv('mz','Qa1 !h8 xd4 xa5 xe1 xb2','maze'),game('kill','Qd1 pa6 pc6 pe6 pg6','kill')],c:['reach_q','reach_q','rev','reach_q','rev']},
{ic:'q',s:[talk('tr','Qd4',{mv:'d4'}),mv('gd','Qa1 !h5 bd8','guards'),mv('sh','Qb1 !g7 xc2','shortest'),mv('sn','Qd1 pd6 nh5 rb4','snipe'),gen('attack'),gen('attack')],c:['reach_q','attack','rev','reach_q','attack']},
{ic:'q',s:[talk('qrb','Qd4 rh8 ba7'),game('kill','Qd1 ra8','kill'),game('kill','Qd1 bc8 bf8','kill')],c:['reach_q','reach_r','reach_b','attack','rev']},
// knight
{ic:'n',s:[talk('kn1','Ne4 Pd4 Pf4 Pe5 Pe3 Pd5 Pf5 Pd3 Pf3',{mv:'e4'}),mv('one','Nb1 pd2 pf3 ph4','collect'),mv('mzn','Nb1 !d5 xa2 xb2 xc2 xa3 xd1','maze'),game('kill','Nb1 pc6 pf6','kill')],c:['reach_n','reach_n','rev','reach_n','rev']},
{ic:'n',s:[talk('tr','Ne4',{mv:'e4'}),mv('gd','Ng1 !e7 rd5','guards'),mv('sh','Nb1 !c7','shortest'),mv('sn','Nb1 pd2 bc4 re5','snipe'),gen('fork'),gen('fork')],c:['reach_n','fork','reach_n','rev','fork']},
{ic:'n',s:[talk('nvs','Qd4 nf6'),game('kill','Qd1 nb8','kill'),game('kill','Rh1 ng8','kill'),talk('nvb','Ne4 bc6'),game('kill','Nb1 bc8','kill')],c:['reach_n','reach_q','fork','reach_r','rev']},
// pawn
{ic:'p',s:[talk('p1','Pe2',{mv:'e2'}),mv('col','Pe2 *e4 *e6','collect'),talk('p3','Pe4 pd5 pf5 pe5',{mv:'e4'}),mv('one','Pd2 pe3 pf4','collect'),talk('p4','Pc7',{mv:'c7'}),mv('p5','Pb5 *b8','collect'),game('pw','Pb2 Pd2 Pf2 pc7 pe7 pg7','kill')],c:['reach_p','reach_p','rev','reach_p','rev']},
{ic:'p',s:[talk('tr','Pe4 pd5 pf5 pe5',{mv:'e4'}),gen('safecap'),gen('safecap'),game('pw','Pa2 Pc2 Pe2 Pg2 pb7 pd7 pf7 ph7','kill')],c:['reach_p','safecap','reach_p','rev','safecap']},
{ic:'p',s:[talk('pvs','Qd1 pb6 pe6 ph6'),game('pvs','Qd1 pb6 pe6 ph6','kill'),game('pvs','Rh1 pa6 pd6 pg6','kill'),game('pvs','Nb1 pc5 pf5','kill')],c:['reach_p','safecap','reach_n','reach_q','rev']},
// king
{ic:'k',s:[talk('kr1','Ke4',{mv:'e4'}),mv('one','Ke1 pe3 pg4 pf6','collect'),mv('mz','Ke1 !e5 xe2 xd2 xf2 xe4','maze'),mv('gd','Ke1 !e7 bc4','guards'),game('kill','Ke1 pd5 pf5','kill')],c:['reach_k','reach_k','rev','reach_k','rev']},
{ic:'k',s:[talk('kk1','Ke4 rh5',{mv:'e4'}),game('kill','Ke1 pc5 pg5','kill'),gen('defend'),gen('defend'),gen('attack')],c:['defend','safecap','attack','reach_k','rev']},
// check
{ic:'+',s:[talk('c1','Re1 ke8',{hl:['e8']}),gen('yn_chk'),gen('yn_chk'),gen('yn_chk'),gen('give'),gen('give'),gen('give')],c:['yn_chk','give','yn_chk','give','rev']},
{ic:'+',s:[talk('esc_t','Ke1 Rd2 re8',{hl:['e1']}),gen('five'),gen('esc'),gen('esc'),gen('esc'),game('first','Ke1 Ra1 Nb1 Pd2 Pe2 ke8 ra8 nb8 pd7 pe7','first')],c:['esc','esc','give','yn_chk','esc']},
// mate
{ic:'#',s:[talk('m1','Ra8 Kg6 kg8',{hl:['g8','f8','h8','f7','g7','h7']}),gen('yn_mate'),gen('yn_mate'),gen('yn_mate'),goal('m2','Ra1 Kg6 kg8','mate'),goal('m2','Qd1 Kg6 kg8','mate')],c:['yn_mate','mate','yn_mate','mate','esc']},
{ic:'#',s:[talk('m1','Ra7 Rb8 kh8',{hl:['h8']}),goal('m2','Ra7 Rb1 kh8','mate'),goal('m2','Qc1 Kb6 ka8','mate'),goal('m2','Rh1 Kf6 kf8','mate'),goal('m2','Ra1 Rb7 kg8','mate')],c:['mate','mate','mate','yn_mate','mate']},
{ic:'#',s:[gen('yn_mate'),gen('mate'),gen('mate'),gen('yn_mate'),gen('mate')],c:['mate','mate','mate','yn_mate','yn_mate']},
{ic:'=',s:[talk('pt1','Qc7 Kd1 ka8',{hl:['a8']}),talk('pt2','Ke4 ke6'),gen('yn_pat'),gen('yn_pat'),gen('yn_pat'),gen('yn_pat')],c:['yn_pat','yn_pat','yn_pat','yn_mate','rev']},
{ic:'♔',s:[talk('ro1','Ke1 Rh1 Pf2 Pg2 Ph2',{hl:['e1','h1','g1','f1']}),talk('ro2','Ke1 Ra1 Rh1 Pa2 Pb2 Pc2 Pf2 Pg2 Ph2'),goal('ro3','Ke1 Rh1 Pf2 Pg2 Ph2','castle'),goal('ro3','Ke1 Ra1 Pa2 Pb2 Pc2','castle'),gen('yn_castle'),gen('yn_castle'),gen('yn_castle')],c:['yn_castle','yn_castle','castle','yn_castle','castle']},
// whole game
{ic:'♞',s:[talk('g1',INIT),game('g1',INIT,'mate')],c:['mate','give','esc','safecap','yn_mate']},
{ic:'♞',s:[talk('o1',INIT,{hl:['d4','e4','d5','e5']}),goal('o2',INIT,'center'),goal('o3',INIT,'develop'),game('g1',INIT,'mate')],c:['center','mate','fork','safecap','esc']},
{ic:'2',s:[talk('two','Qd1 Ra1 pb6 pd6 pf6 nb8 bf8'),game('two','Qd1 Ra1 pb6 pd6 pf6 nb8 bf8','kill',{two:1}),game('two','Rh1 Nb1 Bc1 pa6 pc6 pe6 pg6 rh8','kill',{two:1})],c:['attack','fork','safecap','defend','mate']},
{ic:'★',s:[talk('rv',INIT),gen('give'),gen('esc'),gen('safecap'),gen('mate'),game('g1',INIT,'mate')],c:['give','esc','safecap','mate','yn_pat']},
{ic:'🏆',s:[talk('fin',INIT),game('fin',INIT,'mate')],c:['mate','fork','attack','esc','yn_castle']}
];

// ================= storage =================
let st={stars:{},pass:{},all:false,voice:'',bl:.55,lv:0,lang:''};
try{Object.assign(st,JSON.parse(localStorage.getItem('chesskid-v3')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('chesskid-v3',JSON.stringify(st))}catch(e){}markDirty();cloudPush()};
const TX=window.TEXTS;
if(!st.lang){const nl=(navigator.language||'ru').slice(0,2);st.lang=TX[nl]?nl:'ru'}
let LANG=TX[st.lang]?st.lang:'ru',T,U,LN,LV;
function applyLang(){T=TX[LANG].p;U=TX[LANG].ui;LN=TX[LANG].lessons;LV=TX[LANG].levels;const h=document.documentElement;h.lang=LANG;h.dir=LANG==='he'?'rtl':'ltr'}
applyLang();
const fmt=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]);

// ================= voice =================
let sound=true,voice=null,aud=null,qid=0,AV={};
const LC={ru:'ru-RU',he:'he-IL',en:'en-US'};
fetch('audio/voices.json').then(r=>r.json()).then(j=>{for(const l in j)AV[l]=new Set(j[l]);renderParent()}).catch(()=>{});
const GOODV=/milena|katya|катя|милена|google русский|svetlana|dariya|irina|premium|enhanced|улучш/i;
function voices(){try{return speechSynthesis.getVoices()}catch(e){return[]}}
function pickVoice(){const v=voices(),ru=v.filter(x=>x.lang&&x.lang.toLowerCase().startsWith(LANG));voice=v.find(x=>x.name===st.voice)||ru.find(x=>GOODV.test(x.name))||ru[0]||null;fillVoices()}
function fillVoices(){if(!$('vsel'))return;const v=voices(),ru=v.filter(x=>x.lang&&x.lang.toLowerCase().startsWith(LANG)),list=ru.length?ru:v;$('vsel').innerHTML=list.map(()=>'<option></option>').join('');[...$('vsel').options].forEach((o,i)=>{o.value=list[i].name;o.textContent=list[i].name+' ('+list[i].lang+')';o.selected=!!voice&&list[i].name===voice.name})}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
function stop(){qid++;try{speechSynthesis.cancel()}catch(e){}if(aud){aud.onended=aud.onerror=null;aud.pause();aud=null}}
function tts(t,done){try{const u=new SpeechSynthesisUtterance(t);u.lang=LC[LANG];if(voice)u.voice=voice;u.rate=.95;u.pitch=1;u.onend=done;speechSynthesis.speak(u)}catch(e){done()}}
function play(id,done){const t=T[id]||id;if(AV[LANG]&&AV[LANG].has(id)){aud=new Audio('audio/'+LANG+'/'+id+'.mp3');aud.onended=done;aud.onerror=()=>tts(t,done);aud.play().catch(()=>tts(t,done))}else tts(t,done)}
function say(ids){stop();if(!sound)return;const my=qid;ids=[].concat(ids).filter(Boolean);(function nx(i){if(i<ids.length&&my===qid)play(ids[i],()=>nx(i+1))})(0)}
const praise=()=>pickR(['ok1','ok2','ok3']);

// ================= home =================
function unlocked(i){return st.all||i===0||!!st.pass[i-1]}
function home(){
 const tot=Object.values(st.stars).reduce((a,b)=>a+b,0),cups=Object.keys(st.pass).length;
 $('tot').textContent='\u2B50 '+tot+'   \uD83C\uDFC6 '+cups+' '+U.of+' '+L.length;
 badge();
 $('lvls').innerHTML=LV.map((l,i)=>'<button class="lvb'+(i===st.lv?' on':'')+(i?' lk':'')+'" data-v="'+i+'"><b>'+(i?'🔒':'♟︎')+'</b>'+l.n+'</button>').join('');
 const lv=LV[st.lv];
 $('lvh').innerHTML='<h1>'+lv.t+'</h1><p>'+lv.d+'</p>';
 if(st.lv){
  $('path').innerHTML='<div class="soon"><h3>'+U.topics+'</h3><ol>'+lv.topics.map(t=>'<li><b>'+t[0]+'</b>'+(t[1]?': '+t[1]:'')+' <small>('+t[2]+' '+U.les+')</small></li>').join('')+'</ol><p class="small">'+U.lvl_after+'</p></div>';return}
 let nextSet=false;
 $('path').innerHTML=L.map((l,i)=>{const s=st.stars[i]||0,p=st.pass[i],u=unlocked(i);let cls=p?'done':u?'':'lock';if(u&&!p&&!nextSet){cls+=' next';nextSet=true}
  const ic=!u?'🔒':GL[l.ic]?'<span class="g w">'+G(l.ic)+'</span>':'<span>'+l.ic+'</span>';
  return '<button class="node '+cls+'" data-l="'+i+'"><span class="c">'+ic+'</span>'+(i+1)+'. '+LN[i]+'<span class="s">'+'⭐'.repeat(s)+(p?' 🏆':s?' ❓':'')+'</span></button>'}).join('');
}
$('lvls').onclick=e=>{const b=e.target.closest('.lvb');if(!b)return;st.lv=+b.dataset.v;save();home();if(st.lv)say('soon')};
$('path').onclick=e=>{const b=e.target.closest('.node');if(!b)return;const i=+b.dataset.l;if(!unlocked(i)){say('locked');return}if(st.stars[i]&&!st.pass[i])openCheck(i);else open(i)};
function goPath(i){go('home');setTimeout(()=>{const n=document.querySelector('.node[data-l="'+i+'"]');if(n)n.scrollIntoView({behavior:'smooth',block:'center'})},250)}
function go(id){stop();clearTimeout(botT);document.querySelectorAll('section').forEach(x=>x.classList.toggle('on',x.id===id));window.scrollTo(0,0);if(id==='home')home();if(id==='parent')renderParent()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});

// ================= board =================
function board(o){
 const el=document.createElement('div');el.className='board';let h='';
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){const k=K(r,c),p=o.B.get(k);let cls='sq '+((r+c)%2?'d':'l');
  if(o.hl&&o.hl.has(k))cls+=' hl';if(o.last&&o.last.has(k))cls+=' last';if(o.sel===k)cls+=' sel';if(o.good&&o.good.has(k))cls+=' good';
  if(o.dots&&o.dots.includes(k))cls+=' dot'+(p||(o.S&&o.S.has(k))||o.flag===k?' cap':'');
  let inner='';
  if(p)inner=p.t==='x'?'<span class="em">💣</span>':'<span class="g '+(p.w?'w':'bk')+(o.pop===k?' pop':'')+'">'+G(p.t)+'</span>';
  else if(o.S&&o.S.has(k))inner='<span class="st">⭐</span>';
  else if(o.O&&o.O.has(k))inner='<span class="tok"></span>';
  else if(o.flag===k)inner='<span class="em">🚩</span>';
  h+='<button class="'+cls+'" data-k="'+k+'" aria-label="'+U.cell+' '+F[c]+(8-r)+'">'+inner+'</button>'}
 el.innerHTML=h;el.onclick=e=>{const b=e.target.closest('.sq');if(b&&o.tap)o.tap(b.dataset.k,b)};
 return el;
}
const bad=b=>{b.classList.remove('bad');void b.offsetWidth;b.classList.add('bad')};

// ================= runner =================
let LI=0,SI=0,mist=0,S=null,busy=false,MODE='lesson',CUR=[],okN=0,botT=0;
function open(i){MODE='lesson';LI=i;CUR=L[i].s;SI=0;mist=0;$('lt').textContent=(i+1)+'. '+LN[i];go('lesson');step()}
function openCheck(i){MODE='check';LI=i;CUR=genCheck(i);SI=0;okN=0;$('lt').textContent='\uD83C\uDFC6 '+LN[i];go('lesson');step()}
function steps(){$('steps').innerHTML=CUR.map((_,i)=>'<i class="'+(i<SI?'on':i===SI?'now':'')+'"></i>').join('')}
function next(delay){busy=true;clearTimeout(botT);setTimeout(()=>{busy=false;SI++;if(SI>=CUR.length)(MODE==='check'?finishCheck:finish)();else step()},delay||0)}
function step(){
 clearTimeout(botT);busy=false;
 let d=CUR[SI];if(d.k==='gen')d=GN[d.key]();
 steps();$('txt').textContent=T[d.id];$('bar').innerHTML='';$('stat').textContent='';
 const P=d.B?{B:new Map(d.B),S:new Set(d.Sk||[]),flag:null}:parse(d.pos);
 S={d,B:P.B,S:P.S,flag:P.flag,hl:new Set(MODE==='lesson'?(d.hl||[]).map(ks):[]),good:new Set(),sel:null,pop:null,last:null,O:new Set(),n:0,done:false,t:new Set(d.tk||(d.t||[]).map(ks))};
 if(d.k==='move'){S.sel=pieces(S.B,true)[0][0];if(d.rule==='shortest')S.par=par(S.B,S.sel,S.flag)}
 if(d.k==='goal'){const ws=pieces(S.B,true);if(ws.length===1)S.sel=ws[0][0];if(d.g==='five')S.fiveDone=new Set()}
 if(d.k==='game'){S.left=d.two?2:1;$('stat').textContent=U.your_turn}
 if(d.k==='line')initLine();
 if(d.k==='place'){S.B=parse(INIT).B;for(const[k,p]of[...S.B])if(p.w&&p.t!=='p')S.B.delete(k);S.bag=shuf(['r','n','b','q','k','b','n','r'])}
 {const b=document.createElement('button');b.className='btn';b.textContent=U.repeat;b.onclick=()=>say(S.d.id);$('bar').appendChild(b)}
 if(d.k==='talk'){const b=document.createElement('button');b.className='btn main';b.textContent=U.next;b.onclick=()=>next();$('bar').appendChild(b)}
 if(MODE==='lesson'&&/move|goal|game/.test(d.k)){const b=document.createElement('button');b.className='btn';b.textContent=U.again;b.onclick=()=>step();$('bar').appendChild(b)}
 draw();
 const extra=d.k==='place'?'nm_'+S.bag[0]:null;
 say(MODE==='check'&&SI===0?['chk_start',d.id]:[d.id,extra]);
}
function miss(reveal){if(MODE!=='check'){mist++;return false}if(S.done)return true;S.done=true;say('no_check');if(reveal)reveal();next(3000);return true}
function right(delay,ph){if(S.done)return;S.done=true;if(MODE==='check')okN++;say(ph||praise());next(delay||1300)}
function btnRow(items,onPick,cols){const w=document.createElement('div');w.className='opts';if(cols)w.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';w.innerHTML=items.map(x=>'<button class="op '+(x.c||'')+'" data-v="'+x.v+'" aria-label="'+x.l+'"'+(x.fs?' style="font-size:'+x.fs+'"':'')+'>'+x.h+'</button>').join('');w.onclick=e=>{const b=e.target.closest('.op');if(b&&!busy)onPick(b.dataset.v,b,w)};return w}
const ynRow=(ans)=>{const r=btnRow([{v:'1',h:'✔',l:U.yes,c:'yes ctr'},{v:'0',h:'✖',l:U.no,c:'no2 ctr'}],(v,b,w)=>{
 if((v==='1')===ans){right();return}bad(b);if(miss(()=>{w.querySelector('[data-v="'+(ans?1:0)+'"]').style.outline='6px solid var(--ink)'}))return;say('no_tap')},2);
 r.style.width='min(100%,300px)';r.style.marginTop='14px';return r};
function draw(){
 const d=S.d,el=$('stage');el.innerHTML='';
 if(d.k==='pick'){
  if(!S.opts)S.opts=shuf(shuf('kqrbnp'.split('').filter(t=>t!==d.a)).slice(0,2).concat(d.a));
  if(d.sil){const s=document.createElement('div');s.className='show';s.innerHTML='<span class="g sil">'+G(d.a)+'</span>';el.appendChild(s)}
  el.appendChild(btnRow(S.opts.map(t=>({v:t,c:'g w',l:U.piece,h:G(t)})),(v,b,w)=>{
   if(v===d.a){b.classList.add('yes');right();return}
   bad(b);b.classList.add('no');if(miss(()=>w.querySelector('[data-v="'+d.a+'"]').classList.add('yes')))return;say('no_pick')}));return}
 if(d.k==='order'){
  if(!S.ord){S.ord=['k','q','b','n','r','p'];S.disp=shuf(S.ord)}
  const H={k:1,q:.88,b:.76,n:.66,r:.58,p:.48};
  el.appendChild(btnRow(S.disp.map(t=>({v:t,c:'g w'+(S.ord.includes(t)?'':' gone'),l:U.piece,h:G(t),fs:'calc(min(20vw,96px)*'+H[t]+')'})),(v,b)=>{
   if(v===S.ord[0]){S.ord.shift();b.classList.add('gone');if(!S.ord.length)right();else say('got');return}
   bad(b);mist++;say('no_pick')}));return}
 if(d.k==='arrow'){
  if(!S.opts)S.opts=shuf([{v:'h',h:'↔',l:'\u2194',c:'ctr'},{v:'v',h:'↕',l:'\u2195',c:'ctr'},{v:'d',h:'⤢',l:'\u2922',c:'ctr'}]);
  el.appendChild(btnRow(S.opts,(v,b,w)=>{
   if(v===d.a){b.classList.add('yes');right();return}
   bad(b);b.classList.add('no');if(miss(()=>w.querySelector('[data-v="'+d.a+'"]').classList.add('yes')))return;say('no_tap')}));return}
 if(d.k==='match'){
  if(!S.mp){const ps=shuf('kqrbnp'.split('')).slice(0,d.n);S.mp={l:shuf(ps),r:shuf(ps),ok:new Set(),a:null,b:null}}
  const M=S.mp,nm=t=>T['nm_'+t].replace(/[.!]$/,'');
  const w=document.createElement('div');w.className='match';
  w.innerHTML='<div>'+M.l.map(t=>'<button class="op g w mp'+(M.ok.has(t)?' yes':'')+(M.a===t?' pk':'')+'" data-a="'+t+'" aria-label="'+U.piece+'">'+G(t)+'</button>').join('')+'</div><div>'+
   M.r.map(t=>'<button class="nmb'+(M.ok.has(t)?' yes':'')+(M.b===t?' pk':'')+'" data-b="'+t+'">\uD83D\uDD0A '+nm(t)+'</button>').join('')+'</div>';
  w.onclick=e=>{const x=e.target.closest('button');if(!x||busy||S.done)return;
   if(x.dataset.a){if(M.ok.has(x.dataset.a))return;M.a=x.dataset.a;say('nm_'+M.a)}else{if(M.ok.has(x.dataset.b))return;M.b=x.dataset.b;say('nm_'+M.b)}
   if(M.a&&M.b){if(M.a===M.b){M.ok.add(M.a);M.a=M.b=null;draw();if(M.ok.size===M.l.length)right();else say('got');return}
    const wrong=x;M.a=M.b=null;draw();if(miss(()=>{M.l.forEach(t=>M.ok.add(t));draw()}))return;say('no_pick');return}
   draw()};
  el.appendChild(w);return}
 if(d.k==='pair'){const s=document.createElement('div');s.className='show';s.innerHTML=d.pr.map(t=>'<span class="g w">'+G(t)+'</span>').join('');el.appendChild(s);el.appendChild(ynRow(d.a));return}
 if(d.k==='place'){const s=document.createElement('div');s.className='show';s.style.fontSize='min(16vw,80px)';s.innerHTML=S.bag.length?'<span class="g w">'+G(S.bag[0])+'</span>':'';el.appendChild(s)}
 let dots=null;
 if(d.k==='talk'&&d.mv)dots=legalFrom(S.B,ks(d.mv));
 if(MODE==='lesson'&&/move|goal|game/.test(d.k)&&S.sel)dots=d.k==='move'?pseudo(S.B,S.sel):legalFrom(S.B,S.sel);
 const tp={talk:talkTap,yn:talkTap,tap:tapTap,move:moveTap,goal:goalTap,game:gameTap,line:lineTap,place:placeTap}[d.k];
 el.appendChild(board({B:S.B,S:S.S,O:S.O,flag:S.flag,hl:S.hl,last:S.last,sel:/goal|game/.test(d.k)?S.sel:null,dots,good:S.good,pop:S.pop,tap:tp}));
 if(d.k==='yn')el.appendChild(ynRow(d.a));
 S.pop=null;
}
function talkTap(){say(S.d.id)}

// --- tap tasks
function tapTap(k,b){
 if(busy||S.done)return;const d=S.d;
 const hit=d.only||d.any?S.t.has(k):(S.S.has(k)||S.t.has(k));
 if(!hit){if(S.good.has(k))return;bad(b);if(miss(()=>{(d.any?[[...S.t][0]]:[...S.t]).forEach(x=>S.good.add(x));draw()}))return;say('no_tap');return}
 S.S.delete(k);S.t.delete(k);S.good.add(k);draw();
 if(d.any||(d.only?!S.t.size:!S.S.size&&!S.t.size))right(1200);else say('got');
}
// --- line games (Горизонталь, Вертикаль, Диагональ)
function initLine(){
 const dir=S.d.dir;let cells;
 if(dir==='h'){const r=R8();cells=[...Array(8)].map((_,c)=>K(r,c))}
 else if(dir==='v'){const c=R8();cells=[...Array(8)].map((_,r)=>K(r,c))}
 else{for(;;){const r=R8(),c=R8(),dd=pickR([1,-1]);cells=[];let a=r,b=c;while(in8(a-1,b-dd)){a--;b-=dd}while(in8(a,b)){cells.push(K(a,b));a++;b+=dd}if(cells.length>=5)break}}
 S.line=cells;S.O.add(pickR(cells));
}
function lineTap(k,b){
 if(busy||S.done)return;
 if(S.S.has(k)||S.O.has(k))return;
 if(!S.line.includes(k)){bad(b);mist++;say('no_line');return}
 S.S.add(k);draw();
 const free=S.line.filter(x=>!S.S.has(x)&&!S.O.has(x));
 if(!free.length){right(1200);return}
 say('got');busy=true;setTimeout(()=>{busy=false;S.O.add(pickR(free));draw();if(S.line.every(x=>S.S.has(x)||S.O.has(x)))right(1200)},700);
}
// --- Мешочек: put pieces on their starting squares
function placeTap(k,b){
 if(busy||S.done)return;const t=S.bag[0],ini=parse(INIT).B.get(k);
 if(S.B.get(k)||!ini||!ini.w||ini.t!==t){bad(b);mist++;say(['no_tap','nm_'+t]);return}
 S.B.set(k,{t,w:true,m:false});S.bag.shift();S.pop=k;draw();
 if(!S.bag.length)right(1200);else say(['got','nm_'+S.bag[0]]);
}
// --- piece-route tasks
function par(B,from,flag){const p=B.get(from);let fr=[from],seen=new Set([from]),n=0;while(fr.length){n++;const nx=[];for(const f of fr){const T2=new Map(B);T2.delete(from);T2.set(f,p);for(const t of pseudo(T2,f)){if(t===flag)return n;if(!seen.has(t)){seen.add(t);nx.push(t)}}}fr=nx}return 99}
function moveOk(B,from,k,rule){
 const q=B.get(k),N=apply(B,from,k);
 if(rule==='guards'&&q&&!q.w)return'guard_no';
 if((rule==='guards'||rule==='snipe')&&attacked(N,k,false))return'danger2';
 return null}
function moveTap(k,b){
 if(busy||S.done)return;const d=S.d,p=S.B.get(S.sel);
 if(k===S.sel){say('ru_'+p.t);return}
 if(!pseudo(S.B,S.sel).includes(k)){mist++;bad(b);say(['no_'+p.t,'ru_'+p.t]);return}
 const why=moveOk(S.B,S.sel,k,d.rule);if(why){mist++;bad(b);say(why);return}
 const ate=S.B.has(k),got=S.S.delete(k),wasP=p.t;
 S.B=apply(S.B,S.sel,k);S.sel=k;S.pop=k;S.n++;
 if(d.rule==='shortest')$('stat').textContent=fmt(U.moves,{n:S.n});
 draw();
 const promo=wasP==='p'&&S.B.get(k).t==='q';
 if(S.flag){if(k===S.flag){if(d.rule==='shortest'&&S.n>S.par){mist++;say('longer');busy=true;setTimeout(step,2600);return}right(1300);return}}
 else if(!S.S.size&&!pieces(S.B,false).length){right(promo?3000:1300,promo?'promo':null);return}
 const left=pseudo(S.B,k).filter(t=>!moveOk(S.B,k,t,d.rule));
 if(!left.length){say('stuck');busy=true;setTimeout(step,2600);return}
 say(promo?'promo':ate?'yum':got?'got':'');
}
// --- one-move goals
const defended=(B,k)=>{const T2=new Map(B),p=T2.get(k);T2.set(k,{...p,w:!p.w});return attacked(T2,k,p.w)};
function goalOk(d,B0,f,t,N){
 const g=d.g,p=B0.get(f);
 if(g==='check')return inCheck(N,false);
 if(g==='mate')return isMate(N,false);
 if(g==='safe')return true;
 if(g==='castle')return p.t==='k'&&Math.abs(rc(t)[1]-rc(f)[1])===2;
 if(g==='center')return p.t==='p'&&['d4','e4'].map(ks).includes(t);
 if(g==='develop')return p.t==='n'&&['c3','f3'].map(ks).includes(t);
 if(g==='attack'){if(attacked(N,t,false))return false;const T2=new Map(N);return pseudo(T2,t,true).some(x=>{const q=N.get(x);return q&&q.w===false})}
 if(g==='fork')return pseudo(N,t,true).filter(x=>{const q=N.get(x);return q&&q.w===false}).length>=2&&!attacked(N,t,false);
 if(g==='safecap')return!!B0.get(t)&&!attacked(N,t,false);
 if(g==='defend'){const tk=d.def;const q=N.get(tk);return!!q&&q.w&&(defended(N,tk)||!attacked(N,tk,false))}
 if(g==='five')return inCheck(N,false)&&!S.fiveDone.has(p.t);
 return false}
function solve(B,d){for(const[f,p]of B)if(p.w)for(const t of legalFrom(B,f))if(goalOk(d,B,f,t,apply(B,f,t)))return[f,t];return null}
function showSol(B0){return()=>{const s=solve(B0,S.d);if(!s)return;S.B=apply(B0,s[0],s[1]);S.sel=null;S.hl=new Set([s[0]]);S.good=new Set([s[1]]);S.pop=s[1];draw()}}
function goalTap(k,b){
 if(busy||S.done)return;const q=S.B.get(k),d=S.d;
 if(q&&q.w){S.sel=k;draw();return}
 if(!S.sel){bad(b);say('sel');return}
 const p=S.B.get(S.sel),B0=S.B,f=S.sel;
 if(!legalFrom(S.B,S.sel).includes(k)){bad(b);if(miss(showSol(B0)))return;say(pseudo(S.B,S.sel).includes(k)?'danger':['no_'+p.t,'ru_'+p.t]);return}
 const N=apply(S.B,f,k),ok=goalOk(d,B0,f,k,N);
 S.B=N;S.sel=null;S.pop=k;draw();
 if(ok&&d.g==='five'){S.fiveDone.add(p.t);S.good.add(k);draw();
  if(S.fiveDone.size>=pieces(B0,true).filter(([x,y])=>y.t!=='k').length){right(1500);return}
  say('five_ok');busy=true;setTimeout(()=>{busy=false;S.B=B0;S.good=new Set();draw()},1500);return}
 if(ok){S.good.add(k);draw();right(1500);return}
 if(miss(()=>setTimeout(showSol(B0),900)))return;
 say('try');busy=true;setTimeout(()=>{busy=false;S.B=B0;S.sel=pieces(B0,true).length===1?f:null;draw()},1800);
}
// --- games against the computer
function result(N,mode,mover,flag){
 const wp=pieces(N,true).length,bp=pieces(N,false).length;
 if(mode==='kill'||mode==='flag'){if(!bp)return'win';if(!wp)return'lose'}
 if(mode==='flag'){for(const[k,p]of N)if(k===flag&&p.w===mover&&!attacked(N,k,!mover))return mover?'win':'lose'}
 if(mode==='first'){if(mover&&inCheck(N,false))return'win';if(!mover&&inCheck(N,true))return'lose'}
 if(mode==='mate'){if(isMate(N,!mover))return mover?'win':'lose';if(isPat(N,!mover)||(wp===1&&bp===1))return'draw'}
 if(!anyLegal(N,!mover))return'draw';
 return null}
function botMove(B,mode,flag){
 const ms=allMoves(B,false);if(!ms.length)return null;
 if(Math.random()<st.bl*.6)return pickR(ms);
 let best=null,bs=-1e9;
 for(const[f,t]of ms){const p=B.get(f),q=B.get(t),N=apply(B,f,t),me=N.get(t);let s=Math.random()*4*st.bl;
  if(q)s+=V[q.t]*10;
  if(attacked(N,t,true))s-=V[me.t]*(defended(N,t)?3:8);
  if(mode==='flag'&&t===flag&&!attacked(N,t,true))s+=300;
  if(mode==='first'&&inCheck(N,true))s+=300;
  if(mode==='mate'){if(isMate(N,true))s+=1000;else if(inCheck(N,true))s+=1}
  if(p.t==='p'&&me.t==='q')s+=40;
  if(s>bs){bs=s;best=[f,t]}}
 return best}
function endGame(res){
 if(res==='win'){st.bl=Math.max(.1,st.bl-.05);save();confetti();right(2200,'w_g');return}
 busy=true;$('stat').textContent=res==='lose'?U.bot_won:U.draw;
 if(res==='lose'){mist++;st.bl=Math.min(.95,st.bl+.15);save();say('l_g')}else say('d_g');
 setTimeout(step,2800);
}
function gameTap(k,b){
 if(busy||S.done)return;const q=S.B.get(k),d=S.d;
 if(q&&q.w){S.sel=k;draw();return}
 if(!S.sel){bad(b);say('sel');return}
 const p=S.B.get(S.sel);
 if(!legalFrom(S.B,S.sel).includes(k)){bad(b);say(pseudo(S.B,S.sel).includes(k)?'danger':['no_'+p.t,'ru_'+p.t]);return}
 const ate=S.B.has(k);S.B=apply(S.B,S.sel,k);S.last=new Set([S.sel,k]);S.sel=null;S.pop=k;draw();
 const res=result(S.B,d.mode,true,S.flag);if(res){endGame(res);return}
 if(--S.left>0){S.sel=k;draw();say(ate?['yum','turn2']:'turn2');return}
 if(ate)say('yum');
 busy=true;$('stat').textContent=U.thinking;
 botT=setTimeout(()=>{
  const m=botMove(S.B,d.mode,S.flag);if(!m){busy=false;endGame('draw');return}
  const cap=S.B.has(m[1]);S.B=apply(S.B,m[0],m[1]);S.last=new Set(m);draw();busy=false;
  const r2=result(S.B,d.mode,false,S.flag);if(r2){endGame(r2);return}
  S.left=d.two?2:1;$('stat').textContent=inCheck(S.B,true)?U.you_check:U.your_turn;
 },800);
}
// --- end of lesson / check
function overlay(big,title,text,btns){
 $('wSt').textContent=big;$('wH').textContent=title;$('wTx').textContent=text;$('wBar').innerHTML='';
 btns.forEach(([lab,main,fn])=>{const b=document.createElement('button');b.className='btn'+(main?' main':'');b.textContent=lab;b.onclick=()=>{$('win').classList.remove('on');fn()};$('wBar').appendChild(b)});
 $('win').classList.add('on');
}
function finish(){
 const s=mist<=1?3:mist<=4?2:1;st.stars[LI]=Math.max(st.stars[LI]||0,s);save();
 overlay('\u2B50'.repeat(s)+'\u2606'.repeat(3-s),U.lesson_done,U.now_check,[['\uD83C\uDFE0',0,()=>go('home')],[U.check_btn,1,()=>openCheck(LI)]]);
 confetti();say('win');
}
function finishCheck(){
 const n=CUR.length,pass=okN>=n-1;
 if(pass){st.pass[LI]=1;save();const last=LI===L.length-1;
  overlay('\uD83C\uDFC6',U.check_ok,fmt(U.right_of,{a:okN,b:n}),[['\uD83C\uDFE0',0,()=>go('home')]].concat(last?[]:[[U.next_btn,1,()=>goPath(LI+1)]]));
  confetti();say(last?['pass','all']:'pass')}
 else{overlay('\uD83D\uDCAA',U.almost,fmt(U.right_of,{a:okN,b:n})+' '+fmt(U.need,{n:n-1}),[[U.lesson_btn,0,()=>open(LI)],[U.retry,1,()=>openCheck(LI)]]);say('fail')}
}

function confetti(){const cs=['#ff5a5f','#ffcf3f','#1fa463','#3d7bff','#b45cff'];for(let i=0;i<50;i++){const d=document.createElement('div');d.className='cf';d.style.left=Math.random()*100+'vw';d.style.background=cs[i%5];d.style.animationDelay=Math.random()*.8+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),3400)}}

// ================= task generators (lessons and checks) =================
function rnd(n){const s=new Set();while(s.size<n)s.add(K(R8(),R8()));return[...s]}
const mk=list=>new Map(list.map(([k,t,w])=>[k,{t,w,m:true}]));
function gReach(t){for(;;){const r=t==='p'?2+Math.floor(Math.random()*5):R8(),c=R8(),k=K(r,c),B=new Map([[k,{t,w:true,m:true}]]),mv=pseudo(B,k);
 const a=pickR(mv),bd=[];for(let i=0;i<300&&bd.length<2;i++){const x=K(Math.max(0,Math.min(7,r+Math.floor(Math.random()*7)-3)),Math.max(0,Math.min(7,c+Math.floor(Math.random()*7)-3)));if(x!==k&&!mv.includes(x)&&!bd.includes(x))bd.push(x)}
 if(bd.length===2)return{k:'tap',only:1,id:'rc_'+t,B,Sk:shuf([a,...bd]),tk:[a]}}}
const SETUP=[tap('s5',INIT,['e1']),tap('s6',INIT,['d1']),tap('s7',INIT,['b1','g1']),tap('s8',INIT,['a8','h8']),tap('s9',INIT,['c1','f1']),tap('s10',INIT,['e8'])];
const PAIRS_Y=[['r','n'],['n','b'],['b','q'],['q','k'],['k','b']],PAIRS_N=[['r','b'],['r','q'],['n','q'],['n','k'],['r','k'],['b','b']];
const BALL=[['tf1',1],['tf2',1],['tf3',0],['tf4',1],['tf5',0],['tf6',1]];
function gYN(){const want=Math.random()<.5;for(;;){const[a,b]=rnd(2),t=pickR('rbqn'),B=mk([[a,t,true],[b,'k',false]]);if(inCheck(B,false)===want)return{k:'yn',id:'yn_check',B,a:want}}}
function gGive(){for(;;){const[a,b]=rnd(2),t=pickR('rbqn'),B=mk([[a,t,true],[b,'k',false]]);if(inCheck(B,false))continue;if(solve(B,{g:'check'}))return{k:'goal',g:'check',id:'cc',B}}}
function gEsc(){for(;;){const kinds=Math.random()<.5;const n=kinds?3:2,sqs=rnd(n),t=pickR('rbq');
 const list=[[sqs[0],'k',true],[sqs[1],t,false]];if(kinds)list.push([sqs[2],pickR('rbn'),true]);const B=mk(list);
 const[ar,ac]=rc(sqs[0]),[br,bc]=rc(sqs[1]);if(Math.abs(ar-br)<2&&Math.abs(ac-bc)<2)continue;if(inCheck(B,true)&&anyLegal(B,true))return{k:'goal',g:'safe',id:'esc',B}}}
function kingsOk(B){const[a,b]=[kingOf(B,true),kingOf(B,false)].map(rc);return Math.abs(a[0]-b[0])>1||Math.abs(a[1]-b[1])>1}
function edgeK(){const e=pickR([0,7]);return Math.random()<.5?K(e,R8()):K(R8(),e)}
function gMatePos(){for(let i=0;i<20000;i++){const bk=edgeK(),[wk,x]=rnd(2);if(wk===bk||x===bk)continue;const t=pickR('qr');const B=mk([[wk,'k',true],[x,t,true],[bk,'k',false]]);
 if(!kingsOk(B)||inCheck(B,false))continue;if(solve(B,{g:'mate'}))return{k:'goal',g:'mate',id:'m2',B}}return goal('m2','Ra1 Kg6 kg8','mate')}
function gYNstate(kind){const want=Math.random()<.5;for(let i=0;i<40000;i++){const bk=edgeK(),[wk,x]=rnd(2);if(wk===bk||x===bk)continue;const B=mk([[wk,'k',true],[x,pickR('qr'),true],[bk,'k',false]]);
 if(!kingsOk(B))continue;const st2=kind==='mate'?isMate(B,false):isPat(B,false);
 if(st2!==want)continue;if(!want&&kind==='mate'&&!inCheck(B,false))continue;if(!want&&kind==='pat'&&(inCheck(B,false)||allMoves(B,false).length>2))continue;
 return{k:'yn',id:kind==='mate'?'yn_mate':'yn_pat',B,a:want}}return{k:'yn',id:'yn_mate',B:parse('Ra8 Kg6 kg8').B,a:true}}
function gCastleYN(){const want=Math.random()<.5;for(;;){const side=pickR([7,0]),B=mk([[K(7,4),'k',true],[K(7,side),'r',true]]);B.get(K(7,4)).m=false;B.get(K(7,side)).m=false;
 const[x]=rnd(1);if(B.has(x)||rc(x)[0]>5)continue;B.set(x,{t:pickR('rbnq'),w:false,m:true});
 const can=pseudo(B,K(7,4)).some(t=>Math.abs(rc(t)[1]-4)===2);if(can===want&&!pseudo(B,x).includes(K(7,side)))return{k:'yn',id:'yn_castle',B,a:want}}}
function gAttack(){for(;;){const[a,b,c]=rnd(3),B=mk([[a,pickR('qrbn'),true],[b,pickR('rbnq'),false],[c,'p',false]]);
 if(pseudo(B,a,true).some(x=>B.get(x)&&B.get(x).w===false))continue;if(attacked(B,a,false))continue;
 if(solve(B,{g:'attack'}))return{k:'goal',g:'attack',id:'atk',B}}}
function gFork(){for(;;){const[a,b,c]=rnd(3),B=mk([[a,pickR('nnq'),true],[b,pickR('rq'),false],[c,pickR('rbk'),false]]);
 if(pseudo(B,a,true).some(x=>B.get(x)&&B.get(x).w===false))continue;if(attacked(B,a,false))continue;
 if(solve(B,{g:'fork'}))return{k:'goal',g:'fork',id:'fk',B}}}
function gSafecap(){for(;;){const[a,b,c,d]=rnd(4),B=mk([[a,pickR('qrbn'),true],[b,pickR('rbn'),false],[c,pickR('rbn'),false],[d,'p',false]]);
 const att=pseudo(B,a,true);if(!att.includes(b)||!att.includes(c))continue;
 const db=defended(B,b),dc=defended(B,c);if(db===dc)continue;if(attacked(B,a,false))continue;
 return{k:'goal',g:'safecap',id:'scap',B}}}
function gDefend(){for(;;){const[a,b,c]=rnd(3),B=mk([[a,pickR('rbn'),true],[b,pickR('qrb'),true],[c,pickR('rbnq'),false]]);
 if(!attacked(B,a,false)||defended(B,a)||attacked(B,b,false)||pseudo(B,b,true).includes(c)||pseudo(B,a,true).includes(c))continue;
 const d={g:'defend',def:a};let ok=false;for(const t of legalFrom(B,b))if(goalOk(d,B,b,t,apply(B,b,t)))ok=true;
 if(ok)return{k:'goal',g:'defend',id:'dfd',def:a,B}}}
function gFive(){for(;;){const bk=K(Math.floor(Math.random()*3),R8());const sq5=rnd(6).filter(x=>x!==bk).slice(0,5);if(sq5.length<5)continue;
 const ts=['q','r','b','n','p'],list=ts.map((t,i)=>[sq5[i],t,true]);list.push([bk,'k',false]);const B=mk(list);
 if(rc(sq5[4])[0]<2||rc(sq5[4])[0]>6||inCheck(B,false))continue;
 if(ts.every((t,i)=>legalFrom(B,sq5[i]).some(x=>inCheck(apply(B,sq5[i],x),false))))return{k:'goal',g:'five',id:'five',B}}}
const GN={
 h1:()=>tap('b3','',['h1']),light:()=>({k:'tap',id:'lt_sq',any:1,tk:LIGHT}),dark:()=>({k:'tap',id:'dk_sq',any:1,tk:DARK}),
 arr_h:()=>({k:'arrow',id:'ar_h',a:'h'}),arr_v:()=>({k:'arrow',id:'ar_v',a:'v'}),arr_d:()=>({k:'arrow',id:'ar_d',a:'d'}),
 center:()=>tap('ce2','*d4 *e4 *d5 *e5'),
 pick:()=>{const t=pickR('kqrbnp');return{k:'pick',id:'q_'+t,a:t}},guess:()=>{const t=pickR('kqrbnp');return{k:'pick',id:'ug_'+t,a:t}},
 match:()=>({k:'match',id:'mt',n:3}),
 setup:()=>pickR(SETUP),pair:()=>{const y=Math.random()<.5;return{k:'pair',id:'pair',pr:shuf(pickR(y?PAIRS_Y:PAIRS_N)),a:y}},
 ball:()=>{const[id,a]=pickR(BALL);return{k:'yn',id,pos:INIT,a:!!a}},
 reach_r:()=>gReach('r'),reach_b:()=>gReach('b'),reach_q:()=>gReach('q'),reach_n:()=>gReach('n'),reach_k:()=>gReach('k'),reach_p:()=>gReach('p'),
 attack:gAttack,fork:gFork,safecap:gSafecap,defend:gDefend,five:gFive,
 yn_chk:gYN,give:gGive,esc:gEsc,mate:gMatePos,yn_mate:()=>gYNstate('mate'),yn_pat:()=>gYNstate('pat'),yn_castle:gCastleYN,
 castle:()=>goal('ro3',pickR(['Ke1 Rh1 Pf2 Pg2 Ph2','Ke1 Ra1 Pa2 Pb2 Pc2']),'castle')
};
function genCheck(i){
 const prev=[];for(let j=0;j<i;j++)L[j].c.forEach(x=>{if(x!=='rev')prev.push(x)});
 return L[i].c.map(key=>key==='rev'?GN[prev.length?pickR(prev):'pick']():GN[key]());
}

// ================= parent page, language, cloud saving =================
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG=window.APP_CONFIG||{};
let sb=null,user=null,cloudMsg='',askDel=false,askRst=false;
try{if(CFG.supabaseUrl&&CFG.supabaseKey&&window.supabase)sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey)}catch(e){sb=null}
// the email we sent a code to survives a page reload for an hour, so the parent can come back from the mail app
let pendEmail='';
try{const p=JSON.parse(localStorage.getItem('chesskid-pend')||'null');if(p&&Date.now()-p.t<3600e3)pendEmail=p.e}catch(e){}
function setPend(e){pendEmail=e;try{if(e)localStorage.setItem('chesskid-pend',JSON.stringify({e,t:Date.now()}));else localStorage.removeItem('chesskid-pend')}catch(x){}}
// sync bookkeeping on this device: dirty = there are changes not yet in the cloud, at = last good cloud save
let SY={dirty:false,at:0};
try{Object.assign(SY,JSON.parse(localStorage.getItem('chesskid-sync')||'{}'))}catch(e){}
function saveSY(){try{localStorage.setItem('chesskid-sync',JSON.stringify(SY))}catch(e){}}
let syncState='',syncBusy=false,syncAgain=false,retryT=0,retryMs=15000,pushT=0;
function markDirty(){if(!SY.dirty){SY.dirty=true;saveSY()}}
function whenStr(t){const d=new Date(t),n=new Date(),hm=d.toLocaleTimeString(LC[LANG],{hour:'2-digit',minute:'2-digit'});
 return d.toDateString()===n.toDateString()?fmt(U.today,{h:hm}):d.toLocaleDateString(LC[LANG],{day:'numeric',month:'long'})+', '+hm}
function counts(){return{s:Object.values(st.stars).reduce((a,b)=>a+b,0),c:Object.keys(st.pass).length,n:L.length}}
function statusBody(){
 if(!sb)return '<p>'+esc(U.nocloud)+'</p>';
 if(!user)return '<p><b>'+esc(U.st_out)+'</b></p>';
 const c=counts();let s='<p><b>'+esc(fmt(U.st_in,{e:user.email||''}))+'</b></p>';
 if(syncState==='saving')s+='<p>'+esc(U.st_saving)+'</p>';
 else if(syncState==='wait'||SY.dirty&&syncState!=='ok')s+='<p>'+esc(U.st_wait)+'</p>';
 else if(SY.at)s+='<p>'+esc(fmt(U.st_ok,{t:whenStr(SY.at)}))+'</p>';
 return s+'<p class="small">'+esc(fmt(U.st_have,c))+'</p>'}
// little cloud on the home screen: green when progress is safe online, orange when it is only on this device
// account button in the top corner: "Sign in" when signed out, a round letter when signed in (orange dot = not yet saved online)
function syncLine(){if(syncState==='saving')return U.st_saving;if(syncState==='wait'||SY.dirty&&syncState!=='ok')return U.st_wait;return SY.at?fmt(U.st_ok,{t:whenStr(SY.at)}):''}
function badge(){const b=$('acct');if(!b)return;const m=$('amenu');
 if(!(sb&&user)){b.className='acct';b.textContent=U.signin;b.setAttribute('aria-label',U.signin);if(m)m.hidden=true;return}
 const ok=!SY.dirty&&syncState!=='wait';b.className='acct in'+(ok?'':' warn');b.textContent=(user.email||'?').trim().charAt(0);b.setAttribute('aria-label',user.email||'');
 if(m&&!m.hidden)fillMenu()}
function fillMenu(){const m=$('amenu');if(!m||!user)return;
 m.innerHTML='<p class="small">'+esc(U.menu_in)+'</p><p class="em">'+esc(user.email||'')+'</p><p class="small">'+esc(syncLine())+'</p>'+
  '<button id="m_par">'+esc(U.parent)+'</button><button id="m_lo">'+esc(U.logout)+'</button>';
 $('m_par').onclick=()=>{m.hidden=true;go('parent')};
 $('m_lo').onclick=async()=>{m.hidden=true;try{await sb.auth.signOut()}catch(x){}user=null;syncState='';cloudMsg=U.logged_out;badge();renderParent()}}
$('acct').onclick=e=>{e.stopPropagation();const m=$('amenu');if(!(sb&&user)){go('parent');return}m.hidden=!m.hidden;if(!m.hidden)fillMenu()};
document.addEventListener('click',e=>{const m=$('amenu');if(m&&!m.hidden&&!m.contains(e.target))m.hidden=true});
function refreshCloud(){badge();const box=$('cst');if(box)box.innerHTML=statusBody()}
function renderParent(){
 badge();
 const el=$('par');if(!el)return;
 const ids=Object.keys(T),rec=AV[LANG]?ids.filter(i=>AV[LANG].has(i)).length:0;
 const bl=st.bl>.75?U.bot[0]:st.bl>.5?U.bot[1]:st.bl>.3?U.bot[2]:U.bot[3];
 let cloud='<div class="acc '+(sb&&user?'in':'out')+'"><div id="cst">'+statusBody()+'</div>';
 if(sb&&user)cloud+='<div class="row"><button class="btn main" id="sn">'+esc(U.save_now)+'</button><button class="btn" id="lo">'+esc(U.logout)+'</button><button class="btn" id="del">'+esc(U.del_btn)+'</button></div>'+
  (askDel?'<div class="ask"><p>'+esc(U.del_q)+'</p><div class="row"><button class="btn main" id="dely">'+esc(U.del_yes)+'</button><button class="btn" id="deln">'+esc(U.cancel)+'</button></div></div>':'');
 else if(sb&&pendEmail)cloud+='<p class="small">'+esc(U.save_txt)+'</p><p>'+esc(fmt(U.step2,{e:pendEmail}))+'</p><form class="row" id="cf"><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required placeholder="'+esc(U.code_ph)+'"><button class="btn main" type="submit">'+esc(U.code_btn)+'</button></form><p class="small">'+esc(U.spam)+'</p><div class="row"><button class="btn" id="rs">'+esc(U.resend)+'</button><button class="btn" id="oe">'+esc(U.other_email)+'</button></div>';
 else if(sb)cloud+='<p class="small">'+esc(U.save_txt)+'</p><p>'+esc(fmt(U.step1,{b:U.login}))+'</p><form class="row" id="lf"><input id="em" type="email" required autocomplete="email" placeholder="'+esc(U.email)+'"><button class="btn main" type="submit">'+esc(U.login)+'</button></form>';
 if(cloudMsg)cloud+='<p class="small"><b>'+esc(cloudMsg)+'</b></p>';
 cloud+='</div>';
 el.innerHTML=
  '<h3>'+esc(U.h_save)+'</h3>'+cloud+
  '<h3>'+esc(U.h_lang)+'</h3><div class="row" id="langs">'+[['ru','Русский'],['he','עברית'],['en','English']].map(([c,n])=>'<button class="btn'+(c===LANG?' main':'')+'" data-lang="'+c+'">'+n+'</button>').join('')+'</div>'+
  '<h3>'+esc(U.h_voice)+'</h3><div class="row"><button class="btn" id="snd">'+esc(sound?U.snd_on:U.snd_off)+'</button><button class="btn" id="tst">'+esc(U.test)+'</button></div>'+
  '<div class="row"><select id="vsel" aria-label="voice"></select></div><p class="small">'+esc(U.vinfo)+(rec?' '+esc(fmt(U.vfiles,{a:rec,b:ids.length})):'')+'</p>'+
  '<h3>'+esc(U.h_less)+'</h3><div class="row"><button class="btn" id="unl">'+esc(U.unlock)+'</button><button class="btn" id="rst">'+esc(U.reset)+'</button></div>'+
  (askRst?'<div class="ask"><p>'+esc(U.reset_q)+'</p><div class="row"><button class="btn main" id="rsty">'+esc(U.reset_yes)+'</button><button class="btn" id="rstn">'+esc(U.cancel)+'</button></div></div>':'')+'<p class="small">'+esc(U.bot_txt)+' <b>'+esc(bl)+'</b></p>'+
  '<h3>'+esc(U.h_inst)+'</h3><p class="small">'+esc(U.inst)+'</p>'+
  '<h3>'+esc(U.h_prog)+'</h3><p class="small">'+esc(U.prog)+' <a href="https://makschool53.gosuslugi.ru/netcat_files/196/3097/Programma_shahmaty.pdf">'+esc(U.prog_link)+'</a></p>';
 $('ptitle').textContent=U.parent;
 fillVoices();
 $('langs').onclick=e=>{const b=e.target.closest('[data-lang]');if(!b)return;LANG=st.lang=b.dataset.lang;save();applyLang();pickVoice();renderParent();say('ok1')};
 $('snd').onclick=()=>{sound=!sound;stop();renderParent()};
 $('tst').onclick=()=>say('b1');
 $('vsel').onchange=()=>{st.voice=$('vsel').value;save();pickVoice();say('ok1')};
 $('unl').onclick=()=>{st.all=true;save();say('ok1')};
 $('rst').onclick=()=>{askRst=true;renderParent()};
 if($('rstn'))$('rstn').onclick=()=>{askRst=false;renderParent()};
 if($('rsty'))$('rsty').onclick=()=>{askRst=false;st.stars={};st.pass={};st.all=false;st.bl=.55;st.resetAt=Date.now();save();renderParent();say('ok1')};
 const send=async(email,again)=>{cloudMsg='';
  try{const{error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname}});
   if(error)cloudMsg=error.status===429?U.wait60:U.err;else{setPend(email);if(again)cloudMsg=U.resent}}catch(x){cloudMsg=navigator.onLine===false?U.st_wait:U.err}renderParent()};
 if($('lf'))$('lf').onsubmit=e=>{e.preventDefault();send($('em').value.trim(),false)};
 if($('rs'))$('rs').onclick=()=>send(pendEmail,true);
 if($('cf'))$('cf').onsubmit=async e=>{e.preventDefault();const token=$('code').value.replace(/\D/g,'');cloudMsg='';
  try{const{error}=await sb.auth.verifyOtp({email:pendEmail,token,type:'email'});if(error)cloudMsg=U.bad_code}catch(x){cloudMsg=U.bad_code}renderParent()};
 if($('oe'))$('oe').onclick=()=>{setPend('');cloudMsg='';renderParent()};
 if($('sn'))$('sn').onclick=()=>{cloudMsg='';markDirty();cloudSync()};
 if($('lo'))$('lo').onclick=async()=>{try{await sb.auth.signOut()}catch(x){}user=null;syncState='';cloudMsg=U.logged_out;renderParent()};
 if($('del'))$('del').onclick=()=>{askDel=true;renderParent()};
 if($('deln'))$('deln').onclick=()=>{askDel=false;renderParent()};
 if($('dely'))$('dely').onclick=async()=>{askDel=false;try{const{error}=await sb.rpc('delete_my_account');if(error)throw error;try{await sb.auth.signOut()}catch(x){}user=null;syncState='';cloudMsg=U.deleted}catch(x){cloudMsg=U.err}renderParent()};
}
// progress in the cloud: one row per parent account.
// Every save first reads the cloud row and merges it with this device (best stars win), then writes the result back,
// so a second phone or tablet never wipes out stars earned somewhere else.
function mergeIn(d){if(!d)return;const lr=st.resetAt||0,cr=d.resetAt||0;
 if(cr>lr){st.stars=Object.assign({},d.stars);st.pass=Object.assign({},d.pass);st.resetAt=cr;if(typeof d.bl==='number')st.bl=d.bl}
 else if(cr===lr){for(const k in d.stars||{})st.stars[k]=Math.max(st.stars[k]||0,d.stars[k]);for(const k in d.pass||{})st.pass[k]=1;
  if(typeof d.bl==='number'&&!SY.dirty)st.bl=d.bl}}
function cloudPush(){if(!sb||!user)return;clearTimeout(pushT);pushT=setTimeout(cloudSync,800)}
async function cloudSync(){
 if(!sb||!user)return;if(syncBusy){syncAgain=true;return}
 syncBusy=true;clearTimeout(retryT);syncState='saving';refreshCloud();const uid=user.id;let ok=false;
 try{const r=await sb.from('progress').select('data').eq('user_id',uid).maybeSingle();if(r.error)throw r.error;
  mergeIn(r.data&&r.data.data);
  try{localStorage.setItem('chesskid-v3',JSON.stringify(st))}catch(e){}
  if(SY.dirty||!r.data){const w=await sb.from('progress').upsert({user_id:uid,data:{stars:st.stars,pass:st.pass,bl:st.bl,resetAt:st.resetAt||0},updated_at:new Date().toISOString()});if(w.error)throw w.error}
  if(user&&user.id===uid){SY.dirty=false;SY.at=Date.now();saveSY()}ok=true;retryMs=15000}
 catch(e){retryT=setTimeout(cloudSync,retryMs);retryMs=Math.min(retryMs*2,120000)}
 syncBusy=false;syncState=ok?'ok':'wait';
 if($('home').classList.contains('on'))home();refreshCloud();
 if(syncAgain){syncAgain=false;cloudPush()}}
if(sb){sb.auth.onAuthStateChange((ev,session)=>{const was=user;user=session?session.user:null;
 if(user&&(!was||was.id!==user.id)){if(pendEmail){setPend('');cloudMsg=U.welcome}if(SY.uid!==user.id){SY.uid=user.id;SY.dirty=true;saveSY()}setTimeout(cloudSync,0)}
 if(!user)syncState='';renderParent()})}
addEventListener('online',()=>{if(user)cloudSync()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&user&&!syncBusy)cloudSync()});
// install on the phone: offline cache (works only on the real site, not inside a preview)
try{if('serviceWorker'in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}

if(CFG.seedPass){for(let i=0;i<CFG.seedPass;i++){st.pass[i]=1;st.stars[i]=st.stars[i]||3}save()}
home();}
