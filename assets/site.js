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
/* Dr. Sugar helper: colour, a pointer on the home page, and a small pop-up with section links.
   The pop-up opens by itself only once per visitor (after a few seconds), never blocks the page,
   and closes with the cross, Escape or a tap outside. Dr. Sugar's picture is assets/dr-sugar.png (cut out from Rohil's mascot image). */
(function(){
  if(window.top!==window)return;
  var css=document.querySelector('link[href$="assets/site.css"]');var root=css?css.getAttribute('href').replace('assets/site.css',''):'';
  var on=document.querySelector('nav a.on');var sec=on?on.textContent.trim():'';
  var home=!!document.querySelector('.hero');
  if(home){var b=document.querySelector('.hero .btns .btn');if(b)b.classList.add('kyh-point');}
  var tips={
    '':['Hi, I\'m Dr. Sugar!','Here are the quickest ways in.'],
    'Notes':['Pick a topic','Each note opens on its own page, from electrolytes to reproductive endocrinology.'],
    'Clinical tools':['Busy OPD?','Quick access sorts every tool into OPD, research and student modes.'],
    'Lab guide':['Reading a report?','The lab interpreter and gene engine sit together here.'],
    'Pathways':['Step by step','Pick adult or paediatric and follow the boxes.'],
    'DM residents':['Exam season?','Exam corner cases for DM residents live here.'],
    'Media':['Learn by looking','Infographics, Journal Daily and the podcast.'],
    'About':['Hello from Dr Rohil Jain','Follow @TheSugarDr on YouTube for short videos.']
  };
  var t=tips[sec]||tips[''];
  var links=[['Quick access (OPD mode)','clinical-tools/quick-access/'],['All clinical tools','clinical-tools/'],['Notes','notes/'],['Infographics','infographics/'],['YouTube @TheSugarDr','https://www.youtube.com/@TheSugarDr']];
  var w=document.createElement('div');w.className='drs';
  var li=links.map(function(l){var ext=/^https?:/.test(l[1]);return '<li><a href="'+(ext?l[1]:root+l[1])+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+l[0]+'</a></li>'}).join('');
  w.innerHTML='<div class="drs-pop" id="drs-pop" role="dialog" aria-label="Dr. Sugar tips" hidden><button class="drs-x" type="button" aria-label="Close">×</button><div class="drs-head"><img src="'+root+'assets/dr-sugar.png" alt="" width="52" height="52"><b></b></div><p></p><ul>'+li+'</ul></div>'+
    '<button class="drs-btn" type="button" aria-expanded="false" aria-controls="drs-pop" aria-label="Open Dr. Sugar tips"><img src="'+root+'assets/dr-sugar.png" alt="Dr. Sugar" width="72" height="72"></button>';
  w.querySelector('b').textContent=t[0];w.querySelector('p').textContent=t[1];
  document.body.appendChild(w);
  var pop=w.querySelector('.drs-pop'),btn=w.querySelector('.drs-btn');
  function show(v){pop.hidden=!v;btn.setAttribute('aria-expanded',v);}
  btn.addEventListener('click',function(){show(pop.hidden)});
  w.querySelector('.drs-x').addEventListener('click',function(){show(false);btn.focus()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pop.hidden){show(false);btn.focus()}});
  document.addEventListener('click',function(e){if(!pop.hidden&&!w.contains(e.target))show(false)});
  var seen=false;try{seen=localStorage.getItem('kyh-drs-seen')==='1'}catch(e){}
  if(!seen)setTimeout(function(){show(true);try{localStorage.setItem('kyh-drs-seen','1')}catch(e){}},4000);
})();
