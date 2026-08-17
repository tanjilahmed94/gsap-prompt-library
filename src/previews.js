/* ============================================================
   PREVIEWS — one faithful demo per part number.
   Each builder receives (s, api):
     s        the stage element (104px tall, position:relative)
     api.tl   register a looping/replayable timeline
     api.add  register a cleanup function
   Modes drive the corner hint and whether a Replay control shows:
     hover · click · move · drag · scroll · auto · replay
   ============================================================ */
(function(){
  "use strict";

  var P = {};
  function reg(id, mode, build){ P[id] = {mode:mode, build:build}; }

  /* ---------- tiny helpers ---------- */
  function html(s, markup){ s.innerHTML = markup; return s; }
  function q(s, sel){ return s.querySelector(sel); }
  function qa(s, sel){ return Array.prototype.slice.call(s.querySelectorAll(sel)); }
  function rep(n, fn){ var o = ''; for(var i=0;i<n;i++) o += fn(i); return o; }

  /* a scrollable mini-viewport: the honest way to show a scroll effect */
  /* padTop is deliberately small: the demo must be visible at rest, with just
     enough runway above it that scrolling still crosses the trigger point */
  function mini(s, inner, padTop, padBot){
    html(s, '<div class="mini"><div class="mini-in" style="padding-top:' +
      (padTop == null ? 54 : padTop) + 'px;padding-bottom:' +
      (padBot == null ? 76 : padBot) + 'px">' + inner + '</div></div>');
    return q(s, '.mini');
  }
  var BOX = 'display:block;background:var(--ink)';
  var RED = 'display:block;background:var(--spot)';

  /* =========================================================
     TEXT — 14
     ========================================================= */
  function splitReveal(type, from, opts){
    return function(s, api){
      html(s, '<p class="p-copy">Motion that reads<br>as intent</p>');
      var node = q(s, '.p-copy');
      if(!window.SplitText){ return; }
      var sp = SplitText.create(node, {type:type, mask:(opts && opts.mask) ? type : false});
      var targets = sp[type === 'lines' ? 'lines' : (type === 'words' ? 'words' : 'chars')];
      api.add(function(){ sp.revert(); });
      var to = {duration:(opts && opts.dur) || .7, stagger:(opts && opts.stag) || .06, ease:'power3.out'};
      Object.keys(from).forEach(function(k){ to[k] = (k === 'opacity' || k === 'autoAlpha') ? 1 : 0; });
      api.tl(function(){
        gsap.set(targets, from);
        return gsap.timeline().to(targets, to);
      });
    };
  }
  reg('T-01','replay', splitReveal('lines', {yPercent:100, autoAlpha:0}, {stag:.12}));
  reg('T-02','replay', splitReveal('words', {yPercent:60, autoAlpha:0}, {stag:.05}));
  reg('T-03','replay', splitReveal('chars', {yPercent:70, autoAlpha:0}, {stag:.02, dur:.5}));
  reg('T-04','replay', splitReveal('lines', {yPercent:110}, {stag:.12, mask:true}));
  reg('T-06','replay', splitReveal('chars', {rotateX:-92, yPercent:70, autoAlpha:0}, {stag:.028, dur:.6}));

  reg('T-05','scroll', function(s, api){
    var sc = mini(s, '<p class="p-copy p-copy-sm" style="padding:0 12px">Each character resolves as the section scrubs past</p>');
    if(!window.SplitText || !window.ScrollTrigger) return;
    var sp = SplitText.create(q(s,'.p-copy'), {type:'chars'});
    api.add(function(){ sp.revert(); });
    gsap.fromTo(sp.chars, {autoAlpha:.12}, {
      autoAlpha:1, stagger:.4, ease:'none',
      scrollTrigger:{scroller:sc, trigger:q(s,'.p-copy'), start:'top 88%', end:'bottom 40%', scrub:.4}
    });
  });

  function scramble(chars){
    return function(s, api){
      html(s, '<p class="p-copy p-mono-lg">SPECIFIED</p>');
      var node = q(s, '.p-copy');
      if(!window.ScrambleTextPlugin){ return; }
      api.tl(function(){
        return gsap.timeline().to(node, {
          duration:1.5, ease:'none',
          scrambleText:{text:'SPECIFIED', chars:chars, revealDelay:.35, speed:.35}
        });
      });
    };
  }
  reg('T-07','replay', scramble('upperCase'));
  reg('T-08','replay', scramble('!<>-_\\/[]{}=+*^?#'));

  reg('T-09','replay', function(s, api){
    html(s, '<p class="p-copy p-mono-lg" style="text-align:left;padding:0 14px"><span class="tw"></span><b class="cur">|</b></p>');
    if(!window.TextPlugin) return;
    api.tl(function(){
      var tl = gsap.timeline();
      tl.to(q(s,'.tw'), {duration:1.5, text:'gsap.to(box, {x:100})', ease:'none'});
      tl.to(q(s,'.cur'), {autoAlpha:0, duration:.35, repeat:3, yoyo:true}, 0);
      return tl;
    });
  });

  reg('T-10','auto', function(s, api){
    html(s, '<p class="p-copy">Built for <span class="sw" style="color:var(--spot)">speed</span></p>');
    if(!window.TextPlugin) return;
    var words = ['speed','scale','clarity','motion'];
    api.tl(function(){
      var tl = gsap.timeline({repeat:-1});
      words.forEach(function(w, i){
        tl.to(q(s,'.sw'), {duration:.4, text:w, ease:'none'}, i * 1.1 + .6);
      });
      return tl;
    });
  });

  reg('T-11','move', function(s, api){
    html(s, '<p class="p-copy p-mono-lg">REPEL·FIELD</p>');
    if(!window.SplitText) return;
    var sp = SplitText.create(q(s,'.p-copy'), {type:'chars'});
    api.add(function(){ sp.revert(); });
    var setters = sp.chars.map(function(c){
      return {x:gsap.quickTo(c,'x',{duration:.5,ease:'power3'}), y:gsap.quickTo(c,'y',{duration:.5,ease:'power3'}), el:c};
    });
    function move(ev){
      var r = s.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
      setters.forEach(function(o){
        var b = o.el.getBoundingClientRect();
        var cx = b.left - r.left + b.width/2, cy = b.top - r.top + b.height/2;
        var dx = cx - mx, dy = cy - my, d = Math.sqrt(dx*dx + dy*dy);
        if(d < 62){ var f = (1 - d/62) * 26; o.x(dx/d*f || 0); o.y(dy/d*f || 0); }
        else { o.x(0); o.y(0); }
      });
    }
    function out(){ gsap.to(sp.chars, {x:0, y:0, duration:.9, ease:'elastic.out(1,.4)'}); }
    s.addEventListener('mousemove', move); s.addEventListener('mouseleave', out);
    api.add(function(){ s.removeEventListener('mousemove', move); s.removeEventListener('mouseleave', out); });
  });

  reg('T-12','hover', function(s, api){
    html(s, '<p class="p-copy">Wave on hover</p>');
    if(!window.SplitText) return;
    var sp = SplitText.create(q(s,'.p-copy'), {type:'chars'});
    api.add(function(){ sp.revert(); });
    var tl = null;
    function enter(){
      if(tl) tl.kill();
      tl = gsap.timeline()
        .to(sp.chars, {y:-6, duration:.25, stagger:.025, ease:'power2.out'})
        .to(sp.chars, {y:0,  duration:.25, stagger:.025, ease:'power2.in'});
    }
    s.addEventListener('mouseenter', enter);
    api.add(function(){ s.removeEventListener('mouseenter', enter); if(tl) tl.kill(); });
  });

  reg('T-13','auto', function(s, api){
    html(s, '<div class="p-glitch"><span class="g g-r">GLITCH</span><span class="g g-c">GLITCH</span><span class="g g-k">GLITCH</span></div>');
    api.tl(function(){
      var tl = gsap.timeline({repeat:-1, repeatDelay:1.1});
      tl.to(q(s,'.g-r'), {x:-3, duration:.06, repeat:5, yoyo:true, ease:'none'}, 0)
        .to(q(s,'.g-c'), {x:3,  duration:.06, repeat:5, yoyo:true, ease:'none'}, 0)
        .to(q(s,'.p-glitch'), {skewX:9, duration:.06, repeat:3, yoyo:true, ease:'none'}, 0)
        .set([q(s,'.g-r'), q(s,'.g-c')], {x:0})
        .set(q(s,'.p-glitch'), {skewX:0});
      return tl;
    });
  });

  reg('T-14','auto', function(s, api){
    html(s, '<p class="p-copy">Twitch</p>');
    api.tl(function(){
      return gsap.timeline({repeat:-1, repeatDelay:1.3})
        .to(q(s,'.p-copy'), {skewX:16, x:4, duration:.08, ease:'none'})
        .to(q(s,'.p-copy'), {skewX:0, x:0, duration:.16, ease:'power2.out'});
    });
  });

  /* =========================================================
     SCROLL — 15 · every one inside its own mini-viewport
     ========================================================= */
  reg('SCR-01','scroll', function(s, api){
    var sc = mini(s, '<div class="p-row p-row-c">' + rep(3, function(){ return '<i class="fu" style="' + BOX + ';width:26px;height:34px"></i>'; }) + '</div>');
    if(!window.ScrollTrigger) return;
    gsap.from(qa(s,'.fu'), {y:26, autoAlpha:0, duration:.55, stagger:.09, ease:'power2.out',
      scrollTrigger:{scroller:sc, trigger:q(s,'.p-row'), start:'top 92%', once:true}});
  });

  reg('SCR-02','scroll', function(s, api){
    var sc = mini(s, '<div class="p-stack">' +
      '<i class="sl sl-l" style="' + BOX + ';width:54px;height:12px"></i>' +
      '<i class="sl sl-r" style="' + RED + ';width:54px;height:12px;margin-left:auto"></i>' +
      '<i class="sl sl-l" style="' + BOX + ';width:54px;height:12px"></i></div>');
    if(!window.ScrollTrigger) return;
    var st = {scroller:sc, trigger:q(s,'.p-stack'), start:'top 92%', once:true};
    gsap.from(qa(s,'.sl-l'), {x:-48, autoAlpha:0, duration:.6, stagger:.12, ease:'power2.out', scrollTrigger:st});
    gsap.from(qa(s,'.sl-r'), {x:48,  autoAlpha:0, duration:.6, ease:'power2.out', scrollTrigger:st});
  });

  reg('SCR-03','scroll', function(s, api){
    var sc = mini(s, '<div class="p-grid6">' + rep(6, function(){ return '<i class="bt" style="' + BOX + ';height:20px"></i>'; }) + '</div>');
    if(!window.ScrollTrigger) return;
    var b = ScrollTrigger.batch(qa(s,'.bt'), {
      scroller: sc, interval:.1, batchMax:3, start:'top 96%',
      onEnter:function(t){ gsap.to(t, {autoAlpha:1, y:0, duration:.5, stagger:.07, overwrite:true}); }
    });
    gsap.set(qa(s,'.bt'), {autoAlpha:0, y:18});
    api.add(function(){ b.forEach(function(x){ x.kill(); }); });
  });

  reg('SCR-04','scroll', function(s, api){
    var sc = mini(s, '<div class="p-para"><i class="pl" style="' + BOX + ';width:100%;height:44px"></i>' +
      '<i class="pf" style="' + RED + ';width:34px;height:34px"></i></div>');
    if(!window.ScrollTrigger) return;
    gsap.to(q(s,'.pf'), {y:-38, ease:'none',
      scrollTrigger:{scroller:sc, trigger:q(s,'.p-para'), start:'top bottom', end:'bottom top', scrub:true}});
  });

  reg('SCR-05','scroll', function(s, api){
    var sc = mini(s, '<div class="p-para">' +
      '<i class="l1" style="' + BOX + ';width:100%;height:40px;opacity:.25"></i>' +
      '<i class="l2" style="' + BOX + ';width:60px;height:26px"></i>' +
      '<i class="l3" style="' + RED + ';width:22px;height:22px"></i></div>');
    if(!window.ScrollTrigger) return;
    var st = {scroller:sc, trigger:q(s,'.p-para'), start:'top bottom', end:'bottom top', scrub:true};
    gsap.to(q(s,'.l1'), {y:-14, ease:'none', scrollTrigger:st});
    gsap.to(q(s,'.l2'), {y:-34, ease:'none', scrollTrigger:st});
    gsap.to(q(s,'.l3'), {y:-58, ease:'none', scrollTrigger:st});
  });

  reg('SCR-06','scroll', function(s, api){
    var sc = mini(s, '<div class="p-pin"><i class="pb1" style="' + BOX + ';width:30px;height:30px"></i>' +
      '<i class="pb2" style="' + RED + ';width:30px;height:30px"></i></div>', 60, 220);
    if(!window.ScrollTrigger) return;
    var tl = gsap.timeline({scrollTrigger:{scroller:sc, trigger:q(s,'.p-pin'), start:'top 20%', end:'+=180', scrub:.3, pin:true, pinType:'transform'}});
    tl.to(q(s,'.pb1'), {x:34, rotate:90, ease:'none'})
      .to(q(s,'.pb2'), {x:-34, rotate:-90, ease:'none'}, 0);
  });

  reg('SCR-07','scroll', function(s, api){
    var sc = mini(s, '<div class="p-pin p-pin-lab"><span class="p-mono">PINNED</span></div>', 60, 200);
    if(!window.ScrollTrigger) return;
    ScrollTrigger.create({scroller:sc, trigger:q(s,'.p-pin'), start:'top 22%', end:'+=150', pin:true, pinType:'transform',
      onToggle:function(self){ gsap.to(q(s,'.p-pin'), {borderColor:self.isActive ? 'var(--live)' : 'var(--rule-hard)', duration:.2}); }});
  });

  reg('SCR-08','scroll', function(s, api){
    var sc = mini(s, '<div class="p-pin">' + rep(3, function(i){
      return '<span class="sq p-mono" style="position:absolute;inset:0;display:grid;place-items:center">STEP ' + (i+1) + '</span>'; }) + '</div>', 60, 260);
    if(!window.ScrollTrigger) return;
    var steps = qa(s,'.sq');
    gsap.set(steps.slice(1), {autoAlpha:0, y:20});
    var tl = gsap.timeline({scrollTrigger:{scroller:sc, trigger:q(s,'.p-pin'), start:'top 22%', end:'+=220',
      scrub:.3, pin:true, pinType:'transform', snap:{snapTo:[0,.5,1], duration:.2}}});
    tl.to(steps[0], {autoAlpha:0, y:-20, duration:1})
      .to(steps[1], {autoAlpha:1, y:0, duration:1}, '<')
      .to(steps[1], {autoAlpha:0, y:-20, duration:1}, '+=.4')
      .to(steps[2], {autoAlpha:1, y:0, duration:1}, '<');
  });

  reg('SCR-09','scroll', function(s, api){
    var sc = mini(s, '<div class="p-pin"><div class="p-hrow">' + rep(4, function(i){
      return '<i style="' + (i%2 ? RED : BOX) + ';width:44px;height:34px;flex:0 0 auto"></i>'; }) + '</div></div>', 60, 240);
    if(!window.ScrollTrigger) return;
    var row = q(s,'.p-hrow');
    gsap.to(row, {x:function(){ return -(row.scrollWidth - s.clientWidth + 16); }, ease:'none',
      scrollTrigger:{scroller:sc, trigger:q(s,'.p-pin'), start:'top 22%', end:'+=200', scrub:.3, pin:true, pinType:'transform'}});
  });

  reg('SCR-10','scroll', function(s, api){
    var sc = mini(s, '<div class="p-stack">' + rep(3, function(){ return '<i class="vs" style="' + BOX + ';width:100%;height:16px"></i>'; }) + '</div>');
    if(!window.ScrollTrigger) return;
    var skew = gsap.quickTo(qa(s,'.vs'), 'skewY', {duration:.5, ease:'power3'});
    ScrollTrigger.create({scroller:sc, onUpdate:function(self){
      skew(gsap.utils.clamp(-14, 14, self.getVelocity() / -90));
    }});
  });

  reg('SCR-11','scroll', function(s, api){
    var sc = mini(s, '<div class="p-bg"><span class="p-mono">SECTION</span></div>');
    if(!window.ScrollTrigger) return;
    gsap.to(q(s,'.p-bg'), {backgroundColor:'#c8342a', color:'#f2efe8', ease:'none',
      scrollTrigger:{scroller:sc, trigger:q(s,'.p-bg'), start:'top 80%', end:'bottom 30%', scrub:true}});
  });

  reg('SCR-12','scroll', function(s, api){
    var sc = mini(s, '<div class="p-tog"><span class="p-mono">CLASS OFF</span></div>');
    if(!window.ScrollTrigger) return;
    ScrollTrigger.create({scroller:sc, trigger:q(s,'.p-tog'), start:'top 78%', end:'bottom 30%',
      onToggle:function(self){
        q(s,'.p-tog').classList.toggle('is-on', self.isActive);
        q(s,'.p-tog span').textContent = self.isActive ? 'CLASS ON' : 'CLASS OFF';
      }});
  });

  reg('SCR-13','auto', function(s, api){
    html(s, '<div class="p-marq"><div class="p-marq-t">' + rep(2, function(){
      return '<span>STAGGER</span><span class="r">SCRUB</span><span>PIN</span>'; }) + '</div></div>');
    api.tl(function(){ return gsap.to(q(s,'.p-marq-t'), {xPercent:-50, duration:9, ease:'none', repeat:-1}); });
  });

  reg('SCR-14','scroll', function(s, api){
    var sc = mini(s, rep(3, function(i){
      return '<div class="p-snap p-mono">' + (i+1) + '</div>'; }), 0, 0);
    if(!window.ScrollTrigger) return;
    ScrollTrigger.create({scroller:sc, snap:{snapTo:1/2, duration:.3, delay:.05}});
  });

  reg('SCR-15','scroll', function(s, api){
    var sc = mini(s, '<div class="p-stack">' + rep(4, function(){ return '<i style="' + BOX + ';width:100%;height:14px;opacity:.3"></i>'; }) + '</div>');
    s.insertAdjacentHTML('afterbegin', '<i class="p-prog"></i>');
    if(!window.ScrollTrigger) return;
    ScrollTrigger.create({scroller:sc, start:0, end:'max',
      onUpdate:function(self){ gsap.set(q(s,'.p-prog'), {scaleX:self.progress}); }});
  });

  /* =========================================================
     UI — 16
     ========================================================= */
  reg('UI-01','hover', function(s, api){
    html(s, '<div class="p-card">Card</div>');
    var c = q(s,'.p-card');
    function on(){ gsap.to(c, {y:-8, scale:1.03, boxShadow:'0 14px 22px rgba(0,0,0,.18)', duration:.3, ease:'power2.out'}); }
    function off(){ gsap.to(c, {y:0, scale:1, boxShadow:'0 0 0 rgba(0,0,0,0)', duration:.4, ease:'power2.out'}); }
    c.addEventListener('mouseenter', on); c.addEventListener('mouseleave', off);
    api.add(function(){ c.removeEventListener('mouseenter', on); c.removeEventListener('mouseleave', off); });
  });

  reg('UI-02','move', function(s, api){
    html(s, '<div class="p-3d"><div class="p-card p-card-3d">Tilt</div></div>');
    var c = q(s,'.p-card');
    var rx = gsap.quickTo(c,'rotationX',{duration:.4,ease:'power3'}), ry = gsap.quickTo(c,'rotationY',{duration:.4,ease:'power3'});
    function move(ev){
      var r = s.getBoundingClientRect();
      ry(((ev.clientX - r.left)/r.width - .5) * 28);
      rx(((ev.clientY - r.top)/r.height - .5) * -28);
    }
    function out(){ gsap.to(c, {rotationX:0, rotationY:0, duration:.7, ease:'power3.out'}); }
    s.addEventListener('mousemove', move); s.addEventListener('mouseleave', out);
    api.add(function(){ s.removeEventListener('mousemove', move); s.removeEventListener('mouseleave', out); });
  });

  reg('UI-03','click', function(s, api){
    html(s, '<div class="p-3d"><div class="p-flip"><div class="p-face p-front">FRONT</div><div class="p-face p-back">BACK</div></div></div>');
    var f = q(s,'.p-flip'), flipped = false;
    function click(){ flipped = !flipped; gsap.to(f, {rotationY:flipped ? 180 : 0, duration:.6, ease:'power2.inOut'}); }
    s.addEventListener('click', click);
    api.add(function(){ s.removeEventListener('click', click); });
  });

  reg('UI-04','click', function(s, api){
    html(s, '<div class="p-flipwrap"><div class="p-fcard" data-state="small">Open</div></div>');
    if(!window.Flip) return;
    var c = q(s,'.p-fcard');
    function click(){
      var st = Flip.getState(c);
      c.classList.toggle('is-big');
      c.textContent = c.classList.contains('is-big') ? 'Close' : 'Open';
      Flip.from(st, {duration:.5, ease:'power2.inOut'});
    }
    s.addEventListener('click', click);
    api.add(function(){ s.removeEventListener('click', click); });
  });

  reg('UI-05','hover', function(s, api){
    html(s, '<div class="p-fan">' + rep(3, function(i){ return '<i class="fc" style="z-index:' + (3-i) + '"></i>'; }) + '</div>');
    var cards = qa(s,'.fc');
    function on(){ gsap.to(cards, {rotate:function(i){ return (i-1)*13; }, x:function(i){ return (i-1)*22; }, y:function(i){ return Math.abs(i-1)*-5; }, duration:.45, ease:'power2.out'}); }
    function off(){ gsap.to(cards, {rotate:0, x:0, y:0, duration:.45, ease:'power2.out'}); }
    s.addEventListener('mouseenter', on); s.addEventListener('mouseleave', off);
    api.add(function(){ s.removeEventListener('mouseenter', on); s.removeEventListener('mouseleave', off); });
  });

  reg('UI-06','scroll', function(s, api){
    var sc = mini(s, '<div class="p-stack">' + rep(3, function(){ return '<i class="cs" style="background:var(--panel-2);border:1px solid var(--rule-hard);width:100%;height:24px;display:block"></i>'; }) + '</div>');
    if(!window.ScrollTrigger) return;
    gsap.from(qa(s,'.cs'), {y:24, autoAlpha:0, duration:.5, stagger:.12, ease:'power2.out',
      scrollTrigger:{scroller:sc, trigger:q(s,'.p-stack'), start:'top 92%', once:true}});
  });

  reg('UI-07','click', function(s, api){
    html(s, '<div class="p-fg">' + rep(6, function(i){ return '<i class="fgi" data-k="' + (i%2 ? 'b':'a') + '" style="' + (i%2 ? RED : BOX) + '"></i>'; }) + '</div>');
    if(!window.Flip) return;
    var items = qa(s,'.fgi'), mode = 0;
    function click(){
      var st = Flip.getState(items);
      mode = (mode + 1) % 3;
      items.forEach(function(el){
        el.style.display = (mode === 0 || el.dataset.k === (mode === 1 ? 'a' : 'b')) ? 'block' : 'none';
      });
      Flip.from(st, {duration:.5, ease:'power2.inOut', scale:true, absolute:true, onEnter:function(e){ return gsap.fromTo(e,{scale:0,opacity:0},{scale:1,opacity:1,duration:.4}); }, onLeave:function(e){ return gsap.to(e,{scale:0,opacity:0,duration:.3}); }});
    }
    s.addEventListener('click', click);
    api.add(function(){ s.removeEventListener('click', click); });
  });

  reg('UI-08','move', function(s, api){
    html(s, '<button class="p-btn">Pull me</button>');
    var b = q(s,'.p-btn');
    var mx = gsap.quickTo(b,'x',{duration:.4,ease:'power3'}), my = gsap.quickTo(b,'y',{duration:.4,ease:'power3'});
    function move(ev){
      var r = b.getBoundingClientRect();
      mx((ev.clientX - (r.left + r.width/2)) * .4);
      my((ev.clientY - (r.top + r.height/2)) * .5);
    }
    function out(){ gsap.to(b, {x:0, y:0, duration:1, ease:'elastic.out(1,.32)'}); }
    s.addEventListener('mousemove', move); s.addEventListener('mouseleave', out);
    api.add(function(){ s.removeEventListener('mousemove', move); s.removeEventListener('mouseleave', out); });
  });

  reg('UI-09','hover', function(s, api){
    html(s, '<button class="p-btn p-btn-sh">Shimmer<i class="sh"></i></button>');
    var b = q(s,'.p-btn'), sh = q(s,'.sh');
    gsap.set(sh, {xPercent:-140});
    function on(){ gsap.fromTo(sh, {xPercent:-140}, {xPercent:140, duration:.75, ease:'power2.inOut'}); }
    b.addEventListener('mouseenter', on);
    api.add(function(){ b.removeEventListener('mouseenter', on); });
  });

  reg('UI-10','hover', function(s, api){
    html(s, '<button class="p-btn p-btn-morph"><span class="l1">Send</span><span class="l2">Sent ✓</span></button>');
    var b = q(s,'.p-btn');
    function on(){
      gsap.timeline()
        .to(q(s,'.l1'), {yPercent:-110, autoAlpha:0, duration:.25, ease:'power2.in'})
        .to(b, {backgroundColor:'var(--live)', borderColor:'var(--live)', color:'var(--paper)', duration:.3}, 0)
        .fromTo(q(s,'.l2'), {yPercent:110, autoAlpha:0}, {yPercent:0, autoAlpha:1, duration:.3, ease:'power2.out'}, .15);
    }
    function off(){
      gsap.timeline()
        .to(q(s,'.l2'), {yPercent:110, autoAlpha:0, duration:.2})
        .to(b, {backgroundColor:'transparent', borderColor:'var(--ink)', color:'var(--ink)', duration:.25}, 0)
        .to(q(s,'.l1'), {yPercent:0, autoAlpha:1, duration:.25}, .1);
    }
    b.addEventListener('mouseenter', on); b.addEventListener('mouseleave', off);
    api.add(function(){ b.removeEventListener('mouseenter', on); b.removeEventListener('mouseleave', off); });
  });

  reg('UI-11','click', function(s, api){
    html(s, '<div class="p-acc"><button class="p-acc-h p-mono">DETAILS +</button><div class="p-acc-b">Height animates to auto, then locks back.</div></div>');
    var body = q(s,'.p-acc-b'), head = q(s,'.p-acc-h'), open = false;
    gsap.set(body, {height:0, autoAlpha:0});
    function click(){
      open = !open;
      head.textContent = open ? 'DETAILS −' : 'DETAILS +';
      gsap.to(body, {height:open ? 'auto' : 0, autoAlpha:open ? 1 : 0, duration:.4, ease:'power2.inOut'});
    }
    head.addEventListener('click', click);
    api.add(function(){ head.removeEventListener('click', click); });
  });

  reg('UI-12','scroll', function(s, api){
    var sc = mini(s, '<div class="p-stack">' + rep(4, function(){ return '<i style="' + BOX + ';width:100%;height:16px;opacity:.28"></i>'; }) + '</div>');
    s.insertAdjacentHTML('afterbegin', '<div class="p-nav p-mono">NAV</div>');
    if(!window.ScrollTrigger) return;
    var nav = q(s,'.p-nav'), last = 0;
    ScrollTrigger.create({scroller:sc, start:0, end:'max', onUpdate:function(self){
      var y = self.scroll();
      if(y > last && y > 24) gsap.to(nav, {yPercent:-110, duration:.35, ease:'power2.out', overwrite:'auto'});
      else gsap.to(nav, {yPercent:0, duration:.35, ease:'power2.out', overwrite:'auto'});
      last = y;
    }});
  });

  reg('UI-13','replay', function(s, api){
    html(s, '<div class="p-count">0</div>');
    api.tl(function(){
      var o = {v:0}, node = q(s,'.p-count');
      return gsap.timeline().to(o, {v:1284, duration:1.4, ease:'power2.out', snap:{v:1},
        onUpdate:function(){ node.textContent = Math.round(o.v).toLocaleString(); }});
    });
  });

  reg('UI-14','scroll', function(s, api){
    var sc = mini(s, '<div class="p-stack">' + rep(4, function(){ return '<i style="' + BOX + ';width:100%;height:15px;opacity:.28"></i>'; }) + '</div>');
    s.insertAdjacentHTML('afterbegin', '<div class="p-pbar"><i></i></div>');
    if(!window.ScrollTrigger) return;
    gsap.to(q(s,'.p-pbar i'), {scaleX:1, ease:'none', scrollTrigger:{scroller:sc, start:0, end:'max', scrub:.2}});
  });

  reg('UI-15','auto', function(s, api){
    html(s, '<div class="p-skel">' + rep(3, function(i){
      return '<i class="sk" style="width:' + [100,72,86][i] + '%"></i>'; }) + '</div>');
    api.tl(function(){
      return gsap.timeline({repeat:-1})
        .to(qa(s,'.sk'), {opacity:.28, duration:.6, stagger:.12, ease:'sine.inOut'})
        .to(qa(s,'.sk'), {opacity:.85, duration:.6, stagger:.12, ease:'sine.inOut'}, .3);
    });
  });

  reg('UI-16','click', function(s, api){
    html(s, '<div class="p-wipe-stage"><span class="p-mono">CLICK TO WIPE</span><i class="p-wipe"></i></div>');
    var w = q(s,'.p-wipe');
    gsap.set(w, {yPercent:100});
    function click(){
      gsap.timeline()
        .to(w, {yPercent:0, duration:.4, ease:'power2.in'})
        .to(w, {yPercent:-100, duration:.4, ease:'power2.out', delay:.12})
        .set(w, {yPercent:100});
    }
    s.addEventListener('click', click);
    api.add(function(){ s.removeEventListener('click', click); });
  });

  /* =========================================================
     SVG — 15
     ========================================================= */
  var SVG_OPEN = '<svg class="p-svg" viewBox="0 0 120 70" fill="none">';
  function drawDemo(reverse, scrub){
    return function(s, api){
      var markup = SVG_OPEN + '<path class="d1" d="M12 40 C34 8 58 62 82 26 C94 10 104 22 110 30" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/></svg>';
      if(scrub){
        var sc = mini(s, markup);
        if(!window.DrawSVGPlugin || !window.ScrollTrigger) return;
        gsap.fromTo(q(s,'.d1'), {drawSVG:'0%'}, {drawSVG:'100%', ease:'none',
          scrollTrigger:{scroller:sc, trigger:q(s,'.p-svg'), start:'top 90%', end:'bottom 40%', scrub:.3}});
        return;
      }
      html(s, markup);
      if(!window.DrawSVGPlugin) return;
      api.tl(function(){
        return reverse
          ? gsap.fromTo(q(s,'.d1'), {drawSVG:'0% 100%'}, {drawSVG:'100% 100%', duration:1.1, ease:'power2.inOut'})
          : gsap.fromTo(q(s,'.d1'), {drawSVG:'0%'}, {drawSVG:'100%', duration:1.2, ease:'power2.inOut'});
      });
    };
  }
  reg('SVG-01','replay', drawDemo(false, false));
  reg('SVG-02','replay', drawDemo(true, false));
  reg('SVG-06','scroll', drawDemo(false, true));

  reg('SVG-03','hover', function(s, api){
    html(s, '<span class="p-under">Underline me' + SVG_OPEN.replace('0 0 120 70','0 0 120 12') +
      '<path class="u1" d="M4 7 C28 2 52 11 76 5 C92 1 108 8 116 5" stroke="var(--spot)" stroke-width="3" stroke-linecap="round"/></svg></span>');
    if(!window.DrawSVGPlugin) return;
    gsap.set(q(s,'.u1'), {drawSVG:'0%'});
    function on(){ gsap.to(q(s,'.u1'), {drawSVG:'100%', duration:.45, ease:'power2.out'}); }
    function off(){ gsap.to(q(s,'.u1'), {drawSVG:'0%', duration:.35, ease:'power2.in'}); }
    s.addEventListener('mouseenter', on); s.addEventListener('mouseleave', off);
    api.add(function(){ s.removeEventListener('mouseenter', on); s.removeEventListener('mouseleave', off); });
  });

  reg('SVG-04','replay', function(s, api){
    html(s, SVG_OPEN + '<path class="d1" d="M10 46 C18 20 26 20 30 38 C34 54 40 52 46 34 C50 20 58 22 60 40 C62 56 70 50 76 32 C82 16 96 22 104 34" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/></svg>');
    if(!window.DrawSVGPlugin) return;
    api.tl(function(){
      return gsap.fromTo(q(s,'.d1'), {drawSVG:'0%'}, {drawSVG:'100%', duration:1.6, ease:'power1.inOut'});
    });
  });

  reg('SVG-05','replay', function(s, api){
    html(s, SVG_OPEN +
      '<path class="m1" d="M16 50 L16 20" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="m1" d="M42 50 L42 12" stroke="var(--spot)" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="m1" d="M68 50 L68 26" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="m1" d="M94 50 L94 16" stroke="var(--spot)" stroke-width="4" stroke-linecap="round"/></svg>');
    if(!window.DrawSVGPlugin) return;
    api.tl(function(){
      return gsap.fromTo(qa(s,'.m1'), {drawSVG:'0% 0%'}, {drawSVG:'0% 100%', duration:.5, stagger:.18, ease:'power2.out'});
    });
  });

  var SQ = 'M34 18 L86 18 L86 52 L34 52 Z';
  var TRI = 'M60 12 L92 56 L28 56 Z';
  var BLOB_A = 'M60 12 C80 12 96 26 96 38 C96 52 78 60 60 60 C42 60 24 52 24 38 C24 26 40 12 60 12 Z';
  var BLOB_B = 'M60 16 C84 18 92 30 88 42 C84 56 68 62 54 58 C36 53 26 42 30 30 C34 18 44 14 60 16 Z';

  reg('SVG-07','replay', function(s, api){
    html(s, SVG_OPEN + '<path class="ms" d="' + SQ + '" fill="var(--ink)"/></svg>');
    if(!window.MorphSVGPlugin) return;
    api.tl(function(){
      gsap.set(q(s,'.ms'), {attr:{d:SQ}});
      return gsap.to(q(s,'.ms'), {morphSVG:TRI, duration:.9, ease:'power2.inOut'});
    });
  });

  reg('SVG-08','hover', function(s, api){
    html(s, SVG_OPEN + '<path class="ms" d="' + SQ + '" fill="var(--ink)"/></svg>');
    if(!window.MorphSVGPlugin) return;
    function on(){ gsap.to(q(s,'.ms'), {morphSVG:TRI, fill:'#c8342a', duration:.5, ease:'power2.inOut'}); }
    function off(){ gsap.to(q(s,'.ms'), {morphSVG:SQ, fill:'var(--ink)', duration:.5, ease:'power2.inOut'}); }
    s.addEventListener('mouseenter', on); s.addEventListener('mouseleave', off);
    api.add(function(){ s.removeEventListener('mouseenter', on); s.removeEventListener('mouseleave', off); });
  });

  reg('SVG-09','auto', function(s, api){
    html(s, SVG_OPEN + '<path class="ms" d="' + BLOB_A + '" fill="var(--spot)"/></svg>');
    if(!window.MorphSVGPlugin) return;
    api.tl(function(){
      gsap.set(q(s,'.ms'), {attr:{d:BLOB_A}});
      return gsap.timeline({repeat:-1, yoyo:true})
        .to(q(s,'.ms'), {morphSVG:BLOB_B, duration:2.2, ease:'sine.inOut'});
    });
  });

  reg('SVG-10','scroll', function(s, api){
    var sc = mini(s, SVG_OPEN + '<path class="ms" d="' + SQ + '" fill="var(--ink)"/></svg>');
    if(!window.MorphSVGPlugin || !window.ScrollTrigger) return;
    gsap.timeline({scrollTrigger:{scroller:sc, trigger:q(s,'.p-svg'), start:'top 92%', end:'bottom 30%', scrub:.3}})
      .to(q(s,'.ms'), {morphSVG:TRI, duration:1, ease:'none'})
      .to(q(s,'.ms'), {morphSVG:BLOB_A, duration:1, ease:'none'});
  });

  var PATHD = 'M10 56 C30 8 54 62 78 22 C90 4 104 18 112 28';
  function motionDemo(rotate, scrub){
    return function(s, api){
      var markup = SVG_OPEN + '<path id="mp" class="mp" d="' + PATHD + '" stroke="var(--rule-hard)" stroke-width="2" stroke-dasharray="3 4"/>' +
        '<rect class="mv" x="-6" y="-4" width="12" height="8" fill="var(--spot)"/></svg>';
      if(scrub){
        var sc = mini(s, markup);
        if(!window.MotionPathPlugin || !window.ScrollTrigger) return;
        gsap.to(q(s,'.mv'), {ease:'none',
          motionPath:{path:q(s,'.mp'), align:q(s,'.mp'), alignOrigin:[.5,.5], autoRotate:true},
          scrollTrigger:{scroller:sc, trigger:q(s,'.p-svg'), start:'top 90%', end:'bottom 40%', scrub:.3}});
        return;
      }
      html(s, markup);
      if(!window.MotionPathPlugin) return;
      api.tl(function(){
        return gsap.timeline({repeat:-1, repeatDelay:.5}).to(q(s,'.mv'), {
          duration:2.4, ease:'none',
          motionPath:{path:q(s,'.mp'), align:q(s,'.mp'), alignOrigin:[.5,.5], autoRotate:rotate}
        });
      });
    };
  }
  reg('SVG-11','auto', motionDemo(false, false));
  reg('SVG-12','auto', motionDemo(true, false));
  reg('SVG-13','scroll', motionDemo(true, true));

  reg('SVG-14','replay', function(s, api){
    html(s, SVG_OPEN.replace('fill="none"','') +
      '<defs><clipPath id="pcp' + (Math.floor(performance.now()) % 99999) + '"><rect class="cpr" x="0" y="0" width="0" height="70"/></clipPath></defs>' +
      '<g class="cpg"><rect x="14" y="16" width="20" height="40" fill="var(--ink)"/><rect x="40" y="26" width="20" height="30" fill="var(--spot)"/>' +
      '<rect x="66" y="10" width="20" height="46" fill="var(--ink)"/><rect x="92" y="32" width="20" height="24" fill="var(--spot)"/></g></svg>');
    var cid = q(s,'clipPath').id;
    q(s,'.cpg').setAttribute('clip-path','url(#' + cid + ')');
    api.tl(function(){
      return gsap.fromTo(q(s,'.cpr'), {attr:{width:0}}, {attr:{width:120}, duration:1, ease:'power2.inOut'});
    });
  });

  reg('SVG-15','hover', function(s, api){
    var fid = 'plq' + (Math.floor(performance.now()) % 99999);
    html(s, SVG_OPEN + '<defs><filter id="' + fid + '"><feTurbulence class="ft" type="fractalNoise" baseFrequency="0.001 0.008" numOctaves="1" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" class="fd" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></defs>' +
      '<g filter="url(#' + fid + ')"><rect x="26" y="18" width="68" height="36" fill="var(--ink)"/></g></svg>');
    var fd = q(s,'.fd'), ft = q(s,'.ft'), tl;
    function on(){
      if(tl) tl.kill();
      tl = gsap.timeline({repeat:-1, yoyo:true})
        .to(fd, {attr:{scale:16}, duration:.5, ease:'power2.out'})
        .to(ft, {attr:{baseFrequency:'0.004 0.02'}, duration:1.2, ease:'sine.inOut'}, 0);
    }
    function off(){ if(tl) tl.kill(); gsap.to(fd, {attr:{scale:0}, duration:.4}); }
    s.addEventListener('mouseenter', on); s.addEventListener('mouseleave', off);
    api.add(function(){ s.removeEventListener('mouseenter', on); s.removeEventListener('mouseleave', off); if(tl) tl.kill(); });
  });

  /* =========================================================
     CURSOR — 9 · all scoped to the tile
     ========================================================= */
  function cursorDemo(setup){
    return function(s, api){
      if(!window.matchMedia('(pointer: fine)').matches){
        html(s, '<span class="p-mono p-dim">Desktop only</span>');
        return;
      }
      setup(s, api);
    };
  }

  reg('CUR-01','move', cursorDemo(function(s, api){
    html(s, '<span class="p-mono p-dim">move</span><i class="p-follow"></i>');
    var f = q(s,'.p-follow');
    var x = gsap.quickTo(f,'x',{duration:.5,ease:'power3'}), y = gsap.quickTo(f,'y',{duration:.5,ease:'power3'});
    bindMove(s, api, f, function(mx,my){ x(mx); y(my); });
  }));

  reg('CUR-02','move', cursorDemo(function(s, api){
    html(s, '<span class="p-mono p-dim">move</span><i class="p-ring"></i><i class="p-dot"></i>');
    var d = q(s,'.p-dot'), r = q(s,'.p-ring');
    var dx = gsap.quickTo(d,'x',{duration:.12,ease:'power3'}), dy = gsap.quickTo(d,'y',{duration:.12,ease:'power3'});
    var rx = gsap.quickTo(r,'x',{duration:.45,ease:'power3'}), ry = gsap.quickTo(r,'y',{duration:.45,ease:'power3'});
    bindMove(s, api, [d,r], function(mx,my){ dx(mx); dy(my); rx(mx); ry(my); });
  }));

  reg('CUR-03','move', cursorDemo(function(s, api){
    html(s, '<button class="p-btn p-target">Hover</button><i class="p-ring"></i>');
    var r = q(s,'.p-ring'), t = q(s,'.p-target');
    var x = gsap.quickTo(r,'x',{duration:.3,ease:'power3'}), y = gsap.quickTo(r,'y',{duration:.3,ease:'power3'});
    bindMove(s, api, r, function(mx,my){ x(mx); y(my); });
    function on(){ gsap.to(r, {scale:2.4, backgroundColor:'var(--live-soft)', duration:.35, ease:'power2.out'}); }
    function off(){ gsap.to(r, {scale:1, backgroundColor:'transparent', duration:.35, ease:'power2.out'}); }
    t.addEventListener('mouseenter', on); t.addEventListener('mouseleave', off);
    api.add(function(){ t.removeEventListener('mouseenter', on); t.removeEventListener('mouseleave', off); });
  }));

  reg('CUR-04','move', cursorDemo(function(s, api){
    html(s, '<div class="p-target p-plate">Project</div><i class="p-label p-mono">VIEW</i>');
    var l = q(s,'.p-label'), t = q(s,'.p-target');
    var x = gsap.quickTo(l,'x',{duration:.35,ease:'power3'}), y = gsap.quickTo(l,'y',{duration:.35,ease:'power3'});
    bindMove(s, api, null, function(mx,my){ x(mx); y(my); });
    gsap.set(l, {scale:0, autoAlpha:0});
    function on(){ gsap.to(l, {scale:1, autoAlpha:1, duration:.3, ease:'back.out(2)'}); }
    function off(){ gsap.to(l, {scale:0, autoAlpha:0, duration:.25}); }
    t.addEventListener('mouseenter', on); t.addEventListener('mouseleave', off);
    api.add(function(){ t.removeEventListener('mouseenter', on); t.removeEventListener('mouseleave', off); });
  }));

  reg('CUR-05','move', cursorDemo(function(s, api){
    html(s, '<div class="p-target p-plate">Hover for preview</div><i class="p-thumb"></i>');
    var th = q(s,'.p-thumb'), t = q(s,'.p-target');
    var x = gsap.quickTo(th,'x',{duration:.4,ease:'power3'}), y = gsap.quickTo(th,'y',{duration:.4,ease:'power3'});
    bindMove(s, api, null, function(mx,my){ x(mx); y(my); });
    gsap.set(th, {scale:.4, autoAlpha:0});
    function on(){ gsap.to(th, {scale:1, autoAlpha:1, duration:.35, ease:'power3.out'}); }
    function off(){ gsap.to(th, {scale:.4, autoAlpha:0, duration:.3}); }
    t.addEventListener('mouseenter', on); t.addEventListener('mouseleave', off);
    api.add(function(){ t.removeEventListener('mouseenter', on); t.removeEventListener('mouseleave', off); });
  }));

  reg('CUR-06','move', cursorDemo(function(s, api){
    html(s, '<span class="p-mono p-dim">move</span>' + rep(6, function(){ return '<i class="p-tdot"></i>'; }));
    var dots = qa(s,'.p-tdot');
    var setters = dots.map(function(d, i){
      return {x:gsap.quickTo(d,'x',{duration:.2 + i*.09, ease:'power3'}), y:gsap.quickTo(d,'y',{duration:.2 + i*.09, ease:'power3'})};
    });
    gsap.set(dots, {autoAlpha:0});
    bindMove(s, api, dots, function(mx,my){ setters.forEach(function(o){ o.x(mx); o.y(my); }); });
  }));

  reg('CUR-07','move', cursorDemo(function(s, api){
    html(s, '<span class="p-mono p-spot-txt">SPOTLIGHT</span><i class="p-spot"></i>');
    var sp = q(s,'.p-spot');
    var x = gsap.quickTo(sp,'x',{duration:.3,ease:'power3'}), y = gsap.quickTo(sp,'y',{duration:.3,ease:'power3'});
    bindMove(s, api, sp, function(mx,my){ x(mx); y(my); });
  }));

  reg('CUR-08','move', cursorDemo(function(s, api){
    html(s, '<span class="p-mono p-dim">move fast</span><i class="p-skewdot"></i>');
    var d = q(s,'.p-skewdot'), prev = {x:0, y:0};
    var x = gsap.quickTo(d,'x',{duration:.3,ease:'power3'}), y = gsap.quickTo(d,'y',{duration:.3,ease:'power3'});
    var rot = gsap.quickTo(d,'rotation',{duration:.3,ease:'power3'}), sx = gsap.quickTo(d,'scaleX',{duration:.3,ease:'power3'});
    bindMove(s, api, d, function(mx,my){
      var dx = mx - prev.x, dy = my - prev.y, v = Math.min(Math.sqrt(dx*dx+dy*dy), 40);
      x(mx); y(my);
      rot(Math.atan2(dy, dx) * 180 / Math.PI);
      sx(1 + v/26);
      prev.x = mx; prev.y = my;
    });
  }));

  reg('CUR-09','move', cursorDemo(function(s, api){
    html(s, '<div class="p-target p-plate p-plate-full">Enter this panel</div><i class="p-morph"></i>');
    var m = q(s,'.p-morph'), t = q(s,'.p-target');
    var x = gsap.quickTo(m,'x',{duration:.3,ease:'power3'}), y = gsap.quickTo(m,'y',{duration:.3,ease:'power3'});
    bindMove(s, api, m, function(mx,my){ x(mx); y(my); });
    function on(){ gsap.to(m, {width:44, height:44, borderRadius:'2px', backgroundColor:'var(--spot)', duration:.35, ease:'power2.out'}); }
    function off(){ gsap.to(m, {width:12, height:12, borderRadius:'50%', backgroundColor:'var(--live)', duration:.35, ease:'power2.out'}); }
    t.addEventListener('mouseenter', on); t.addEventListener('mouseleave', off);
    api.add(function(){ t.removeEventListener('mouseenter', on); t.removeEventListener('mouseleave', off); });
  }));

  function bindMove(s, api, showEls, fn){
    function move(ev){
      var r = s.getBoundingClientRect();
      fn(ev.clientX - r.left, ev.clientY - r.top);
    }
    function enter(){ if(showEls) gsap.to(showEls, {autoAlpha:1, duration:.25}); s.classList.add('p-nocur'); }
    function leave(){ if(showEls) gsap.to(showEls, {autoAlpha:0, duration:.25}); s.classList.remove('p-nocur'); }
    if(showEls) gsap.set(showEls, {autoAlpha:0});
    s.addEventListener('mousemove', move); s.addEventListener('mouseenter', enter); s.addEventListener('mouseleave', leave);
    api.add(function(){
      s.removeEventListener('mousemove', move); s.removeEventListener('mouseenter', enter); s.removeEventListener('mouseleave', leave);
    });
  }

  /* =========================================================
     ADVANCED & UTILS — 15
     ========================================================= */
  reg('ADV-01','scroll', function(s, api){
    var sc = mini(s, '<div class="p-map"><i class="mb" style="' + BOX + ';width:30px;height:30px"></i><span class="mv p-mono">0.00</span></div>');
    if(!window.ScrollTrigger) return;
    var toRot = gsap.utils.mapRange(0, 1, 0, 360), toScale = gsap.utils.mapRange(0, 1, .6, 1.5);
    ScrollTrigger.create({scroller:sc, trigger:q(s,'.p-map'), start:'top bottom', end:'bottom top',
      onUpdate:function(self){
        gsap.set(q(s,'.mb'), {rotate:toRot(self.progress), scale:toScale(self.progress)});
        q(s,'.mv').textContent = self.progress.toFixed(2);
      }});
  });

  reg('ADV-02','move', function(s, api){
    html(s, '<div class="p-map"><i class="mb" style="' + BOX + ';width:32px;height:32px"></i><span class="mv p-mono">—</span></div>');
    var toRot = gsap.utils.mapRange(0, 1, -45, 45), toScale = gsap.utils.mapRange(0, 1, .7, 1.4);
    function move(ev){
      var r = s.getBoundingClientRect();
      var px = gsap.utils.clamp(0, 1, (ev.clientX - r.left)/r.width);
      var py = gsap.utils.clamp(0, 1, (ev.clientY - r.top)/r.height);
      gsap.to(q(s,'.mb'), {rotate:toRot(px), scale:toScale(py), duration:.4, ease:'power3'});
      q(s,'.mv').textContent = px.toFixed(2) + ' / ' + py.toFixed(2);
    }
    s.addEventListener('mousemove', move);
    api.add(function(){ s.removeEventListener('mousemove', move); });
  });

  reg('ADV-03','scroll', function(s, api){
    var sc = mini(s, '<div class="p-lerp"><span class="p-mono">interpolate</span></div>');
    if(!window.ScrollTrigger) return;
    var lerp = gsap.utils.interpolate(['#16190f', '#c8342a', '#05687c']);
    ScrollTrigger.create({scroller:sc, trigger:q(s,'.p-lerp'), start:'top bottom', end:'bottom top',
      onUpdate:function(self){ gsap.set(q(s,'.p-lerp'), {backgroundColor:lerp(self.progress)}); }});
  });

  reg('ADV-04','replay', function(s, api){
    html(s, '<div class="p-rand">' + rep(9, function(){ return '<i style="' + BOX + ';width:14px;height:14px"></i>'; }) + '</div>');
    api.tl(function(){
      var items = qa(s,'.p-rand i');
      return gsap.timeline().fromTo(items, {
        x:function(){ return gsap.utils.random(-40, 40); },
        y:function(){ return gsap.utils.random(-30, 30); },
        rotate:function(){ return gsap.utils.random(-90, 90); },
        autoAlpha:0
      }, {x:0, y:0, rotate:0, autoAlpha:1, duration:.8, ease:'power2.out', stagger:{each:.05, from:'random'}});
    });
  });

  reg('ADV-05','replay', function(s, api){
    html(s, '<div class="p-dist">' + rep(25, function(){ return '<i></i>'; }) + '</div>');
    api.tl(function(){
      return gsap.timeline().fromTo(qa(s,'.p-dist i'), {scale:.2, autoAlpha:.15}, {
        scale:1, autoAlpha:1, duration:.5, ease:'power2.out',
        stagger:{each:.045, from:'center', grid:[5,5], amount:.7}
      });
    });
  });

  reg('ADV-06','auto', function(s, api){
    html(s, '<div class="p-wrap">' + rep(5, function(i){
      return '<i style="' + (i===2 ? RED : BOX) + ';width:16px;height:16px;position:absolute;top:50%;margin-top:-8px"></i>'; }) + '</div>');
    api.tl(function(){
      /* wrap the ABSOLUTE position, not the offset — otherwise laid-out
         items drift out of the stage on the first cycle */
      var items = qa(s,'.p-wrap i'), span = 34, total = span * items.length;
      gsap.set(items, {x:function(i){ return i * span; }});
      var wrap = gsap.utils.wrap(-span, total - span);
      return gsap.to(items, {x:'+=' + total, duration:5, ease:'none', repeat:-1,
        modifiers:{x:function(x){ return wrap(parseFloat(x)) + 'px'; }}});
    });
  });

  reg('ADV-07','move', function(s, api){
    html(s, '<div class="p-map"><i class="mb" style="' + RED + ';width:26px;height:26px"></i><span class="mv p-mono">clamp→snap→map</span></div>');
    var pipe = gsap.utils.pipe(
      gsap.utils.clamp(0, 1),
      gsap.utils.snap(.2),
      gsap.utils.mapRange(0, 1, -40, 40)
    );
    function move(ev){
      var r = s.getBoundingClientRect();
      var v = pipe((ev.clientX - r.left)/r.width);
      gsap.to(q(s,'.mb'), {x:v, duration:.3, ease:'power3'});
      q(s,'.mv').textContent = 'snapped ' + v.toFixed(0);
    }
    s.addEventListener('mousemove', move);
    api.add(function(){ s.removeEventListener('mousemove', move); });
  });

  reg('ADV-08','drag', function(s, api){
    html(s, '<div class="p-gridbg">' + rep(1, function(){ return '<i class="dg" style="' + RED + ';width:24px;height:24px;position:absolute;top:8px;left:8px;cursor:grab"></i>'; }) + '</div>');
    if(!window.Draggable) return;
    var d = Draggable.create(q(s,'.dg'), {
      type:'x,y', bounds:q(s,'.p-gridbg'),
      snap:{x:function(v){ return Math.round(v/24)*24; }, y:function(v){ return Math.round(v/24)*24; }}
    });
    api.add(function(){ d.forEach(function(x){ x.kill(); }); });
  });

  reg('ADV-09','replay', function(s, api){
    html(s, SVG_OPEN + '<path class="ec" d="M10 60 C42 60 34 10 110 10" stroke="var(--rule-hard)" stroke-width="2"/>' +
      '<circle class="ed" cx="10" cy="60" r="5" fill="var(--spot)"/></svg>');
    if(!window.CustomEase) return;
    if(!CustomEase.get('pcat')) CustomEase.create('pcat', 'M0,0 C0.4,0 0.2,1 1,1');
    api.tl(function(){
      return gsap.timeline().fromTo(q(s,'.ed'), {x:0, y:0}, {x:100, y:-50, duration:1.5, ease:'pcat'});
    });
  });

  reg('ADV-10','drag', function(s, api){
    html(s, '<div class="p-gridbg p-plain"><i class="dg" style="' + BOX + ';width:30px;height:30px;position:absolute;top:34px;left:14px;cursor:grab"></i></div>');
    if(!window.Draggable) return;
    var d = Draggable.create(q(s,'.dg'), {type:'x,y', bounds:q(s,'.p-gridbg'), inertia:!!window.InertiaPlugin, edgeResistance:.7});
    api.add(function(){ d.forEach(function(x){ x.kill(); }); });
  });

  reg('ADV-11','drag', function(s, api){
    html(s, '<div class="p-carou"><div class="p-carou-t">' + rep(7, function(i){
      return '<i style="' + (i%2 ? RED : BOX) + ';width:40px;height:44px;flex:0 0 auto"></i>'; }) + '</div></div>');
    if(!window.Draggable) return;
    var track = q(s,'.p-carou-t');
    var d = Draggable.create(track, {
      type:'x', inertia:!!window.InertiaPlugin, edgeResistance:.65, cursor:'grab',
      bounds:{minX:-(track.scrollWidth - s.clientWidth + 12), maxX:0}
    });
    api.add(function(){ d.forEach(function(x){ x.kill(); }); });
  });

  reg('ADV-12','drag', function(s, api){
    html(s, '<div class="p-obs"><span class="p-mono ol">SWIPE / DRAG</span></div>');
    if(!window.Observer) return;
    var lab = q(s,'.ol');
    var o = Observer.create({
      target:s, type:'wheel,touch,pointer', tolerance:8, preventDefault:false,
      onChangeX:function(self){
        lab.textContent = self.deltaX < 0 ? 'LEFT ◀' : 'RIGHT ▶';
        gsap.fromTo(lab, {x:self.deltaX < 0 ? 18 : -18}, {x:0, duration:.5, ease:'power3.out'});
      },
      onChangeY:function(self){
        lab.textContent = self.deltaY < 0 ? 'UP ▲' : 'DOWN ▼';
        gsap.fromTo(lab, {y:self.deltaY < 0 ? 14 : -14}, {y:0, duration:.5, ease:'power3.out'});
      }
    });
    api.add(function(){ o.kill(); });
  });

  reg('ADV-13','click', function(s, api){
    html(s, '<div class="p-burst"><span class="p-mono p-dim">CLICK</span></div>');
    if(!window.Physics2DPlugin) return;
    function click(ev){
      var r = s.getBoundingClientRect(), ox = ev.clientX - r.left, oy = ev.clientY - r.top;
      var frag = document.createDocumentFragment(), bits = [];
      for(var i=0;i<16;i++){
        var b = document.createElement('i');
        b.className = 'p-bit';
        b.style.cssText = 'left:' + ox + 'px;top:' + oy + 'px;background:' + (i%3 ? 'var(--ink)' : 'var(--spot)');
        frag.appendChild(b); bits.push(b);
      }
      q(s,'.p-burst').appendChild(frag);
      gsap.to(bits, {
        duration:1.1, physics2D:{velocity:'random(70,190)', angle:'random(200,340)', gravity:280},
        autoAlpha:0, ease:'none', onComplete:function(){ bits.forEach(function(b){ b.remove(); }); }
      });
    }
    s.addEventListener('click', click);
    api.add(function(){ s.removeEventListener('click', click); });
  });

  reg('ADV-14','auto', function(s, api){
    html(s, '<div class="p-drop">' + rep(6, function(i){ return '<i style="' + (i%2 ? RED : BOX) + ';width:14px;height:14px;position:absolute;left:' + (10 + i*16) + '%;top:6px"></i>'; }) + '</div>');
    if(!window.Physics2DPlugin) return;
    api.tl(function(){
      var bits = qa(s,'.p-drop i');
      /* the set is inside the timeline so every repeat re-drops from the top,
         instead of leaving an empty stage after the first fall */
      return gsap.timeline({repeat:-1, repeatDelay:.9})
        .set(bits, {y:0, x:0, rotate:0, autoAlpha:1})
        .to(bits, {
          duration:1.4, physics2D:{velocity:'random(10,40)', angle:'random(80,100)', gravity:420},
          rotate:'random(-180,180)', stagger:.06, ease:'none'
        });
    });
  });

  reg('ADV-15','auto', function(s, api){
    html(s, '<div class="p-float">' + rep(7, function(i){
      return '<i style="' + (i%3 ? BOX : RED) + ';width:' + (8 + (i%3)*5) + 'px;height:' + (8 + (i%3)*5) + 'px;left:' + (8 + i*13) + '%;top:' + (18 + (i%4)*18) + '%"></i>'; }) + '</div>');
    api.tl(function(){
      var tl = gsap.timeline({repeat:-1});
      qa(s,'.p-float i').forEach(function(el){
        tl.to(el, {
          y:gsap.utils.random(-14, 14), x:gsap.utils.random(-10, 10),
          duration:gsap.utils.random(1.8, 3.2), ease:'sine.inOut', repeat:-1, yoyo:true
        }, 0);
      });
      return tl;
    });
  });

  window.GSAP_PREVIEWS = P;
})();
