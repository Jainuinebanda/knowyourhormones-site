/* Know Your Hormones: menu button and full-height embedded tools */
(function(){
  var mb=document.getElementById('menu'),nav=document.getElementById('nav');
  if(mb&&nav)mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
  document.querySelectorAll('iframe.tool').forEach(function(f){
    var last=0,grows=0;
    function fit(){try{var d=f.contentDocument;if(!d||!d.body)return;
      var h=Math.max(d.documentElement.scrollHeight,d.body.scrollHeight);
      if(h>last+2){ if(last&&h-last<40){grows++;} if(grows>25||h>60000)return; f.style.height=h+'px';last=h;}
      else if(h<last-40){f.style.height=h+'px';last=h;}
    }catch(e){}}
    f.addEventListener('load',function(){fit();try{var d=f.contentDocument;
      if(window.ResizeObserver){var ro=new ResizeObserver(fit);ro.observe(d.body);ro.observe(d.documentElement);}
      new MutationObserver(fit).observe(d.body,{childList:true,subtree:true,attributes:true});
      d.addEventListener('click',function(){setTimeout(fit,50);setTimeout(fit,400)});
    }catch(e){} setTimeout(fit,500);setTimeout(fit,1500);});
  });
})();
/* Dr. Sugar guide. First visit: a small welcome card asks who the visitor is (doctor or faculty,
   resident or student, patient or family). Then Dr. Sugar pops in with links for that group.
   The answer is kept on this device (localStorage kyh-role) and can be changed from Dr. Sugar's card.
   Nothing covers the page; every card closes with the cross, Escape or a tap outside.
   Dr. Sugar's picture is assets/dr-sugar.png (cut out from Rohil's mascot image). */
