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
