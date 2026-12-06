// Canvas auto-sync: reads the Canvas calendar feed through a small relay and shows
// assignments, quizzes and events on Today and Schedule. The feed link is stored
// privately (this browser + your Firebase data), never in the site's public files.
(() => {
  const RELAY = 'https://canvas-relay.christian-haugen626.workers.dev';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const okUrl = u => /^https:\/\/westpoint\.instructure\.com\/feeds\/calendars\/[^?#]+\.ics$/.test(u);
  const LS = 'ch.canvas';
  let st = { url: '', done: {} };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
  let items = [], ref = null, last = null, busy = false;

  const css = document.createElement('style');
  css.textContent = `
.cv-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)}
.cv-row:first-child{border-top:0}
.cv-row .t{flex:1;min-width:0}
.cv-row .t a{color:var(--ink);text-decoration:none}
.cv-row .t a:hover{text-decoration:underline}
.cv-row .c{display:block;font-size:13px;color:var(--brown);font-weight:700}
.cv-row .when{color:var(--soft);font-size:14px;white-space:nowrap}
.cv-row.done .t a{text-decoration:line-through;color:var(--soft)}
.cv-st{font-size:13px;color:var(--soft);margin:8px 0 0}
.cv-form{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.cv-form input{flex:1 1 220px;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:10px 12px;font-size:16px;min-height:44px}
.cv-link{background:none;border:0;color:var(--soft);font-size:13px;cursor:pointer;padding:6px 0;text-decoration:underline}`;
  document.head.appendChild(css);

  // Today card
  const todayGrid = document.querySelector('#v-today .grid.g2');
  const tCard = document.createElement('div');
  tCard.className = 'card'; tCard.id = 'cvToday'; tCard.style.gridColumn = '1/-1';
  tCard.innerHTML = '<h2>From Canvas: next 7 days</h2><div id="cvTList"></div><div id="cvConnect"></div><p class="cv-st" id="cvTSt"></p>';
  todayGrid.parentNode.insertBefore(tCard, todayGrid);
  tCard.style.marginBottom = '16px';

  // Schedule card
  const schedCard = document.querySelector('#v-schedule .card');
  const sCard = document.createElement('div');
  sCard.className = 'card'; sCard.style.marginBottom = '16px';
  sCard.innerHTML = '<h2>From Canvas</h2><div id="cvSList"></div><p class="cv-st" id="cvSSt"></p><button class="cv-link" id="cvOff" hidden>Disconnect Canvas</button>';
  schedCard.parentNode.insertBefore(sCard, schedCard);

  function parse(txt) {
    const lines = txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/); let cur = null; const out = [];
    const un = v => v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
    for (const l of lines) {
      if (l === 'BEGIN:VEVENT') cur = {};
      else if (l === 'END:VEVENT') { if (cur && cur.t && cur.at) out.push(cur); cur = null; }
      else if (cur) {
        const i = l.indexOf(':'); if (i < 0) continue;
        const key = l.slice(0, i).split(';')[0], val = l.slice(i + 1);
        if (key === 'SUMMARY') cur.t = un(val).slice(0, 160);
        else if (key === 'UID') cur.id = val.trim();
        else if (key === 'URL') cur.u = val.trim();
        else if (key === 'DTSTART') {
          const m = val.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})\d{2}(Z)?)?/);
          if (m) {
            if (!m[4]) { cur.at = new Date(+m[1], m[2] - 1, +m[3]); cur.allDay = true; }
            else cur.at = m[6] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
          }
        }
      }
    }
    for (const o of out) {
      if (!o.id) o.id = o.t + '|' + o.at.getTime();
      const c = o.t.match(/\[([^\]]+)\]\s*$/); if (c) { o.c = c[1]; o.t = o.t.replace(/\s*\[[^\]]+\]\s*$/, ''); }
    }
    return out.sort((a, b) => a.at - b.at);
  }

  const when = o => {
    const d = o.at.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    return o.allDay ? d : d + ' · ' + o.at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };
  const row = o => `<div class="cv-row${st.done[o.id] ? ' done' : ''}"><input type="checkbox" class="chk" data-id="${esc(o.id)}" ${st.done[o.id] ? 'checked' : ''} aria-label="Done"><span class="t">${o.c ? `<span class="c">${esc(o.c)}</span>` : ''}${/^https:\/\//.test(o.u || '') ? `<a href="${esc(o.u)}" target="_blank" rel="noopener">${esc(o.t)}</a>` : `<a>${esc(o.t)}</a>`}</span><span class="when">${esc(when(o))}</span></div>`;

  function render() {
    const now = new Date(); const start = new Date(now); start.setHours(0, 0, 0, 0);
    const wk = new Date(start); wk.setDate(wk.getDate() + 8);
    const up = items.filter(o => o.at >= start);
    const week = up.filter(o => o.at < wk);
    if (!st.url) {
      $('cvTList').innerHTML = '';
      $('cvConnect').innerHTML = '<p style="margin:0;color:var(--soft)">Paste your Canvas Calendar Feed link once and your assignments will fill in by themselves.</p><form class="cv-form" id="cvForm"><input type="url" id="cvUrl" placeholder="https://westpoint.instructure.com/feeds/calendars/….ics" aria-label="Canvas calendar feed link"><button class="btn">Connect</button></form>';
      $('cvSList').innerHTML = '<p style="margin:0;color:var(--soft)">Not connected yet. Connect Canvas on the Today page.</p>';
      $('cvOff').hidden = true;
    } else {
      $('cvConnect').innerHTML = '';
      $('cvTList').innerHTML = week.length ? week.map(row).join('') : (last ? '<p style="margin:0;color:var(--soft)">Nothing due from Canvas in the next 7 days.</p>' : '');
      $('cvSList').innerHTML = up.length ? up.slice(0, 60).map(row).join('') : (last ? '<p style="margin:0;color:var(--soft)">No upcoming Canvas items.</p>' : '');
      $('cvOff').hidden = false;
      if (items.length) hideSamples();
    }
  }

  function status(t) { $('cvTSt').textContent = t; $('cvSSt').textContent = t; }

  function hideSamples() {
    const ds = [...document.querySelectorAll('#dueList li')];
    if (ds.length && ds.every(li => /\(sample\)/.test(li.textContent))) ds.forEach(li => li.style.display = 'none');
    const evS = $('evSample');
    if (evS && evS.style.display !== 'none') { $('evList').style.display = 'none'; evS.style.display = 'none'; }
  }

  async function refresh() {
    if (!st.url || busy) return;
    busy = true; status('Updating from Canvas…');
    try {
      const r = await fetch(RELAY + '?url=' + encodeURIComponent(st.url), { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      items = parse(await r.text());
      last = new Date();
      const live = new Set(items.map(o => o.id));
      for (const k of Object.keys(st.done)) if (!live.has(k)) delete st.done[k];
      status('Updated from Canvas at ' + last.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
    } catch (e) {
      status(last ? 'Could not refresh from Canvas; showing the last update.' : 'Could not reach Canvas right now. It will try again shortly.');
    }
    busy = false; render();
  }

  function keepLocal() { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} }
  let writing = false, again = false;
  function save() {
    keepLocal();
    if (!ref) return;
    if (writing) { again = true; return; }
    writing = true;
    ref.set({ url: st.url, done: st.done, at: Date.now() }).catch(() => {}).finally(() => { writing = false; if (again) { again = false; save(); } });
  }

  document.addEventListener('submit', e => {
    if (e.target.id !== 'cvForm') return;
    e.preventDefault();
    const u = $('cvUrl').value.trim();
    if (!okUrl(u)) { status('That doesn\'t look like a West Point Canvas calendar feed link (it should end in .ics).'); return; }
    st.url = u; save(); render(); refresh();
  });
  document.addEventListener('change', e => {
    const id = e.target.dataset && e.target.dataset.id;
    if (!id || !e.target.closest('.cv-row')) return;
    if (e.target.checked) st.done[id] = true; else delete st.done[id];
    save(); render();
  });
  $('cvOff').addEventListener('click', () => { st = { url: '', done: {} }; items = []; last = null; save(); status(''); render(); });

  if (window.firebase && firebase.apps && firebase.apps.length) {
    let unsub = null;
    firebase.auth().onAuthStateChanged(u => {
      if (unsub) { unsub(); unsub = null; } ref = null;
      if (!u) return;
      ref = firebase.firestore().collection('users').doc(u.uid).collection('state').doc('canvas');
      unsub = ref.onSnapshot(s => {
        if (s.exists) {
          const v = s.data() || {};
          const changed = (v.url || '') !== st.url;
          st.url = v.url || ''; st.done = v.done || {}; keepLocal();
          if (changed) { items = []; last = null; render(); refresh(); } else render();
        } else if (!s.metadata.fromCache && st.url) save();
      }, () => {});
    });
  }

  render(); refresh();
  setInterval(refresh, 30 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && last && Date.now() - last > 10 * 60 * 1000) refresh(); });
})();
