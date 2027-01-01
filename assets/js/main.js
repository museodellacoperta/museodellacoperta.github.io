import { generaTessuto, tessutoDaFoto, COLORI, COMBINAZIONI } from './tessuto.js';
import { disegnaFigura } from './figure.js';
import { EN, UI, META } from './i18n.js';

const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = window.matchMedia('(max-width: 760px)').matches;
const LATO_TEX = mobile ? 1024 : 2048;
const due = (n) => String(n).padStart(2, '0');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Coperte in sala. La prima è una coperta vera, ricostruita da una fotografia.
// Le altre usano i colori misurati sulle foto delle coperte di Taranta: la miniatura mostra la foto di partenza.
const FOTO = 'assets/img/foto/';
const OPERE = [
  { disegno: 'angeli', foto: `${FOTO}coperta-angeli.webp`, colori: 'originali', tinte: ['nero', 'rosso', 'verde'], campioni: ['#231F20', '#DE3C47', '#54957B'], fonte: 'fonte-angeli.webp', grande: 'coperta-angeli.webp', luci: ['#7a1418', '#1d6b45', '#3a0d10'] },
  { disegno: 'ottagoni', foto: `${FOTO}coperta-gialla.webp`, colori: 'originali', tinte: ['giallo', 'rosso', 'blu'], campioni: ['#D8B45A', '#C61B2E', '#2E3F96'], fonte: 'fonte-gialla.webp', grande: 'coperta-gialla.webp', luci: ['#c61b2e', '#d8b45a', '#2e3f96'] },
  // le cinque combinazioni della foto d'archivio (tarante.webp)
  { disegno: 'volute', colori: 'nero-verde' },
  { disegno: 'medaglioni', colori: 'nero-rosso' },
  { disegno: 'volute', colori: 'blu-rosso' },
  { disegno: 'rose', colori: 'rosso-verde' },
  { disegno: 'rombi', colori: 'viola-verde' },
];
const DISEGNI_LAB = ['angeli', 'ottagoni', 'medaglioni', 'volute', 'rose', 'rombi'];
const COLORI_LAB = ['originali', ...COMBINAZIONI];
// campioni per i colori originali (misurati sulle stesse foto delle combinazioni)
const CAMPIONI_TINTE = { nero: '#1A2216', verde: '#3D885B', rosso: '#C8162B', blu: '#4A55BB', viola: '#8F4A6C', giallo: '#D8B45A' };
// i colori del filo di una coperta: dalla combinazione scelta o, per i colori originali, dalla coperta vera
function tinteDi(disegno, colori) {
  if (colori !== 'originali') return COLORI[colori]?.tinte || [];
  const o = OPERE.find((x) => x.disegno === disegno);
  return o?.tinte || COLORI[o?.colori]?.tinte || COLORI['rosso-verde'].tinte;
}
// coperte vere: la texture viene direttamente dalla fotografia
const FOTO_DISEGNO = { angeli: 'coperta-angeli.webp', ottagoni: 'coperta-gialla.webp' };
const fotoFonte = (o) => FOTO + (o.fonte || COLORI[o.colori].foto);
const fotoGrande = (o) => FOTO + (o.grande || COLORI[o.colori].grande);

