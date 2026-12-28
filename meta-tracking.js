// Browsing signals only. Cakto owns InitiateCheckout and approved Purchase.
// No personal data, CAPI tokens, or purchase events are sent by the landing page.
(() => {
  'use strict';
  const cfg = window.IMPERIO_CONFIG;
  if (!cfg) return;
  const pixelId = /^\d{8,25}$/.test(String(cfg.metaPixelId)) ? String(cfg.metaPixelId) : null;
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
    if (!value || value.length>200 || /[\u0000-\u001f\u007f@]/.test(value) || /:\/\//.test(value) || /\{\{|\}\}/.test(value)) return null;
    if (['campaign_id','adset_id','ad_id'].includes(key) && !/^\d{1,30}$/.test(value)) return null;
    return value;
  }
  function checkoutAttribution() {
    const target = new URL(cfg.checkoutUrl);
    if (target.protocol !== 'https:' || target.hostname !== 'pay.cakto.com.br') return;
    for (const key of campaignKeys) {
      const value=cleanCampaignValue(key);
      if (value) target.searchParams.set(key,value);
    }
    // Cakto UTM Pro reconciles ad spend using campaign.name|campaign.id.
    // The existing 1-1-5 campaign uses a static slug. Normalize that specific
    // campaign only; do not assign an organic visit or another campaign to it.
    const source = (target.searchParams.get('utm_source') || '').toLowerCase();
    const campaign = target.searchParams.get('utm_campaign');
    const campaignId = target.searchParams.get('campaign_id');
    const adsetId = target.searchParams.get('adset_id');
    if (['fb','ig','facebook','instagram','meta','an','msg'].includes(source) &&
        campaign === 'imperio_postres_mvp_latam_es' &&
        (!campaignId || campaignId === '52579849167766')) {
      target.searchParams.set('utm_campaign','[MVP] IMPERIO DE POSTRES | VENDAS | ABO 1-1-5 | LATAM + ES | 27-12|52579849167766');
      target.searchParams.set('campaign_id','52579849167766');
      if (!adsetId || adsetId === '52579849167966') {
        target.searchParams.set('utm_medium','LATAM + ES | ESPANHOL | BROAD | PURCHASE | R$50/DIA|52579849167966');
        target.searchParams.set('adset_id','52579849167966');
      }
      const adName=target.searchParams.get('utm_content');
      const adId=target.searchParams.get('ad_id');
      if (adId && adName && !adName.endsWith('|' + adId)) target.searchParams.set('utm_content',adName+'|'+adId);
    }
    // Cross-domain click ID is forwarded only with marketing consent.
    const clickId=query.get('fbclid');
    if (choice === 'accepted' && clickId && /^[A-Za-z0-9_-]{1,500}$/.test(clickId)) target.searchParams.set('fbclid',clickId);
    checkoutLinks.forEach(link=>{link.href=target.href});
  }
  function once(name,params={},custom=false,key=name) {
    if (!pixelId || choice !== 'accepted' || !initialized || sent.has(key)) return;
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
    if (!pixelId) return;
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
  // Track when the actual price is exposed, not the entire offer card (whose
  // height changes across devices). The same 12% threshold is used on the small
  // price block; a first-party anchor/checkout does not become a Meta event without consent.
  const offer=document.querySelector('[data-offer-visible]');
  if(offer && 'IntersectionObserver' in window){
    new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=0.12)){visibleOffer=true;offerViewed();}}, {threshold:[0,.12]}).observe(offer);
  } else if(offer) {
    const onScroll=()=>{const r=offer.getBoundingClientRect();if(r.top<innerHeight*.85&&r.bottom>0){visibleOffer=true;offerViewed();}};
    window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  }
  window.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;checkScroll();});},{passive:true});
  document.querySelectorAll('[data-offer-link]').forEach(link=>link.addEventListener('click',()=>once('OfferLinkClick',{},true)));
  checkoutLinks.forEach(link=>link.addEventListener('click',()=>once('CheckoutClick',{content_name:'Imperio de Postres',currency:cfg.currency,value:cfg.price},true)));
  if(choice)apply(choice,false);else banner.hidden=false;
})();
