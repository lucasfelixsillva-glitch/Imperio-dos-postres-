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
  fields.forEach(field => field.addEventListener('input',calculate));
  calculate();
  // Native hash links keep campaign query parameters; only one link exits to checkout.
  document.querySelectorAll('[data-offer-link]').forEach(link=>link.addEventListener('click',()=>{
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      requestAnimationFrame(()=>document.getElementById('oferta').focus({preventScroll:true}));
    }
  }));
})();