// ---------------------------------------------------------------- lingua
let lingua = 'it';
const originali = new Map();
const attrOriginali = new Map();
function preparaLingue() {
  for (const el of $$('[data-i18n]')) originali.set(el, el.innerHTML);
  for (const el of $$('[data-i18n-attr]')) {
    const mappa = {};
    for (const coppia of el.dataset.i18nAttr.split(',')) {
      const [attr] = coppia.split(':');
      mappa[attr] = el.getAttribute(attr) || '';
    }
    attrOriginali.set(el, mappa);
  }
}
const t = () => UI[lingua];
function applicaLingua(l, salva = true) {
  lingua = l === 'en' ? 'en' : 'it';
  document.documentElement.lang = lingua;
  for (const [el, it] of originali) el.innerHTML = lingua === 'en' && EN[el.dataset.i18n] != null ? EN[el.dataset.i18n] : it;
  for (const [el, mappa] of attrOriginali) {
    for (const coppia of el.dataset.i18nAttr.split(',')) {
      const [attr, chiave] = coppia.split(':');
      el.setAttribute(attr, lingua === 'en' && EN[chiave] != null ? EN[chiave] : mappa[attr]);
    }
  }
  // le pagine interne hanno il loro titolo; la descrizione inglese esiste solo per la home
  const pagina = document.body.dataset.pagina;
  const titoloPagina = pagina && META[lingua].pagine?.[pagina];
  document.title = titoloPagina ? `${titoloPagina} | ${META[lingua].title}` : META[lingua].title;
  if (!pagina) $('meta[name="description"]').setAttribute('content', META[lingua].description);
  for (const b of $$('[data-lingua]')) b.setAttribute('aria-pressed', String(b.dataset.lingua === lingua));
  if (salva) { try { localStorage.setItem('lingua', lingua); } catch { /* niente */ } }
  aggiornaTestiDinamici();
}
function linguaIniziale() {
  const daUrl = new URLSearchParams(location.search).get('lang');
  if (daUrl) return daUrl;
  try { const s = localStorage.getItem('lingua'); if (s) return s; } catch { /* niente */ }
  return (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en';
}

// ---------------------------------------------------------------- apertura
function apertura() {
  const el = $('#apertura');
  if (!el) return;
  let gia = false;
  try { gia = sessionStorage.getItem('aperto') === '1'; sessionStorage.setItem('aperto', '1'); } catch { /* niente */ }
  if (calmo || gia) { el.remove(); return; }
  const arco = $('.arco', el);
  const coord = $('.apertura-coord', el);
  let p = 0;
  const timer = setInterval(() => {
    p = Math.min(100, p + 6 + Math.random() * 11);
    arco.style.strokeDashoffset = String(446 - (446 * p) / 100);
    coord.textContent = `X ${due(Math.round(p * 3.6))}  Y ${due(Math.round(p * 2.1))}`;
    if (p >= 100) {
      clearInterval(timer);
      coord.textContent = t().benvenuti;
      setTimeout(() => { el.classList.add('fatto'); setTimeout(() => el.remove(), 750); }, 280);
    }
  }, 90);
}

// ---------------------------------------------------------------- puntatore: ordito e trama di lana
// Su tutto il sito due fili di lana seguono il mouse: il verticale è l'ordito, l'orizzontale la trama.
// Si incrociano sotto il puntatore, con le coordinate X e Y del viewport in pixel CSS. Dal punto
// pende un capo di filo libero, la coda, che segue il movimento con un po' di ritardo.
// Un solo livello fisso, sopra testata, menu e finestre, che non riceve eventi: click, hover, focus,
// selezione del testo e zoom restano quelli di sempre. Con touch e tastiera resta il puntatore nativo;
// con il movimento ridotto i fili restano fermi e la coda non c'è.
function filiDiLana() {
  if (document.querySelector('.fili-lana')) return;
  const tela = document.createElement('canvas');
  tela.className = 'fili-lana';
  tela.setAttribute('aria-hidden', 'true');
  const etichetta = document.createElement('p');
  etichetta.className = 'fili-coord';
  etichetta.setAttribute('aria-hidden', 'true');
  document.body.append(tela, etichetta);
  const ctx = tela.getContext('2d');
  let W = 0, H = 0;
  const misura = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    programma();
  };
  // irregolarità fisse lungo il filo: scarto laterale morbido e peluria
  let seme = 20260;
  const rnd = () => { seme = (seme * 16807) % 2147483647; return (seme - 1) / 2147483646; };
  const N = 4096;
  const scarto = new Float32Array(N);
  let v = 0;
  for (let i = 0; i < N; i++) { v += (rnd() - 0.5) * 0.35; v *= 0.96; scarto[i] = v; }
  const peli = [];
  for (let i = 0; i < 1400; i++) peli.push({ lato: rnd() < 0.5 ? -1 : 1, l: 1.2 + rnd() * 3.8, a: (rnd() - 0.5) * 1.4 });
  const LANA = '#eadfc6', OMBRA = 'rgba(0,0,0,.45)', TORSIONE = 'rgba(122,98,64,.55)', PELO = 'rgba(244,236,214,.45)';
  const st = { x: -99, y: -99, fx: 0, fy: 0, mx: 0, my: 0, attivo: false, sui: false, giro: 0 };
  // la coda: un capo di filo di 22 punti che segue il puntatore (integrazione di Verlet)
  const CODA = 22, PASSO = 6.5;
  const coda = Array.from({ length: CODA }, () => ({ x: -99, y: -99, px: -99, py: -99 }));
  let codaFerma = 0;

  // disegna un tratto di lana lungo una polilinea: ombra, filo, torsione, peluria
  function lana(pt, spessore = 2.6) {
    if (pt.length < 2) return;
    const traccia = (w, c, dx = 0, dy = 0) => {
      ctx.beginPath();
      pt.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)));
      ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
    };
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    traccia(spessore + 1.2, OMBRA, 1, 1.2);
    traccia(spessore, LANA);
    const tick = ctx.beginPath.bind(ctx);
    tick();
    let k = 0;
    for (let i = 1; i < pt.length; i++) {
      const [x0, y0] = pt[i - 1], [x1, y1] = pt[i];
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
      const tx = dx / l, ty = dy / l, nx = -ty, ny = tx;
      if (i % 2) { // trattini obliqui: i capi ritorti del filato
        const r = spessore * 0.55;
        ctx.moveTo(x1 - nx * r - tx * r, y1 - ny * r - ty * r); ctx.lineTo(x1 + nx * r + tx * r * 0.4, y1 + ny * r + ty * r * 0.4);
      }
    }
    ctx.lineWidth = 0.9; ctx.strokeStyle = TORSIONE; ctx.stroke();
    ctx.beginPath();
    for (let i = 1; i < pt.length; i++) {
      const pe = peli[(k++ * 7 + i) % peli.length];
      const [x0, y0] = pt[i - 1], [x1, y1] = pt[i];
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
      const nx = (-dy / l) * pe.lato, ny = (dx / l) * pe.lato;
      const bx = x1 + nx * spessore * 0.5, by = y1 + ny * spessore * 0.5;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + (nx + (dx / l) * pe.a * 0.4) * pe.l, by + (ny + (dy / l) * pe.a * 0.4) * pe.l);
    }
    ctx.lineWidth = 0.6; ctx.strokeStyle = PELO; ctx.stroke();
  }
  // un filo diritto su tutto il viewport, con lo scarto della lana e una flessione lontano dall'incrocio
  function filo(verticale, fisso, lunghezza, centro, flessione) {
    const pt = [];
    for (let u = -4; u <= lunghezza + 4; u += 3) {
      const d = Math.abs(u - centro);
      const w = Math.min(1, d / 420) ** 1.4;
      const off = scarto[Math.abs(Math.round(u)) % N] * 1.1 + flessione * w * (u < centro ? 1 : 0.6);
      pt.push(verticale ? [fisso + off, u] : [u, fisso + off]);
    }
    lana(pt, 2.4);
  }
  function muoviCoda() {
    const t = coda[0];
    t.x = st.x; t.y = st.y; t.px = st.x; t.py = st.y;
    let moto = 0;
    for (let i = 1; i < CODA; i++) {
      const c = coda[i];
      const vx = (c.x - c.px) * 0.86, vy = (c.y - c.py) * 0.86;
      c.px = c.x; c.py = c.y;
      c.x += vx; c.y += vy + 0.32; // un po' di peso: il capo pende
      moto += Math.abs(vx) + Math.abs(vy);
    }
    for (let giro = 0; giro < 3; giro++) {
      for (let i = 1; i < CODA; i++) {
        const a = coda[i - 1], b = coda[i];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001;
        const k = (d - PASSO) / d;
        if (i === 1) { b.x -= dx * k; b.y -= dy * k; } else { a.x += dx * k * 0.5; a.y += dy * k * 0.5; b.x -= dx * k * 0.5; b.y -= dy * k * 0.5; }
      }
    }
    return moto;
  }
  function riponiCoda() { for (const c of coda) { c.x = c.px = st.x; c.y = c.py = st.y + 1; } }

  function disegna() {
    st.giro = 0;
    ctx.clearRect(0, 0, W, H);
    if (!st.attivo) return;
    let ancora = false;
    if (!calmo) {
      st.fx += (st.mx - st.fx) * 0.2; st.fy += (st.my - st.fy) * 0.2; st.mx *= 0.86; st.my *= 0.86;
      ancora = Math.abs(st.fx) > 0.05 || Math.abs(st.fy) > 0.05 || Math.abs(st.mx) > 0.05;
    }
    filo(true, st.x, H, st.y, st.fx);  // ordito
    filo(false, st.y, W, st.x, st.fy); // trama, passa sopra all'incrocio
    if (!calmo && !st.sui) {
      const moto = muoviCoda();
      codaFerma = moto < 0.4 ? codaFerma + 1 : 0;
      lana(coda.map((c) => [c.x, c.y]), 2);
      if (codaFerma < 30) ancora = true;
    }
    etichetta.textContent = `X ${Math.round(st.x)}  Y ${Math.round(st.y)}`;
    const ex = st.x + 14 + 90 > W ? st.x - 96 : st.x + 14;
    const ey = st.y + 12 + 26 > H ? st.y - 30 : st.y + 12;
    etichetta.style.transform = `translate3d(${ex}px, ${ey}px, 0)`;
    if (ancora) programma();
  }
  function programma() { if (!st.giro) st.giro = requestAnimationFrame(disegna); }
  const stato = () => {
    document.body.classList.toggle('fili-attivi', st.attivo);
    document.body.classList.toggle('fili-sui-comandi', st.sui);
  };
  const spegni = () => { if (st.attivo) { st.attivo = false; stato(); programma(); } };
  // una finestra modale aperta sta nel livello superiore: i fili la seguono lì dentro
  const contenitore = () => {
    const d = [...document.querySelectorAll('dialog[open]')].pop();
    const dove = d || document.body;
    if (tela.parentNode !== dove) dove.append(tela, etichetta);
  };
  window.addEventListener('resize', misura);
  misura();
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') { spegni(); return; }
    contenitore();
    if (!st.attivo) { st.x = e.clientX; st.y = e.clientY; riponiCoda(); }
    st.mx = Math.max(-16, Math.min(16, st.mx - (e.movementX || 0) * 0.9));
    st.my = Math.max(-16, Math.min(16, st.my - (e.movementY || 0) * 0.9));
    st.x = e.clientX; st.y = e.clientY; st.attivo = true; codaFerma = 0;
    // sui comandi le etichette hanno la precedenza: i fili si fanno da parte
    st.sui = !!e.target.closest?.('a, button, input, label, select, summary, textarea, [role="button"]');
    stato();
    programma();
  }, { passive: true });
  document.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') spegni(); }, { passive: true });
  // sopra un video incorporato il documento non riceve più il movimento: i fili si fermano
  document.addEventListener('pointerover', (e) => { if (e.target.tagName === 'IFRAME') spegni(); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', spegni);
  window.addEventListener('blur', spegni);
  document.addEventListener('keydown', (e) => { if (e.key === 'Tab') spegni(); });
  document.addEventListener('close', () => { contenitore(); programma(); }, true);
  window.addEventListener('scroll', () => { if (st.attivo) programma(); }, { passive: true });
  window.addEventListener('pageshow', () => { contenitore(); misura(); });
}

// ---------------------------------------------------------------- video: il lettore si carica solo al clic
// Prima del clic nessuna richiesta parte verso YouTube o Vimeo; dopo il clic il lettore prende il posto della facciata.
function avviaVideo() {
  for (const fig of $$('[data-embed]')) {
    const b = $('.video-play', fig);
    if (!b) continue;
    b.addEventListener('click', () => {
      const url = new URL(fig.dataset.embed);
      url.searchParams.set('autoplay', '1');
      const f = document.createElement('iframe');
      f.src = url.href;
      f.title = (b.getAttribute('aria-label') || '').replace(/^(Riproduci|Play):\s*/, '');
      f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      b.replaceWith(f);
      f.focus();
    });
  }
}

// ---------------------------------------------------------------- ancore spostate nei percorsi
// I vecchi indirizzi della prima pagina (index.html#storia, #collezione...) portano alla pagina nuova.
const SPOSTATE = {
  collezione: 'coperte.html#collezione', 'mostra-donne': 'saperi.html#gesti', 'saper-fare': 'saperi.html#gesti', saperi: 'saperi.html#gesti', frangia: 'saperi.html#gesti',
  storia: 'lanificio.html#storia', macchine: 'lanificio.html#macchine', patrimonio: 'saperi.html#rotte', territorio: 'saperi.html#rotte', culture: 'saperi.html#rotte',
  'dalla-lana': 'saperi.html#rotte', residenze: 'arte.html#programma', creazione: 'arte.html#opere', moda: 'arte.html#opere', cinema: 'arte.html#opere',
  visione: 'index.html#museo-identita', museo: 'index.html#museo-identita',
}
function ancoreSpostate() {
  const vai = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id || document.getElementById(id) || !SPOSTATE[id]) return;
    const [pagina, ancora] = SPOSTATE[id].split('#');
    location.replace(`${pagina}${location.search}#${ancora}`);
  };
  vai();
  window.addEventListener('hashchange', vai);
}

