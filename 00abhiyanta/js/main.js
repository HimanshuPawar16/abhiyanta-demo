'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem('abhiyanta:' + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('abhiyanta:' + key, JSON.stringify(value)); } catch { /* private browsing */ } }
};
document.documentElement.classList.add('js');
$('#current-year').textContent = new Date().getFullYear();
function watchImage(img) {
  const fail = () => { img.classList.add('failed'); if (img.classList.contains('hero-image')) $('.photo-caption').textContent = 'COEP / ILLUSTRATIVE FALLBACK'; if (img.classList.contains('dialog-cover')) { const note = document.createElement('p'); note.textContent = 'Image unavailable. Visit the official magazine site to view the cover.'; img.after(note); } };
  img.addEventListener('error', fail, {once:true});
  if (img.complete && !img.naturalWidth) fail();
}
$$('.remote-art').forEach(watchImage);
const theme = $('#theme-toggle');
function applyTheme(value) {
  document.documentElement.dataset.theme = value;
  theme.setAttribute('aria-pressed', String(value === 'dark'));
  theme.textContent = value === 'dark' ? '☀ Paper' : '☾ Night';
  store.set('theme', value);
}
applyTheme(store.get('theme', 'light') === 'dark' ? 'dark' : 'light');
theme.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
const stories = {
  featured: { title: 'Some places stay with you forever.', label:'PERSONAL PIECES / SAMPLE EDITORIAL', paragraphs:[
    'A campus is more than its classrooms and corridors. It is made of the small rituals, unexpected friendships and stories we carry long after the day ends.',
    'Think of the moments between lectures: a borrowed pen, a conversation that turns into a friendship, the quiet walk back after a long day. These are rarely the things we plan for, yet they become the things we remember.',
    'An engineering education teaches us how to build. Campus life teaches us what is worth building for. And a magazine lets us keep a little of both.' ]},
  'club-hub': {title:'Club Hub',label:'CAMPUS COVERAGE / SAMPLE DESK',paragraphs:['A home for student-led events, creative collaborations and the people who make campus life happen.','This demo desk is designed for club reports, behind-the-scenes interviews and upcoming events. The editorial team can replace this sample with approved coverage.']},
  'personal-pieces': {title:'Personal Pieces',label:'WRITING & IDEAS / SAMPLE DESK',paragraphs:['A space for essays, poems and the ideas that stay with us beyond class.','The magazine publishes in English, Marathi and Hindi. A future edition can offer language filters alongside the editorial categories.']},
  lifestyle:{title:'Life & Lifestyle',label:'CAMPUS LIFE / SAMPLE DESK',paragraphs:['From the familiar lanes of campus to the conversations that happen over chai, every day contains a story.','This demo desk can hold photo essays, hostel diaries and student perspectives, with the writers credited on each article.']}
};
const dialog = $('#reader'), content = $('#dialog-content');
let activePanel = '', returnFocus = null, saved = store.get('saved', []);
if (!Array.isArray(saved)) saved = [];
saved = saved.filter(id => Object.hasOwn(stories,id));
let toastTimer;
function toast(message) { $('#toast').textContent = message; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').textContent = '', 2300); }
function syncSaved() {
  $('#saved-count').textContent = saved.length;
  $$('[data-save]').forEach(button => {const on = saved.includes(button.dataset.save); button.setAttribute('aria-pressed', String(on)); button.textContent = on ? '★ Saved' : '☆ Save story';});
}
function toggleSaved(id) { if (!Object.hasOwn(stories,id)) return; const on = saved.includes(id); saved = on ? saved.filter(x => x !== id) : [...saved,id]; store.set('saved',saved); syncSaved(); toast(on ? 'Removed from your reading list.' : 'Added to your reading list.'); }
const covers = {rathin:'Rathin',adhyant:'Adhyant',advay:'Advay'};
function renderPanel(id) {
  activePanel = id;
  if (Object.hasOwn(stories,id)) {
    const story = stories[id];
    content.innerHTML = `<p class="box-kicker">${story.label}</p><h2 id="dialog-title">${story.title}</h2><div class="dialog-prose">${story.paragraphs.map(p=>`<p>${p}</p>`).join('')}</div><div class="dialog-actions"><button type="button" data-save="${id}" aria-pressed="false">☆ Save story</button></div>`;
  } else if (id === 'saved') {
    content.innerHTML = '<p class="box-kicker">YOUR READING LIST</p><h2 id="dialog-title">Saved for later.</h2><p>Saved in this browser, without an account.</p>' + (saved.length ? `<div class="dialog-actions">${saved.map(key=>`<button type="button" data-open="${key}">${stories[key].title} ↗</button>`).join('')}</div>` : '<p class="dialog-prose">No stories saved yet. Open an article and choose Save story.</p>');
  } else if (Object.hasOwn(covers,id)) {
    const title = covers[id];
    const original = $(`.archive-cover[data-open="${id}"] img`);
    content.innerHTML = `<p class="box-kicker">FROM THE OFFICIAL ARCHIVE</p><h2 id="dialog-title">${title}</h2><p>Original magazine cover artwork.</p><div class="dialog-actions"><a href="https://abhiyanta.coeptech.ac.in/" target="_blank" rel="noopener">Explore the official magazine ↗</a></div>`;
    const image = original.cloneNode(); image.className = 'dialog-cover'; image.removeAttribute('loading'); content.insertBefore(image, $('.dialog-actions',content)); watchImage(image);
  } else if (id === 'puzzle') renderPuzzle();
  else return false;
  syncSaved();
  return true;
}
function openPanel(id, trigger) {
  if (!renderPanel(id)) return;
  clearSpotlight(true);
  if (!dialog.open) { returnFocus = trigger; dialog.showModal(); document.body.style.overflow = 'hidden'; }
  dialog.scrollTop = 0;
  $('#close-dialog').focus();
  updateReadingProgress();
}
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-open],[data-save]');
  if (!trigger) return;
  if (trigger.tagName === 'A' && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
  if (trigger.dataset.save) { event.preventDefault(); toggleSaved(trigger.dataset.save); }
  else if (trigger.dataset.open && typeof dialog.showModal === 'function') { event.preventDefault(); openPanel(trigger.dataset.open,trigger); }
});
$('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
dialog.addEventListener('close', () => {document.body.style.overflow = ''; activePanel = ''; if (returnFocus?.isConnected) returnFocus.focus();});
// Mini crossword: PUNE, NET across; PEN, NOTE down. All data stays local.
const puzzle = ['PUNE','E#O#','NET#','##E#'];
const numbers = {0:1,2:2,8:3};
function renderPuzzle() {
  content.innerHTML = `<p class="box-kicker">THE CURIOUS CORNER / DEMO PUZZLE 01</p><h2 id="dialog-title">A little campus crossword.</h2><p>Fill the words using the clues. Your progress is saved in this browser.</p><div class="puzzle-layout"><div class="puzzle-grid" role="group" aria-label="Crossword grid"></div><div class="clues"><h3>Across</h3><p>1. The city COEP calls home (4)<br>3. Short word for a mesh or network (3)</p><h3>Down</h3><p>1. A writer’s everyday tool (3)<br>2. A brief written reminder (4)</p></div></div><p id="puzzle-status" role="status" aria-live="polite"></p><div class="dialog-actions"><button id="check-puzzle" type="button">Check answers</button><button id="hint-puzzle" type="button">Reveal one letter</button><button id="reset-puzzle" type="button">Reset</button></div>`;
  const grid = $('.puzzle-grid',content); let progress = store.get('puzzle-v1',{});
  if (!progress || typeof progress !== 'object') progress = {};
  const cells = [];
  puzzle.join('').split('').forEach((answer,index) => {
    const cell = document.createElement('div'); cell.className = 'puzzle-cell' + (answer === '#' ? ' block' : ''); grid.append(cell);
    if(answer === '#') return;
    const input = document.createElement('input'); input.id = `cell-${index}`; input.maxLength = 1; input.autocomplete = 'off'; input.spellcheck = false; input.setAttribute('aria-label', `Row ${Math.floor(index/4)+1}, column ${index%4+1}${numbers[index] ? ', clue '+numbers[index] : ''}`); input.value = typeof progress[index] === 'string' ? progress[index].slice(0,1) : ''; input.dataset.index = index;
    if(numbers[index]) {const label=document.createElement('label'); label.htmlFor=input.id; label.textContent=numbers[index]; cell.append(label);}
    cell.append(input); cells.push({input,answer,index});
    input.addEventListener('input',()=>{input.value=input.value.toUpperCase().replace(/[^A-Z]/g,'').slice(-1); input.classList.remove('correct','incorrect'); persist(); $('#puzzle-status').textContent=''; if(input.value) cells[cells.findIndex(c=>c.input===input)+1]?.input.focus();});
    input.addEventListener('keydown',e=>{const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key]; if(step!==undefined){e.preventDefault();let next=index+step;while(next>=0&&next<16){if(Math.abs(step)===1&&Math.floor(next/4)!==Math.floor(index/4))break;const found=cells.find(c=>c.index===next);if(found){found.input.focus();break;}next+=step;}} else if(e.key==='Backspace'&&!input.value){cells[cells.findIndex(c=>c.input===input)-1]?.input.focus();}});
  });
  function persist(){store.set('puzzle-v1',Object.fromEntries(cells.map(c=>[c.index,c.input.value])));}
  $('#check-puzzle').onclick=()=>{let count=0; cells.forEach(({input,answer})=>{const yes=input.value===answer; if(yes)count++; input.classList.toggle('correct',yes); input.classList.toggle('incorrect',Boolean(input.value)&&!yes);}); $('#puzzle-status').textContent=count===cells.length?'Solved! Nicely done.':`${count} of ${cells.length} letters correct. Keep going!`;};
  $('#hint-puzzle').onclick=()=>{const c=cells.find(c=>c.input.value!==c.answer);if(c){c.input.value=c.answer;c.input.classList.remove('incorrect');c.input.classList.add('correct');persist();$('#puzzle-status').textContent='One letter revealed.';c.input.focus();}else $('#puzzle-status').textContent='All letters are correct!';};
  $('#reset-puzzle').onclick=()=>{cells.forEach(c=>{c.input.value='';c.input.classList.remove('correct','incorrect');});persist();$('#puzzle-status').textContent='Puzzle reset.';cells[0].input.focus();};
}
syncSaved();

