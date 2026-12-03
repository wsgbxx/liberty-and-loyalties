'use strict';

const tableExchanges=new WeakMap();
const openJournals=new WeakSet();
const targetConfirmations=new WeakMap();
const cardOrigins=new WeakMap();
const tableMotions=new WeakMap();
const BATTLEFIELDS=[
  {id:'boston',label:['Boston Harbor · 1773','波士顿港 · 1773'],position:'49% 54%'},
  {id:'trenton',label:['Trenton · 1776','特伦顿 · 1776'],position:'51% 58%'},
  {id:'saratoga',label:['Saratoga · 1777','萨拉托加 · 1777'],position:'52% 52%'},
  {id:'yorktown',label:['Yorktown · 1781','约克镇 · 1781'],position:'52% 51%'}
];
let battlefieldQueue=[], lastBattlefield;
function nextBattlefield(){
  if(!battlefieldQueue.length){
    battlefieldQueue=shuffle(BATTLEFIELDS.slice());
    if(battlefieldQueue[0]===lastBattlefield)battlefieldQueue.push(battlefieldQueue.shift());
  }
  lastBattlefield=battlefieldQueue.shift();
  return lastBattlefield;
}
const shortCards={supply:'Supplies',pamphlet:'Pamphlet',tea:'Boston Tea'};
const shortName=p=>tr(p.char.short,chineseShortNames[p.char.id]);
const cardPlates={supply:'supply-etched',defense:'defense-etched',letter:'letter-etched'};
const campaignScenes={washington:'crossing',franklin:'electricity',jefferson:'declaration',hamilton:'duel',paine:'sense',henry:'speech',revere:'ride',lafayette:'yorktown',george:'petition',arnold:'saratoga',louis:'treaty'};
const campaignArt=id=>id==='washington'?'art/campaign/delaware.webp':'art/stories/'+campaignScenes[id]+'.webp';
const cardMarks={attack:['A','攻'],defense:['D','守'],supply:['H','援'],pamphlet:['P','策'],tea:['T','扰'],letter:['L','信']};
const tableArt=type=>`<img class="card-artwork" src="art/${cardPlates[type]??type}.webp" alt="" draggable="false">`;

function renderHome(){
  const c=C[selected];
  $('main').innerHTML=`<section class="muster" ${campaignLook?`style="--scene:url('${campaignArt(c.id)}')"`:''}><div class="muster-portrait">${portraitArtwork(c)}</div>
    <div class="muster-copy"><div class="eyebrow">${campaignLook?`<span class="faction-seal">${tr(c.faction,chineseFactions[c.faction])}</span><span class="muster-year">${c.year}</span>`:tr(c.faction,chineseFactions[c.faction])+' · '+c.year}</div>
    <h1 id="selectedName">${characterName(c)}</h1><div class="skill-label">${skillName(c)}</div><p id="selectedEffect">${skillEffect(c)}</p>
    <div class="actions"><button class="btn primary" id="startBtn">${campaignLook?tr('Enter battle','出战'):tr('Play as this character','以此角色开局')}</button>
    <button class="btn ghost" id="loreSelected">${tr('Read their story','人物故事')}</button></div></div></section>
    <div class="muster-roster" id="roster">${CHARS.map(entry=>`<button type="button" data-char="${entry.id}" aria-pressed="${entry===c}" title="${esc(characterName(entry))}">${portraitArtwork(entry)}<span>${shortName({char:entry})}</span></button>`).join('')}</div>`;
  $('roster').onclick=event=>{
    const button=event.target.closest('[data-char]');
    if(!button)return;
    if(selected===button.dataset.char){
      window.BattleAudio?.playVoice(`${selected}-selection`);
      return;
    }
    const offset=$('roster').scrollLeft;
    selected=button.dataset.char;
    window.BattleAudio?.play('select');
    window.BattleAudio?.playVoice(`${selected}-selection`);
    renderHome();
    $('roster').scrollLeft=offset;
    $('roster').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  };
  $('loreSelected').onclick=()=>openArchive(selected);
  $('startBtn').onclick=()=>startGame(selected);
}

