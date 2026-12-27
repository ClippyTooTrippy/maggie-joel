(() => {
const today = () => new Date().toLocaleDateString('en-CA');
let S = { days: {}, notes: {}, ans: {} }, me = store('who') || 'Joel', synced = null, pushed = 0;
try { S = JSON.parse(store('shared')) || S; } catch {}
const other = () => me === 'Joel' ? 'Maggie' : 'Joel';
const topic = who => 'mj-' + $('code').value.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + who.toLowerCase();
const Q = ['Favourite memory of us?', 'When did you know you liked me?', 'Where should we go one day?', 'What song reminds you of me?', 'What do you miss most right now?', 'Best thing I cooked or ordered for you?', 'What should our next date be?', 'One thing you love about me?', 'What made you smile today?', 'Dream home: where?'];
const W = ['Truth: your first thought about me?', 'Dare: send your silliest face', 'Truth: what do you secretly love that I do?', 'Dare: draw me in 30 seconds', 'Truth: most embarrassing moment?', 'Dare: say something sweet on a call', 'Truth: what are you wishing for?', 'Dare: send a photo of your view'];
const save = () => { store('shared', JSON.stringify(S)); render(); };
const share = () => { save(); send({ type: 'sync', s: S }); };
function streak() {
  let d = new Date(), n = 0; const has = () => S.days[d.toLocaleDateString('en-CA')];
  if (!has()) d.setDate(d.getDate() - 1);
  while (has()) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function render() {
  $('who').value = me;
  $('streak').textContent = '🔥 ' + streak() + ' day kiss streak';
  const q = Q[Math.floor(Date.parse(today()) / 864e5) % Q.length], a = S.ans[today()] || {};
  $('q').textContent = q;
  $('answers').textContent = !a[me] ? 'Answer to see theirs.' : 'You: ' + a[me] + '\n' + other() + ': ' + (a[other()] || 'not answered yet');
  $('notes').replaceChildren(...Object.values(S.notes).sort((x, y) => x.open.localeCompare(y.open)).map(n => {
    const p = document.createElement('p');
    p.textContent = n.from === me || n.open <= today() ? '💌 ' + n.from + ': ' + n.text + (n.open > today() ? ' (locked for them until ' + n.open + ')' : '') : '🔒 From ' + n.from + ', opens ' + n.open;
    return p;
  }));
  $('topic').textContent = topic(me);
}
function kissed() { if (!S.days[today()]) { S.days[today()] = 1; share(); } }
function spun(t) { $('dare').textContent = '🎡 …'; setTimeout(() => { $('dare').textContent = t; vibe(200); }, 1200); }
const old = window.extra;
window.extra = m => {
  old(m);
  if (synced !== conn) { synced = conn; send({ type: 'sync', s: S }); }
  if (m.type === 'kiss') kissed();
  if (m.type === 'spin') spun(m.t);
  if (m.type === 'sync') {
    Object.assign(S.days, m.s.days); Object.assign(S.notes, m.s.notes);
    for (const d in m.s.ans) S.ans[d] = { ...S.ans[d], [other()]: m.s.ans[d][other()] || S.ans[d]?.[other()] };
    save();
  }
};
function push(text) {
  if (conn?.open || !$('code').value || Date.now() - pushed < 30000) return;
  pushed = Date.now();
  fetch('https://ntfy.sh/' + topic(other()), { method: 'POST', body: text }).catch(() => {});
}
$('pad').addEventListener('pointerup', () => { if (conn?.open) kissed(); else push(me + ' sent you a kiss 💋'); });
$('beat').addEventListener('click', () => push(me + ' is thinking of you 💓'));
document.querySelectorAll('[data-b]').forEach(b => b.addEventListener('click', () => push(me + ': ' + b.textContent)));
$('who').onchange = () => { me = $('who').value; store('who', me); render(); };
$('reply').onclick = () => { const v = $('answer').value.trim(); if (!v) return; S.ans[today()] = { ...S.ans[today()], [me]: v }; $('answer').value = ''; share(); };
$('leave').onclick = () => { const v = $('note2').value.trim(); if (!v) return; S.notes[Date.now() + me] = { from: me, text: v, open: $('opens').value || today() }; $('note2').value = ''; share(); };
$('spin').onclick = () => { const t = W[Math.random() * W.length | 0]; spun(t); send({ type: 'spin', t }); };
$('savedraw').onclick = () => {
  const c = document.createElement('canvas'), x = c.getContext('2d'), src = $('canvas');
  c.width = src.width; c.height = src.height; x.fillStyle = '#ffe3ec'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0);
  keep(c.toDataURL('image/jpeg', .7)); $('savedraw').textContent = 'Saved to album';
  setTimeout(() => $('savedraw').textContent = 'Save', 1500);
};
document.querySelector('[data-t=more]').addEventListener('click', render);
render();
})();
