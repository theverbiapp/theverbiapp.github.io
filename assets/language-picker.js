// Upgrade the static disclosure in place. Keep the links, including the home
// page's preference handler, and leave <details> usable on older browsers.
(() => {
  const picker = document.querySelector('.lang-picker');
  const dialog = document.createElement('dialog');
  if (!picker || !dialog.showModal || picker.open) return;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'lang-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.append(...picker.querySelector('summary').children);
  dialog.className = 'lang-dialog';
  dialog.setAttribute('aria-labelledby', 'lang-title');
  dialog.append(picker.querySelector('.lang-panel'));
  picker.replaceWith(trigger, dialog);

  const close = dialog.querySelector('button');
  close.hidden = false;
  trigger.addEventListener('click', () => {
    dialog.showModal();
    dialog.querySelector('.lang').scrollTop = 0;
    dialog.querySelector('h2').focus({ preventScroll: true });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    // The panel fills the dialog. Only a backdrop click targets the dialog itself.
    if (event.target === dialog || event.target.closest('a')) dialog.close();
  });
  dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }));
})();
