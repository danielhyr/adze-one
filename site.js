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
  /* a.1 logo outline, traced from logo.png in its 512px square */
  var LOGO='M25 185H103C105 147 140 121 184 121C230 121 263 148 264 184C250 214 205 212 150 228C70 251 20 285 20 345C20 415 75 457 155 457C215 457 260 440 266 412C270 370 305 342 342 340V185C342 103 285 54 188 54C92 54 28 106 25 185Z'+
    'M264 265C225 278 190 280 150 291C115 301 96 317 96 341C96 372 125 390 163 390C225 390 264 350 264 265Z'+
    'M385 413A45 45 0 1 1 295 413A45 45 0 1 1 385 413Z'+
    'M420 57H493V454H401C410 440 412 425 412 400V171C398 172 385 180 367 182C366 158 360 138 350 119C385 110 412 92 420 57Z';
  var logo=window.Path2D?new Path2D(LOGO):null,lx=0,ly=0,ls=0;
  function place(){ /* beside the headline: logo top on its cap line, logo bottom on its last baseline; hidden if there is no room */
    ls=0;var h1=panel.querySelector('h1');if(!logo||!h1)return;
    var p=panel.getBoundingClientRect(),rg=document.createRange(),cs=getComputedStyle(h1);rg.selectNodeContents(h1);
    var rs=[].filter.call(rg.getClientRects(),function(r){return r.width>1}),lo=rs[0],hi=rs[0];if(!lo)return;
    rs.forEach(function(r){if(r.top<lo.top)lo=r;if(r.bottom>hi.bottom)hi=r});
    ctx.save();ctx.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;var m=ctx.measureText('R');ctx.restore();
    var y0=lo.top-p.top+m.fontBoundingBoxAscent-m.actualBoundingBoxAscent,y1=hi.top-p.top+m.fontBoundingBoxAscent;
    var x1=w-parseFloat(getComputedStyle(panel).paddingRight),x0=rg.getBoundingClientRect().right-p.left+32,k=(y1-y0)/404;
    if(!(k>0)||x1-x0<473*k)return;
    ls=k;lx=x1-493*k;ly=y0-54*k;
  }
  function outline(){
    if(!ls)return;
    ctx.save();ctx.translate(lx,ly);ctx.scale(ls,ls);ctx.lineJoin='round';
    ctx.lineWidth=1.25/ls;ctx.strokeStyle='rgba(255,255,255,.2)';ctx.stroke(logo);
    if(mx>-900&&R>0){
      var gx=(mx-lx)/ls,gy=(my-ly)/ls,g=ctx.createRadialGradient(gx,gy,0,gx,gy,R*1.7/ls);
      g.addColorStop(0,'rgba(45,212,196,1)');g.addColorStop(.55,'rgba(45,212,196,.9)');g.addColorStop(1,'rgba(45,212,196,0)');
      ctx.lineWidth=3/ls;ctx.strokeStyle=g;ctx.stroke(logo);
    }
    ctx.restore();
  }
  function size(){dpr=Math.min(window.devicePixelRatio||1,2);w=panel.clientWidth;h=panel.clientHeight;cv.width=w*dpr;cv.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);place();draw()}
  function draw(){
    ctx.clearRect(0,0,w,h);
    for(var y=G/2;y<h;y+=G){for(var x=G/2;x<w;x+=G){
      var dx=x-mx,dy=y-my,d=Math.sqrt(dx*dx+dy*dy),t=d<R?1-d/R:0;t=t*t*(3-2*t);
      var px=x,py=y;if(t>0&&d>0.01){px+=dx/d*t*5;py+=dy/d*t*5}
      ctx.beginPath();ctx.arc(px,py,1+t*2.6,0,6.2832);
      ctx.fillStyle=t>0?'rgba('+Math.round(255-210*t)+','+Math.round(255-43*t)+','+Math.round(255-59*t)+','+(0.16+0.74*t)+')':'rgba(255,255,255,.16)';
      ctx.fill();
    }}
    outline();
  }
  function tick(){mx+=(tx-mx)*.22;my+=(ty-my)*.22;draw();if(inside||Math.abs(tx-mx)>.5||Math.abs(ty-my)>.5){raf=requestAnimationFrame(tick)}else{raf=0}}
  function kick(){if(!raf)raf=requestAnimationFrame(tick)}
  panel.classList.add('has-dots');size();
  window.addEventListener('resize',size);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);
  if(window.ResizeObserver)new ResizeObserver(size).observe(panel);
  if(reduce)return;
  panel.addEventListener('pointermove',function(e){var r=panel.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;if(!inside){inside=true;if(mx<-900){mx=tx;my=ty}}kick()});
  panel.addEventListener('pointerleave',function(){inside=false;tx=mx;ty=my;var s=performance.now();(function out(){var k=Math.min((performance.now()-s)/350,1);R=120*(1-k);draw();if(k<1&&!inside)requestAnimationFrame(out);else{R=120;if(!inside){mx=my=tx=ty=-999;draw()}}})()});
})();