// ---------------------------------------------------------------- tessuti (con memoria)
const memoria = new Map();
function tessuto(disegno, colori) {
  const chiave = `${disegno}|${colori}|${LATO_TEX}`;
  if (!memoria.has(chiave)) {
    let lavoro;
    if (FOTO_DISEGNO[disegno]) {
      const pal = colori === 'originali' ? null : COLORI[colori];
      lavoro = tessutoDaFoto(FOTO + FOTO_DISEGNO[disegno], Math.min(LATO_TEX, 1536), pal);
    } else {
      const pal = COLORI[colori === 'originali' ? OPERE.find((o) => o.disegno === disegno)?.colori || 'rosso-verde' : colori];
      lavoro = new Promise((ok) => setTimeout(() => ok(generaTessuto(disegno, pal, LATO_TEX, { fili: LATO_TEX > 1500 ? 540 : 320 })), 0));
    }
    memoria.set(chiave, lavoro);
  }
  return memoria.get(chiave);
}

let creaVetrina = null;
async function moduloVetrina() {
  if (!creaVetrina) ({ creaVetrina } = await import('./coperta3d.js'));
  return creaVetrina;
}

// ---------------------------------------------------------------- sala: un solo visore, tre modi
// Coperta 3D (three.js), Foto originale, Dalla foto alla scultura (p5.js WEBGL, caricato solo se serve).
// Il titolo del motivo è HTML dietro al canvas trasparente: si legge per intero, poi la coperta avanza e lo copre in parte.
const eroe = { indice: 0, vetrina: null, modo: 'coperta', scultura: null, sculture: null, tTitolo: 0, animaProg: 0 };
const nomeOpera = () => t().disegni[OPERE[eroe.indice].disegno];
// il titolo grande occupa la larghezza disponibile, anche con nomi lunghi
function adattaTitolo() {
  const el = $('[data-titolo]');
  if (!el) return;
  const palco = el.parentElement;
  el.style.fontSize = '';
  const base = parseFloat(getComputedStyle(el).fontSize) || 100;
  const largo = palco.clientWidth * 0.94;
  const alto = palco.clientHeight * 0.62;
  const misura = el.scrollWidth || 1;
  // i nomi corti restano alla misura del CSS, quelli lunghi si stringono fino a stare nel palco
  el.style.fontSize = `${Math.min(base, base * (largo / misura), alto)}px`;
}
function testoOpera() {
  const o = OPERE[eroe.indice];
  const nomeD = t().disegni[o.disegno];
  const nomeC = t().colori[o.colori];
  const titolo = $('[data-titolo]');
  if (titolo.textContent !== nomeD) { titolo.textContent = nomeD; adattaTitolo(); }
  $('[data-nome]').textContent = nomeD;
  scriviTinteEroe(o);
  const nota = $('[data-nota]');
  if (nota) nota.textContent = o.foto ? t().notaReale : t().notaRicostruzione;
  const img = $('[data-fonte]');
  if (img) {
    const src = fotoFonte(o);
    if (!img.src.endsWith(src)) img.src = src;
    img.dataset.grande = fotoGrande(o);
    img.alt = t().fonteAlt(nomeC);
    $('[data-fonte-testo]').textContent = o.foto ? t().fonteFoto : t().fonteColori;
  }
  // foto originale: stessa coperta, con titolo, credito e tecnica usata per la 3D
  const foto = $('[data-foto-originale]');
  const grande = fotoGrande(o);
  if (!foto.src.endsWith(grande)) { foto.removeAttribute('width'); foto.removeAttribute('height'); foto.src = grande; }
  foto.alt = t().fonteAlt(nomeC);
  $('[data-foto-didascalia]').textContent = `${nomeD}. ${t().tecnica[o.foto ? 'foto' : 'ricostruita']}`;
  aggiornaFacce();
  $('[data-indice]').textContent = due(eroe.indice + 1);
  $('[data-didascalia]').textContent = t().opera(eroe.indice + 1, OPERE.length, nomeD, nomeC);
  $('[data-suggerimento]').textContent = eroe.modo === 'scultura' ? `${t().trascinaScultura}. ${t().tastiScultura}` : t().trascina;
  const ferma = $('[data-controllo-scultura]').classList.contains('ferma');
  $('[data-nota-scultura]').textContent = ferma ? t().sculturaFerma : t().sculturaNota;
}
// angolo in basso a sinistra: solo i colori della coperta e la pianta che li dava
function scriviTinteEroe(o) {
  const lista = $('[data-tinte]');
  if (!lista) return;
  const pal = COLORI[o.colori];
  const campioni = o.campioni || [pal.fondo, pal.figura, pal.accento];
  const voci = (o.tinte || pal.tinte).map((k, n) => {
    const li = document.createElement('li');
    const nome = document.createElement('span');
    li.style.setProperty('--c', campioni[n]);
    nome.textContent = t().tinte[k].nome;
    li.append(nome, ` ${t().tinte[k].pianta}`);
    return li;
  });
  lista.replaceChildren(...voci);
}
async function mostraOpera(i, anima = true) {
  eroe.indice = (i + OPERE.length) % OPERE.length;
  const o = OPERE[eroe.indice];
  // un cambio rapido interrompe l'entrata in corso: la coperta sparisce, il nome nuovo si legge subito
  eroe.vetrina?.nascondi();
  eroe.tTitolo = performance.now();
  testoOpera();
  if (eroe.modo === 'scultura') mostraScultura();
  const tex = await tessuto(o.disegno, o.colori);
  if (OPERE[eroe.indice] !== o) return; // l'utente è già passato oltre
  const luci = o.luci || [tex.colori.fondo, tex.colori.figura, tex.colori.accento];
  const radice = $('#mostra');
  radice.style.setProperty('--c1', luci[0]);
  radice.style.setProperty('--c2', luci[1]);
  radice.style.setProperty('--c3', luci[2]);
  // il nome resta leggibile per 520–900 ms (di più se è lungo), contando il tempo già passato a tessere
  const lettura = Math.min(900, Math.max(560, 520 + nomeOpera().length * 28));
  const attesa = anima && !calmo ? Math.max(0, lettura - (performance.now() - eroe.tTitolo)) : 0;
  eroe.vetrina?.mostra(tex, { anima: anima && !calmo, attesa });
  miniatureFacce(tex);
  aggiornaFacce();
  const succ = OPERE[(eroe.indice + 1) % OPERE.length];
  (window.requestIdleCallback || setTimeout)(() => tessuto(succ.disegno, succ.colori));
}
// due facce: miniature, indicatore e pulsante restano allineati con la rotazione e il trascinamento
function aggiornaFacce() {
  const box = $('[data-facce]');
  if (!box) return;
  const girata = !!eroe.vetrina?.girata();
  for (const b of $$('[data-faccia]', box)) b.setAttribute('aria-pressed', String((b.dataset.faccia === '2') === girata));
  box.dataset.attiva = girata ? '2' : '1';
  const nota = $('[data-facce-nota]');
  if (nota && !nota.dataset.base) nota.dataset.base = '1';
}
function miniatureFacce(tex) {
  for (const [n, fonte] of [['1', tex.fronte], ['2', tex.retro]]) {
    const c = $(`[data-miniatura="${n}"]`);
    if (!c || !fonte) continue;
    const g = c.getContext('2d');
    const lato = Math.min(fonte.width, fonte.height) * 0.42;
    g.drawImage(fonte, (fonte.width - lato) / 2, (fonte.height - lato) / 2, lato, lato, 0, 0, c.width, c.height);
  }
}
function etichettaGira(bottone, vetrina) {
  if (!bottone) return;
  const girata = !!vetrina?.girata();
  bottone.textContent = girata ? t().giraDritto : t().gira;
  bottone.setAttribute('aria-pressed', String(girata));
}
function vaiAlLab() {
  const sez = $('#laboratorio');
  if (sez) sez.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
}

