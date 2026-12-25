import {detective} from './detective.mjs';
import {caseLink,files} from './casebook.mjs';
import {matches, step, paired, guideMatches} from './model.mjs';
const $=id=>document.getElementById(id);
const element=(tag,text)=>{
  const e=document.createElement(tag);
  if (text) e.textContent=text;
  return e;
};
function mark(tag,attrs) {
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [key,v] of Object.entries(attrs)) e.setAttribute(key,v);
  return e;
}
function reference(link, [label,url]) {
  link.href=url;
  link.textContent=label;
  link.classList.add('outbound');
  return link;
}
const name=s=>s.code+' · '+s.place+' — '+s.title;

// Keep the source guide usable even if the story data cannot load.
function guide() {
  const choices=[...$('nl-choices').querySelectorAll('button')];
  const entries=[...$('nl-list').children].map(node=>({
    node,category:node.dataset.topic,text:node.textContent
  }));
  const search=$('nl-search');
  const root='#newfoundland';
  let topic;
  function show(chosen,query='') {
    topic=choices.some(c=>c.dataset.topic===chosen) ? chosen : choices[0].dataset.topic;
    const visible=new Set(guideMatches(entries,topic,query));
    for(const e of entries) e.node.hidden=!visible.has(e);
    for(const c of choices) c.setAttribute('aria-pressed',String(c.dataset.topic===topic));
    $('nl-count').textContent=visible.size ?
      visible.size+' of '+entries.length+' guide entries' : 'No match in this guide. Try a region or choose All.';
    // Typed text never goes into the address or into external searches.
    $('nl-share').hidden=!!query;
    $('nl-share').href=root+'/'+topic;
  }
  function restore() {
    search.value='';
    show(location.hash.split('/')[1]);
  }
  for(const c of choices) c.onclick=()=>{
    search.value='';
    show(c.dataset.topic);
    history.replaceState(null,'',$('nl-share').href);
  };
  search.oninput=()=>{
    show('all',search.value.trim());
    history.replaceState(null,'',root+'/all');
  };
  $('nl-share').onclick=async event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url=$('nl-share').href;
    try {
      await navigator.clipboard.writeText(url);
      if(url===$('nl-share').href) $('nl-count').textContent='Guide link copied.';
    } catch {
      if(url===$('nl-share').href) $('nl-count').textContent='Copy this address — '+url;
    }
  };
  $('nl-tools').hidden=false;
  restore();
  return function follow() {
    if(location.hash.split('/')[0]!==root) return;
    restore();
    $('newfoundland').focus({preventScroll:true});
    $('newfoundland').scrollIntoView({block:'start'});
  };
}
const followGuide=guide();
window.addEventListener('hashchange',followGuide);

