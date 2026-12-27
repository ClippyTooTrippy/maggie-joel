(() => {
let B = { entries: {}, ideas: {} }, synced = null, photo = '';
try { B = JSON.parse(store('book')) || B; } catch {}
const save = () => { try { localStorage.setItem('book', JSON.stringify(B)); } catch { $('full').textContent = 'Storage is full. Delete some memories to save more.'; } render(); };
const merge = b => { for (const k of ['entries', 'ideas']) for (const id in b[k]) if (B[k][id] !== 0) B[k][id] = b[k][id]; save(); };
const change = (k, id, v) => { const b = { entries: {}, ideas: {} }; b[k][id] = v; merge(b); send({ type: 'book', b }); };
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
const cross = (k, id) => { const x = el('a', ' ✕'); let armed; x.onclick = () => { if (armed) return change(k, id, 0); armed = true; x.textContent = ' Tap again to delete'; }; return x; };
function render() {
  $('ideas').replaceChildren(...Object.entries(B.ideas).filter(x => x[1]).map(([id, t]) => { const p = el('p', t); p.append(cross('ideas', id)); return p; }));
  $('pages').replaceChildren(...Object.entries(B.entries).filter(x => x[1]).sort((a, b) => b[1].date.localeCompare(a[1].date)).map(([id, m]) => {
    const card = el('div'); card.className = 'card page';
    if (m.photo?.startsWith('data:image/jpeg')) { const i = el('img'); i.src = m.photo; i.onclick = () => view(m.photo); card.append(i); }
    const h = el('h4', m.title + ' · ' + m.date); h.append(cross('entries', id)); card.append(h, el('p', m.note));
    return card;
  }));
}
$('addidea').onclick = () => { const v = $('idea').value.trim(); if (!v) return; $('idea').value = ''; change('ideas', 'i' + Date.now(), v); };
$('pick').onclick = () => {
  const all = Object.values(B.ideas).filter(Boolean);
  $('picked').textContent = all.length ? '💞 ' + all[Math.random() * all.length | 0] : 'Add an idea first';
};
$('mphoto').onchange = () => {
  const f = $('mphoto').files[0]; if (!f) return;
  const i = new Image();
  i.onload = () => {
    const k = Math.min(1, 600 / Math.max(i.width, i.height)), c = document.createElement('canvas');
    c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    photo = c.toDataURL('image/jpeg', .6); $('plabel').textContent = '📷 Photo added'; URL.revokeObjectURL(i.src);
  };
  i.src = URL.createObjectURL(f);
};
$('addpage').onclick = () => {
  const title = $('mtitle').value.trim(); if (!title) return $('mtitle').focus();
  change('entries', 'm' + Date.now(), { title, date: $('mdate').value || new Date().toLocaleDateString('en-CA'), note: $('mnote').value.trim(), photo });
  photo = ''; $('mtitle').value = $('mnote').value = $('mphoto').value = ''; $('plabel').textContent = '📷 Add a photo';
};
const old = window.extra;
window.extra = m => {
  old(m);
  if (synced !== conn) { synced = conn; send({ type: 'book', b: B }); }
  if (m.type === 'book') merge(m.b);
};
render();
})();
