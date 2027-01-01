/* Active reading time for Maria Vera's portfolio.
 * Reports visible, focused and non-idle seconds to Umami custom events.
 * Umami's built-in Visit Duration metric remains unchanged.
 */
(function () {
  "use strict";
  if (window.portfolioReadingTime) return;

  var IDLE_MS = 4 * 60 * 1000;
  var CHECKPOINT_MS = 30 * 1000;
  var MAX_SAMPLE_MS = 60 * 1000;
  var MIN_REPORT_SECONDS = 3;
  var milestones = [
    { seconds: 30, name: "reading_30s" },
    { seconds: 60, name: "reading_1min" },
    { seconds: 180, name: "reading_3min" },
    { seconds: 300, name: "reading_5min" }
  ];

  var page = "";
  var title = "";
  var pendingMs = 0;
  var totalMs = 0;
  var lastTick = Date.now();
  var lastActivity = lastTick;
  var visible = document.visibilityState !== "hidden";
  var focused = document.hasFocus();
  var sentMilestones = Object.create(null);

  function pagePath(value) {
    var path = String(value || window.location.pathname);
    return path.split(/[?#]/)[0] || "/";
  }

  function track(name, data) {
    if (!window.umami || typeof window.umami.track !== "function") return false;
    try {
      // Attribute a duration to its original page, even after SPA navigation.
      window.umami.track(function (props) {
        return Object.assign({}, props, {
          name: name,
          url: page,
          title: title,
          data: Object.assign({}, data, {
            language: page === "/es" || page.indexOf("/es/") === 0 ? "es" : "en"
          })
        });
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  function reportMilestones() {
    var seconds = Math.floor(totalMs / 1000);
    milestones.forEach(function (milestone) {
      if (seconds >= milestone.seconds && !sentMilestones[milestone.name]) {
        if (track(milestone.name, { page: page, seconds: milestone.seconds })) {
          sentMilestones[milestone.name] = true;
        }
      }
    });
  }

  function sample() {
    var current = Date.now();
    if (page && visible && focused && current > lastTick) {
      var activeUntil = Math.min(current, lastActivity + IDLE_MS);
      var elapsed = Math.max(0, activeUntil - lastTick);
      // Do not count a long period where a browser might have been suspended.
      var activeMs = Math.min(elapsed, MAX_SAMPLE_MS);
      pendingMs += activeMs;
      totalMs += activeMs;
    }
    lastTick = current;
    if (page) reportMilestones();
  }

  function flush(reason) {
    if (!page) return;
    var seconds = Math.floor(pendingMs / 1000);
    if (seconds < MIN_REPORT_SECONDS) return;
    if (track("reading_time", { page: page, seconds: seconds, reason: reason })) {
      pendingMs -= seconds * 1000;
    }
  }

  function setPage(url, nextTitle) {
    var path = pagePath(url);
    if (page === path) {
      if (nextTitle) title = String(nextTitle);
      return;
    }
    sample();
    flush("navigation");
    page = path;
    title = String(nextTitle || document.title);
    pendingMs = 0;
    totalMs = 0;
    sentMilestones = Object.create(null);
    lastTick = Date.now();
    lastActivity = lastTick;
  }

  function activity() {
    var current = Date.now();
    if (current - lastActivity >= IDLE_MS) sample();
    lastActivity = current;
  }

  ["scroll", "pointermove", "pointerdown", "keydown", "touchstart"].forEach(function (name) {
    window.addEventListener(name, activity, { passive: true });
  });

  document.addEventListener("visibilitychange", function () {
    sample();
    visible = document.visibilityState !== "hidden";
    if (!visible) flush("hidden");
    else {
      lastTick = Date.now();
      lastActivity = lastTick;
    }
  });

  window.addEventListener("blur", function () {
    sample();
    focused = false;
    flush("blur");
  });

  window.addEventListener("focus", function () {
    sample();
    focused = true;
    lastTick = Date.now();
    lastActivity = lastTick;
  });

  window.addEventListener("pagehide", function () {
    sample();
    flush("pagehide");
  });

  window.setInterval(function () {
    sample();
    flush("checkpoint");
  }, CHECKPOINT_MS);

  window.portfolioReadingTime = { setPage: setPage };

  function start() {
    if (!page) {
      var path = window.location.pathname;
      // Visual Work is a virtual route within the home document.
      if (window.location.hash === "#visual-work" || window.location.hash === "#visual-projects") {
        path = (path.indexOf("/es/") === 0 ? "/es" : "") + "/visual-work";
      }
      setPage(path, document.title);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();

// Portfolio analytics: anonymous page events, independent of reading time.
;(()=>{
try {
 const flag='mv-ignore-views'
 if(['#mv-excluir','#mv-incluir'].includes(location.hash)){
 const exclude=location.hash==='#mv-excluir'
 if(exclude)localStorage.setItem(flag,'1')
 else localStorage.removeItem(flag)
 history.replaceState(null,'',location.pathname+location.search)
 alert(exclude?'Este navegador queda excluido del panel de María Vera.':'Este navegador vuelve a contabilizarse en el panel de María Vera.')
 return
 }
 if(localStorage.getItem(flag)==='1')return
} catch {}
if(!['mariavera.design','www.mariavera.design'].includes(location.hostname)||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||!crypto.randomUUID)return
const url=new URL('/event','https://mariavera-analytics.mariavera-visual.workers.dev'),path=location.pathname.toLowerCase(),ref=document.referrer?new URL(document.referrer).hostname:'',q=new URLSearchParams(location.search)
const match=(keys,value)=>{let i=keys.findIndex(k=>value.includes(k));return i<0?keys.length:i}
const v={id:crypto.randomUUID(),p:({'the-mountain-beneath':5,'pre-slaughter-mortality':6,'shrimp-welfare-series':7,about:8,'':9,'case-studies':10})[path.replace(/^\/es\//,'/').replace(/\/$/,'').split('/').pop()]??match(['shrimp','forest','dark-vessels','fiji'],path),s:!ref?0:ref===location.hostname?5:match(['linkedin.','google.','mail.'],ref)+1,c:match(['candidaturas','voluntariado','linkedin'],q.get('utm_campaign')||''),lang:document.documentElement.lang.startsWith('es')?'ES':'EN',cv:path.includes('/cv'),t:0}
const key='mv-journey',es=v.lang==='ES'
let seq=0,session
function restore(){
 try{session=JSON.parse(sessionStorage.getItem(key));if(!session||Date.now()-session.at>1800000){session=null;sessionStorage.removeItem(key)}}catch{session=null}
}
restore()
const pref=document.createElement('details'),title=document.createElement('summary'),copy=document.createElement('p'),toggle=document.createElement('button')
pref.style.cssText='max-width:680px;margin:12px auto;padding:0 20px 14px;font:13px/1.5 system-ui;color:inherit'
title.style.cursor='pointer'
title.textContent=es?'Privacidad de navegación':'Browsing privacy'
copy.textContent=es?'La analítica cuenta páginas y desplazamiento. Si lo permites, un código aleatorio de esta pestaña agrupa las páginas visitadas para mejorar el portfolio. Caduca tras 30 minutos de inactividad. Los datos se conservan hasta 92 días. Puedes desactivarlo aquí.':'Analytics counts page views and scroll depth. With your permission, a random tab ID groups pages into a journey to improve this portfolio. It expires after 30 minutes of inactivity. Data is kept for up to 92 days. You can turn this off here.'
toggle.type='button';toggle.style.cssText='font:inherit;color:inherit;cursor:pointer;background:none;padding:6px;border:1px solid currentColor;border-radius:4px'
function label(){toggle.textContent=session?(es?'Desactivar agrupación':'Stop grouping pages'):(es?'Permitir agrupación en esta pestaña':'Allow grouping in this tab')}
label();pref.append(title,copy,toggle);document.body.append(pref)
toggle.onclick=()=>{
 restore()
 try{
 if(session){sessionStorage.removeItem(key);session=null;delete v.sid}
 else{session={id:crypto.randomUUID(),at:Date.now()};sessionStorage.setItem(key,JSON.stringify(session));send()}
 label()
 }catch{session=null;toggle.textContent=es?'Almacenamiento no disponible':'Storage unavailable'}
}
function depth(){
 const height=Math.max(innerHeight,document.documentElement.scrollHeight-pref.offsetHeight-26)
 const ratio=Math.min(1,(scrollY+innerHeight)/height)
 return ratio>=.995?100:Math.floor(ratio*4)*25
}
let start=document.hidden?null:performance.now(),active=0
function send(){
 try{if(localStorage.getItem('mv-ignore-views')==='1')return}catch{}
 restore()
 if(session){session.at=Date.now();v.sid=session.id;try{sessionStorage.setItem(key,JSON.stringify(session))}catch{}}
 else delete v.sid
 label();v.seq=++seq;v.visible=!document.hidden
 v.depth=Math.max(v.depth||0,depth());v.end=v.depth===100
 v.t=Math.min(3600,Math.round((active+(start===null?0:performance.now()-start))/1000))
 fetch(url,{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'strict-origin',keepalive:true,body:JSON.stringify(v)}).catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(start!==null)active+=performance.now()-start;start=null;send()}else start=performance.now()})
addEventListener('scroll',()=>{if(depth()>v.depth)send()},{passive:true})
document.addEventListener('click',e=>{const a=e.target.closest('a,button');if(a&&(a.id==="experience-trigger"||a.classList.contains("experience-download")||/\bcv\b|resume|currículum/i.test([a.href,a.id,a.textContent,a.getAttribute('aria-label')].join(' ')))){v.cv=true;if(/\.pdf/i.test(a.href)||a.hasAttribute('download'))v.dl=true;send()}},true)
if(!document.hidden)send()
setInterval(()=>{if(!document.hidden)send()},60000)
addEventListener('pageshow',e=>{if(e.persisted&&!document.hidden)send()})
})()

