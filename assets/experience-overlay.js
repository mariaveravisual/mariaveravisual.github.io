(function () {
  'use strict';
  const dialog = document.getElementById('experience-dialog');
  const trigger = document.getElementById('experience-trigger');
  if (!dialog || !trigger) return;
  const close = dialog.querySelector('.experience-close');
  const lang = document.documentElement.lang === 'es' ? 'es' : 'en';
  function openExperience() {
    if (dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.documentElement.classList.add('experience-open');
    dialog.scrollTop = 0;
    close.focus({preventScroll:true});
    if (window.umami && typeof window.umami.track === 'function') {
      try { window.umami.track('cv_experience_open', {language:lang, location:'about'}); } catch (_) {}
    }
  }
  function restore() {
    document.documentElement.classList.remove('experience-open');
    trigger.focus({preventScroll:true});
  }
  trigger.addEventListener('click', openExperience);
  close.addEventListener('click', function () {
    if (typeof dialog.close === 'function') dialog.close();
    else { dialog.removeAttribute('open'); restore(); }
  });
  dialog.addEventListener('close', restore);
  dialog.addEventListener('cancel', function (event) { event.preventDefault(); close.click(); });
})();
