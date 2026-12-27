// Browsing signals only. Cakto owns InitiateCheckout and approved Purchase.
// No personal data, CAPI tokens, or purchase events are sent by the landing page.
(() => {
  'use strict';
  const cfg = window.IMPERIO_CONFIG;
  if (!cfg || !/^\d{8,25}$/.test(String(cfg.metaPixelId))) return;
  const pixelId = String(cfg.metaPixelId);
  const storageKey = 'imperio-marketing-consent-v1';
  const banner = document.getElementById('marketing-consent');
  const prefs = document.getElementById('marketing-preferences');
  const checkoutLinks = [...document.querySelectorAll('[data-compra]')];
  const query = new URLSearchParams(location.search);
  const campaignKeys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','campaign_id','adset_id','ad_id'];
  const local = ['localhost','127.0.0.1','::1'].includes(location.hostname);
  const sent = new Set();
  let choice = null, initialized = false, visibleOffer = false, raf = 0;
  try { choice = localStorage.getItem(storageKey); } catch (_) {}
  function cleanCampaignValue(key) {
    // Campaign identifiers and campaign labels only. No arbitrary query keys or URLs.
    const value = query.get(key);
    return value && value.length <= 200 && !/[\u0000-\u001f\u007f@]/.test(value) && !/:\/\//.test(value) ? value : null;
  }
  function checkoutAttribution() {
    const target = new URL(cfg.checkoutUrl);
    if (target.protocol !== 'https:' || target.hostname !== 'pay.cakto.com.br') return;
    for (const key of campaignKeys) {
      const value=cleanCampaignValue(key);
      if (value) target.searchParams.set(key,value);
    }
    // Cross-domain click ID is forwarded only with marketing consent.
    const clickId=query.get('fbclid');
    if (choice === 'accepted' && clickId && /^[A-Za-z0-9_-]{1,500}$/.test(clickId)) target.searchParams.set('fbclid',clickId);
    checkoutLinks.forEach(link=>{link.href=target.href});
  }
  function once(name,params={},custom=false,key=name) {
    if (choice !== 'accepted' || !initialized || sent.has(key)) return;
    sent.add(key);
    window.fbq(custom?'trackSingleCustom':'trackSingle',pixelId,name,params);
  }
  function offerViewed() {
    if (!visibleOffer) return;
    once('ViewContent',{content_name:'Imperio de Postres',content_ids:['imperio-de-postres'],content_type:'product',currency:cfg.currency,value:cfg.price});
  }
  function checkScroll() {
    if (choice !== 'accepted' || !initialized) return;
    const max = Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const percentage = Math.max(0,Math.min(100,Math.round(scrollY/max*100)));
    [25,50,75,90].forEach(n=>{
      if(percentage>=n) once('ScrollDepth',{percent:n},true,'ScrollDepth:'+n);
    });
  }
  function startPixel() {
    if (!initialized) {
      // Local smoke-test uses an in-memory stub; it never sends to Meta.
      if(local){
        window.fbq=window.fbq||function(){(window.fbq.queue ||= []).push(Array.from(arguments));};
      } else if (!window.fbq) {
        const fbq=window.fbq=function(){fbq.callMethod?fbq.callMethod.apply(fbq,arguments):fbq.queue.push(arguments)};
        window._fbq=fbq;
        fbq.push=fbq;fbq.loaded=true;fbq.version='2.0';fbq.queue=[];
        const script=document.createElement('script');
        script.async=true;
        script.src='https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(script);
      }
      window.fbq('consent','grant');
      window.fbq('init',pixelId);
      initialized=true;
    } else window.fbq('consent','grant');
    once('PageView');
    offerViewed();
    checkScroll();
  }
  function apply(next,persist=true) {
    choice=next;
    if(persist)try{localStorage.setItem(storageKey,choice)}catch(_){}
    checkoutAttribution();
    if(choice==='accepted')startPixel();
    else if(initialized){
      window.fbq('consent','revoke');
      // Delete first-party pixel cookies on the host and scoped domain.
      for(const name of ['_fbp','_fbc']){
        document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax';
        if((location.hostname==='imperiodospostres.online'||location.hostname.endsWith('.imperiodospostres.online')))document.cookie=name+'=; Max-Age=0; Path=/; Domain=imperiodospostres.online; SameSite=Lax';
      }
    }
    banner.hidden=true;
  }
  // Fail-closed by default. Mobile/desktop anchor and checkout work without consent.
  if(choice!=='accepted'&&choice!=='rejected')choice=null;
  checkoutAttribution();
  banner.querySelector('[data-consent-accept]').addEventListener('click',()=>apply('accepted'));
  banner.querySelector('[data-consent-reject]').addEventListener('click',()=>apply('rejected'));
  prefs.hidden=false;
  prefs.addEventListener('click',()=>{banner.hidden=false;banner.querySelector('[data-consent-reject]').focus();});
  const offer=document.querySelector('[data-offer-visible]');
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=0.12)){visibleOffer=true;offerViewed();}}, {threshold:[0,.12]}).observe(offer);
  } else {
    const onScroll=()=>{const r=offer.getBoundingClientRect();if(r.top<innerHeight*.85&&r.bottom>0){visibleOffer=true;offerViewed();}};
    window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  }
  window.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;checkScroll();});},{passive:true});
  document.querySelectorAll('[data-offer-link]').forEach(link=>link.addEventListener('click',()=>once('OfferLinkClick',{},true)));
  checkoutLinks.forEach(link=>link.addEventListener('click',()=>once('CheckoutClick',{content_name:'Imperio de Postres',currency:cfg.currency,value:cfg.price},true)));
  if(choice)apply(choice,false);else banner.hidden=false;
})();
