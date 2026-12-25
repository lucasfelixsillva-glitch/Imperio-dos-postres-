(() => {
  const track = document.querySelector('#desserts');
  const cards = [...track.children];
  const dots = document.querySelector('#dots');
  let index = 0, paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches, timer;
  const pause = document.querySelector('#pause');
  const count = cards.length;
  const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const cardPosition = i => Math.max(0, cards[i].offsetLeft - cards[0].offsetLeft);
  const step = i => { index=(i+count)%count; let left=Math.min(cardPosition(index),maxScroll()); if(index===0)left=0; track.scrollTo({left,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); setDot(index); };
  const setDot = i => [...dots.children].forEach((d,n)=> {d.classList.toggle('active',n===i);d.setAttribute('aria-current',n===i?'true':'false')});
  cards.forEach((_,i)=>{const d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Ver postre '+(i+1));d.addEventListener('click',()=>{step(i);restart()});dots.append(d);});
  document.querySelector('#prev').onclick=()=>{step(index-1);restart()};
  document.querySelector('#next').onclick=()=>{step(index+1);restart()};
  let scrollTimeout; track.addEventListener('scroll',()=>{clearTimeout(scrollTimeout);scrollTimeout=setTimeout(()=>{ if(track.scrollLeft>=maxScroll()-4){index=count-1;}else{index=cards.reduce((best,_,i)=>Math.abs(cardPosition(i)-track.scrollLeft)<Math.abs(cardPosition(best)-track.scrollLeft)?i:best,0);}setDot(index);},180)}, {passive:true});
  function restart(){clearInterval(timer);if(!paused)timer=setInterval(()=>{if(!document.hidden && !track.matches(':hover') && !track.contains(document.activeElement))step(index+1)},4300)}
  function updatePause(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Reproducir carrusel':'Pausar carrusel');restart()}
  pause.onclick=()=>{paused=!paused;updatePause()};setDot(0);updatePause();
  const fmt = v => v.toLocaleString('es-419',{minimumFractionDigits:2,maximumFractionDigits:2});
  const cost=document.querySelector('#cost'),qty=document.querySelector('#qty'),price=document.querySelector('#price');
  function calculate(){const c=Math.max(0,Number(cost.value)||0),q=Math.max(1,Math.floor(Number(qty.value)||1)),p=Math.max(0,Number(price.value)||0);document.querySelector('#unit').textContent=fmt(c/q);document.querySelector('#revenue').textContent=fmt(p*q);document.querySelector('#margin').textContent=fmt(p*q-c);}
  [cost,qty,price].forEach(el=>el.addEventListener('input',calculate));calculate();
  const checkout = new URL(window.IMPERIO_CONFIG?.checkoutUrl || document.querySelector('#buy').href);
  const params = new URLSearchParams(location.search);
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid']) {
    if (params.has(key)) checkout.searchParams.set(key, params.get(key));
  }
  document.querySelectorAll('a[data-compra]').forEach(link => { link.href = checkout.href; });

  // Keep the content in a native horizontal scroll area. The two extra
  // cards at each end keep both neighboring previews in view when wrapping.
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-bonus-carousel], [data-story-carousel]').forEach((root, group) => {
    const stories = root.hasAttribute('data-story-carousel');
    const rail = root.querySelector('.tool-window');
    const slides = [...rail.children];
    const n = slides.length;
    const offset = 2;
    const dots = root.querySelector('.tool-dots');
    const pause = root.querySelector('[data-pause]');
    const name = root.querySelector(stories ? 'h2' : 'h3').textContent;
    const copy = slide => {
      const node = slide.cloneNode(true);
      node.setAttribute('aria-hidden', 'true');
      node.setAttribute('inert', '');
      return node;
    };
    rail.prepend(...slides.slice(-offset).map(copy));
    rail.append(...slides.slice(0, offset).map(copy));
    const cards = [...rail.children];
    let current = 0, paused = motion.matches, visible = false, touching = false;
    let autoTimer, settleTimer, first = true;
    const normalize = i => ((i % n) + n) % n;
    const position = el => el.offsetLeft + (el.offsetWidth - rail.clientWidth) / 2;
    const nearest = () => cards.reduce((best, el, i) =>
      Math.abs(position(el)-rail.scrollLeft) < Math.abs(position(cards[best])-rail.scrollLeft) ? i : best, 0);
    function indicate(i) {
      current = normalize(i);
      [...dots.children].forEach((button, j) => {
        button.classList.toggle('active', j === current);
        button.setAttribute('aria-current', j === current ? 'true' : 'false');
      });
    }
    function schedule() {
      clearTimeout(autoTimer);
      if (paused || !visible || document.hidden || touching) return;
      autoTimer = setTimeout(() => move(1), stories ? 8500 : first ? 2700 + group * 200 : 5700);
    }
    function settle() {
      clearTimeout(settleTimer);
      if (touching) return;
      const i = nearest();
      indicate(i - offset);
      if (i < offset || i >= offset + n) {
        rail.scrollTo({left: position(slides[current]), behavior: 'instant'});
      }
      schedule();
    }
    function move(delta) {
      clearTimeout(autoTimer);
      clearTimeout(settleTimer);
      first = false;
      const base = current + offset;
      indicate(current + delta);
      settleTimer = setTimeout(settle, 1100);
      rail.scrollTo({left: position(cards[base + delta]), behavior: motion.matches ? 'instant' : 'smooth'});
    }
    slides.forEach((slide, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', slide.querySelector(stories ? 'h3' : 'h4').textContent);
      dot.addEventListener('click', () => {
        if (i === current) return;
        const forward = normalize(i - current);
        move(forward <= n / 2 ? forward : forward - n);
      });
      dots.append(dot);
    });
    root.querySelector('[data-prev]').addEventListener('click', () => move(-1));
    root.querySelector('[data-next]').addEventListener('click', () => move(1));
    function updatePause() {
      const action = paused ? 'Reproducir' : 'Pausar';
      pause.textContent = action;
      pause.setAttribute('aria-label', action + ' · ' + name);
      schedule();
    }
    pause.addEventListener('click', () => { paused = !paused; updatePause(); });
    motion.addEventListener?.('change', () => { paused = motion.matches; updatePause(); });
    root.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      move(e.key === 'ArrowRight' ? 1 : -1);
    });
    rail.addEventListener('scroll', () => {
      clearTimeout(autoTimer);
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 160);
    }, {passive:true});
    rail.addEventListener('pointerdown', () => {
      touching = true;
      clearTimeout(autoTimer);
    }, {passive:true});
    const release = () => {
      if (!touching) return;
      touching = false;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 200);
    };
    window.addEventListener('pointerup', release, {passive:true});
    window.addEventListener('pointercancel', release, {passive:true});
    document.addEventListener('visibilitychange', schedule);
    function center() {
      rail.scrollTo({left: position(slides[current]), behavior: 'instant'});
    }
    indicate(stories && rail.clientWidth > slides[0].offsetWidth * 2 ? 1 : 0);
    center();
    if ('ResizeObserver' in window) new ResizeObserver(center).observe(rail);
    else window.addEventListener('resize', center);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
        schedule();
      }, {threshold:[0,0.2]}).observe(rail);
    } else visible = true;
    updatePause();
  });
})();