function cardHtml(card,enabled=true,held=false,angle=0){
  const d=CARDS[card.type], description=cardDetail(card.type);
  return `<button type="button" class="action-card ${held?'held':''}" data-card="${card.id}" data-kind="${card.type}" style="--card-angle:${angle}deg" ${enabled?'':'disabled'}
    aria-pressed="${held}" title="${esc(description)}" aria-label="${esc(cardName(card.type)+' · '+description)}">
    ${tableArt(card.type)}${campaignLook?`<span class="card-mark" aria-hidden="true">${tr(...cardMarks[card.type])}</span>`:''}<span class="card-copy"><strong>${tr(shortCards[card.type]??d.name,d.cn)}</strong><span class="effect">${tr(d.desc,chineseCards[card.type].desc)}</span></span></button>`;
}

function targetConfirmation(g,id){
  const confirmation=targetConfirmations.get(g);
  const age=confirmation?performance.now()-confirmation.started:Infinity;
  return confirmation?.id===id&&age<420
    ?`<span class="target-confirmation" style="--confirmation-age:-${age}ms" aria-hidden="true"></span>`:'';
}

function seat(g,p){
  const current=g.current===p.id&&!g.over;
  const option=g.choice?.kind==='seat'?g.choice.opts.findIndex(entry=>entry.value===p.id):-1;
  const status=p.used?tr('Spent','技能已用'):reactive(p)?tr('Reaction ready','反应待命'):tr('Skill ready','技能可用');
  const hand=tr(p.hand.length+' cards',p.hand.length+' 张手牌');
  return `<article data-seat="${p.id}" aria-current="${current?'step':'false'}" class="seat war-seat team${p.team} ${current?'active':''} ${p.hp<=0?'dead':''} ${option>=0?'legal':''}">
    <div class="seat-art">${portraitArtwork(p.char)}</div><div class="seat-detail">
    <div class="seat-name" title="${esc(characterName(p.char))}"><span class="seat-name-full">${characterName(p.char)}</span><span class="seat-name-short">${shortName(p)}</span></div>
    <div class="seat-info"><span class="hearts" aria-hidden="true">${Array.from({length:4},(_,i)=>`<i class="${i<p.hp?'':'empty'}"></i>`).join('')}</span>
    <span aria-label="${tr(p.hp+' HP','体力 '+p.hp)}">${p.hp}/4</span><span class="hand-count" title="${hand}" aria-label="${hand}">▤ ${p.hand.length}</span>
    <button class="seat-skill ${p.used?'used':''}" data-lore="${p.char.id}" title="${esc(campaignLook?status+' · '+skillEffect(p.char):skillName(p.char))}" ${option>=0?'tabindex="-1"':''}>${campaignLook?skillName(p.char):status}</button>
    ${p.hp>0&&p.royalGuard?`<span class="royal-guard" title="${tr('Absorbs 1 damage from the next unblocked Attack','抵消下一次未被格挡的进攻造成的 1 点伤害')}">${tr('Royal Guard','王室护卫')}</span>`:''}</div></div>
    ${option<0?'':`<button type="button" class="seat-target" data-table-option="${option}" aria-label="${esc(tr('Target ','选择目标 ')+characterName(p.char))}"></button>`}
    ${targetConfirmation(g,p.id)}</article>`;
}

function setExchange(g,type,source,destination=source){
  if(g.testing)return;
  const exchange={type,source,destination};
  tableExchanges.set(g,exchange);
  return exchange;
}

function settleExchange(g,exchange,reply){
  if(!exchange||tableExchanges.get(g)!==exchange)return;
  exchange.reply=reply;
  exchange.settled=true;
}

