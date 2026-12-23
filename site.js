document.getElementById('toggle').addEventListener('click',function(){
  var r=document.documentElement,d=r.getAttribute('data-theme')==='dark'?'light':'dark';
  r.setAttribute('data-theme',d);try{localStorage.setItem('theme',d)}catch(e){}
});
(function(){
  var nav=document.getElementById('nav'),b=document.getElementById('burger');
  function set(o){nav.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}
  b.addEventListener('click',function(){set(!nav.classList.contains('open'))});
  document.getElementById('menu').addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){set(false);b.focus()}});
})();
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* fade sections in on scroll */
  if(!reduce&&'IntersectionObserver' in window){
    var els=[].slice.call(document.querySelectorAll('main section .wrap > *:not(.bento):not(.chips):not(.pr), .bento > *, .chips > *, .pr > *'));
    document.documentElement.classList.add('js-reveal');
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    els.forEach(function(el){el.classList.add('reveal');var p=el.parentNode;if(/bento|chips|pr/.test(p.className)){el.style.transitionDelay=([].indexOf.call(p.children,el)%4*70)+'ms'}io.observe(el)});
  }
  /* interactive hero dots */
  var panel=document.getElementById('panel'),cv=panel&&panel.querySelector('canvas.dots');
  if(!cv||!cv.getContext)return;
  var ctx=cv.getContext('2d'),G=22,R=120,w=0,h=0,dpr=1,mx=-999,my=-999,tx=-999,ty=-999,raf=0,inside=false;
  function size(){dpr=Math.min(window.devicePixelRatio||1,2);w=panel.clientWidth;h=panel.clientHeight;cv.width=w*dpr;cv.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
  function draw(){
    ctx.clearRect(0,0,w,h);
    for(var y=G/2;y<h;y+=G){for(var x=G/2;x<w;x+=G){
      var dx=x-mx,dy=y-my,d=Math.sqrt(dx*dx+dy*dy),t=d<R?1-d/R:0;t=t*t*(3-2*t);
      var px=x,py=y;if(t>0&&d>0.01){px+=dx/d*t*5;py+=dy/d*t*5}
      ctx.beginPath();ctx.arc(px,py,1+t*2.6,0,6.2832);
      ctx.fillStyle=t>0?'rgba('+Math.round(255-210*t)+','+Math.round(255-43*t)+','+Math.round(255-59*t)+','+(0.16+0.74*t)+')':'rgba(255,255,255,.16)';
      ctx.fill();
    }}
  }
  function tick(){mx+=(tx-mx)*.22;my+=(ty-my)*.22;draw();if(inside||Math.abs(tx-mx)>.5||Math.abs(ty-my)>.5){raf=requestAnimationFrame(tick)}else{raf=0}}
  function kick(){if(!raf)raf=requestAnimationFrame(tick)}
  panel.classList.add('has-dots');size();
  window.addEventListener('resize',size);
  if(window.ResizeObserver)new ResizeObserver(size).observe(panel);
  if(reduce)return;
  panel.addEventListener('pointermove',function(e){var r=panel.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;if(!inside){inside=true;if(mx<-900){mx=tx;my=ty}}kick()});
  panel.addEventListener('pointerleave',function(){inside=false;tx=mx;ty=my;var s=performance.now();(function out(){var k=Math.min((performance.now()-s)/350,1);R=120*(1-k);draw();if(k<1&&!inside)requestAnimationFrame(out);else{R=120;if(!inside){mx=my=tx=ty=-999;draw()}}})()});
})();
