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
