(() => {
  'use strict';
  const fmt = value => value.toLocaleString('es-419',{minimumFractionDigits:2,maximumFractionDigits:2});
  const fields = ['cost', 'qty', 'price'].map(id => document.getElementById(id));
  function value(field,min) {
    const v=Number(field.value);
    return Math.max(min,Math.min(Number(field.max),Number.isFinite(v)?v:min));
  }
  function calculate() {
    const cost=value(fields[0],0),qty=Math.floor(value(fields[1],1)),price=value(fields[2],0);
    document.getElementById('unit').textContent=fmt(cost/qty);
    document.getElementById('revenue').textContent=fmt(price*qty);
    document.getElementById('margin').textContent=fmt(price*qty-cost);
  }
  if(fields.every(Boolean)) {
    fields.forEach(field => field.addEventListener('input',calculate));
    calculate();
  }
  // Keep native hash navigation and all query parameters. Also move keyboard focus
  // to the offer after the actual jump without starting a second scroll animation.
  document.querySelectorAll('[data-offer-link]').forEach(link=>link.addEventListener('click',()=>{
    requestAnimationFrame(()=>document.getElementById('oferta')?.focus({preventScroll:true}));
  }));
  // A privacy banner must not hide a focused link behind its fixed position.
  const consent = document.getElementById('marketing-consent');
  const root = document.documentElement;
  if(consent && root.style && typeof ResizeObserver !== 'undefined'){
    const update = () => root.style.setProperty('--consent-space', consent.hidden?'0px':(Math.ceil(consent.getBoundingClientRect().height)+24)+'px');
    new ResizeObserver(update).observe(consent);
    update();
  }
})();