(function(){
  if(window.top!==window)return;
  var css=document.querySelector('link[href$="assets/site.css"]');var root=css?css.getAttribute('href').replace('assets/site.css',''):'';
  if(document.querySelector('.hero')){var hb=document.querySelector('.hero .btns .btn');if(hb)hb.classList.add('kyh-point');}
  var YT='https://www.youtube.com/@TheSugarDr';
  var ROLES={
    doctor:{label:'Doctor or faculty',icon:'🩺',hi:'Welcome, doctor!',say:'Your quickest routes for clinic and teaching.',
      links:[['Quick access, OPD mode','clinical-tools/quick-access/#opd'],['All clinical tools','clinical-tools/'],['Pathways','pathways/'],['Lab interpreter','lab-interpreter/'],['Journal Daily','journal-daily/']]},
    student:{label:'Resident or student',icon:'🎓',hi:'Hello, future endocrinologist!',say:'Start with these for study and exams.',
      links:[['Quick access, student mode','clinical-tools/quick-access/#student'],['DM residents exam corner','exam-corner/'],['Notes','notes/'],['Infographics','infographics/'],['Pathways','pathways/']]},
    patient:{label:'Patient or family',icon:'💙',hi:'Hello, welcome!',say:'Simple places to learn about hormones.',
      links:[['Understand your lab tests','lab-guide/'],['Infographics','infographics/'],['Podcast','podcast/'],['Short videos on YouTube',YT],['About Dr Rohil Jain','about/']]},
    none:{hi:'Hi, I\'m Dr. Sugar!',say:'Here are the quickest ways in.',
      links:[['Quick access','clinical-tools/quick-access/'],['All clinical tools','clinical-tools/'],['Notes','notes/'],['Infographics','infographics/'],['YouTube @TheSugarDr',YT]]}
  };
  function get(){try{return localStorage.getItem('kyh-role')}catch(e){return null}}
  function put(v){try{localStorage.setItem('kyh-role',v)}catch(e){}}
  function a(l){var ext=/^https?:/.test(l[1]);return '<li><a href="'+(ext?l[1]:root+l[1])+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+l[0]+'</a></li>'}
  var w=document.createElement('div');w.className='drs';
  w.innerHTML='<div class="drs-pop drs-welcome" id="drs-welcome" role="dialog" aria-labelledby="drs-wt" hidden><button class="drs-x" type="button" aria-label="Close">×</button>'+
      '<b id="drs-wt">👋 Welcome to Know Your Hormones</b><p>Are you a…</p><div class="drs-roles">'+
      ['doctor','student','patient'].map(function(k){return '<button type="button" data-role="'+k+'"><span>'+ROLES[k].icon+'</span>'+ROLES[k].label+'</button>'}).join('')+
      '</div><button type="button" class="drs-skip" data-role="none">Just browsing</button></div>'+
    '<div class="drs-pop" id="drs-pop" role="dialog" aria-labelledby="drs-t" hidden><button class="drs-x" type="button" aria-label="Close">×</button>'+
      '<div class="drs-head"><img src="'+root+'assets/dr-sugar.png" alt="" width="52" height="52"><b id="drs-t"></b></div><p></p><ul></ul>'+
      '<button type="button" class="drs-skip drs-change">Not you? Change</button></div>'+
    '<button class="drs-btn" type="button" aria-expanded="false" aria-controls="drs-pop" aria-label="Open Dr. Sugar guide" hidden><img src="'+root+'assets/dr-sugar.png" alt="Dr. Sugar" width="72" height="72"></button>';
  document.body.appendChild(w);
  var wel=w.querySelector('#drs-welcome'),pop=w.querySelector('#drs-pop'),btn=w.querySelector('.drs-btn');
  function fill(k){var r=ROLES[k]||ROLES.none;pop.querySelector('b').textContent=r.hi;pop.querySelector('p').textContent=r.say;pop.querySelector('ul').innerHTML=r.links.map(a).join('');
    pop.querySelector('.drs-change').textContent=(k&&k!=='none')?'Not a '+r.label.toLowerCase()+'? Change':'Tell me who you are';}
  function showPop(v){pop.hidden=!v;btn.setAttribute('aria-expanded',v);}
  function showBtn(){btn.hidden=false;btn.classList.remove('drs-in');void btn.offsetWidth;btn.classList.add('drs-in');}
  w.querySelectorAll('[data-role]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-role');put(k);fill(k);wel.hidden=true;showBtn();
    if(k!=='none')setTimeout(function(){showPop(true)},450);btn.focus();
    if(window.gtag)try{gtag('event','visitor_role',{role:k})}catch(e){}});});
  btn.addEventListener('click',function(){showPop(pop.hidden)});
  pop.querySelector('.drs-change').addEventListener('click',function(){showPop(false);wel.hidden=false;var f=wel.querySelector('[data-role]');if(f)f.focus();});
  w.querySelectorAll('.drs-x').forEach(function(x){x.addEventListener('click',function(){var p=x.parentNode;p.hidden=true;
    if(p===wel){if(!get())put('none');fill(get());showBtn();}else btn.setAttribute('aria-expanded',false);btn.focus();});});
  function closeAll(){if(!pop.hidden)showPop(false);if(!wel.hidden){wel.hidden=true;if(!get())put('none');fill(get());showBtn();}}
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&(!pop.hidden||!wel.hidden)){closeAll();btn.focus()}});
  document.addEventListener('click',function(e){if(!w.contains(e.target))closeAll()});
  var role=get();
  if(role){fill(role);btn.hidden=false;}
  else setTimeout(function(){wel.hidden=false},1500);
})();

/* What's new: reads assets/whats-new.json (rebuilt by a GitHub Action on every push),
   fills any .wn-list on the page and puts a small badge on cards that link to something new. */