// V5 Subtle: one lightweight, optional editorial spotlight. No cloned cards or overlays.
const spotlightMedia = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
const shell = $('.page-shell');
const spotlightToggle = $('#spotlight-toggle');
const spotlightCards = $$('.opening-grid .box, .desk-card, .archive-cover');
const spotlightSurfaces = [...spotlightCards, ...$$('.topline, .masthead, .edition-line, .index-heading, .archive-intro, .contribute-box, .footer-box, .prototype-label')];
spotlightCards.forEach(card => card.classList.add('spotlight-card'));
spotlightSurfaces.forEach(surface => surface.classList.add('spotlight-surface'));
// Migrate old Cinema preferences to Subtle; retain an explicit off preference.
let spotlightEnabled = store.get('focus-mode-v5-subtle', store.get('focus-mode-v5', store.get('spotlight', true) === false ? 'off' : 'subtle') !== 'off') !== false;
let activeSpotlight = null, hoveredCard = null, spotlightTimer = 0;
function clearSpotlight() {
  clearTimeout(spotlightTimer);
  hoveredCard = null;
  activeSpotlight?.classList.remove('is-spotlit');
  activeSpotlight = null;
  delete shell.dataset.spotlight;
}
function refreshSpotlightControl() {
  clearSpotlight();
  spotlightToggle.hidden = !spotlightMedia.matches;
  spotlightToggle.textContent = spotlightEnabled ? '◎ Subtle' : '○ Focus off';
  spotlightToggle.setAttribute('aria-pressed', String(spotlightEnabled));
  spotlightToggle.setAttribute('aria-label', 'Subtle card focus');
  spotlightToggle.title = spotlightEnabled ? 'Turn subtle card focus off' : 'Turn subtle card focus on';
}
function scheduleSpotlight(card) {
  if (!spotlightEnabled || !spotlightMedia.matches || dialog.open) return;
  if (hoveredCard === card) return;
  hoveredCard = card;
  clearTimeout(spotlightTimer);
  spotlightTimer = setTimeout(() => {
    if (hoveredCard !== card || dialog.open || !spotlightEnabled) return;
    activeSpotlight?.classList.remove('is-spotlit');
    activeSpotlight = card;
    card.classList.add('is-spotlit');
    shell.dataset.spotlight = 'subtle';
  }, activeSpotlight ? 85 : 170);
}
refreshSpotlightControl();
if (spotlightMedia.addEventListener) spotlightMedia.addEventListener('change', refreshSpotlightControl);
else if (spotlightMedia.addListener) spotlightMedia.addListener(refreshSpotlightControl);
spotlightToggle.addEventListener('click', () => {
  spotlightEnabled = !spotlightEnabled;
  store.set('focus-mode-v5-subtle', spotlightEnabled);
  refreshSpotlightControl();
});
spotlightCards.forEach(card => {
  // pointermove also restores focus after scrolling, resizing or dismissing a panel.
  const onPointer = event => { if (event.pointerType === 'mouse' || event.pointerType === 'pen') scheduleSpotlight(card); };
  card.addEventListener('pointerenter', onPointer);
  card.addEventListener('pointermove', onPointer, {passive:true});
  card.addEventListener('pointerleave', () => {
    clearTimeout(spotlightTimer);
    hoveredCard = null;
    spotlightTimer = setTimeout(() => { if (!hoveredCard) clearSpotlight(); }, 90);
  });
});
window.addEventListener('scroll', clearSpotlight, {passive:true});
window.addEventListener('resize', clearSpotlight, {passive:true});
window.addEventListener('blur', clearSpotlight);
document.addEventListener('pointerdown', clearSpotlight, {capture:true});
document.addEventListener('keydown', clearSpotlight, {capture:true});

// Decorative, scroll-driven progress line inside long article panels only.
const readerProgress = $('.reader-progress');
function updateReadingProgress() {
  const distance = dialog.scrollHeight - dialog.clientHeight;
  readerProgress.hidden = !dialog.open || !Object.hasOwn(stories, activePanel) || distance < 2;
  readerProgress.style.setProperty('--read-progress', String(distance > 0 ? Math.min(1, Math.max(0,dialog.scrollTop / distance)) : 0));
}
dialog.addEventListener('scroll', updateReadingProgress, {passive:true});
window.addEventListener('resize', updateReadingProgress, {passive:true});
dialog.addEventListener('close', updateReadingProgress);