function tablePlay(g){
  const exchange=tableExchanges.get(g), choice=g.choice;
  if(choice?.kind==='seat'||!exchange)return `<p class="table-message">${esc(choice?.kind==='seat'?localized(choice.title):phaseLabel(g))}</p>`;
  const art=(type,reply,pending=false)=>`<div class="exchanged-art ${reply?'defense':''}" data-card-type="${type}" ${pending?'data-land-pending':''}>${tableArt(type)}<b>${esc(cardName(type))}</b></div>`;
  const replies=exchange.reply?Array.from({length:exchange.replyCount??1},(_,index)=>
    art(exchange.reply,true,index>=(exchange.landed??0))).join(''):'';
  const target=exchange.source!==exchange.destination?tr(' to ',' 对 ')+shortName(exchange.destination):'';
  const outcomes={block:['Blocked','已格挡'],parry:['Countered','已回击'],hit:['Hit','已命中'],
    cancel:['Cancelled','已取消'],guard:['Guarded','护卫挡下']};
  const result=outcomes[exchange.outcome];
  const detail=result?tr(...result):exchange.defenseNeeded>1
    ?tr(`${exchange.defenseNeeded} Defense required`,`需 ${exchange.defenseNeeded} 张防御`):'';
  const age=exchange.hitAt?performance.now()-exchange.hitAt:0;
  return `<div class="exchanged" data-outcome="${exchange.outcome??''}" style="--hit-age:-${age}ms"><div class="exchanged-pile">${art(exchange.type,false)}${replies}</div>
    <span class="exchanged-caption">${esc(shortName(exchange.source)+target)}${detail?`<small>${esc(detail)}</small>`:''}</span></div>`;
}

function mountExchangeDeclaration(g){
  const exchange=tableExchanges.get(g);
  if(!exchange)return;
  const card=$('main').querySelector('.exchanged-art:not(.defense)');
  if(exchange.declaration&&!exchange.settled&&g.animatingSkill!==exchange.declaration){
    window.BattleEffects?.mountDeclaration?.(card,exchange.declaration);
  }
  if(exchange.hitAt&&card){
    const shell=card.closest('.battle-shell');
    const from=centerOf(shell.querySelector(`[data-seat="${exchange.source.id}"]`));
    const to=centerOf(shell.querySelector(`[data-seat="${exchange.destination.id}"]`));
    if(from&&to){
      const dx=to.x-from.x,dy=to.y-from.y;
      const distance=Math.hypot(dx,dy)||1;
      card.style.setProperty('--hit-x',dx/distance*8+'px');
      card.style.setProperty('--hit-y',dy/distance*8+'px');
    }
  }
}

function handPrompt(choice){
  if(!choice?.kind)return '';
  const options=choice.opts.map((option,index)=>({option,index}));
  const response=choice.kind==='response';
  const actions=options.filter(({option})=>response||option.value===null);
  return `<div class="hand-prompt" aria-label="${esc(localized(choice.title))}">
    <div role="status"><strong>${esc(localized(choice.title))}</strong>${response?`<span>${esc(localized(choice.desc))}</span>`:''}</div>
    <div class="table-response">${actions.map(({option,index})=>`<button class="btn ${response&&index===0?'primary':'ghost'}" data-table-option="${index}">${esc(localized(option.title))}</button>`).join('')}</div>
  </div>`;
}

function journalHtml(g){
  const row=entry=>`<li data-kind="${entry.kind}"><span class="journal-stamp">${tr(`R${entry.r}`,`${entry.r} 轮`)}</span><span>${esc(tr(entry.text,entry.zh))}</span></li>`;
  const rows=g.logs.slice(-100).reverse();
  const latest=rows[0];
  const open=openJournals.has(g);
  const summary=latest?esc(tr(latest.text,latest.zh)):tr('Waiting for the first move','等待开局');
  return `<aside class="table-journal" ${open?'data-open':''}>
    <button type="button" class="journal-toggle" aria-expanded="${open}" aria-controls="journalHistory"><span class="journal-title">${tr('Battle log','战报')}</span><span class="journal-summary" title="${summary}">${summary}</span></button>
    <ol class="journal-full" id="journalHistory" aria-label="${tr('Battle history','完整战报')}">${rows.map(row).join('')}</ol></aside>`;
}