(function(){
  if(window.top!==window.self)return;
  var css=document.querySelector('link[href$="assets/site.css"]');if(!css||!window.fetch)return;
  var root=css.getAttribute('href').replace(/assets\/site\.css$/,'');
  var base=new URL(root||'./',location.href);
  var DAY=864e5,FRESH=21;
  var label={'new':'New','updated':'Updated','images':'New pictures'};
  function when(d){
    var t=Date.parse(d+'T12:00:00Z');if(isNaN(t))return d;
    var days=Math.floor((Date.now()-t)/DAY);
    if(days<=0)return 'Today';if(days==1)return 'Yesterday';if(days<7)return days+' days ago';
    return new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  }
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  fetch(root+'assets/whats-new.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){
    var items=(d&&d.items)||[];
    document.querySelectorAll('.wn-list').forEach(function(list){
      var max=+list.getAttribute('data-max')||items.length;
      var sec=list.closest('[data-wn]');
      if(!items.length){if(sec&&sec.hasAttribute('hidden'))return;list.appendChild(el('p','wn-empty','Nothing new yet.'));return;}
      items.slice(0,max).forEach(function(e){
        var a=el('a','card wn-item');a.href=root+e.u;
        a.appendChild(el('em','wn-tag '+e.k,label[e.k]||'New'));
        a.appendChild(el('b',null,e.t));
        var bits=[e.s];if(e.n)bits.push(e.n+(e.n==1?' infographic':' infographics'));bits.push(when(e.d));
        a.appendChild(el('span',null,bits.join(' · ')));
        a.addEventListener('click',function(){if(window.gtag)gtag('event','whats_new_click',{item:e.u});});
        list.appendChild(a);
      });
      if(sec)sec.hidden=false;
    });
    var fresh={};
    items.forEach(function(e){if(Date.now()-Date.parse(e.d+'T12:00:00Z')<FRESH*DAY&&!fresh[e.u])fresh[e.u]=e.k;});
    document.querySelectorAll('a.card[href]').forEach(function(a){
      if(a.closest('.wn-list')||a.querySelector('.wn-badge'))return;
      var u;try{u=new URL(a.getAttribute('href'),location.href);}catch(x){return;}
      if(u.origin!==base.origin||u.pathname.indexOf(base.pathname)!==0)return;
      var p=u.pathname.slice(base.pathname.length).replace(/index\.html$/,'');
      if(p&&p.slice(-1)!='/')p+='/';
      var k=fresh[p];if(!k)return;
      a.appendChild(el('em','wn-badge '+k,label[k]));
    });
  }).catch(function(){});
})();

/* Site search: a Search button in every header (and the box on the home page) opens a search panel.
   It reads assets/search-index.json, which scripts/search_index.py rebuilds on every push to main,
   and looks through page titles, headings, note text, tool names and infographic captions.
   Works offline from the index, no outside service. Small spelling slips (paediatric, oestrogen,
   hyponatraemia) are matched to the nearest word in the site. Searches are sent to GA4 as "search".
   Keys: "/" or Ctrl+K opens it, arrows move, Enter opens, Escape closes. ?q=word in any address opens it. */
