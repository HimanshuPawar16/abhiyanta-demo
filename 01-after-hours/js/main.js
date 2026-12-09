'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem('abhiyanta:lab3:01-after-hours:' + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('abhiyanta:lab3:01-after-hours:' + key, JSON.stringify(value)); } catch { /* private browsing */ } }
};
document.documentElement.classList.add('js');
$('#current-year').textContent = new Date().getFullYear();
function watchImage(img) {
  const fail = () => { img.classList.add('failed'); if (img.classList.contains('hero-image')) $('.photo-caption') && ($('.photo-caption').textContent = 'COEP / ILLUSTRATIVE FALLBACK'); if (img.classList.contains('dialog-cover')) { const note = document.createElement('p'); note.textContent = 'Image unavailable. Visit the official magazine site to view the cover.'; img.after(note); } };
  img.addEventListener('error', fail, {once:true});
  if (img.complete && !img.naturalWidth) fail();
}
$$('.remote-art').forEach(watchImage);
function watchCampus(img){
  const loaded=()=>{img.classList.remove('unavailable');if(img.dataset.usingFallback==='true')img.classList.add('unavailable')};
  const fail=()=>{img.classList.add('unavailable');if(img.dataset.fallback && img.dataset.usingFallback!=='true'){img.dataset.usingFallback='true';img.src=img.dataset.fallback;img.alt='Concept illustration (photograph unavailable)';}};
  img.addEventListener('load',loaded);img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail();
}
$$('.campus-photo').forEach(watchCampus);
const theme = $('#theme-toggle');
function applyTheme(value) {
  document.documentElement.dataset.theme = value;
  theme.setAttribute('aria-pressed', String(value === 'dark'));
  theme.textContent = value === 'dark' ? '☀ Paper' : '☾ Night';
  store.set('theme', value);
}
applyTheme(store.get('theme', 'dark') === 'dark' ? 'dark' : 'light');
theme.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
const stories = {"featured": {"title": "Some places stay with you forever.", "label": "PERSONAL PIECES / CAMPUS REFLECTION · DEMO EDITORIAL", "paragraphs": ["The stone arches of COEP’s main building are a familiar sight, but a campus is more than its architecture. It is the conversations on the way to a lecture, the shared notes, the first club meeting and the friendships that grow between deadlines.", "At the Boat Club, the river offers a different rhythm from the classroom. In the main hall, generations of students have passed through a space that reminds us how much history surrounds everyday life.", "An engineering education teaches us to build. Campus life teaches us what is worth building for. Abhiyanta makes room for the stories that might otherwise disappear between semesters."]}, "club-hub": {"title": "Club Hub", "label": "CAMPUS COVERAGE / DEMO EDITORIAL", "paragraphs": ["COEP’s student communities are where classroom knowledge meets practice. From the Boat Club and its Regatta tradition to technical, cultural and literary groups, campus life is shaped by people who choose to create together.", "A story about a club is also a story about the hours of preparation behind an event: the rehearsals, the design decisions, the last-minute repairs and the team members who rarely appear in the final photograph.", "Abhiyanta’s Club Hub can give these voices a home through interviews, event reflections and photo essays."]}, "personal-pieces": {"title": "Personal Pieces", "label": "WRITING & IDEAS / DEMO EDITORIAL", "paragraphs": ["There is a different kind of discovery in a poem, an essay or a short story. A student’s notebook can hold equations on one page and a line of poetry on the next.", "Abhiyanta brings these worlds together: English, Marathi and Hindi writing can share the same editorial space, each with its own voice and rhythm.", "The best personal pieces need not be grand. A remembered conversation, a question about the future or an observation from a familiar corridor can become a story worth keeping."]}, "lifestyle": {"title": "Life & Lifestyle", "label": "LIFE AT COEP / DEMO EDITORIAL", "paragraphs": ["The day at COEP does not end when the last lecture ends. A walk past the historic main building, conversations over chai and time spent with friends become part of the texture of student life.", "The Boat Club offers another view of the campus: one built around teamwork, water and the anticipation of Regatta. These traditions connect students beyond their departments.", "The Life & Lifestyle desk is a place for campus culture, friendships, everyday observations and the small rituals that make Pune feel like home."]}, "about": {"title": "Inside Abhiyanta", "label": "OUR STORY / PUBLICATION PROFILE", "paragraphs": ["Abhiyanta is the student magazine of COEP Technological University, Pune. Its official website describes a century-old tradition of bringing student ideas, art and creative expression together.", "The 110th edition is titled Pratyush, a theme of hope, rebirth and new beginnings. Earlier editions featured in the official archive include Rathin, Adhyant and Advay.", "This independent redesign is a proposal for a more interactive digital home for that tradition. The magazine’s official website remains the source for its published editions."]}};
const campusMedia = {"coep-campus.jpg": {"src": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/COEP_Main_building.JPG/960px-COEP_Main_building.JPG", "alt": "Historic COEP main building", "author": "Suchakra", "page": "https://commons.wikimedia.org/wiki/File:COEP_Main_building.JPG", "license": "3.0"}, "coep-hall.jpg": {"src": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/CoEP_Main_Hall_1.jpg/960px-CoEP_Main_Hall_1.jpg", "alt": "Restored COEP main hall", "author": "Vikrant More14", "page": "https://commons.wikimedia.org/wiki/File:CoEP_Main_Hall_1.jpg", "license": "3.0"}, "coep-boats.jpg": {"src": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Boats_at_the_CoEP_boat_club.jpg/960px-Boats_at_the_CoEP_boat_club.jpg", "alt": "Boats at the COEP Boat Club", "author": "DesiBoy101", "page": "https://commons.wikimedia.org/wiki/File:Boats_at_the_CoEP_boat_club.jpg", "license": "4.0"}};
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
  if (Object.hasOwn(stories,id) && ['featured','club-hub','lifestyle'].includes(id)) {
    const name=id==='featured'?'coep-campus.jpg':id==='club-hub'?'coep-boats.jpg':'coep-hall.jpg';
    const p=campusMedia[name]; const figure=document.createElement('figure');figure.className='campus-frame dialog-campus';figure.innerHTML=`<div class="campus-frame-art"><span class="photo-fallback">${p.alt}</span><img class="campus-photo" src="${p.src}" alt="${p.alt}" decoding="async" referrerpolicy="no-referrer"></div><figcaption>${p.alt} · <a href="${p.page}" target="_blank" rel="noopener">${p.author}</a> / CC BY-SA ${p.license}</figcaption>`;content.insertBefore(figure,$('.dialog-prose',content));watchCampus(figure.querySelector('img'));
  }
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
const spotlightCards = $$('.focus-item');
const spotlightSurfaces = spotlightCards;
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



// Reveal only when visible, and never hide content without observer support.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:.08});$$('[data-reveal]').forEach(el=>{el.classList.add('reveal');io.observe(el)})}

const world=$('#world'), roomData=[['THE THRESHOLD','After<br><i>Hours.</i>','Explore the stories, student voices and campus memories of Abhiyanta after the lectures end.','featured','Enter the story'],['THE VOICES','Unwritten<br><i>Words.</i>','Essays, poems and the thoughts we carry in our notebooks.','personal-pieces','Read personal pieces'],['THE CAMPUS','Shared<br><i>Ground.</i>','From the Boat Club to the technical and cultural teams, discover the people behind COEP’s campus life.','club-hub','Explore Club Hub'],['THE EVERYDAY','Small<br><i>Rituals.</i>','Walk through familiar corridors, chai breaks and the traditions that make COEP feel like home.','lifestyle','Read campus life'],['THE CURIOSITY','Think<br><i>Again.</i>','A small puzzle for a restless mind.','puzzle','Play crossword']];
function selectRoom(n){const r=roomData[n];world.dataset.room=n;$('#room-number').textContent=`0${n+1} / ${r[0]}`;$('#room-count').textContent=`0${n+1} / 05`;$('#room-title').innerHTML=r[1];$('#room-text').textContent=r[2];$('#room-action').innerHTML=`<button class="pill" data-open="${r[3]}">${r[4]} ↗</button>`;$$('[data-room-select]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.roomSelect===n)));const intro=$('.world-intro');intro.classList.remove('scene-change');requestAnimationFrame(()=>intro.classList.add('scene-change'));}
$$('[data-room-select]').forEach(b=>b.addEventListener('click',()=>selectRoom(+b.dataset.roomSelect)));
world.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!spotlightMedia.matches)return;const r=world.getBoundingClientRect();world.style.setProperty('--mx',`${(e.clientX-r.left)/r.width*100}%`);world.style.setProperty('--my',`${(e.clientY-r.top)/r.height*100}%`)});
let audio=null, voices=[],gain=null;const sound=$('#sound');function stopSound(){if(audio){voices.forEach(o=>{try{o.stop()}catch{}});audio.close().catch(()=>{});audio=null;voices=[]}sound.setAttribute('aria-pressed','false');sound.textContent='♫ Sound off'}sound.addEventListener('click',async()=>{if(audio){stopSound();return}const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){sound.textContent='Sound unavailable';return}try{audio=new Audio();await audio.resume();gain=audio.createGain();gain.gain.value=.025;gain.connect(audio.destination);[110,164.81,220].forEach((f,i)=>{let o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=f;g.gain.value=.25/(i+1);o.connect(g);g.connect(gain);o.start();voices.push(o)});sound.textContent='♫ Sound on';sound.setAttribute('aria-pressed','true')}catch{stopSound();sound.textContent='Sound unavailable'}});document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound()});window.addEventListener('pagehide',stopSound);