function tablePiles(g){
  const pile=(cards,discard)=>{
    const count=cards.length;
    const depth=Math.min(count,Math.ceil(count/7)+1,6);
    const kind=discard?'discard':'draw';
    const label=discard?tr('Discard pile','弃牌堆'):tr('Draw pile','摸牌堆');
    const shortLabel=discard?tr('Discard','弃牌堆'):tr('Draw','摸牌堆');
    const bottom=Array.from({length:Math.max(0,depth-1)},(_,i)=>`<span class="pile-layer" style="--layer:${depth-i-1}"></span>`).join('');
    const face=discard&&count?tableArt(cards.at(-1).type):'';
    const top=count?`<span class="pile-top ${discard?'pile-face':'card-back'}">${face}</span>`:'';
    return `<div class="table-pile ${kind}-pile" role="img" aria-label="${label} · ${tr(count+' cards',count+' 张')}">
      <div class="pile-stack" data-pile="${kind}" aria-hidden="true">${bottom}${top}</div>
      <span class="pile-label" aria-hidden="true"><span class="pile-label-full">${label}</span><span class="pile-label-short">${shortLabel}</span><b>${count}</b></span></div>`;
  };
  return pile(g.deck,false)+pile(g.discard,true);
}

function handHtml(g,p,canAct){
  const count=p.hand.length;
  const deck=p.hand.map((card,i)=>cardHtml(card,canAct&&canPlay(g,p,card),card.id===g.playingCard,Math.max(-5,Math.min(5,(i-(count-1)/2)*1.7)))).join('');
  const skill=p.used?tr('Skill spent','技能已用'):reactive(p)?tr('Reaction skill','反应技能'):skillName(p.char);
  return `<section class="hand-dock" aria-label="${tr('Your hand','你的手牌')}">
    <div class="command-lane">${g.choice?.kind?handPrompt(g.choice):journalHtml(g)}</div>
    <div class="hand-id">${tr('Your hand','你的手牌')} <span>${count} ${tr('cards','张')}</span></div>
    <div class="hand" style="--card-w:clamp(76px,calc(68vw / ${Math.max(count,5)}),148px)">${deck||tr('No cards','没有手牌')}</div>
    <div class="hand-tools"><button class="btn skillbtn" id="skillBtn" ${canAct&&activeSkillAvailable(g,p)?'':'disabled'} title="${esc(skillEffect(p.char))}">◆ ${skill}</button>
    <button class="btn primary" id="endBtn" ${canAct?'':'disabled'}>${tr('End turn','结束回合')}</button></div></section>`;
}

