const contents = document.getElementById('contents');
const progress = document.getElementById('progress');
const sections = [...document.querySelectorAll('article section[id]')];
const links = [...document.querySelectorAll('nav a')];
let currentSection;
let scheduled = false;

function updateReadingPosition() {
  scheduled = false;
  const distance = document.documentElement.scrollHeight - innerHeight;
  const fraction = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
  progress.style.transform = 'scaleX(' + fraction + ')';
  const current = fraction >= .999 ? sections.at(-1) :
    sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .3).pop() || sections[0];
  if (current === currentSection) return;
  currentSection = current;
  for (const link of links) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateReadingPosition);
}

window.addEventListener('scroll', scheduleUpdate, {passive: true});
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('load', scheduleUpdate);
document.fonts?.ready.then(scheduleUpdate);
scheduleUpdate();

document.addEventListener('click', event => {
  if (!contents.contains(event.target) || event.target.closest('nav a')) contents.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && contents.open) {
    contents.open = false;
    contents.querySelector('summary').focus();
  }
});

const copyButton = document.getElementById('copy-prompt');
const promptText = document.getElementById('prompt-text');
if (copyButton && promptText) {
  copyButton.hidden = false;
  let resetButton;
  copyButton.addEventListener('click', async () => {
    const value = Array.from(promptText.querySelectorAll('p'), p => p.textContent).join('\n\n');
    clearTimeout(resetButton);
    try {
      await navigator.clipboard.writeText(value);
      copyButton.textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(promptText);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyButton.textContent = '已选中，请复制';
    }
    resetButton = setTimeout(() => { copyButton.textContent = '复制提示词'; }, 3000);
  });
}
