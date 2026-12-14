/* header: glass once the hero scrolls under it, a reading-progress ring,
   and the section chip for whatever is on screen. No layout writes. */
(function(){
  var bar=document.getElementById('gBar'),nav=document.getElementById('gNav'),prog=document.getElementById('gProg');
  var links=[].slice.call(nav.querySelectorAll('a')),secs=links.map(function(a){return document.getElementById(a.getAttribute('href').slice(1));});
  var cur=-1,raf=0;
  function setOn(i){
    if(i===cur)return;cur=i;
    links.forEach(function(a,j){a.classList.toggle('on',j===i);if(j===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
    var a=links[i];
    if(a){var l=a.offsetLeft-nav.clientWidth/2+a.offsetWidth/2;nav.scrollTo({left:Math.max(0,l),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
  }
  function upd(){
    raf=0;
    var y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;
    bar.classList.toggle('stuck',y>120);
    if(prog)prog.style.strokeDashoffset=(100-Math.max(0,Math.min(1,h>0?y/h:0))*100).toFixed(1);
    var line=bar.getBoundingClientRect().bottom+40,on=-1;
    secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<=line)on=i;});
    setOn(on);
  }
  addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(upd);},{passive:true});
  addEventListener('resize',upd);
  upd();
})();