function render(g){
  if(game!==g||g.testing)return;
  cancelTableMotions(g);
  const p=g.players[0], canAct=g.phase==='human'&&!g.busy&&!g.over&&p.hp>0;
  const number=Math.min(g.round,MATCH_ROUNDS);
  const round=tr(`Round ${number} / ${MATCH_ROUNDS}`,`第 ${number} / ${MATCH_ROUNDS} 轮`);
  const field=g.battlefield??BATTLEFIELDS[0];
  $('navRound').textContent=round;
  $('navRound').hidden=false;
  const focusOption=document.activeElement?.dataset.tableOption;
  const journalFocused=document.activeElement?.classList.contains('journal-toggle');
  const handScroll=$('main').querySelector('.hand-dock .hand')?.scrollLeft??0;
  $('main').innerHTML=`<div class="battle-shell"><section class="tabletop war-table" data-battlefield="${field.id}" style="--battlefield:url('art/battlefields/${field.id}.webp');--battlefield-position:${field.position}" aria-label="${tr('Battlefield','战场')}">
    <div class="table-meta"><span>${tr(...field.label)}</span><span>${round} · ${phaseLabel(g)}</span></div>
    ${[1,3,0,2].map(index=>seat(g,g.players[index])).join('')}<div class="table-center">${tablePlay(g)}</div>
    ${tablePiles(g)}
    ${g.over?resultHtml(g.result).replace('class="result"','class="result battle-result"'):''}</section>${handHtml(g,p,canAct)}</div>`;
  mountExchangeDeclaration(g);
  $('main').querySelector('.battle-shell').addEventListener('animationend',event=>{
    if(event.target.classList.contains('target-confirmation'))event.target.remove();
  });
  $('main').querySelectorAll('[data-lore]').forEach(button=>button.onclick=()=>openArchive(button.dataset.lore));
  const hand=$('main').querySelector('.hand-dock .hand');
  hand.scrollLeft=handScroll;
  const activate=async(event,selector,action)=>{
    const keyboard=event.detail===0;
    let completed;
    await humanAction(g,async()=>{
      g.aimFromKeyboard=keyboard;
      playBattleSound(g,'select');
      try{completed=await action();}finally{delete g.aimFromKeyboard;}
    });
    if(keyboard&&completed===false&&game===g)$('main').querySelector(selector)?.focus({preventScroll:true});
  };
  hand.querySelectorAll('[data-card]').forEach(button=>button.onclick=event=>activate(event,`[data-card="${button.dataset.card}"]`,async()=>{
    g.playingCard=Number(button.dataset.card);
    try{return await playCard(g,p,g.playingCard);}finally{delete g.playingCard;}
  }));
  $('main').querySelectorAll('[data-table-option]').forEach(button=>button.onclick=()=>resolveChoice(g,Number(button.dataset.tableOption)));
  if(focusOption!==undefined)$('main').querySelector(`[data-table-option="${focusOption}"]`)?.focus({preventScroll:true});
  const journal=$('main').querySelector('.table-journal');
  if(journal){
    const toggle=journal.querySelector('button');
    if(journalFocused)toggle.focus({preventScroll:true});
    toggle.onclick=()=>{
      const open=journal.toggleAttribute('data-open');
      toggle.setAttribute('aria-expanded',String(open));
      if(open)openJournals.add(g);else openJournals.delete(g);
    };
  }
  $('skillBtn').onclick=event=>activate(event,'#skillBtn',()=>useActiveSkill(g,p));
  $('endBtn').onclick=()=>endHuman(g);
  renderSeatFeedback(g);
  if(g.over){
    $('again').onclick=()=>{abortGame();showHome();};
    $('resultArchive').onclick=()=>openArchive();
  }
}

function resolveChoice(g,index){
  const option=g.choice?.opts[index];
  if(!option||game!==g||!g.pending)return;
  playBattleSound(g,option.value===null||option.value===false?'cancel':'confirm');
  if(g.choice.kind==='seat'&&option.value!==null){
    const held=$('main').querySelector('.action-card.held');
    if(held)cardOrigins.set(g,{card:g.playingCard,point:centerOf(held)});
    targetConfirmations.set(g,{id:option.value,started:performance.now()});
    $('main').querySelector(`[data-seat="${option.value}"]`)?.insertAdjacentHTML('beforeend',targetConfirmation(g,option.value));
  }
  const resolve=g.pending;
  g.pending=null;
  g.choice=null;
  $('choiceOverlay').classList.add('hidden');
  resolve(option.value);
}

function presentTableChoice(g){
  const keyboard=g.aimFromKeyboard??document.activeElement?.matches(':focus-visible');
  render(g);
  const selector=g.choice.kind==='seat'&&keyboard?'.seat-target':'.hand-prompt [data-table-option]';
  const first=$('main').querySelector(selector)??$('main').querySelector('.seat-target');
  first?.focus({preventScroll:true});
}

const reduceTableMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const tableModeFast=()=>Number($('speed').value)<=360;

