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

const rate = document.getElementById('rate');
const rateDisplay = document.getElementById('rate-display');
const amount = document.getElementById('amount');
function recalculate() {
  const interest = rate.valueAsNumber;
  const total = 40000 * (1 + interest / 100) ** 350;
  rateDisplay.textContent = interest.toFixed(2) + '%';
  amount.textContent = (total / 100000000).toFixed(2) + ' 亿英镑';
}
rate.addEventListener('input', recalculate);
recalculate();
document.getElementById('calculator').hidden = false;
