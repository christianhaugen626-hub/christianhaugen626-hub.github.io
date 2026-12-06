// Español boricua: Puerto Rico–themed Spanish page (music, film, books,
// vocabulary flashcards, culture). Progress saves in this browser and, when
// signed in, privately to your Firebase data.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = 'ch.es';
  let st = { done: {}, known: {} };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
  let ref = null, writing = false, again = false;
  const keep = () => { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} };
  function save() {
    keep(); if (!ref) return;
    if (writing) { again = true; return; }
    writing = true;
    ref.set({ done: st.done, known: st.known, at: Date.now() }).catch(() => {}).finally(() => { writing = false; if (again) { again = false; save(); } });
  }

  const spot = q => 'https://open.spotify.com/search/' + encodeURIComponent(q);
  const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
  const gb = q => 'https://www.google.com/search?tbm=bks&q=' + encodeURIComponent(q);
  const gs = q => 'https://www.google.com/search?q=' + encodeURIComponent(q);

  const MUSIC = [
    ['m1', 'Bad Bunny', 'DeBÍ TiRAR MáS FOToS (2025)', 'A love letter to Puerto Rico: plena, salsa and jíbaro sounds mixed with reggaetón. Start with "Baile Inolvidable" and "Lo Que Le Pasó a Hawaii."', 'Reggaetón + plena + salsa'],
    ['m2', 'Héctor Lavoe', '"El Cantante" and "Periódico de Ayer"', 'The voice of salsa from Ponce. Clear, storytelling lyrics, good for listening practice.', 'Salsa'],
    ['m3', 'Willie Colón & Héctor Lavoe', 'Asalto Navideño (1971)', 'The classic Puerto Rican Christmas salsa album. Perfect for December parrandas.', 'Christmas'],
    ['m4', 'El Gran Combo de Puerto Rico', '"Un Verano en Nueva York" and "La Fiesta de Pilito"', 'La Universidad de la Salsa. "La Fiesta de Pilito" is a Christmas staple on the island.', 'Salsa'],
    ['m5', 'Calle 13', '"Latinoamérica"', 'Residente\'s lyrics are poetic and full of vocabulary. Read along with the lyrics.', 'Urbano / alternative'],
    ['m6', 'Rafael Hernández', '"Lamento Borincano"', 'A 1929 classic about a jíbaro farmer\'s struggle. Slow and easy to follow.', 'Bolero / classic'],
    ['m7', 'Noel Estrada', '"En Mi Viejo San Juan"', 'The unofficial anthem of the diaspora: missing the island from far away.', 'Classic'],
    ['m8', 'Ismael Rivera', '"El Nazareno"', 'El Sonero Mayor. Fast, rhythmic Spanish to train your ear.', 'Salsa / plena'],
    ['m9', 'Gilberto Santa Rosa', '"Conciencia"', 'El Caballero de la Salsa. Romantic salsa with very clear diction.', 'Salsa romántica'],
    ['m10', 'Los Hermanos Cepeda', 'Bomba recordings', 'Bomba comes from Afro–Puerto Rican tradition in Loíza and Santurce. Listen for the drum and dancer "conversation."', 'Bomba'],
    ['m11', 'Plena Libre', 'Any album', 'Modern plena, the "sung newspaper" of Puerto Rico, played on panderetas.', 'Plena'],
    ['m12', 'Daddy Yankee / Ivy Queen / Tego Calderón', '"Gasolina," "Quiero Bailar," "Pa\' Que Retozen"', 'Where reggaetón went global. Heavy on Puerto Rican slang.', 'Reggaetón classics']
  ];
  const WATCH = [
    ['w1', 'Lo que le pasó a Santiago (1989)', 'Jacobo Morales', 'The first Puerto Rican film nominated for the Oscar for Best Foreign Language Film. A retired accountant\'s quiet mystery.', 'Film'],
    ['w2', 'La Gran Fiesta (1985)', 'Marcos Zurinaga', 'The last party at the San Juan Casino in 1942, as the island\'s politics shift. Great period Spanish.', 'Film'],
    ['w3', 'Linda Sara (1994)', 'Jacobo Morales', 'A Jacobo Morales comedy-drama about an old, proud San Juan family.', 'Film'],
    ['w4', 'Maldeamores (2007)', 'Carlitos Ruiz & Mariem Pérez', 'Three funny, sad love stories set in Puerto Rico. Natural, everyday island Spanish.', 'Film'],
    ['w5', 'Ladrones y mentirosos (2006)', 'Ricardo Méndez Matta', 'A crime drama about drug trafficking through Puerto Rico. Fast street Spanish.', 'Film'],
    ['w6', 'El Cantante (2006)', 'Leon Ichaso', 'Marc Anthony as Héctor Lavoe. Mostly English with Spanish, so a gentle start.', 'Film'],
    ['w7', 'Raymond y sus amigos', 'Raymond Arrieta', 'Long-running Puerto Rican comedy and variety TV. Clips on YouTube are great for slang.', 'TV'],
    ['w8', 'Bad Bunny: Tiny Desk and interviews', 'YouTube', 'Hear how he actually talks: fast, relaxed Puerto Rican Spanish. Turn on Spanish subtitles.', 'Video'],
    ['w9', 'Radio Ambulante', 'Podcast (NPR)', 'Long-form stories in Spanish from all over Latin America, with transcripts. Search for its Puerto Rico episodes.', 'Podcast']
  ];
  const READ = [
    ['r1', 'Cuando era puertorriqueña', 'Esmeralda Santiago', 'Memoir of growing up in rural Puerto Rico and moving to New York. Very readable at B1. (Spanish edition of When I Was Puerto Rican.)', 'Easier'],
    ['r2', 'Felices días, tío Sergio', 'Magali García Ramis', 'A girl growing up in 1950s San Juan, and the uncle who changes how she sees the world.', 'Medium'],
    ['r3', 'Spiks', 'Pedro Juan Soto', 'Short stories about Puerto Ricans in New York. Short chapters, good to read one at a time.', 'Medium'],
    ['r4', 'La carreta', 'René Marqués', 'A classic play: a jíbaro family moves from the countryside to San Juan and then New York. Dialogue is great for speaking practice.', 'Medium'],
    ['r5', 'Poemas de Julia de Burgos', 'Julia de Burgos', 'Puerto Rico\'s great poet. Start with "Río Grande de Loíza."', 'Medium'],
    ['r6', 'La guaracha del Macho Camacho', 'Luis Rafael Sánchez', 'A wild, musical novel set in a San Juan traffic jam. Challenging, but pure Puerto Rican voice.', 'Harder'],
    ['r7', 'Insularismo', 'Antonio S. Pedreira', 'The famous 1934 essay on Puerto Rican identity. Good for your philosophy side; argue with it.', 'Harder']
  ];
  const VOCAB = [
    ['¡Wepa!', 'Yay! / Let\'s go! (excitement)', '¡Wepa! Ganamos el juego.', 'slang'],
    ['Janguear', 'to hang out', 'Vamos a janguear en el Viejo San Juan.', 'slang'],
    ['Chavos', 'money', 'No tengo chavos para salir hoy.', 'slang'],
    ['Bregar', 'to deal with, handle', 'Déjame bregar con eso mañana.', 'slang'],
    ['Corillo', 'your crew, group of friends', 'Salí con el corillo anoche.', 'slang'],
    ['Acho', 'man, dude (from "muchacho")', 'Acho, ¿qué tú haces?', 'slang'],
    ['¿Qué es la que hay?', 'What\'s up?', '¿Qué es la que hay, mano?', 'slang'],
    ['Mano / Manín', 'bro (from "hermano")', 'Gracias, mano.', 'slang'],
    ['Brutal', 'awesome', 'El concierto estuvo brutal.', 'slang'],
    ['Nítido', 'great, cool', 'Todo nítido, gracias.', 'slang'],
    ['Al garete', 'out of control, adrift', 'La fiesta se fue al garete.', 'slang'],
    ['Revolú', 'mess, chaos', '¡Qué revolú hay en este cuarto!', 'slang'],
    ['Pichear', 'to ignore someone', 'Me picheó el mensaje.', 'slang'],
    ['Fiebrú', 'super fan, obsessed', 'Es fiebrú de los carros.', 'slang'],
    ['Embuste', 'a lie; "¡Embuste!" = "No way!"', '¿Te ganaste la lotería? ¡Embuste!', 'slang'],
    ['Chavienda', 'an annoyance, a pain', 'Esa fila es una chavienda.', 'slang'],
    ['Coger lucha', 'to stress, worry too much', 'No cojas lucha con eso.', 'slang'],
    ['Pon', 'a ride (in a car)', '¿Me das pon al aeropuerto?', 'everyday'],
    ['Guagua', 'bus', 'Cogí la guagua para Río Piedras.', 'everyday'],
    ['Zafacón', 'trash can', 'Bota eso en el zafacón.', 'everyday'],
    ['China', 'orange (the fruit)', 'Un jugo de china, por favor.', 'everyday'],
    ['Mahones', 'jeans', 'Me puse los mahones nuevos.', 'everyday'],
    ['Chiringa', 'kite', 'Volamos chiringas en El Morro.', 'everyday'],
    ['Parquear', 'to park', 'No hay dónde parquear.', 'everyday'],
    ['Boricua', 'Puerto Rican (from Borikén, the Taíno name)', 'Soy boricua de corazón.', 'everyday'],
    ['Jíbaro', 'country person from the mountains; a cultural symbol', 'Mi abuelo era jíbaro de Utuado.', 'everyday'],
    ['Mofongo', 'mashed fried plantains with garlic and pork cracklings', 'Pedí mofongo con camarones.', 'food'],
    ['Arroz con gandules', 'rice with pigeon peas, the holiday rice', 'En Navidad siempre hay arroz con gandules.', 'food'],
    ['Pernil', 'slow-roasted pork shoulder', 'El pernil quedó jugosito.', 'food'],
    ['Pasteles', 'masa of plantain and root vegetables, filled and wrapped in banana leaf', 'Hicimos pasteles para Nochebuena.', 'food'],
    ['Coquito', 'coconut eggnog, a Christmas drink', '¿Quién trajo el coquito?', 'food'],
    ['Alcapurria', 'fried fritter of green banana and yautía, stuffed with meat', 'Paramos en Piñones por alcapurrias.', 'food'],
    ['Tostones', 'twice-fried plantain slices', 'Tostones con mayoketchup.', 'food'],
    ['Bacalaítos', 'thin, crispy salt cod fritters', 'Los bacalaítos de la playa son los mejores.', 'food'],
    ['Pique', 'Puerto Rican hot sauce (vinegar and peppers)', 'Échale pique a eso.', 'food'],
    ['Parranda', 'Christmas caroling party that shows up at your door at night', 'Llegó la parranda a las dos de la mañana.', 'culture'],
    ['Asalto', 'surprise parranda at a friend\'s house', 'Vamos de asalto a casa de Titi.', 'culture'],
    ['Aguinaldo', 'traditional Christmas song', 'Cantamos aguinaldos con cuatro y güiro.', 'culture'],
    ['Cuatro', 'Puerto Rico\'s national guitar, 10 strings in 5 pairs', 'Mi tío toca el cuatro.', 'culture'],
    ['Güiro', 'gourd scraper used in music', 'Toca el güiro en la parranda.', 'culture'],
    ['Coquí', 'tiny frog whose "co-quí" song is the sound of the island at night', 'Me dormí escuchando los coquíes.', 'culture'],
    ['Titi', 'auntie', 'Titi Carmen hizo el arroz.', 'culture']
  ];
  const LEARN = [
    ['How Puerto Ricans pronounce it', [
      '<b>S at the end of a syllable softens or disappears:</b> "los muchachos" sounds like "loh muchachoh."',
      '<b>R before a consonant or at the end of a word often becomes L:</b> "Puerto Rico" → "Puelto Rico," "comer" → "comel."',
      '<b>-ado drops the d:</b> "cansado" → "cansao," "pescado" → "pescao."',
      '<b>Some speakers say "rr" in the back of the throat,</b> close to a Spanish j: "carro" can sound like "cajo."',
      '<b>Questions keep the subject before the verb:</b> "¿Qué tú quieres?" instead of "¿Qué quieres tú?"',
      '<b>"Pa\'" is everywhere:</b> "pa\'l colmado," "pa\' la playa," "pa\' que tú veas."'
    ]],
    ['Key history in five dates', [
      '<b>Before 1493:</b> the Taíno called the island Borikén, the root of "boricua."',
      '<b>1493:</b> Columbus arrives; nearly 400 years of Spanish rule follow.',
      '<b>1898:</b> after the Spanish-American War, Spain cedes Puerto Rico to the United States.',
      '<b>1917:</b> the Jones–Shafter Act makes Puerto Ricans U.S. citizens.',
      '<b>1952:</b> Puerto Rico becomes a commonwealth, the "Estado Libre Asociado." Its political status is still debated today.'
    ]],
    ['Places to know', [
      '<b>Viejo San Juan:</b> colonial city with El Morro and La Fortaleza.',
      '<b>El Yunque:</b> the only tropical rainforest in the U.S. National Forest System.',
      '<b>Loíza:</b> heart of Afro–Puerto Rican culture and bomba.',
      '<b>Ponce:</b> "La Perla del Sur," home of Héctor Lavoe.',
      '<b>Vieques and La Parguera:</b> bioluminescent bays that glow at night.',
      '<b>Utuado and the central mountains:</b> jíbaro country, coffee farms.'
    ]],
    ['Ways to practice this week', [
      'Text family or friends only in Spanish for a day. Use one new word from the deck.',
      'Listen to one song from Escuchar three times: first just listen, then read the lyrics, then sing along.',
      'Watch 10 minutes of a Puerto Rican interview with Spanish subtitles and write down 5 new words.',
      'Learn one family recipe and the Spanish words that go with it.',
      'Read one chapter of a book from Leer and summarize it out loud in Spanish in one minute.'
    ]]
  ];
  // month (0-11), day, name, note
  const DATES = [
    [11, 24, 'Nochebuena', 'Christmas Eve feast: pernil, arroz con gandules, pasteles.'],
    [11, 28, 'Día de los Inocentes', 'Puerto Rico\'s April Fools\' Day, with pranks and festivals like the one in Hatillo.'],
    [0, 6, 'Día de Reyes', 'Three Kings Day. Kids leave grass in shoeboxes for the Kings\' camels.'],
    [0, 7, 'Octavitas', 'Eight more days of celebration after Reyes.'],
    [0, 15, 'Fiestas de la Calle San Sebastián', 'Huge street festival in Viejo San Juan, held in mid-January. Check the exact dates each year.'],
    [2, 22, 'Día de la Abolición de la Esclavitud', 'Marks the abolition of slavery in Puerto Rico in 1873.'],
    [6, 25, 'Día de la Constitución', 'Constitution of the Estado Libre Asociado, 1952.'],
    [10, 19, 'Día del Descubrimiento de Puerto Rico', 'Marks Columbus\'s arrival in 1493.']
  ];

  // ---- styles ----
  const css = document.createElement('style');
  css.textContent = `
.es-hero{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;margin-bottom:16px}
.es-word{background:linear-gradient(135deg,#0b3d91 0%,#0b3d91 62%,#c8102e 62%);color:#fff;border:0}
.es-word .w{font-size:clamp(36px,5vw,52px);font-weight:800;line-height:1.05;margin:4px 0 6px}
.es-word .m{font-size:17px;opacity:.95;margin:0}
.es-word .ex{font-size:16px;margin:12px 0 0;opacity:.9;font-style:italic}
.es-word small{opacity:.85}
.es-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 16px}
.es-tabs button{background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:9px 16px;font-weight:600;cursor:pointer;min-height:40px}
.es-tabs button.on{background:var(--mag);color:#1a0010;border-color:var(--mag)}
.es-pane{display:none}.es-pane.on{display:block}
.es-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.es-item{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:start}
.es-item h3{margin:0 0 2px}
.es-item .by{color:var(--brown);font-weight:700;font-size:14px}
.es-item p{margin:6px 0 8px;color:var(--soft);font-size:15px}
.es-item .tag{display:inline-block;margin-right:8px}
.es-item a{font-size:14px;font-weight:600;margin-right:12px}
.es-item.done h3{text-decoration:line-through;color:var(--soft)}
.es-prog{color:var(--soft);font-size:14px;margin:0 0 12px}
.es-deck{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}
.es-card{min-height:230px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;cursor:pointer;user-select:none;border:2px solid var(--line)}
.es-card .front{font-size:clamp(30px,4vw,44px);font-weight:800}
.es-card .back{font-size:18px}
.es-card .ex{color:var(--soft);font-style:italic;margin-top:10px}
.es-card .hint{color:var(--soft);font-size:13px;margin-top:14px}
.es-cats{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.es-cats button{background:var(--panel2);border:0;border-radius:8px;padding:8px 12px;cursor:pointer;min-height:38px}
.es-cats button.on{outline:2px solid var(--mag)}
.es-wl{list-style:none;margin:0;padding:0;max-height:340px;overflow:auto}
.es-wl li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid var(--line);font-size:15px}
.es-wl li:first-child{border-top:0}
.es-wl li span:last-child{color:var(--soft);text-align:right}
.es-wl li.k span:first-child{color:var(--ok)}
.es-learn{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.es-learn ul{margin:0;padding-left:18px}.es-learn li{margin:6px 0;font-size:15px}
.es-dates .d{display:flex;gap:14px;padding:8px 0;border-top:1px solid var(--line)}
.es-dates .d:first-child{border-top:0}
.es-dates .when{font-weight:800;min-width:4.6em;white-space:nowrap}
.es-dates p{margin:2px 0 0;color:var(--soft);font-size:14px}
@media(max-width:760px){.es-hero,.es-list,.es-deck,.es-learn{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  // ---- nav link + view ----
  const nav = $('nav');
  const aboutGrp = [...nav.querySelectorAll('.grp')].find(g => g.textContent === 'Me');
  const grp = document.createElement('div'); grp.className = 'grp'; grp.textContent = 'Español';
  const a = document.createElement('a'); a.href = '#espanol'; a.dataset.v = 'espanol';
  a.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h14v12H3z M3 8h14 M3 12h14"/><path d="M3 4l5 6-5 6" fill="currentColor" stroke="none" opacity=".7"/></svg>Español';
  nav.insertBefore(grp, aboutGrp); nav.insertBefore(a, aboutGrp);

  const sec = document.createElement('section');
  sec.className = 'view'; sec.id = 'v-espanol';
  sec.innerHTML = `
  <div class="vh"><div><h1>Español boricua</h1><p>Music, film, books and words from Puerto Rico. Check things off as you go.</p></div></div>
  <div class="es-hero">
    <div class="card es-word"><small>Palabra del día</small><div class="w" id="esW"></div><p class="m" id="esM"></p><p class="ex" id="esX"></p></div>
    <div class="card es-dates"><h2>Coming up in Puerto Rico</h2><div id="esDates"></div></div>
  </div>
  <div class="es-tabs" role="tablist" id="esTabs"></div>
  <div id="esPanes"></div>`;
  document.querySelector('main.main').appendChild(sec);

  // ---- word of the day ----
  const doy = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  const wd = VOCAB[(doy * 7) % VOCAB.length];
  $('esW').textContent = wd[0]; $('esM').textContent = wd[1]; $('esX').textContent = wd[2];

  // ---- upcoming dates ----
  (() => {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const up = DATES.map(([m, d, n, note]) => { let dt = new Date(t.getFullYear(), m, d); if (dt < t) dt = new Date(t.getFullYear() + 1, m, d); return { dt, n, note }; }).sort((x, y) => x.dt - y.dt).slice(0, 4);
    $('esDates').innerHTML = up.map(o => { const days = Math.round((o.dt - t) / 864e5); return `<div class="d"><span class="when">${o.dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span><div><b>${esc(o.n)}</b> <span style="color:var(--soft);font-size:13px">${days === 0 ? 'today' : 'in ' + days + ' days'}</span><p>${esc(o.note)}</p></div></div>`; }).join('');
  })();

  // ---- tabs ----
  const TABS = [['escuchar', 'Escuchar'], ['ver', 'Ver'], ['leer', 'Leer'], ['vocab', 'Vocabulario'], ['aprender', 'Aprender']];
  $('esTabs').innerHTML = TABS.map(([k, n], i) => `<button role="tab" data-t="${k}" class="${i === 0 ? 'on' : ''}">${n}</button>`).join('');
  $('esPanes').innerHTML = TABS.map(([k], i) => `<div class="es-pane${i === 0 ? ' on' : ''}" id="esP-${k}"></div>`).join('');
  $('esTabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('#esTabs button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.es-pane').forEach(p => p.classList.toggle('on', p.id === 'esP-' + b.dataset.t));
  });

  function list(pane, data, label, links) {
    const n = data.filter(d => st.done[d[0]]).length;
    $('esP-' + pane).innerHTML = `<p class="es-prog">${n} of ${data.length} ${label}</p><div class="es-list">${data.map(d => `<div class="card es-item${st.done[d[0]] ? ' done' : ''}"><input type="checkbox" class="chk es-chk" data-id="${d[0]}" ${st.done[d[0]] ? 'checked' : ''} aria-label="Mark done"><div><h3>${esc(d[1])}</h3><span class="by">${esc(d[2])}</span><p>${esc(d[3])}</p><span class="tag">${esc(d[4])}</span>${links(d)}</div></div>`).join('')}</div>`;
  }
  function renderLists() {
    list('escuchar', MUSIC, 'listened to', d => `<a href="${spot(d[1] + ' ' + d[2].replace(/["()]/g, ''))}" target="_blank" rel="noopener">Spotify</a><a href="${yt(d[1] + ' ' + d[2].replace(/["()]/g, ''))}" target="_blank" rel="noopener">YouTube</a>`);
    list('ver', WATCH, 'watched', d => `<a href="${yt(d[1] + ' ' + d[2])}" target="_blank" rel="noopener">Find clips</a><a href="${gs(d[1] + ' ' + d[2] + ' dónde ver')}" target="_blank" rel="noopener">Where to watch</a>`);
    list('leer', READ, 'read', d => `<a href="${gb(d[1] + ' ' + d[2])}" target="_blank" rel="noopener">Find the book</a>`);
  }

  // ---- vocab deck ----
  let cat = 'all', idx = 0, flipped = false;
  const CATS = [['all', 'All'], ['slang', 'Slang'], ['everyday', 'Everyday'], ['food', 'Food'], ['culture', 'Culture'], ['review', 'Still learning']];
  const pool = () => VOCAB.filter(v => cat === 'all' ? true : cat === 'review' ? !st.known[v[0]] : v[3] === cat);
  function renderVocab() {
    const p = pool(); if (idx >= p.length) idx = 0;
    const known = VOCAB.filter(v => st.known[v[0]]).length;
    const v = p[idx];
    $('esP-vocab').innerHTML = `<p class="es-prog">${known} of ${VOCAB.length} words learned</p>
    <div class="es-cats">${CATS.map(([k, n]) => `<button data-c="${k}" class="${k === cat ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="es-deck">
      <div>
        ${v ? `<div class="card es-card" id="esCard" tabindex="0" role="button" aria-label="Flip card">${flipped ? `<div class="back">${esc(v[1])}</div><div class="ex">${esc(v[2])}</div>` : `<div class="front">${esc(v[0])}</div><div class="hint">Tap to see the meaning</div>`}</div>
        <div class="add" style="justify-content:center"><button class="btn ghost" id="esPrev">Back</button><button class="btn ghost" id="esAgain">Repasar</button><button class="btn" id="esKnow">Ya la sé</button></div>
        <p class="es-prog" style="text-align:center;margin-top:8px">Card ${idx + 1} of ${p.length}</p>` : '<div class="card"><p class="cv-empty" style="margin:0">¡Wepa! You know every word in this set.</p></div>'}
      </div>
      <div class="card"><h2>All words</h2><ul class="es-wl">${VOCAB.filter(x => cat === 'all' || cat === 'review' || x[3] === cat).map(x => `<li class="${st.known[x[0]] ? 'k' : ''}"><span>${st.known[x[0]] ? '✓ ' : ''}${esc(x[0])}</span><span>${esc(x[1])}</span></li>`).join('')}</ul></div>
    </div>`;
  }
  $('esPanes').addEventListener('click', e => {
    const c = e.target.closest('[data-c]'); if (c) { cat = c.dataset.c; idx = 0; flipped = false; renderVocab(); return; }
    if (e.target.closest('#esCard')) { flipped = !flipped; renderVocab(); return; }
    const p = pool(), v = p[idx];
    if (e.target.id === 'esKnow' && v) { st.known[v[0]] = true; save(); flipped = false; if (cat !== 'review') idx = (idx + 1) % p.length; renderVocab(); }
    else if (e.target.id === 'esAgain' && v) { delete st.known[v[0]]; save(); flipped = false; idx = (idx + 1) % Math.max(1, pool().length); renderVocab(); }
    else if (e.target.id === 'esPrev') { flipped = false; idx = (idx - 1 + p.length) % Math.max(1, p.length); renderVocab(); }
  });
  $('esPanes').addEventListener('keydown', e => { if (e.target.id === 'esCard' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flipped = !flipped; renderVocab(); } });
  $('esPanes').addEventListener('change', e => {
    if (!e.target.classList.contains('es-chk')) return;
    if (e.target.checked) st.done[e.target.dataset.id] = true; else delete st.done[e.target.dataset.id];
    save(); renderLists();
  });

  // ---- learn ----
  $('esP-aprender').innerHTML = `<div class="es-learn">${LEARN.map(([h, items]) => `<div class="card"><h2>${esc(h)}</h2><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>`;

  const renderAll = () => { renderLists(); renderVocab(); };
  renderAll();

  // ---- sync ----
  if (window.firebase && firebase.apps && firebase.apps.length) {
    let unsub = null;
    firebase.auth().onAuthStateChanged(u => {
      if (unsub) { unsub(); unsub = null; } ref = null;
      if (!u) return;
      ref = firebase.firestore().collection('users').doc(u.uid).collection('state').doc('spanish');
      unsub = ref.onSnapshot(s => {
        if (s.exists) { const v = s.data() || {}; st.done = v.done || {}; st.known = v.known || {}; keep(); renderAll(); }
        else if (!s.metadata.fromCache && (Object.keys(st.done).length || Object.keys(st.known).length)) save();
      }, () => {});
    });
  }

  // if the page was opened directly on #espanol, show it now
  if (location.hash === '#espanol') window.dispatchEvent(new HashChangeEvent('hashchange'));
})();