// ---- modo C: dalla foto alla scultura
let moduloScultura = null;
const SCULTURA_DI = { angeli: 'angeli', ottagoni: 'gialla', medaglioni: 'telaio' }; // le altre coperte partono dalla foto della pila di tarante
async function metaScultura() {
  if (!eroe.sculture) eroe.sculture = await (await fetch('assets/data/sculture.json')).json();
  const chiave = SCULTURA_DI[OPERE[eroe.indice].disegno] || 'tarante';
  return eroe.sculture[chiave];
}
function progressoScultura(v, anima = false) {
  const input = $('[data-progresso]');
  cancelAnimationFrame(eroe.animaProg);
  const fine = Math.max(0, Math.min(100, v));
  if (!anima || calmo || !eroe.scultura) {
    input.value = String(fine);
    eroe.scultura?.progresso(fine / 100);
    return;
  }
  const da = Number(input.value === String(fine) ? 0 : input.value);
  const t0 = performance.now();
  let ultimo = 0;
  const passo = (ora) => {
    const k = Math.min(1, (ora - t0) / 1400);
    const e = 1 - (1 - k) ** 3;
    const val = da + (fine - da) * e;
    input.value = String(Math.round(val));
    if (ora - ultimo > 45 || k === 1) { eroe.scultura.progresso(val / 100); ultimo = ora; }
    if (k < 1) eroe.animaProg = requestAnimationFrame(passo);
  };
  eroe.animaProg = requestAnimationFrame(passo);
}
async function mostraScultura() {
  const vetrina = $('[data-vetrina-eroe]');
  const o = OPERE[eroe.indice];
  if (!moduloScultura) moduloScultura = await import('./scultura.js');
  // movimento ridotto o niente WebGL: resta la foto statica con il titolo
  if (calmo || !moduloScultura.webglDisponibile()) {
    vetrina.dataset.modo = 'foto';
    $('[data-controllo-scultura]').classList.add('ferma');
    $('[data-nota-scultura]').textContent = t().sculturaFerma;
    return;
  }
  if (eroe.modo !== 'scultura') return;
  if (!eroe.scultura) eroe.scultura = moduloScultura.creaScultura(vetrina, { mobile });
  eroe.scultura.attiva(true);
  const meta = await metaScultura();
  if (OPERE[eroe.indice] !== o || eroe.modo !== 'scultura') return;
  if (eroe.sculturaMeta !== meta) {
    eroe.sculturaMeta = meta;
    eroe.scultura.progresso(0);
    await eroe.scultura.mostra(meta);
    progressoScultura(Number($('[data-progresso]').value) || 100, true);
  }
}
function cambiaModo(modo) {
  eroe.modo = modo;
  const vetrina = $('[data-vetrina-eroe]');
  vetrina.dataset.modo = modo;
  for (const b of $$('.modi [data-modo]')) b.setAttribute('aria-pressed', String(b.dataset.modo === modo));
  $('[data-vista-foto]').hidden = modo === 'coperta';
  $('[data-facce]').hidden = modo !== 'coperta';
  $('[data-facce-nota]').hidden = modo !== 'coperta';
  $('[data-controllo-scultura]').hidden = modo !== 'scultura';
  $('#mostra').classList.toggle('senza-titolo', modo !== 'coperta');
  eroe.vetrina?.sospendi(modo !== 'coperta');
  if (modo !== 'scultura') eroe.scultura?.attiva(false);
  if (modo === 'scultura') { eroe.sculturaMeta = null; mostraScultura(); }
  testoOpera();
}

async function avviaEroe() {
  if (!$('#mostra')) return;
  if (new URLSearchParams(location.search).has('prova')) window.__eroe = eroe; // solo per le verifiche automatiche
  $('[data-totale]').textContent = due(OPERE.length);
  const giraEroe = $('[data-gira-eroe]');
  const vetrina = $('[data-vetrina-eroe]');
  $('[data-prec]').addEventListener('click', () => mostraOpera(eroe.indice - 1));
  $('[data-succ]').addEventListener('click', () => mostraOpera(eroe.indice + 1));
  $('#mostra').addEventListener('keydown', (e) => {
    if (e.target.closest('a, button, input')) return;
    // sulla scultura le frecce la girano e + / − la piegano; altrove cambiano coperta
    if (eroe.modo === 'scultura' && e.target === vetrina && eroe.scultura) {
      const passi = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] };
      if (passi[e.key]) { e.preventDefault(); eroe.scultura.ruota(...passi[e.key]); return; }
      if (e.key === '+' || e.key === '=') { e.preventDefault(); progressoScultura(Number($('[data-progresso]').value) + 10); return; }
      if (e.key === '-' || e.key === '_') { e.preventDefault(); progressoScultura(Number($('[data-progresso]').value) - 10); return; }
    }
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostraOpera(eroe.indice - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); mostraOpera(eroe.indice + 1); }
  });
  giraEroe.addEventListener('click', () => {
    if (!eroe.vetrina) { eroe.giraPoi = !eroe.giraPoi; return; }
    eroe.vetrina.gira();
    aggiornaFacce();
  });
  for (const b of $$('[data-faccia]')) {
    b.addEventListener('click', () => {
      if (!eroe.vetrina) return;
      if (eroe.vetrina.girata() !== (b.dataset.faccia === '2')) eroe.vetrina.gira();
      aggiornaFacce();
    });
  }
  const nota = $('[data-facce-nota]');
  if (nota) nota.textContent = `${nota.textContent} ${t().faccia2}`;
  // durante il trascinamento l'indicatore segue la faccia che si vede
  let trascinando = false;
  vetrina.addEventListener('pointerdown', () => { trascinando = true; });
  vetrina.addEventListener('pointermove', () => { if (trascinando) requestAnimationFrame(aggiornaFacce); });
  window.addEventListener('pointerup', () => { if (trascinando) { trascinando = false; setTimeout(aggiornaFacce, 60); } });
  $('[data-tessi]').addEventListener('click', (e) => {
    e.preventDefault();
    const o = OPERE[eroe.indice];
    lab.disegno = o.disegno;
    lab.colori = o.colori;
    sincronizzaScelte();
    aggiornaLab();
    vaiAlLab();
  });
  for (const b of $$('.modi [data-modo]')) b.addEventListener('click', () => cambiaModo(b.dataset.modo));
  $('[data-progresso]').addEventListener('input', (e) => progressoScultura(Number(e.target.value)));
  for (const b of $$('.tacche [data-valore]')) b.addEventListener('click', () => progressoScultura(Number(b.dataset.valore), true));
  // le luci dietro seguono appena il mouse; titolo e coperta restano fermi (il titolo è un riferimento stabile)
  if (!calmo) {
    const luci = $('[data-luci]');
    $('#mostra').addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      luci.style.translate = `${(e.clientX / window.innerWidth - 0.5) * 10}px ${(e.clientY / window.innerHeight - 0.5) * 10}px`;
    });
  }
  new ResizeObserver(() => adattaTitolo()).observe($('.eroe-palco'));
  document.fonts?.ready.then(adattaTitolo);
  testoOpera();
  try {
    const crea = await moduloVetrina();
    eroe.vetrina = crea(vetrina, { mobile });
  } catch (err) {
    console.warn('Coperta 3D non disponibile', err);
  }
  await mostraOpera(0, true);
  if (eroe.giraPoi && eroe.vetrina) eroe.vetrina.gira();
  aggiornaFacce();
}

