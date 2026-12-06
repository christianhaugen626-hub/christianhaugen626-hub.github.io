// Canvas auto-sync: reads the Canvas calendar feed through a small relay.
// Shows assignments, plus a separate Classes & drops section. Other Canvas
// calendar noise is hidden. The feed link is stored privately (this browser +
// your Firebase data), never in the site's public files.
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
.cv-c{font-size:13px;color:var(--brown);font-weight:700;margin-right:8px;white-space:nowrap}
.cv-row .when{color:var(--soft);font-size:14px;white-space:nowrap}
.cv-row.done .t a{text-decoration:line-through;color:var(--soft)}
.cv-st{font-size:13px;color:var(--soft);margin:8px 0 0}
.cv-form{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.cv-form input{flex:1 1 220px;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:10px 12px;font-size:16px;min-height:44px}
.cv-link{background:none;border:0;color:var(--soft);font-size:13px;cursor:pointer;padding:6px 0;text-decoration:underline}
.cv-day{padding:10px 0;border-top:1px solid var(--line)}
.cv-day:first-child{border-top:0;padding-top:0}
.cv-dh{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;font-weight:700;margin-bottom:6px}
.cv-dh small{font-weight:500;color:var(--soft);font-size:13px}
.cv-cl{display:grid;grid-template-columns:5.2em 4.5em minmax(0,1fr) auto;gap:10px;align-items:baseline;padding:3px 0;font-size:15px}
.cv-cl .tm{color:var(--soft);font-variant-numeric:tabular-nums;white-space:nowrap}
.cv-cl .co{font-weight:700}
.cv-cl .rm{color:var(--soft);overflow-wrap:anywhere}
.cv-cl.dropped .co,.cv-cl.dropped .rm,.cv-cl.dropped .tm{text-decoration:line-through;color:var(--soft)}
.cv-drop{font-size:12px;font-weight:700;color:var(--ok);background:var(--panel2);border-radius:999px;padding:2px 8px;white-space:nowrap}
.cv-empty{margin:0;color:var(--soft)}
.cv-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;margin-bottom:16px}
@media(max-width:760px){.cv-grid{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  // Today: assignments + classes side by side
  const todayGrid = document.querySelector('#v-today .grid.g2');
  const tWrap = document.createElement('div');
  tWrap.className = 'cv-grid';
  tWrap.innerHTML = '<div class="card"><h2>Assignments: next 7 days</h2><div id="cvTList"></div><div id="cvConnect"></div><p class="cv-st" id="cvTSt"></p></div><div class="card" id="cvTClassCard"><h2>Classes &amp; drops</h2><div id="cvTClasses"></div></div>';
  todayGrid.parentNode.insertBefore(tWrap, todayGrid);

  // Schedule: all assignments + two weeks of classes
  const schedCard = document.querySelector('#v-schedule .card');
  const sWrap = document.createElement('div');
  sWrap.className = 'cv-grid';
  sWrap.innerHTML = '<div class="card"><h2>Assignments</h2><div id="cvSList"></div><p class="cv-st" id="cvSSt"></p><button class="cv-link" id="cvOff" hidden>Disconnect Canvas</button></div><div class="card"><h2>Classes &amp; drops: next 2 weeks</h2><div id="cvSClasses"></div></div>';
  schedCard.parentNode.insertBefore(sWrap, schedCard);

  const short = s => (s.match(/^([A-Z]{2,3}\d{3}[A-Z]?)/) || [])[1] || s.split(' ')[0];
  function parse(txt) {
    const lines = txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/); let cur = null; const raw = [];
    const un = v => v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
    for (const l of lines) {
      if (l === 'BEGIN:VEVENT') cur = {};
      else if (l === 'END:VEVENT') { if (cur && cur.s && cur.at) raw.push(cur); cur = null; }
      else if (cur) {
        const i = l.indexOf(':'); if (i < 0) continue;
        const key = l.slice(0, i).split(';')[0], val = l.slice(i + 1);
        if (key === 'SUMMARY') cur.s = un(val);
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
    const out = [];
    for (const o of raw) {
      o.id = o.id || o.s + '|' + o.at.getTime();
      const br = o.s.match(/\[([^\]]+)\]\s*$/);
      const course = br ? short(br[1]) : '';
      let m;
      if (/event-assignment/.test(o.id)) {
        o.k = 'a'; o.c = course;
        o.t = o.s.replace(/\s*\[[^\]]+\]\s*$/, '').replace(/\s*\([A-Z]{2,3}\d{3}[^)]*\)/g, '').replace(/\s{2,}/g, ' ').trim().slice(0, 140);
      } else if ((m = o.s.match(/^([A-Z]{2,3}\d{3}[A-Z]?)\s*\|\s*([^|]+?)\s*\|\s*(.+)$/))) {
        o.k = 'c'; o.c = m[1]; o.sec = m[2]; o.room = m[3];
      } else if (/^DROP\b/i.test(o.s)) {
        o.k = 'd'; o.c = course;
      } else if (/\{\d{4}-\d\}\s*$/.test(o.s)) {
        o.k = 'n'; o.t = o.s.replace(/\s*\{\d{4}-\d\}\s*$/, '');
      } else continue;
      out.push(o);
    }
    return out.sort((a, b) => a.at - b.at);
  }

  const dkey = d => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  const tfmt = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const dfmt = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const when = o => o.allDay ? dfmt(o.at) : dfmt(o.at) + ' · ' + tfmt(o.at);
  const link = o => /^https:\/\//.test(o.u || '') ? `<a href="${esc(o.u)}" target="_blank" rel="noopener">${esc(o.t)}</a>` : `<a>${esc(o.t)}</a>`;
  const arow = o => `<div class="cv-row${st.done[o.id] ? ' done' : ''}"><input type="checkbox" class="chk" data-id="${esc(o.id)}" ${st.done[o.id] ? 'checked' : ''} aria-label="Done"><span class="t">${o.c ? `<span class="cv-c">${esc(o.c)}</span>` : ''}${link(o)}</span><span class="when">${esc(when(o))}</span></div>`;

  function days(from, n, maxDays) {
    const map = new Map();
    for (const o of items) {
      if (o.k === 'a' || o.at < from) continue;
      const k = dkey(o.at);
      if (!map.has(k)) map.set(k, { date: new Date(o.at.getFullYear(), o.at.getMonth(), o.at.getDate()), c: [], d: [], n: [] });
      map.get(k)[o.k].push(o);
    }
    const out = [...map.values()].filter(x => x.c.length || x.d.length).sort((a, b) => a.date - b.date);
    const end = new Date(from); end.setDate(end.getDate() + n);
    return out.filter(x => x.date < end).slice(0, maxDays || 99);
  }
  function dayHtml(x, today) {
    const dropped = new Set(x.d.map(o => o.c));
    const label = dkey(x.date) === dkey(today) ? 'Today' : dfmt(x.date);
    const note = x.n.map(o => o.t).join(' · ');
    const cls = x.c.sort((a, b) => a.at - b.at).map(o => `<div class="cv-cl${dropped.has(o.c) ? ' dropped' : ''}"><span class="tm">${esc(tfmt(o.at))}</span><span class="co">${esc(o.c)}</span><span class="rm">${esc(o.room)}</span>${dropped.has(o.c) ? '<span class="cv-drop">Dropped</span>' : '<span></span>'}</div>`).join('');
    const extra = [...dropped].filter(c => !x.c.some(o => o.c === c)).map(c => `<div class="cv-cl"><span class="tm"></span><span class="co">${esc(c)}</span><span class="rm"></span><span class="cv-drop">Dropped</span></div>`).join('');
    return `<div class="cv-day"><div class="cv-dh"><span>${esc(label)}</span>${note ? `<small>${esc(note)}</small>` : ''}</div>${cls}${extra}</div>`;
  }

  function render() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const wk = new Date(today); wk.setDate(wk.getDate() + 8);
    const asg = items.filter(o => o.k === 'a' && o.at >= today);
    const week = asg.filter(o => o.at < wk);
    if (!st.url) {
      $('cvTList').innerHTML = '';
      $('cvConnect').innerHTML = '<p class="cv-empty">Paste your Canvas Calendar Feed link once and your assignments will fill in by themselves.</p><form class="cv-form" id="cvForm"><input type="url" id="cvUrl" placeholder="https://westpoint.instructure.com/feeds/calendars/….ics" aria-label="Canvas calendar feed link"><button class="btn">Connect</button></form>';
      $('cvTClassCard').hidden = true;
      $('cvSList').innerHTML = '<p class="cv-empty">Not connected yet. Connect Canvas on the Today page.</p>';
      $('cvSClasses').innerHTML = '';
      $('cvOff').hidden = true;
      return;
    }
    $('cvConnect').innerHTML = '';
    $('cvTClassCard').hidden = false;
    $('cvOff').hidden = false;
    $('cvTList').innerHTML = week.length ? week.map(arow).join('') : (last ? '<p class="cv-empty">No assignments due in the next 7 days.</p>' : '');
    $('cvSList').innerHTML = asg.length ? asg.slice(0, 60).map(arow).join('') : (last ? '<p class="cv-empty">No upcoming assignments.</p>' : '');
    const tDays = days(today, 14, 2);
    $('cvTClasses').innerHTML = tDays.length ? tDays.map(x => dayHtml(x, today)).join('') : (last ? '<p class="cv-empty">No classes coming up.</p>' : '');
    const sDays = days(today, 14);
    $('cvSClasses').innerHTML = sDays.length ? sDays.map(x => dayHtml(x, today)).join('') : (last ? '<p class="cv-empty">No classes in the next 2 weeks.</p>' : '');
    if (items.length) hideSamples();
  }

  function status(t) { $('cvTSt').textContent = t; $('cvSSt').textContent = t; }

  function hideSamples() {
    const ds = [...document.querySelectorAll('#dueList li')];
    if (ds.length && ds.every(li => /\(sample\)/.test(li.textContent))) { const c = $('dueList').closest('.card'); if (c) c.style.display = 'none'; }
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
      status('Updated from Canvas at ' + tfmt(last));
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