(function(){
  if(window.top!==window.self)return;
  var css=document.querySelector('link[href$="assets/site.css"]');if(!css||!window.fetch)return;
  var root=css.getAttribute('href').replace(/assets\/site\.css$/,'');
  var bar=document.querySelector('header .bar');
  var STOP={the:1,and:1,for:1,with:1,from:1,of:1,in:1,on:1,to:1,a:1,an:1,is:1,or:1,by:1,at:1,how:1,what:1};
  var IDEAS=['Thyroid nodule','DKA','Cushing','PCOS','Hyponatremia','Bone age','Primary aldosteronism','Puberty'];
  var data=null,loading=null,vocab=null,lastSent='',sendT=0,act=-1,shown=[],openedBy=null;
  function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/(^|[a-z ])[ao]e/g,'$1e').trim();} /* paediatric = pediatric, oestrogen = estrogen */
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});}
  function load(){
    if(loading)return loading;
    loading=fetch(root+'assets/search-index.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
      vocab={};
      data=(d.items||[]).map(function(e){
        var x={e:e,T:' '+norm(e.t)+' ',H:' '+norm((e.h||[]).join(' | '))+' ',S:' '+norm(e.s)+' ',D:' '+norm(e.d)+' ',W:' '+norm(e.w)+' '};
        (x.T+x.H+x.W).split(' ').forEach(function(w){if(w.length>3)vocab[w]=1;});
        return x;});
      vocab=Object.keys(vocab);return data;
    }).catch(function(){loading=null;throw 0;});
    return loading;
  }
  function dist(a,b,max){ /* edit distance, gives up past max */
    if(Math.abs(a.length-b.length)>max)return max+1;
    var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;
    for(i=1;i<=a.length;i++){var c=[i],lo=i;for(j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));if(c[j]<lo)lo=c[j];}if(lo>max)return max+1;p=c;}
    return p[b.length];
  }
  function fix(t){ /* nearest site word for a term that matches nothing */
    var max=t.length>=8?2:1,best=null,bd=max+1;
    for(var i=0;i<vocab.length;i++){var w=vocab[i];if(w.charAt(0)!=t.charAt(0)&&t.length<7)continue;var d=dist(t,w,max);if(d<bd||(d==bd&&best&&w.length<best.length)){bd=d;best=w;if(!d)break;}}
    return bd<=max?best:null;
  }
  function hit(f,t){ /* 3 whole word, 2 word start, 1 inside a word */
    if(f.indexOf(' '+t+' ')>=0)return 3;if(f.indexOf(' '+t)>=0)return 2;return (t.length>3&&f.indexOf(t)>=0)?1:0;
  }
  function score(x,t){
    var s=0,h;
    if((h=hit(x.T,t)))s+=[0,4,9,12][h];
    if((h=hit(x.H,t)))s+=[0,2,4,5][h];
    if((h=hit(x.S,t)))s+=[0,1,2,3][h];
    if((h=hit(x.D,t)))s+=[0,1,1,2][h];
    if((h=hit(x.W,t)))s+=[0,0,1,2][h];
    return s;
  }
  function anyHit(t){for(var i=0;i<data.length;i++){var x=data[i];if(hit(x.T,t)||hit(x.H,t)||hit(x.S,t)||hit(x.W,t))return true;}return false;}
  function search(q){
    var terms=norm(q).split(' ').filter(function(t){return t&&(t.length>1||/\d/.test(t))});
    var kept=terms.filter(function(t){return !STOP[t]});if(kept.length)terms=kept;
    var fixed=[];
    terms=terms.map(function(t){if(t.length<4||anyHit(t))return t;var f=fix(t);if(f){fixed.push(f);return f;}return t;});
    if(!terms.length)return {list:[],terms:[],fixed:[]};
    var phrase=' '+terms.join(' '),out=[];
    data.forEach(function(x){
      var s=0;for(var i=0;i<terms.length;i++){var v=score(x,terms[i]);if(!v)return;s+=v;}
      if(terms.length>1&&x.T.indexOf(phrase)>=0)s+=15;
      if(x.e.k!=='Infographic'&&x.e.k!=='Infographics'&&x.T.indexOf(phrase)>=0)s+=2;
      out.push({x:x,s:s});
    });
    out.sort(function(a,b){return b.s-a.s||a.x.e.t.length-b.x.e.t.length;});
    if(terms.length>1&&out.length<8){ /* few pages have every word: add pages that have most of them */
      var more=[],need=Math.ceil(terms.length/2);
      data.forEach(function(x){if(out.some(function(o){return o.x===x}))return;var s=0,n=0;
        terms.forEach(function(t){var v=score(x,t);if(v){n++;s+=v;}});if(n>=need&&s>=8)more.push({x:x,s:s,part:1});});
      more.sort(function(a,b){return b.s-a.s});out=out.concat(more.slice(0,15));
    }
    return {list:out.slice(0,40),terms:terms,fixed:fixed};
  }
  function mark(text,terms){
    var h=esc(text);terms.forEach(function(t){if(t.length<2)return;
      h=h.replace(new RegExp('(^|[^a-z0-9])('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/(.)e/g,'$1[ao]?e').replace(/^e/,'[ao]?e')+'[a-z0-9]*)','gi'),'$1<mark>$2</mark>');});
    return h;
  }
  function where(x,terms){ /* the heading inside the page that matched, else the opening line */
    var hs=x.e.h||[];
    for(var i=0;i<hs.length;i++){var n=' '+norm(hs[i])+' ';if(terms.every(function(t){return hit(n,t)}))return 'Inside: '+hs[i];}
    for(i=0;i<hs.length;i++){n=' '+norm(hs[i])+' ';if(terms.some(function(t){return hit(n,t)>1}))return 'Inside: '+hs[i];}
    return hs.length?hs.slice(0,4).join(' · '):(x.e.d||'');
  }
  /* the panel */
  var dlg=document.createElement('div');dlg.className='ks';dlg.hidden=true;
  dlg.innerHTML='<div class="ks-box" role="dialog" aria-modal="true" aria-label="Search Know Your Hormones">'+
    '<form class="ks-top" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'+
    '<input type="search" id="ks-q" placeholder="Search notes, tools, infographics…" autocomplete="off" spellcheck="false" aria-controls="ks-list" aria-autocomplete="list">'+
    '<button type="button" class="ks-x" aria-label="Close search">Close</button></form>'+
    '<p class="ks-info" aria-live="polite"></p><ul class="ks-list" id="ks-list" role="listbox"></ul></div>';
  document.body.appendChild(dlg);
  var box=dlg.querySelector('.ks-box'),input=dlg.querySelector('input'),list=dlg.querySelector('.ks-list'),info=dlg.querySelector('.ks-info');
  function ideas(){
    info.textContent='Try one of these, or type any topic, drug, test or trial.';
    list.innerHTML='<li class="ks-ideas">'+IDEAS.map(function(t){return '<button type="button">'+esc(t)+'</button>'}).join('')+'</li>';
    list.querySelectorAll('.ks-ideas button').forEach(function(b){b.addEventListener('click',function(){input.value=b.textContent;run();input.focus();});});
    shown=[];act=-1;
  }
  function send(q){ /* GA4 site search, once typing pauses */
    clearTimeout(sendT);sendT=setTimeout(function(){var t=norm(q);if(t.length>1&&t!==lastSent&&window.gtag){lastSent=t;try{gtag('event','search',{search_term:q.trim().slice(0,100)})}catch(e){}}},1200);
  }
  function run(){
    var q=input.value;
    if(!norm(q)){ideas();return;}
    if(!data){info.textContent='Loading the search list…';load().then(run,function(){info.textContent='Search could not load. Please check your connection and try again.';});return;}
    var r=search(q);shown=r.list;act=-1;send(q);
    var n=r.list.length;
    info.innerHTML=n?(n>=40?'Top 40 matches':n+(n==1?' match':' matches'))+(r.fixed.length?' · showing results for <b>'+esc(r.fixed.join(', '))+'</b>':''):
      'Nothing found for “'+esc(q.trim())+'”. Try a shorter word, or browse the <a href="'+root+'notes/">Notes</a> and <a href="'+root+'clinical-tools/">Clinical tools</a>.';
    list.innerHTML=r.list.map(function(o,i){var e=o.x.e,img=e.i?'<img src="'+root+esc(e.i)+'" alt="" loading="lazy" width="48" height="64">':'';
      return '<li role="option" id="ks-o'+i+'"><a href="'+root+esc(e.u)+'" data-i="'+i+'">'+img+'<span><span class="ks-row"><b>'+mark(e.t,r.terms)+'</b><em class="ks-k">'+esc(e.k)+'</em></span>'+
        '<small>'+esc(e.s||'')+'</small>'+(e.i?'':'<span class="ks-d">'+mark(where(o.x,r.terms),r.terms)+'</span>')+'</span></a></li>';}).join('');
  }
  list.addEventListener('click',function(ev){var a=ev.target.closest('a[data-i]');if(!a)return;var o=shown[+a.getAttribute('data-i')];
    if(window.gtag&&o)try{gtag('event','search_click',{search_term:input.value.trim().slice(0,100),item:o.x.e.u})}catch(e){}
    if(o&&o.x.e.u.indexOf('#img=')>0)setTimeout(function(){close();showImg();},0);});
  function move(d){var as=list.querySelectorAll('a[data-i]');if(!as.length)return;act=(act+d+as.length)%as.length;
    as.forEach(function(a,i){a.classList.toggle('on',i==act);a.parentNode.setAttribute('aria-selected',i==act)});as[act].scrollIntoView({block:'nearest'});input.setAttribute('aria-activedescendant','ks-o'+act);}
  input.addEventListener('input',run);
  input.addEventListener('keydown',function(e){
    if(e.key=='ArrowDown'){e.preventDefault();move(1);}else if(e.key=='ArrowUp'){e.preventDefault();move(-1);}
  });
  dlg.querySelector('form').addEventListener('submit',function(e){e.preventDefault();var as=list.querySelectorAll('a[data-i]');var a=as[act<0?0:act];if(a)a.click();});
  dlg.querySelector('.ks-x').addEventListener('click',close);
  dlg.addEventListener('mousedown',function(e){if(!box.contains(e.target))close();});
  function open(q){
    load().catch(function(){});
    dlg.hidden=false;document.documentElement.classList.add('ks-open');openedBy=document.activeElement;
    if(typeof q=='string')input.value=q;run();setTimeout(function(){input.focus();input.select();},20);
  }
  function close(){if(dlg.hidden)return;dlg.hidden=true;document.documentElement.classList.remove('ks-open');if(openedBy&&openedBy.focus)try{openedBy.focus()}catch(e){}}
  document.addEventListener('keydown',function(e){
    if(!dlg.hidden){if(e.key=='Escape'){e.preventDefault();close();}else if(e.key=='Tab'){ /* keep focus inside */
      var f=box.querySelectorAll('input,button,a[href]');if(f.length){var first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement==first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement==last){e.preventDefault();first.focus();}}}return;}
    var tag=(e.target.tagName||'').toLowerCase();if(tag=='input'||tag=='textarea'||tag=='select'||e.target.isContentEditable)return;
    if(e.key=='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='k')){e.preventDefault();open();}
  });
  /* the header button on every page */
  if(bar){var b=document.createElement('button');b.type='button';b.className='ks-btn';b.setAttribute('aria-label','Search the site');b.setAttribute('data-search','');
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span>Search</span>';
    bar.appendChild(b);}
  document.querySelectorAll('[data-search]').forEach(function(el){
    el.addEventListener('click',function(){open(el.getAttribute('data-q')||undefined)});
    el.addEventListener('pointerenter',function(){load().catch(function(){})},{once:true});
  });
  var m=/[?&]q=([^&#]*)/.exec(location.search);if(m){try{open(decodeURIComponent(m[1].replace(/\+/g,' ')))}catch(e){}}
  /* a search result that is an infographic opens its gallery at that picture */
  function showImg(){
    var h=/#img=([^&]+)/.exec(location.hash);if(!h)return;var stem=decodeURIComponent(h[1]);
    var imgs=document.querySelectorAll('figure.shot img');
    for(var i=0;i<imgs.length;i++){var s=imgs[i].getAttribute('src')||'';var f=s.split('/').pop().replace(/\.[^.]+$/,'');
      if(f===stem){var fig=imgs[i].closest('figure');document.querySelectorAll('.shot.ks-hl').forEach(function(x){x.classList.remove('ks-hl')});
        fig.classList.add('ks-hl');fig.scrollIntoView({block:'center',behavior:'smooth'});return;}}
  }
  window.addEventListener('hashchange',showImg);if(/#img=/.test(location.hash))setTimeout(showImg,60);
})();