function centerOf(node){
  if(!node)return null;
  const box=node.getBoundingClientRect();
  return box.width&&box.height?{x:box.left+box.width/2,y:box.top+box.height/2}:null;
}

function cancelTableMotions(g){
  for(const animation of tableMotions.get(g)??[])animation.cancel();
  tableMotions.delete(g);
}

function trackTableMotion(g,node,frames,timing){
  if(!node.isConnected||!node.animate)return Promise.resolve(false);
  const animation=node.animate(frames,timing);
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  const preferenceChanged=event=>{if(event.matches)animation.cancel();};
  motionPreference.addEventListener('change',preferenceChanged);
  const motions=tableMotions.get(g)??new Set();
  motions.add(animation);
  tableMotions.set(g,motions);
  return animation.finished.then(()=>true,()=>false).finally(()=>{
    motionPreference.removeEventListener('change',preferenceChanged);
    motions.delete(animation);
  });
}

function tableAnchor(shell,endpoint){
  const table=shell.querySelector('.war-table');
  if(endpoint==='deck'||endpoint==='discard'){
    const pile=table.querySelector(`[data-pile="${endpoint==='deck'?'draw':'discard'}"]`);
    return centerOf(pile?.querySelector('.pile-top')??pile);
  }
  if(endpoint?.human&&endpoint.id===0){
    const hand=shell.querySelector('.hand').getBoundingClientRect();
    return {x:hand.left+hand.width/2,y:hand.top+Math.min(30,hand.height/3)};
  }
  const seat=shell.querySelector(`[data-seat="${endpoint?.id}"]`);
  const count=seat?.querySelector('.hand-count');
  return centerOf(count)??centerOf(seat);
}

async function flyPaper(g,shell,from,to,{type,width,height,angle=0,duration,delay=0,scale=.85,receiver=false}){
  if(!shell.isConnected||!from||!to)return false;
  const paper=document.createElement('div');
  paper.className='card-flight';
  paper.setAttribute('aria-hidden','true');
  paper.style.width=width+'px';
  paper.style.height=height+'px';
  if(type)paper.innerHTML=tableArt(type)+`<b>${esc(cardName(type))}</b>`;
  else paper.classList.add('card-back');
  const board=shell.getBoundingClientRect();
  const direction=to.x>=from.x?1:-1;
  const location=(point,rotation,magnification)=>
    `translate(${point.x-board.left-width/2}px,${point.y-board.top-height/2}px) rotate(${rotation}deg) scale(${magnification})`;
  const raised={x:from.x+(to.x-from.x)*.61,y:from.y+(to.y-from.y)*.61-Math.min(27,height*.3)};
  const landing=location(to,angle,scale);
  shell.append(paper);
  try{
    return await trackTableMotion(g,paper,[
      {transform:location(from,-13*direction,.64),opacity:.88,boxShadow:'0 2px 4px #100d0cb0'},
      {transform:location(raised,9*direction,.95),opacity:1,boxShadow:'5px 13px 13px #100d0c8a',offset:.60},
      {transform:landing,opacity:receiver?0:1,boxShadow:'0 3px 5px #100d0cbd'},
    ],{delay,duration,easing:'cubic-bezier(.22,.63,.31,1)',fill:'forwards'});
  }finally{
    paper.remove();
  }
}

async function playCardFlight(g,source,destination,type){
  if(g.testing)return;
  const held=cardOrigins.get(g);
  cardOrigins.delete(g);
  const shell=$('main').querySelector('.battle-shell');
  const central=shell?.querySelector('.exchanged-art:not(.defense)');
  if(!central||reduceTableMotion()){playBattleSound(g,type);return;}
  const from=(source.human&&held?.card===g.playingCard&&held.point)||tableAnchor(shell,source);
  const to=centerOf(central);
  central.style.visibility='hidden';
  try{
    await flyPaper(g,shell,from,to,{
      type,width:central.offsetWidth,height:central.offsetHeight,angle:-7,scale:1,
      duration:tableModeFast()?185:275
    });
  }finally{
    central.style.visibility='';
  }
  guard(g);
  playBattleSound(g,type);
}