// ---------------------------------------------------------------- laboratorio
const lab = { disegno: 'angeli', colori: 'originali', vetrina: null, attuale: null };
function sincronizzaScelte() {
  for (const r of $$('input[name="disegno"]')) r.checked = r.value === lab.disegno;
  for (const r of $$('input[name="colori"]')) r.checked = r.value === lab.colori;
  scriviTinteLab();
}
// sotto le combinazioni: ogni colore del filo e la pianta che lo dava nella tintura tradizionale
function scriviTinteLab() {
  const box = $('[data-tinte-lab]');
  if (!box) return;
  const lista = document.createElement('dl');
  const pal = COLORI[lab.colori];
  tinteDi(lab.disegno, lab.colori).forEach((k, n) => {
    const riga = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.style.setProperty('--c', pal ? [pal.fondo, pal.figura, pal.accento][n] : CAMPIONI_TINTE[k]);
    dt.textContent = t().tinte[k].nome;
    dd.textContent = t().tinte[k].testo;
    riga.append(dt, dd);
    lista.append(riga);
  });
  box.replaceChildren(lista);
}
function costruisciScelte() {
  const boxD = $('[data-scelte-disegno]');
  const boxC = $('[data-scelte-colori]');
  boxD.innerHTML = '';
  boxC.innerHTML = '';
  for (const d of DISEGNI_LAB) {
    const l = document.createElement('label');
    l.className = 'scelta';
    l.innerHTML = '<input type="radio" name="disegno"><span></span>';
    l.querySelector('input').value = d;
    l.querySelector('span').textContent = t().disegni[d];
    boxD.append(l);
  }
  for (const c of COLORI_LAB) {
    const l = document.createElement('label');
    l.className = 'scelta';
    l.innerHTML = '<input type="radio" name="colori"><span><i></i></span>';
    l.querySelector('input').value = c;
    const pal = c === 'originali' ? { fondo: '#151313', figura: '#c8242a' } : COLORI[c];
    const i = l.querySelector('i');
    i.style.setProperty('--a', pal.fondo);
    i.style.setProperty('--b', pal.figura);
    l.querySelector('span').append(document.createTextNode(t().colori[c]));
    boxC.append(l);
  }
  sincronizzaScelte();
}
async function aggiornaLab() {
  const stato = $('[data-stato-lab]');
  if (!lab.vetrina) return;
  stato.textContent = t().tessendo;
  const tex = await tessuto(lab.disegno, lab.colori);
  lab.attuale = tex;
  lab.vetrina.mostra(tex, { anima: true });
  scriviStatoLab();
}
function scriviStatoLab() {
  const stato = $('[data-stato-lab]');
  if (!lab.vetrina || !lab.attuale) return;
  const faccia = lab.vetrina.girata() ? t().rovescio : t().dritto;
  stato.textContent = t().statoLab(t().disegni[lab.disegno], t().colori[lab.colori], faccia);
}
function avviaLab() {
  if (!$('[data-vetrina-lab]')) return;
  costruisciScelte();
  const box = $('[data-vetrina-lab]');
  const form = $('[data-comandi]');
  form.addEventListener('change', (e) => {
    if (e.target.name === 'disegno') lab.disegno = e.target.value;
    if (e.target.name === 'colori') lab.colori = e.target.value;
    scriviTinteLab();
    aggiornaLab();
  });
  const giraLab = $('[data-gira-lab]');
  etichettaGira(giraLab, null);
  giraLab.addEventListener('click', () => {
    if (!lab.vetrina) return;
    lab.vetrina.gira();
    etichettaGira(giraLab, lab.vetrina);
    scriviStatoLab();
  });
  box.addEventListener('pointerup', () => setTimeout(() => { etichettaGira(giraLab, lab.vetrina); scriviStatoLab(); }, 50));
  // il disegno si apre in grande con il bottone per salvarlo
  // (nell'anteprima di Claude i download sono bloccati, così almeno si vede)
  $('[data-scarica]').addEventListener('click', () => {
    if (!lab.attuale) return;
    const fonte = lab.vetrina?.girata() ? lab.attuale.retro : lab.attuale.fronte;
    const nome = `coperta-${lab.disegno}-${lab.colori}.png`;
    const didascalia = t().statoLab(t().disegni[lab.disegno], t().colori[lab.colori], lab.vetrina?.girata() ? t().rovescio : t().dritto);
    fonte.toBlob((blob) => { if (blob) apriLente(URL.createObjectURL(blob), didascalia, nome, blob); }, 'image/png');
  });
  // la seconda vetrina 3D nasce solo quando il laboratorio entra nello schermo
  const osserva = new IntersectionObserver(async (voci) => {
    if (!voci[0].isIntersecting) return;
    osserva.disconnect();
    const crea = await moduloVetrina();
    lab.vetrina = crea(box, { mobile });
    aggiornaLab();
  }, { rootMargin: '300px' });
  osserva.observe(box);
}

// ---------------------------------------------------------------- cronologia
function avviaCronologia() {
  if (!$('.cronologia')) return;
  // ogni tappa è un telo tessuto in 3D nei colori delle coperte; senza WebGL resta la figura a punti
  const punti = () => { for (const c of $$('[data-figura]')) disegnaFigura(c, c.dataset.figura, { passo: mobile ? 6 : 7 }); };
  quandoVicino($('.cronologia'), async () => {
    try {
      const { creaCronologia3D } = await import('./coperta3d.js');
      const palette = COMBINAZIONI.map((k) => COLORI[k]);
      if (!creaCronologia3D($$('[data-figura]'), { mobile, palette })) punti();
    } catch (err) { console.warn('Cronologia 3D non disponibile', err); punti(); }
  });
  const linea = $('.cronologia');
  for (const b of $$('[data-crono]')) {
    b.addEventListener('click', () => {
      const passo = ($('.tappa', linea)?.getBoundingClientRect().width || 300) + 24;
      linea.scrollBy({ left: passo * Number(b.dataset.crono), behavior: calmo ? 'auto' : 'smooth' });
    });
  }
}

// carica le scene 3D solo quando la sezione si avvicina allo schermo
function quandoVicino(el, fn) {
  if (!el) return;
  const io = new IntersectionObserver((v) => { if (v[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: '500px' });
  io.observe(el);
}

// ---------------------------------------------------------------- frangia in primo piano
function avviaFrangia() {
  const box = $('[data-frangia-3d]');
  if (!box) return;
  quandoVicino(box, async () => {
    let vista = null;
    try {
      const { creaPrimoPiano } = await import('./coperta3d.js');
      vista = creaPrimoPiano(box, { mobile, foto: `${FOTO}coperta-gialla.webp`, ritaglio: [0, 0.6, 1, 0.3], colori: COLORI['giallo-rosso-blu'] });
    } catch (err) { console.warn('Frangia 3D non disponibile', err); }
    const comandi = $$('[data-fase]');
    if (!vista) { box.classList.add('senza-3d'); comandi.forEach((b) => { b.disabled = true; }); return; }
    box.classList.add('pronta');
    for (const b of comandi) {
      b.addEventListener('click', () => {
        for (const c of comandi) c.setAttribute('aria-pressed', String(c === b));
        vista.fasi(Number(b.dataset.fase));
      });
    }
    $('[data-frangia-rivedi]')?.addEventListener('click', () => {
      for (const c of comandi) c.setAttribute('aria-pressed', 'false');
      vista.fasi(0);
      const t0 = performance.now();
      const passo = (ora) => { const v = Math.min(4, (ora - t0) / 1400); vista.fasi(v); if (v < 4) requestAnimationFrame(passo); };
      setTimeout(() => requestAnimationFrame(passo), calmo ? 0 : 400);
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); vista.ruota(-0.25); }
      if (e.key === 'ArrowRight') { e.preventDefault(); vista.ruota(0.25); }
    });
  });
}

// ---------------------------------------------------------------- piante tintorie in 3D
const PIANTE_TINTORIE = [
  { id: 'guado', tinta: '#3A4BA8' },
  { id: 'ginestra', tinta: '#D8B45A' },
  { id: 'serratula', tinta: '#C9B44A' },
  { id: 'calendula', tinta: '#E0C25E' },
  { id: 'sambuco', tinta: '#7A3F66' },
];
function avviaPiante() {
  for (const box of $$('[data-piante-3d]')) {
    const bottoni = $$('[data-pianta]', box.closest('.piante') || document);
    quandoVicino(box, async () => {
      let vista = null;
      try {
        const { creaPiante } = await import('./coperta3d.js');
        vista = creaPiante(box, { mobile, elenco: PIANTE_TINTORIE });
      } catch (err) { console.warn('Piante 3D non disponibili', err); }
      if (!vista) { box.classList.add('senza-3d'); return; }
      box.classList.add('pronta');
      for (const b of bottoni) {
        b.addEventListener('click', () => {
          for (const c of bottoni) c.setAttribute('aria-pressed', String(c === b));
          vista.mostra(b.dataset.pianta);
        });
      }
      box.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); vista.ruota(-0.4); }
        if (e.key === 'ArrowRight') { e.preventDefault(); vista.ruota(0.4); }
      });
    });
  }
}