function atlas({stories,start}) {
  document.querySelector('.nl-story').hidden=false;
  let active, rows;
  const byId=id=>stories.find(s=>s.id===id);
  for(const theme of [...new Set(stories.map(s=>s.theme))].sort()) $('theme').add(new Option(theme,theme));

  const pins=new Map();
  for(const s of stories) {
    const [x,y,a,b]=s.marker;
    const pin=element('button',s.code);
    pin.style.left=(a/10)+'%';
    pin.style.top=(b/8.4)+'%';
    pin.title=s.province+' · '+s.place;
    pin.setAttribute('aria-label',pin.title+' · '+s.title);
    pin.dataset.story=s.id;
    pin.onclick=()=>select(s,true);
    const g=mark('g',{});
    g.append(mark('line',{x1:x,y1:y,x2:a,y2:b}),mark('circle',{cx:x,cy:y,r:7}));
    $('lines').append(g);
    $('pins').append(pin);
    pins.set(s.id,{pin,g});
  }

  function select(s,move=false,save=true) {
    if (!s) return;
    active=s;
    if(save && location.hash!=='#'+s.id) history.replaceState(null,'','#'+s.id);
    $('locations').value=s.id;
    for (const [id,{pin,g}] of pins) {
      pin.setAttribute('aria-pressed',String(id===s.id));
      g.classList.toggle('selected',id===s.id);
    }
    $('prev').disabled=$('next').disabled=rows.length<2;
    $('number').textContent='Story '+(rows.indexOf(s)+1)+' / '+rows.length+' · '+s.theme;
    $('title').textContent=s.title;
    $('place').textContent=s.place+' · '+s.town+', '+s.province;
    $('legend').textContent=s.legend;
    $('nl-jump').hidden=s.code!=='NL';
    reference($('story-source'),s.storySource);
    $('record').replaceChildren(...s.history.flatMap(([date,detail])=>[element('dt',date),element('dd',detail)]));
    reference($('record-source'),s.recordSource);
    $('extra').hidden=!s.extra;
    if(s.extra) reference($('extra'),s.extra);
    $('permalink').href='#'+s.id;
    $('play-file').hidden=!files.some(q=>q.id===s.id);
    $('play-file').href=caseLink(s,false);
    $('copied').textContent='';
    $('question').textContent=s.question;
    $('answer').textContent=s.answer;
    disclose('reveal','answer',false);
    $('second').replaceChildren(...stories.filter(t=>t.id!==s.id).map(t=>new Option(name(t),t.id)));
    $('second').value=s.related;
    disclose('compare','comparison',false);
    compare();
    if(move) {
      $('case').focus({preventScroll:true});
      if(matchMedia('(max-width: 830px)').matches || $('case').getBoundingClientRect().top<0) {
        $('case').scrollIntoView({block:'start'});
      }
    }
  }

  function filter(id,save=false) {
    rows=matches(stories,$('search').value,$('theme').value);
    const ids=new Set(rows.map(s=>s.id));
    for (const [key,{pin,g}] of pins) {
      pin.hidden=!ids.has(key);
      g.style.display=pin.hidden?'none':'';
    }
    $('count').textContent=rows.length ? rows.length+' of '+stories.length+' stories · Pick a marker' : 'No matches. Try a town or theme.';
    $('locations').replaceChildren(...rows.map(t=>new Option(name(t),t.id)));
    $('case').hidden=$('pair').hidden=$('jump').hidden=!rows.length;
    $('locations').disabled=$('filters').querySelector('button').disabled=!rows.length;
    if(rows.length) select(ids.has(id)?byId(id):rows[0],false,save);
    else history.replaceState(null,'',location.pathname+location.search);
  }

  function disclose(button,box,open) {
    $(box).hidden=!open;
    if(box==='comparison') $('pairlink').hidden=!open;
    $(button).setAttribute('aria-expanded',String(open));
    $(button).textContent=button==='reveal' ? (open?'Hide explanation':'Check the evidence') : (open?'Close comparison':'Compare');
  }

  function compare() {
    const {other,intro}=paired(stories,active,$('second').value);
    $('prompt').textContent=intro;
    $('pairlink').href='#'+active.id+'/'+other.id;
    $('comparison').replaceChildren(...[active,other].map(s=>{
      const side=element('section');
      const title=element('h3',s.title);
      const telling=reference(element('a'),s.storySource);
      const record=reference(element('a'),s.recordSource);
      side.append(element('strong',s.place+' · '+s.code),title,element('p',s.legend),telling);
      for(const [date,detail] of s.history) side.append(element('p',date+' · '+detail));
      side.append(record);
      if(s.extra) side.append(reference(element('a'),s.extra));
      if(s.id!==active.id) {
        const open=element('button','Open '+s.place+' →');
        open.onclick=()=>{clear(s.id,true);select(s,true)};
        side.append(open);
      }
      return side;
    }));
  }

  function clear(id,save=false) {
    $('filters').reset();
    filter(id,save);
  }
  $('search').oninput=()=>filter(active?.id,true);
  $('theme').onchange=()=>filter(active?.id,true);
  $('filters').onsubmit=event=>{event.preventDefault();if(rows.length) select(active,true)};
  $('locations').onchange=()=>select(byId($('locations').value),true);
  $('reset').onclick=()=>{clear(start,true);$('search').focus()};
  $('next').onclick=()=>select(step(rows,active.id,1),true);
  $('prev').onclick=()=>select(step(rows,active.id,-1),true);
  $('reveal').onclick=()=>disclose('reveal','answer',$('answer').hidden);
  $('second').onchange=compare;
  $('compare').onclick=()=>disclose('compare','comparison',$('comparison').hidden);
  $('print').onclick=()=>window.print();
  $('jump').onclick=event=>{
    event.preventDefault();
    select(active,true);
  };
  $('permalink').onclick=async event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url=$('permalink').href;
    try {
      await navigator.clipboard.writeText(url);
      if(url===$('permalink').href) $('copied').textContent='Story link copied.';
    } catch {
      if(url===$('permalink').href) $('copied').textContent='Copy this address — '+url;
    }
  };
  function fromLink() {
    const [first,second]=location.hash.slice(1).split('/');
    const found=byId(first);
    if(found) {
      clear(found.id);
      if(byId(second) && first!==second) {
        $('second').value=second;
        compare();
        disclose('compare','comparison',true);
        $('pair').scrollIntoView({block:'start'});
      } else select(found,true,false);
    }
    else if(!active) clear(start);
  }
  window.addEventListener('hashchange',fromLink);
  $('loading').hidden=true;
  $('explorer').hidden=false;
  fromLink();
  detective(stories,fromLink,reference);
}
try {
  const response=await fetch('./atlas.json',{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok) throw Error('Atlas unavailable');
  atlas(await response.json());
} catch {
  $('explorer').hidden=true;
  $('loading').hidden=false;
  $('loading').textContent='Could not load the interactive map. Try reloading, or open the source list below.';
}
followGuide();
