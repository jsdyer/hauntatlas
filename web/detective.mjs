import {casebook, caseLink, nextCase, readCase, score} from './casebook.mjs';

const $=id=>document.getElementById(id);
const put=(id,text)=>{$(id).textContent=text};
const node=(tag,text)=>{
  const n=document.createElement(tag);
  n.textContent=text;
  return n;
};

export function detective(stories,openStory,reference) {
  const cards=casebook(stories);
  if(!cards.length)return;
  const picks=new Map();
  const lamps=cards.map(()=>node('i',''));
  $('lamps').replaceChildren(...lamps);
  cards.forEach(({story:s})=>$('file-picker').add(new Option(s.code+' · '+s.place,s.id)));
  let current,shown;
  function hint(open) {
    $('tip').hidden=!open;
    $('hint').setAttribute('aria-expanded',String(open));
    put('hint',open?'Hide clue':'Light a clue');
    $('scene-file').classList.toggle('lit',open);
  }
  function focus(id) {
    $(id).focus({preventScroll:true});
    const box=$('dossier').getBoundingClientRect();
    if(box.top<0 || $(id).getBoundingClientRect().bottom>innerHeight)
      $('dossier').scrollIntoView({block:'start'});
  }
  function display(card, answer, {write=true,move=true,guess}={}) {
    current=card;
    shown=answer;
    if(write)history.replaceState(null,'',caseLink(card,answer));
    const s=card.story;
    const {tried,right}=score(cards,picks);
    const repeated=picks.has(card.id);
    const finished=tried===cards.length;
    $('dossier').hidden=false;
    $('dossier').setAttribute('aria-labelledby',answer?'fact':'case-ask');
    $('file-picker').value=card.id;
    $('backdrop').setAttribute('href','#'+card.scene);
    put('file-name',s.title+' · '+s.code);
    put('rumour',card.tale);
    put('case-ask',card.ask);
    $('deep-story').href='#'+s.id;
    hint(false);
    put('tip',card.clue);
    put('share-message','');
    put('points',tried ? right+' / '+tried+' right' : 'Case '+(cards.indexOf(card)+1)+' of '+cards.length);
    lamps.forEach((lamp,i)=>{
      const q=cards[i];
      lamp.classList.toggle('current',q===card);
      lamp.classList.toggle('tried',picks.has(q.id));
    });
    $('proof').hidden=!answer;
    $('mystery').hidden=answer;
    if(answer) {
      const mark=guess==null?'The record':card.correct===guess?'You found it':'Not quite';
      put('verdict',mark+' · '+s.place);
      put('fact',card.finding);
      put('distinction',card.evidence);
      reference($('archive'),s.recordSource);
      reference($('folklore'),s.storySource);
      $('third').hidden=!s.extra;
      if(s.extra)reference($('third'),s.extra);
      put('next-file',finished?'Play again':'Next case →');
    } else {
      $('leads').replaceChildren(...card.options.map((label,index)=>{
        const b=node('button','');
        b.append(node('span','ABC'[index]),node('strong',label));
        b.onclick=()=>{
          if(!repeated)picks.set(card.id,index);
          display(card,true,{guess:index});
        };
        return b;
      }));
      put('skip-case',finished?'Play again':'Skip →');
    }
    put('score-note',finished?'Final score · '+right+' of '+tried+' first guesses':
      repeated?'Only your first guess counts.':'');
    if(move)focus(answer?'fact':'case-ask');
  }
  function advance(){
    if(picks.size===cards.length){
      picks.clear();
      display(cards[0],false);
    } else display(nextCase(cards,current,picks),false);
  }
  $('skip-case').onclick=$('next-file').onclick=advance;
  $('file-picker').onchange=e=>{
    const card=cards.find(q=>q.id===e.target.value);
    display(card,picks.has(card.id),{move:false});
  };
  $('retry').onclick=()=>display(current,false);
  $('hint').onclick=()=>hint($('tip').hidden);
  $('open-game').onclick=()=>{
    const active=cards.find(q=>q.id===$('locations').value);
    const card=$('dossier').hidden && active ? active : current||cards[0];
    display(card,false);
  };
  $('deep-story').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    history.pushState(null,'','#'+current.id);
    openStory();
    $('case').scrollIntoView({block:'start'});
  };
  $('copy-file').onclick=async()=>{
    const url=new URL(caseLink(current,shown),location.href).href;
    try {
      await navigator.clipboard.writeText(url);
      put('share-message',shown?'Answer link copied.':'Question link copied.');
    } catch {
      put('share-message','Copy this address — '+url);
    }
  };
  function follow(event){
    if(location.hash && !location.hash.startsWith('#case='))return;
    const {card,answer}=readCase(cards,location.hash);
    display(card,answer,{write:false,move:Boolean(event)});
  }
  $('case-nav').hidden=false;
  window.addEventListener('hashchange',follow);
  follow();
}
