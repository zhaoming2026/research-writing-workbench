const install = document.querySelector('#mobile-install');
const dialog = document.querySelector('#install-dialog');
let browserPrompt;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

if (standalone()) install.hidden = true;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  browserPrompt = event;
});
window.addEventListener('appinstalled', () => {
  install.hidden = true;
  browserPrompt = null;
});
install.addEventListener('click', async () => {
  if (!browserPrompt) {
    dialog.showModal();
    return;
  }
  const prompt = browserPrompt;
  browserPrompt = null;
  try {
    await prompt.prompt();
    if ((await prompt.userChoice).outcome === 'accepted') install.hidden = true;
  } catch {
    dialog.showModal();
  }
});
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register(new URL('./sw.js', import.meta.url)).catch(() => {});
}