// ---------------------------------------------------------------- foto mancanti
// Se una foto locale manca, si prova la copia online (data-remoto); se manca anche quella
// resta un riquadro con la didascalia. Nessun disegno inventato al posto di una foto.
function fotoDiRiserva() {
  const segnaposto = (img) => {
    if (img.dataset.sostituita) return;
    img.dataset.sostituita = '1';
    const box = document.createElement('div');
    box.className = 'foto-assente';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', img.alt);
    box.textContent = t().fotoMancante;
    img.replaceWith(box);
  };
  const errore = (img) => {
    const remoto = img.dataset.remoto;
    if (remoto && img.getAttribute('src') !== remoto) { img.src = remoto; return; }
    segnaposto(img);
  };
  for (const img of $$('img[data-foto]')) {
    const fig = img.closest('figure, .opera-foto');
    if (fig && img.width && img.height) fig.style.setProperty('--r', String(img.width / img.height));
    img.addEventListener('error', () => errore(img));
    if (img.complete && img.naturalWidth === 0) errore(img);
  }
}

// ---------------------------------------------------------------- lente: ogni foto si apre in grande
let apriLente = () => {};
// Nell'anteprima di Claude i file si salvano con la funzione "downloads" della piattaforma;
// sul sito pubblicato basta il normale link di download.
let salvataggi = null;
if (window.claude?.use) window.claude.use('downloads').then((d) => { salvataggi = d; }).catch(() => {});
function lente() {
  const d = $('[data-lente]');
  if (!d || typeof d.showModal !== 'function') return;
  const grande = $('img', d);
  const testo = $('.lente-didascalia', d);
  const scarica = $('[data-lente-scarica]', d);
  let fileDaSalvare = null;
  let urlDaLiberare = null;
  apriLente = (src, didascalia, nomeFile = null, blob = null) => {
    fileDaSalvare = blob;
    if (urlDaLiberare && urlDaLiberare !== src) URL.revokeObjectURL(urlDaLiberare);
    urlDaLiberare = src.startsWith('blob:') ? src : null;
    grande.src = src;
    grande.alt = didascalia;
    testo.textContent = didascalia;
    scarica.hidden = !nomeFile;
    if (nomeFile) { scarica.href = src; scarica.download = nomeFile; }
    document.body.classList.remove('fili-attivi');
    d.showModal();
  };
  const daFoto = (f) => {
    const fc = f.closest('figure')?.querySelector('figcaption');
    const parti = fc ? (fc.children.length ? [...fc.children].map((x) => x.textContent.trim()) : [fc.textContent.trim()]) : [];
    apriLente(f.dataset.grande || f.currentSrc || f.src, [f.alt, ...parti].filter(Boolean).join('. '));
  };
  for (const f of $$('img[data-foto]')) {
    f.tabIndex = 0;
    f.addEventListener('click', () => daFoto(f));
    f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); daFoto(f); } });
  }
  scarica.addEventListener('click', (e) => {
    if (!salvataggi || !fileDaSalvare) return; // sito pubblicato: link normale
    e.preventDefault();
    salvataggi.save({ filename: scarica.download, data: fileDaSalvare }).catch((err) => {
      if (err?.code !== 'declined') testo.textContent = t().salvaNo;
    });
  });
  $('[data-lente-chiudi]', d).addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d || e.target === grande) d.close(); });
}