function revealDefenses(shell,exchange,count){
  exchange.landed=count;
  shell.querySelectorAll('.exchanged-art.defense').forEach((card,index)=>{
    card.toggleAttribute('data-land-pending',index>=count);
  });
}

async function playBlockImpact(g,destination,count,{onContact}={}){
  if(g.testing)return;
  const shell=$('main').querySelector('.battle-shell');
  const exchange=tableExchanges.get(g);
  if(!shell||!exchange)return;
  count=exchange.replyCount??count;
  const cue=exchange.reply==='attack'?'parry':count>1?'double-block':'defense';
  let played=false;
  if(!reduceTableMotion()){
    revealDefenses(shell,exchange,0);
    const shields=Array.from(shell.querySelectorAll('.exchanged-art.defense'));
    const from=tableAnchor(shell,destination);
    for(const [index,shield] of shields.entries()){
      const landed=await flyPaper(g,shell,from,centerOf(shield),{
        type:exchange.reply,width:shield.offsetWidth,height:shield.offsetHeight,angle:index===0?10:-13,
        scale:1,duration:tableModeFast()?(count===1?170:145):(count===1?245:195)
      });
      guard(g);
      if(!landed)break;
      revealDefenses(shell,exchange,index+1);
      if(index===0&&count>1){
        playBattleSound(g,cue);
        played=true;
      }
    }
  }
  guard(g);
  const currentShell=$('main').querySelector('.battle-shell');
  if(!currentShell)return;
  // A language change can redraw the attack while its response cards are moving.
  revealDefenses(currentShell,exchange,count);
  if(!played)playBattleSound(g,cue);
  onContact?.();
  const attackCard=currentShell.querySelector('.exchanged-art:not(.defense)');
  const firstShield=currentShell.querySelector('.exchanged-art.defense');
  if(!reduceTableMotion()&&shell===currentShell&&attackCard&&firstShield){
    const direction=centerOf(firstShield).x>centerOf(attackCard).x?-1:1;
    await trackTableMotion(g,attackCard,[
      {transform:'rotate(-7deg)'},
      {transform:`translateX(${direction*7}px) rotate(-10deg)`,offset:.34},
      {transform:'rotate(-7deg)'},
    ],{duration:tableModeFast()?125:175,easing:'ease-out'});
  }
  guard(g);
}

async function playTableCardMovement(g,{type,from,to,count}){
  if(g.testing||!count)return;
  const cue=type==='draw'?'draw-card':type;
  const shell=$('main').querySelector('.battle-shell');
  if(!shell||reduceTableMotion()){playBattleSound(g,cue);return;}
  const origin=tableAnchor(shell,type==='draw'?'deck':from);
  const destination=tableAnchor(shell,type==='discard'?'discard':to);
  if(!origin||!destination){playBattleSound(g,cue);return;}
  const width=shell.clientWidth<600?42:54;
  const duration=tableModeFast()?145:205;
  const finished=await Promise.all(Array.from({length:count},(_,index)=>flyPaper(g,shell,origin,{
    x:destination.x+(index-(count-1)/2)*width*.28,y:destination.y
  },{width,height:width*1.32,angle:(index-(count-1)/2)*9,duration,delay:index*46,receiver:true})));
  guard(g);
  playBattleSound(g,cue);
  if(finished.some(Boolean)){
    const countLabel=shell.querySelector(`[data-seat="${to?.id}"] .hand-count`);
    if(countLabel)await trackTableMotion(g,countLabel,[
      {backgroundColor:'transparent'},
      {backgroundColor:'#836949',offset:.30},
      {backgroundColor:'transparent'},
    ],{duration:160});
  }
  guard(g);
}
