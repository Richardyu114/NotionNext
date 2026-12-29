// Reading position: progress line and the current entry in both tables of contents.
const contents = document.getElementById('contents');
const progress = document.getElementById('progress');
const sections = [...document.querySelectorAll('article section[id]')];
const links = [...document.querySelectorAll('nav a')];
let scheduled = false;

function updatePosition() {
  scheduled = false;
  const distance = document.documentElement.scrollHeight - innerHeight;
  const fraction = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
  progress.style.transform = `scaleX(${fraction})`;
  const current = fraction > .999 ? sections.at(-1) :
    sections.filter(s => s.getBoundingClientRect().top <= innerHeight * .3).pop();
  for (const link of links) {
    if (current && link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function schedule() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updatePosition); }
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
addEventListener('load', schedule);
schedule();

document.addEventListener('click', event => {
  if (!contents.contains(event.target) || event.target.closest('nav a')) contents.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && contents.open) {
    contents.open = false;
    contents.querySelector('summary').focus();
  }
});

// Keep the previous entries intact. Only text notes are displayed in the article.
const ledger = document.getElementById('ledger');
const review = document.getElementById('review');
const feedback = document.getElementById('saved');
const storeKey = 'observer-2027-notes-v3';
const previousKey = 'observer-2027-review-v2';
const rows = [...ledger.children].map(li => {
  const title = li.querySelector('h4').textContent;
  const note = document.createElement('textarea');
  note.setAttribute('aria-label', title + '的笔记');
  note.rows = 3;
  note.maxLength = 5000;
  note.placeholder = '留一句观察，或贴上新资料的链接';
  li.append(note);
  return { id:li.dataset.event, title, li, note };
});

function restoreNotes(data, fromFile) {
  if (data?.year !== '2027' || ![2,3].includes(data.version) ||
      !Array.isArray(data.entries) || data.entries.length !== rows.length) throw Error();
  const notes = rows.map(({id}) => {
    const r = data.entries.find(entry => entry?.id === id);
    if (typeof r?.note !== 'string' || r.note.length > 5000) throw Error();
    return r.note;
  });
  if (fromFile && !confirm('用备份中的笔记替换本页当前的笔记？')) return false;
  rows.forEach(({note}, i) => { note.value = notes[i]; });
  return true;
}

function snapshot() {
  return JSON.stringify({version:3, year:'2027', entries:rows.map(row => ({
    id:row.id, title:row.title, note:row.note.value
  }))}, null, 2);
}

function saveNotes() {
  try {
    localStorage.setItem(storeKey, snapshot());
    feedback.textContent = '笔记已保存在当前浏览器。';
  } catch {
    feedback.textContent = '本次无法本地保存，请导出备份。';
  }
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], {type}));
  Object.assign(document.createElement('a'), {href:url, download:name}).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

try {
  const previous = localStorage.getItem(previousKey);
  const old = localStorage.getItem('observer-2027-judgements');
  if (previous || old) {
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'btn';
    link.textContent = '另存旧记录';
    link.onclick = () => download('2027-旧记录.json', previous || old, 'application/json');
    feedback.before(link);
  }
  const data = localStorage.getItem(storeKey) || previous;
  if (data) restoreNotes(JSON.parse(data), false);
} catch {
  feedback.textContent = '未能读取本地笔记，可从备份导入。';
}
document.getElementById('save').hidden = false;
document.getElementById('local').hidden = false;
ledger.addEventListener('input', saveNotes);
document.getElementById('download').onclick = () => {
  const lines = ['增长犹稳，缓冲渐薄 · 2027 年观察笔记'];
  for (const {li, title, note} of rows) {
    lines.push('', title, li.querySelector('.how').textContent,
      li.querySelector('a').href, note.value);
  }
  download('2027-观察笔记.txt', lines.join('\n'), 'text/plain;charset=utf-8');
};
document.getElementById('backup').onclick = () => download('2027-观察备份.json', snapshot(), 'application/json');
const file = document.getElementById('file');
document.getElementById('restore').onclick = () => file.click();
file.onchange = async () => {
  const pick = file.files[0];
  if (!pick) return;
  try {
    if (pick.size > 500000) throw Error();
    if (restoreNotes(JSON.parse(await pick.text()), true)) saveNotes();
  } catch { feedback.textContent = '备份格式不匹配，笔记未更改。'; }
  finally { file.value = ''; }
};

function openNotes() {
  if (location.hash === '#bets') review.open = true;
}
openNotes();
window.addEventListener('hashchange', openNotes);
review.addEventListener('toggle', schedule);
