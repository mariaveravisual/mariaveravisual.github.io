(() => {
  const trigger = document.getElementById('ai-approach-trigger');
  const dialog = document.getElementById('ai-approach-dialog');
  if (!trigger || !dialog) return;
  const close = dialog.querySelector('.ai-approach-close');
  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add('ai-approach-open');
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('ai-approach-open');
    trigger.focus({preventScroll:true});
  });
})();