// ---------------------------------------------------------------- menu
function avviaMenu() {
  const testata = $('.testata');
  const apri = $('.menu-apri');
  const link = $$('.menu a');
  const chiudi = () => { testata.classList.remove('aperta'); apri.setAttribute('aria-expanded', 'false'); };
  apri.addEventListener('click', () => {
    const aperto = testata.classList.toggle('aperta');
    apri.setAttribute('aria-expanded', String(aperto));
  });
  link.forEach((a) => a.addEventListener('click', chiudi));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') chiudi(); });
  // solo le ancore di questa pagina; i link alle altre pagine restano normali
  const sezioni = link.map((a) => a.getAttribute('href')).filter((h) => h.startsWith('#')).map((h) => $(h)).filter(Boolean);
  const qui = location.pathname.split('/').pop() || 'index.html';
  for (const a of link) if (a.getAttribute('href') === qui) a.setAttribute('aria-current', 'page');
  const osserva = new IntersectionObserver((voci) => {
    for (const v of voci) {
      if (!v.isIntersecting) continue;
      for (const a of link) {
        if (!a.getAttribute('href').startsWith('#')) continue;
        if (a.getAttribute('href') === `#${v.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  sezioni.forEach((s) => osserva.observe(s));
  for (const b of $$('[data-lingua]')) b.addEventListener('click', () => applicaLingua(b.dataset.lingua));
}

function aggiornaTestiDinamici() {
  if ($('[data-titolo]')) testoOpera();
  etichettaGira($('[data-gira-lab]'), lab.vetrina);
  if ($('[data-scelte-disegno]')?.children.length) costruisciScelte();
  scriviStatoLab();
}

// ---------------------------------------------------------------- salvataggio di un file generato
// Nell'anteprima di Claude passa dal servizio dei download; sul sito pubblicato è un link normale.
function salvaFile(blob, nome) {
  if (salvataggi) return salvataggi.save({ filename: nome, data: blob });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nome;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return Promise.resolve();
}

// ---------------------------------------------------------------- Rotte: rilievo 3D georeferenziato
const LUOGHI = [
  { id: 'taranta', lat: 42.0169, lon: 14.1692 },
  { id: 'lama', lat: 42.0417, lon: 14.1869 },
];
function avviaRilievo() {
  const box = $('[data-rilievo]');
  if (!box) return;
  const bottoni = $$('[data-vista-rilievo]');
  const fig2d = $('[data-rilievo-2d]');
  let vista = null, mod = null, dem = null;
  const premi = (b) => { for (const c of bottoni) c.setAttribute('aria-pressed', String(c === b)); };
  // vista 2D: la stessa mappa usata come texture, con i toponimi sopra
  const disegna2d = () => {
    const carta = $('[data-rilievo-carta]');
    if (carta.childElementCount || !dem) return;
    const c = mod.mappaRilievo(dem, { scala: 3 });
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', t().rilievo2d);
    carta.append(c);
    for (const l of [...LUOGHI, ...(dem.picco ? [dem.picco] : [])]) {
      const { u, v } = mod.inGriglia(dem, l.lat, l.lon);
      const s = document.createElement('span');
      s.className = 'rilievo-2d-luogo';
      s.style.left = `${u * 100}%`; s.style.top = `${v * 100}%`;
      s.textContent = $(`[data-luogo="${l.id}"]`, box)?.textContent || l.id;
      carta.append(s);
    }
  };
  const mostra2d = (si) => {
    fig2d.hidden = !si;
    box.hidden = si;
    if (si) disegna2d();
  };
  for (const b of bottoni) {
    b.addEventListener('click', () => {
      premi(b);
      if (b.dataset.vistaRilievo === '2d') { mostra2d(true); return; }
      mostra2d(false);
      vista?.vista(b.dataset.vistaRilievo);
    });
  }
  quandoVicino(box, async () => {
    try {
      mod = await import('./coperta3d.js');
      dem = await mod.caricaDem();
      // la vetta: il punto più alto del modello, che corrisponde al Monte Amaro
      let k = 0;
      for (let i = 1; i < dem.quote.length; i++) if (dem.quote[i] > dem.quote[k]) k = i;
      const x = k % dem.W, y = Math.floor(k / dem.W);
      dem.picco = { id: 'amaro', lat: dem.bbox.nord - (y / (dem.H - 1)) * (dem.bbox.nord - dem.bbox.sud), lon: dem.bbox.ovest + (x / (dem.W - 1)) * (dem.bbox.est - dem.bbox.ovest) };
      vista = mod.creaRilievo(box, { mobile, dem, luoghi: [...LUOGHI, dem.picco], etichette: $('[data-rilievo-etichette]', box) });
    } catch (err) { console.warn('Rilievo 3D non disponibile', err); }
    if (!vista) {
      // senza WebGL resta la vista 2D
      premi(bottoni.find((b) => b.dataset.vistaRilievo === '2d'));
      bottoni.filter((b) => b.dataset.vistaRilievo !== '2d').forEach((b) => { b.disabled = true; });
      if (dem) mostra2d(true);
      return;
    }
    box.classList.add('pronta');
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); vista.ruota(-0.25); }
      if (e.key === 'ArrowRight') { e.preventDefault(); vista.ruota(0.25); }
      if (e.key === 'ArrowUp') { e.preventDefault(); vista.ruota(0, 0.1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); vista.ruota(0, -0.1); }
    });
  });
}

// ---------------------------------------------------------------- Colori: pianta, filo, campione
function disegnaFilo(c, tinta) {
  const g = c.getContext('2d');
  const { width: W, height: H } = c;
  g.clearRect(0, 0, W, H);
  // una matassa: tanti fili curvi dello stesso colore, con piccole variazioni di luce
  for (let i = 0; i < 70; i++) {
    const y = H * 0.2 + (i / 70) * H * 0.6;
    g.beginPath();
    g.moveTo(8, y + Math.sin(i) * 3);
    g.bezierCurveTo(W * 0.3, y - 14 + (i % 7), W * 0.7, y + 14 - (i % 5), W - 8, y + Math.cos(i) * 3);
    g.strokeStyle = tinta;
    g.globalAlpha = 0.55 + (i % 3) * 0.15;
    g.lineWidth = 1.6;
    g.stroke();
  }
  g.globalAlpha = 1;
}
function disegnaCampione(c, tinta) {
  const g = c.getContext('2d');
  const { width: W, height: H } = c;
  // tela semplice: ordito di lana grezza, trama tinta
  g.fillStyle = '#e6dcc3'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 4) { g.fillStyle = tinta; g.globalAlpha = 0.92; g.fillRect(0, y, W, 2.6); }
  g.globalAlpha = 1;
  for (let x = 0; x < W; x += 4) { g.fillStyle = 'rgba(230,220,195,.32)'; g.fillRect(x + ((x / 4) % 2 ? 0 : 1), 0, 1.2, H); }
}
function avviaColori() {
  const box = $('[data-lavorazione]');
  if (!box) return;
  const nome = $('[data-lav-pianta]', box);
  const scegli = (b) => {
    nome.textContent = b.querySelector('span').textContent;
    disegnaFilo($('[data-lav-filo]', box), b.dataset.tinta);
    disegnaCampione($('[data-lav-campione]', box), b.dataset.tinta);
  };
  const bottoni = $$('.scelte-piante [data-pianta]');
  for (const b of bottoni) b.addEventListener('click', () => scegli(b));
  scegli(bottoni.find((b) => b.getAttribute('aria-pressed') === 'true') || bottoni[0]);
}

// ---------------------------------------------------------------- Gesti: un solo visore
function avviaGesti() {
  const v = $('[data-visore]');
  if (!v) return;
  const schede = $$('[data-gesto]', v);
  const modi = $$('[data-vista-gesto]', v);
  const pannello = $('#pan-gesti');
  const vuoto = $('[data-gesto-vuoto]', v);
  const didascalia = $('[data-gesto-didascalia]', v);
  const viste = {};
  const stato = { gesto: 'telaio', modo: 'foto' };
  const PUO = { telaio: { foto: true, '3d': false }, frangia: { foto: true, '3d': true }, tombolo: { foto: false, '3d': true } };
  async function crea(nome) {
    if (viste[nome] !== undefined) return viste[nome];
    const box = $(`[data-gesto-3d="${nome}"]`, v);
    try {
      const m = await import('./coperta3d.js');
      viste[nome] = nome === 'frangia'
        ? m.creaPrimoPiano(box, { mobile, foto: `${FOTO}coperta-gialla.webp`, ritaglio: [0, 0.6, 1, 0.3], colori: COLORI['giallo-rosso-blu'] })
        : m.creaTombolo(box, { mobile });
    } catch (err) { console.warn('Modello 3D non disponibile', err); viste[nome] = null; }
    if (viste[nome]) {
      box.classList.add('pronta');
      box.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); viste[nome].ruota(-0.25); }
        if (e.key === 'ArrowRight') { e.preventDefault(); viste[nome].ruota(0.25); }
      });
    }
    return viste[nome];
  }
  async function mostra() {
    const { gesto } = stato;
    let { modo } = stato;
    const testi = t().gesti[gesto];
    if (!PUO[gesto][modo]) modo = PUO[gesto].foto ? 'foto' : '3d';
    stato.modo = modo;
    for (const b of schede) {
      const si = b.dataset.gesto === gesto;
      b.setAttribute('aria-selected', String(si));
      b.tabIndex = si ? 0 : -1;
      if (si) pannello.setAttribute('aria-labelledby', b.id);
    }
    for (const b of modi) {
      b.setAttribute('aria-pressed', String(b.dataset.vistaGesto === modo));
      b.disabled = !PUO[gesto][b.dataset.vistaGesto];
    }
    for (const f of $$('[data-gesto-foto]', v)) f.hidden = !(modo === 'foto' && f.dataset.gestoFoto === gesto);
    for (const f of $$('[data-gesto-3d]', v)) f.hidden = !(modo === '3d' && f.getAttribute('data-gesto-3d') === gesto);
    for (const az of $$('[data-azioni]', v)) az.hidden = !(az.dataset.azioni === gesto && modo === '3d');
    const mancante = (gesto === 'telaio' && !PUO.telaio['3d']) ? testi.no3d : (gesto === 'tombolo' ? testi.nofoto : '');
    vuoto.hidden = !mancante;
    vuoto.textContent = mancante;
    didascalia.textContent = testi.nota;
    if (modo === '3d') {
      const vista = await crea(gesto);
      if (!vista) {
        $(`[data-gesto-3d="${gesto}"]`, v).classList.add('senza-3d');
        didascalia.textContent = t().fotoMancante;
      }
    }
  }
  for (const b of schede) {
    b.addEventListener('click', () => { stato.gesto = b.dataset.gesto; mostra(); });
    b.addEventListener('keydown', (e) => {
      const i = schede.indexOf(b);
      const j = e.key === 'ArrowRight' ? (i + 1) % schede.length : e.key === 'ArrowLeft' ? (i - 1 + schede.length) % schede.length : -1;
      if (j < 0) return;
      e.preventDefault();
      schede[j].focus();
      stato.gesto = schede[j].dataset.gesto;
      mostra();
    });
  }
  for (const b of modi) b.addEventListener('click', () => { stato.modo = b.dataset.vistaGesto; mostra(); });
  for (const az of $$('[data-azioni]', v)) {
    const nome = az.dataset.azioni;
    const inq = $$('[data-inquadra]', az);
    for (const b of inq) {
      b.addEventListener('click', async () => {
        const vista = await crea(nome);
        if (!vista) return;
        for (const c of inq) c.setAttribute('aria-pressed', String(c === b));
        vista.inquadra(b.dataset.inquadra);
        didascalia.textContent = t().gesti[nome][b.dataset.inquadra] || '';
      });
    }
    $('[data-gesto-avvia]', az).addEventListener('click', async () => {
      const vista = await crea(nome);
      if (!vista) return;
      vista.gesto();
      if (nome === 'frangia') {
        // le fasi del gesto, ricostruite: attacco, tensione, rilascio
        const fasi = t().gesti.frangia.fasi;
        const t0 = performance.now();
        const passo = () => {
          const k = Math.min(4, (performance.now() - t0) / 1500);
          didascalia.textContent = fasi[Math.min(4, Math.floor(k))];
          if (k < 4 && !calmo) requestAnimationFrame(passo); else didascalia.textContent = fasi[4];
        };
        passo();
      } else didascalia.textContent = t().gesti.tombolo.gesto;
    });
  }
  mostra();
}

// ---------------------------------------------------------------- Arte e residenze: schede apribili
function avviaGalleria() {
  const carte = $$('[data-apri-scheda]');
  if (!carte.length) return;
  let ritorno = null;
  const apri = (id, da) => {
    const d = document.getElementById(`scheda-${id}`);
    if (!d || typeof d.showModal !== 'function') return;
    ritorno = da || document.activeElement;
    d.showModal();
    $('[data-chiudi-scheda]', d)?.focus();
    if (history.replaceState) history.replaceState(null, '', `#${id}`);
  };
  for (const b of carte) {
    b.addEventListener('click', (e) => {
      e.preventDefault();
      apri(b.dataset.apriScheda, b.classList.contains('carta-apri') ? b : $(`#${b.dataset.apriScheda} .carta-apri`) || b);
    });
  }
  for (const d of $$('dialog.scheda-caso')) {
    $('[data-chiudi-scheda]', d).addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => {
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      // il fuoco torna alla carta da cui la scheda è stata aperta
      (ritorno && document.contains(ritorno) ? ritorno : $(`#${d.id.replace('scheda-', '')} .carta-apri`))?.focus();
    });
  }
  // un indirizzo con l'ancora di un caso apre direttamente la sua scheda
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && document.getElementById(`scheda-${id}`)) {
    document.getElementById(id)?.scrollIntoView({ block: 'center' });
    setTimeout(() => apri(id, $(`#${id} .carta-apri`)), 300);
  }
}

// ---------------------------------------------------------------- Lab: dal motivo all'opera
const STUDIO_FONTI = {
  'rosso-verde': { src: `${FOTO}coperta-rossa-verde.webp`, x: 0.419, y: 0.376, lato: 0.15 },
  angeli: { src: `${FOTO}coperta-angeli.webp`, x: 0.5, y: 0.5, lato: 0.3 },
  gialla: { src: `${FOTO}coperta-gialla.webp`, x: 0.5, y: 0.45, lato: 0.28 },
};
const STUDIO_COLORI = {
  originali: null,
  guado: { tipo: 'tinta', figura: '#2f3f8f', fondo: '#e9dfc8' },
  ginestra: { tipo: 'tinta', figura: '#b8932f', fondo: '#ede4cd' },
  sambuco: { tipo: 'tinta', figura: '#5e3150', fondo: '#e9dfc8' },
  'guado-ginestra': { tipo: 'tinta', figura: '#2f3f8f', fondo: '#d8b45a' },
};
function avviaStudio() {
  const box = $('[data-studio]');
  if (!box) return;
  const form = $('[data-studio-comandi]', box);
  const fonteC = $('[data-studio-fonte]', box), moduloC = $('[data-studio-modulo]', box);
  const statoP = $('[data-studio-stato]', box);
  const st = { fonte: 'rosso-verde', ...STUDIO_FONTI['rosso-verde'], scala: 45, ripetizione: 'dritto', materiale: 'jacquard', colore: 'originali', forma: 'pannello', larghezza: 180, altezza: 240 };
  const immagini = {};
  let mod = null, studio = null, modulo = null, palette = [];
  const campo = (n) => form.elements[n];
  const scrivi = () => {
    for (const n of ['x', 'y', 'lato', 'scala', 'larghezza', 'altezza']) campo(n).value = st[n];
    campo('fonte').value = st.fonte; campo('ripetizione').value = st.ripetizione; campo('materiale').value = st.materiale; campo('colore').value = st.colore;
    for (const o of $$('[data-out]', form)) o.textContent = `${st[o.dataset.out]} cm`;
    for (const b of $$('[data-forma]', form)) b.setAttribute('aria-pressed', String(b.dataset.forma === st.forma));
  };
  const carica = async (nome) => {
    if (!immagini[nome]) immagini[nome] = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = STUDIO_FONTI[nome].src; });
    return immagini[nome];
  };
  const tavolozza = (c) => {
    // tre colori dominanti del modulo, per la scheda
    const g = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const conta = new Map();
    for (let i = 0; i < g.length; i += 16) {
      const k = ((g[i] >> 5) << 6) | ((g[i + 1] >> 5) << 3) | (g[i + 2] >> 5);
      conta.set(k, (conta.get(k) || 0) + 1);
    }
    return [...conta.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => '#' + [k >> 6, (k >> 3) & 7, k & 7].map((v) => (v * 32 + 16).toString(16).padStart(2, '0')).join(''));
  };
  let attesa = 0;
  const aggiorna = async () => {
    const mio = ++attesa;
    const img = await carica(st.fonte);
    if (mio !== attesa || !mod) return;
    // anteprima della foto con il riquadro del modulo
    const g = fonteC.getContext('2d');
    g.clearRect(0, 0, fonteC.width, fonteC.height);
    g.drawImage(img, 0, 0, fonteC.width, fonteC.height);
    const L = st.lato * fonteC.width;
    g.strokeStyle = '#eadfc6'; g.lineWidth = 2;
    g.strokeRect(st.x * fonteC.width - L / 2, st.y * fonteC.height - L / 2, L, L * (img.naturalWidth / img.naturalHeight));
    modulo = mod.coloraModulo(mod.disegnaModulo(img, st, 512), STUDIO_COLORI[st.colore]);
    moduloC.getContext('2d').drawImage(modulo, 0, 0, moduloC.width, moduloC.height);
    palette = tavolozza(modulo);
    const superficie = mod.disegnaSuperficie(modulo, st);
    studio?.forma({ superficie, larghezza: st.larghezza, altezza: st.altezza, tipo: st.forma });
  };
  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (!n) return;
    if (n === 'fonte') Object.assign(st, { fonte: e.target.value, ...STUDIO_FONTI[e.target.value] });
    else st[n] = ['x', 'y', 'lato', 'scala', 'larghezza', 'altezza'].includes(n) ? Number(e.target.value) : e.target.value;
    scrivi();
    aggiorna();
  });
  for (const b of $$('[data-forma]', form)) b.addEventListener('click', () => { st.forma = b.dataset.forma; scrivi(); aggiorna(); });
  const nomeBase = () => `studio-${st.fonte}-${st.forma}-${st.larghezza}x${st.altezza}`;
  $('[data-studio-immagine]', box).addEventListener('click', async () => {
    if (!studio) return;
    const url = studio.immagine();
    const blob = await (await fetch(url)).blob();
    const nome = `${nomeBase()}.png`;
    await salvaFile(blob, nome).then(() => { statoP.textContent = t().studio.salvata(nome); }).catch(() => {});
  });
  $('[data-studio-scheda]', box).addEventListener('click', async () => {
    const S = t().studio;
    const righe = [
      S.titolo, '',
      `${S.campi.motivo}: ${S.fonti[st.fonte]}`,
      `${S.campi.modulo}: ${st.x.toFixed(3)}, ${st.y.toFixed(3)}, ${st.lato.toFixed(3)}`,
      `${S.campi.scala}: ${st.scala} cm`,
      `${S.campi.ripetizione}: ${S.ripetizioni[st.ripetizione]}`,
      `${S.campi.materiale}: ${S.materiali[st.materiale]}`,
      `${S.campi.colore}: ${S.colori[st.colore]}`,
      `${S.campi.palette}: ${palette.join(', ')}`,
      `${S.campi.forma}: ${S.forme[st.forma]}`,
      `${S.campi.dimensioni}: ${st.larghezza} × ${st.altezza} cm`,
      '', `${S.campi.nota}: ${S.nota}`, '',
    ];
    const nome = `${nomeBase()}-scheda.txt`;
    await salvaFile(new Blob([righe.join('\n')], { type: 'text/plain;charset=utf-8' }), nome).then(() => { statoP.textContent = t().studio.salvata(nome); }).catch(() => {});
  });
  scrivi();
  quandoVicino(box, async () => {
    try {
      mod = await import('./coperta3d.js');
      studio = mod.creaStudio($('[data-studio-vista]', box), { mobile });
    } catch (err) { console.warn('Studio 3D non disponibile', err); }
    if (!studio) $('[data-studio-vista]', box).classList.add('senza-3d');
    else {
      const vista = $('[data-studio-vista]', box);
      vista.classList.add('pronta');
      vista.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); studio.ruota(-0.2); }
        if (e.key === 'ArrowRight') { e.preventDefault(); studio.ruota(0.2); }
      });
    }
    await aggiorna();
  });
}

// ---------------------------------------------------------------- avvio
// Ogni parte parte da sola: se una si ferma, le altre (vetrina 3D compresa) continuano.
for (const avvia of [ancoreSpostate, preparaLingue, () => applicaLingua(linguaIniziale(), false), apertura, filiDiLana, avviaMenu,
  fotoDiRiserva, lente, avviaVideo, avviaCronologia, avviaFrangia, avviaPiante, avviaColori, avviaRilievo, avviaGesti, avviaGalleria, avviaStudio, avviaLab, avviaEroe]) {
  try {
    const r = avvia();
    if (r && typeof r.catch === 'function') r.catch((e) => console.error(e));
  } catch (e) { console.error(e); }
}
