(() => {
  const size=18600878, expected='b3ba85c880ecfffa9a5e3f29febb68390413d00eccdc46456c6d64ee92a7ec5d';
  const file='Pre-slaughter mortality of farmed shrimp - Maria Vera.pdf';
  let active=false;
  const es=document.documentElement.lang==='es';
  const messages=es?['Preparando el PDF original…','Descarga preparada.','No se ha podido preparar la descarga. Inténtalo de nuevo.']:['Preparing the original PDF…','Download ready.','The download could not be prepared. Please try again.'];
  async function getPDF(){
    const responses=await Promise.all([0,1].map(n=>fetch('/pdf/mortality-report.part'+n)));
    if(responses.some(r=>!r.ok)) throw new Error('Part not available');
    const parts=await Promise.all(responses.map(r=>r.arrayBuffer()));
    if(parts[0].byteLength!==9437184||parts[1].byteLength!==9163694) throw new Error('Incorrect part length');
    const bytes=new Uint8Array(size);
    bytes.set(new Uint8Array(parts[0]));bytes.set(new Uint8Array(parts[1]),parts[0].byteLength);
    if(globalThis.crypto?.subtle){
      const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      const hex=Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('');
      if(hex!==expected)throw new Error('PDF verification failed');
    }
    return new Blob([bytes],{type:'application/pdf'});
  }
  document.addEventListener('click',async e=>{
    const a=e.target.closest('a[data-report-download]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0) return;
    if(!window.fetch||!window.Blob||!window.URL?.createObjectURL) return;
    e.preventDefault();
    let status=a.closest('dialog')?.querySelector('[role=status]')||document.getElementById('downloadStatus');
    if(active) return;
    active=true;a.setAttribute('aria-busy','true');if(status)status.textContent=messages[0];
    try{
      const blob=await getPDF(),url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download=file;document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);if(status)status.textContent=messages[1];
      try{if(window.umami&&typeof window.umami.track==='function')window.umami.track('shrimp-mortality-pdf-ready',{language:es?'es':'en'});}catch(e){}
    }catch(error){if(status){status.textContent=messages[2];if(!location.pathname.endsWith('shrimp-mortality-report.html')){const fallback=document.createElement('a');fallback.href=a.href;fallback.textContent=es?' Abrir página de descarga.':' Open download page.';status.append(fallback);}}}
    finally{active=false;a.removeAttribute('aria-busy')}
  });
})();
