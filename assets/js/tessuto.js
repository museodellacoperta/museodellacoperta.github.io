// Generatore di tessuto damascato.
// 1. Il disegno si traccia in vettoriale su una "maschera": rosso = figura, verde = terzo colore.
// 2. La maschera diventa tessuto: ogni pixel appartiene a un filo, con la trama a spina (saia 2/2).
//    Fondo e figura hanno la spina in direzioni opposte, come nel damasco vero.
// 3. Escono tre immagini: il dritto, il rovescio (colori scambiati) e il rilievo per la luce 3D.

const FIG = '#ff0000';
const ACC = '#00ff00';
const TAU = Math.PI * 2;

// ------------------------------------------------------------ primitive di disegno
function petalo(ctx, r0, r1, larghezza) {
  // foglia a goccia lungo l'asse x, da r0 a r1
  const m = (r0 + r1) / 2;
  ctx.beginPath();
  ctx.moveTo(r0, 0);
  ctx.bezierCurveTo(m, -larghezza, r1 - (r1 - r0) * 0.15, -larghezza * 0.35, r1, 0);
  ctx.bezierCurveTo(r1 - (r1 - r0) * 0.15, larghezza * 0.35, m, larghezza, r0, 0);
  ctx.closePath();
}

function anello(ctx, r, spessore) {
  ctx.beginPath();
  ctx.arc(0, 0, r + spessore / 2, 0, TAU);
  ctx.arc(0, 0, Math.max(0, r - spessore / 2), 0, TAU, true);
  ctx.fill('evenodd');
}

function cerchio(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function spirale(ctx, giri, r0, r1, verso = 1) {
  // spirale logaritmica approssimata, disegnata a tratto
  ctx.beginPath();
  const passi = 60 * giri;
  for (let i = 0; i <= passi; i++) {
    const t = i / passi;
    const a = verso * t * giri * TAU;
    const r = r0 + (r1 - r0) * t;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

// ------------------------------------------------------------ motivi
function giglio(ctx, L, colore = FIG) {
  // giglio stilizzato puntato verso +x
  ctx.fillStyle = colore;
  ctx.strokeStyle = colore;
  petalo(ctx, 0, L, L * 0.16);
  ctx.fill();
  ctx.lineWidth = L * 0.08;
  ctx.lineCap = 'round';
  for (const s of [1, -1]) {
    ctx.save();
    ctx.scale(1, s);
    ctx.beginPath();
    ctx.moveTo(L * 0.35, 0);
    ctx.bezierCurveTo(L * 0.5, L * 0.05, L * 0.75, L * 0.35, L * 0.55, L * 0.42);
    ctx.stroke();
    ctx.save(); ctx.translate(L * 0.55, L * 0.42); spirale(ctx, 0.8, L * 0.02, L * 0.09, 1); ctx.restore();
    ctx.restore();
  }
  ctx.fillRect(L * 0.22, -L * 0.2, L * 0.07, L * 0.4);
}

function medaglione(ctx, R, colore = FIG, accento = ACC) {
  ctx.fillStyle = colore;
  anello(ctx, R * 0.93, R * 0.1);
  for (let i = 0; i < 16; i++) {
    ctx.save();
    ctx.rotate((i / 16) * TAU);
    petalo(ctx, R * 0.77, R * 0.88, R * 0.035);
    ctx.fill();
    ctx.restore();
  }
  anello(ctx, R * 0.74, R * 0.035);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    cerchio(ctx, Math.cos(a) * R * 0.835, Math.sin(a) * R * 0.835, R * 0.035);
  }
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8) * TAU);
    petalo(ctx, R * 0.16, R * 0.66, R * 0.17);
    ctx.fill();
    ctx.fillStyle = '#000';
    petalo(ctx, R * 0.26, R * 0.56, R * 0.07);
    ctx.fill();
    ctx.fillStyle = colore;
    ctx.restore();
    ctx.save();
    ctx.rotate((i / 8 + 1 / 16) * TAU);
    if (i % 2 === 0) { ctx.translate(R * 0.4, 0); giglio(ctx, R * 0.3, colore); }
    else { petalo(ctx, R * 0.44, R * 0.68, R * 0.06); ctx.fill(); }
    ctx.restore();
  }
  ctx.fillStyle = accento;
  cerchio(ctx, 0, 0, R * 0.15);
  ctx.fillStyle = '#000';
  cerchio(ctx, 0, 0, R * 0.065);
  ctx.fillStyle = colore;
}

function quadrifoglio(ctx, R, colore = FIG) {
  ctx.fillStyle = colore;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i / 4) * TAU + TAU / 8);
    petalo(ctx, R * 0.08, R, R * 0.32);
    ctx.fill();
    ctx.fillStyle = '#000';
    petalo(ctx, R * 0.25, R * 0.8, R * 0.11);
    ctx.fill();
    ctx.fillStyle = colore;
    ctx.restore();
    ctx.save();
    ctx.rotate((i / 4) * TAU);
    petalo(ctx, R * 0.15, R * 0.62, R * 0.08);
    ctx.fill();
    ctx.restore();
  }
  cerchio(ctx, 0, 0, R * 0.14);
}

function rosa(ctx, R, colore = FIG, accento = ACC) {
  ctx.fillStyle = colore;
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i / 12) * TAU);
    petalo(ctx, R * 0.45, R, R * 0.2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#000';
  cerchio(ctx, 0, 0, R * 0.56);
  ctx.fillStyle = colore;
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8 + 1 / 16) * TAU);
    petalo(ctx, R * 0.12, R * 0.52, R * 0.17);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = accento;
  cerchio(ctx, 0, 0, R * 0.14);
  ctx.fillStyle = colore;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12 + 1 / 24) * TAU;
    cerchio(ctx, Math.cos(a) * R * 1.08, Math.sin(a) * R * 1.08, R * 0.05);
  }
}

function palmetta(ctx, L, colore = FIG, accento = ACC) {
  // motivo a candelabra, simmetrico: si disegna la metà destra e la si specchia
  ctx.strokeStyle = colore;
  ctx.fillStyle = colore;
  ctx.lineCap = 'round';
  for (const s of [1, -1]) {
    ctx.save();
    ctx.scale(s, 1);
    ctx.lineWidth = L * 0.028;
    // volute alla base
    ctx.save();
    ctx.translate(L * 0.16, L * 0.32);
    spirale(ctx, 1.25, L * 0.02, L * 0.15, -1);
    ctx.restore();
    // foglie che salgono
    for (let k = 0; k < 4; k++) {
      ctx.save();
      ctx.translate(0, L * (0.25 - k * 0.15));
      ctx.rotate(-0.55 - k * 0.12);
      petalo(ctx, L * 0.03, L * (0.3 - k * 0.04), L * (0.075 - k * 0.008));
      ctx.fill();
      ctx.restore();
    }
    // tralcio a S verso l'esterno
    ctx.lineWidth = L * 0.022;
    ctx.beginPath();
    ctx.moveTo(0, L * 0.1);
    ctx.bezierCurveTo(L * 0.25, L * 0.05, L * 0.32, -L * 0.25, L * 0.18, -L * 0.33);
    ctx.stroke();
    ctx.save();
    ctx.translate(L * 0.18, -L * 0.33);
    spirale(ctx, 0.9, L * 0.015, L * 0.07, 1);
    ctx.restore();
    ctx.restore();
  }
  // stelo e corona
  ctx.lineWidth = L * 0.035;
  ctx.beginPath();
  ctx.moveTo(0, L * 0.45);
  ctx.lineTo(0, -L * 0.38);
  ctx.stroke();
  ctx.save();
  ctx.translate(0, -L * 0.42);
  for (let i = -3; i <= 3; i++) {
    ctx.save();
    ctx.rotate(-Math.PI / 2 + i * 0.32);
    petalo(ctx, L * 0.02, L * 0.17, L * 0.045);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = accento;
  cerchio(ctx, 0, -L * 0.05, L * 0.06);
  ctx.fillStyle = colore;
}

// ------------------------------------------------------------ bordo
function bordo(ctx, S, b, tipo, colore = FIG) {
  ctx.fillStyle = colore;
  ctx.strokeStyle = colore;
  const linea = Math.max(2, S * 0.004);
  // due cornici piene
  ctx.fillRect(b * 0.12, b * 0.12, S - b * 0.24, linea);
  ctx.fillRect(b * 0.12, S - b * 0.12 - linea, S - b * 0.24, linea);
  ctx.fillRect(b * 0.12, b * 0.12, linea, S - b * 0.24);
  ctx.fillRect(S - b * 0.12 - linea, b * 0.12, linea, S - b * 0.24);
  ctx.fillRect(b * 0.92, b * 0.92, S - b * 1.84, linea);
  ctx.fillRect(b * 0.92, S - b * 0.92 - linea, S - b * 1.84, linea);
  ctx.fillRect(b * 0.92, b * 0.92, linea, S - b * 1.84);
  ctx.fillRect(S - b * 0.92 - linea, b * 0.92, linea, S - b * 1.84);
  // fascia: piccoli motivi lungo i quattro lati
  const passo = b * 0.95;
  const n = Math.round((S - 2 * b) / passo);
  const p = (S - 2 * b) / n;
  const centro = b * 0.52;
  const motivoBordo = (x, y, ang) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    if (tipo === 'volute') {
      ctx.lineWidth = b * 0.06;
      ctx.lineCap = 'round';
      ctx.save(); ctx.translate(-p * 0.22, 0); spirale(ctx, 1.1, b * 0.02, b * 0.2, 1); ctx.restore();
      ctx.save(); ctx.translate(p * 0.22, 0); ctx.scale(-1, 1); spirale(ctx, 1.1, b * 0.02, b * 0.2, 1); ctx.restore();
      petalo(ctx, -b * 0.05, b * 0.3, b * 0.09); ctx.save(); ctx.rotate(Math.PI); petalo(ctx, -b * 0.05, b * 0.3, b * 0.09); ctx.fill(); ctx.restore(); ctx.fill();
    } else {
      // rosetta piccola e foglie a X
      for (let i = 0; i < 4; i++) {
        ctx.save(); ctx.rotate(i * Math.PI / 2 + Math.PI / 4); petalo(ctx, b * 0.04, b * 0.27, b * 0.08); ctx.fill(); ctx.restore();
      }
      cerchio(ctx, 0, 0, b * 0.06);
      cerchio(ctx, p * 0.5, 0, b * 0.05);
    }
    ctx.restore();
  };
  for (let i = 0; i < n; i++) {
    const t = b + p * (i + 0.5);
    motivoBordo(t, centro, 0);
    motivoBordo(t, S - centro, Math.PI);
    motivoBordo(centro, t, -Math.PI / 2);
    motivoBordo(S - centro, t, Math.PI / 2);
  }
  // angoli
  for (const [x, y] of [[centro, centro], [S - centro, centro], [centro, S - centro], [S - centro, S - centro]]) {
    ctx.save(); ctx.translate(x, y); quadrifoglio(ctx, b * 0.38, colore); ctx.restore();
  }
}

// ------------------------------------------------------------ riempitivo del fondo
// Le coperte vere non lasciano il fondo vuoto: piccoli ornamenti ripetuti coprono gli spazi.
function riempitivo(ctx, S, b, tipo, passo) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(b, b, S - 2 * b, S - 2 * b);
  ctx.clip();
  ctx.fillStyle = FIG;
  ctx.strokeStyle = FIG;
  for (let y = b, r = 0; y < S - b + passo; y += passo, r++) {
    for (let x = b + (r % 2) * passo / 2; x < S - b + passo; x += passo) {
      ctx.save();
      ctx.translate(x, y);
      if (tipo === 'punti') {
        for (let i = 0; i < 4; i++) cerchio(ctx, Math.cos(i * Math.PI / 2) * passo * 0.12, Math.sin(i * Math.PI / 2) * passo * 0.12, passo * 0.05);
      } else if (tipo === 'foglioline') {
        ctx.rotate(r % 2 ? 0.6 : -0.6);
        petalo(ctx, -passo * 0.18, passo * 0.18, passo * 0.07);
        ctx.fill();
      } else {
        ctx.lineWidth = passo * 0.05;
        ctx.beginPath();
        ctx.moveTo(-passo * 0.12, -passo * 0.12); ctx.lineTo(passo * 0.12, passo * 0.12);
        ctx.moveTo(passo * 0.12, -passo * 0.12); ctx.lineTo(-passo * 0.12, passo * 0.12);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

const RIEMPITIVI = { medaglioni: 'croci', volute: 'punti', rose: 'foglioline', rombi: 'punti' };

// ------------------------------------------------------------ disegni completi
// Ogni disegno riempie una maschera quadrata di lato S.
export const DISEGNI = {
  medaglioni(ctx, S) {
    const b = S * 0.085;
    bordo(ctx, S, b, 'rosette');
    const n = 4;
    const cella = (S - 2 * b) / n;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        ctx.save();
        ctx.translate(b + cella * (i + 0.5), b + cella * (j + 0.5));
        medaglione(ctx, cella * 0.46);
        ctx.restore();
      }
    }
    for (let i = 1; i < n; i++) {
      for (let j = 1; j < n; j++) {
        ctx.save();
        ctx.translate(b + cella * i, b + cella * j);
        quadrifoglio(ctx, cella * 0.2);
        ctx.restore();
      }
    }
  },

  volute(ctx, S) {
    const b = S * 0.08;
    bordo(ctx, S, b, 'volute');
    ctx.save();
    ctx.beginPath();
    ctx.rect(b, b, S - 2 * b, S - 2 * b);
    ctx.clip();
    const colonne = 3;
    const lw = (S - 2 * b) / colonne;
    const lh = lw * 1.3;
    const righe = Math.ceil((S - 2 * b) / lh) + 1;
    // rete a ogiva: due tralci specchiati per colonna, che si toccano a ogni riga
    ctx.strokeStyle = FIG;
    ctx.lineWidth = S * 0.008;
    for (let c = -1; c <= colonne; c++) {
      const xc = b + (c + 0.5) * lw;
      for (const s of [1, -1]) {
        ctx.beginPath();
        for (let y = b - lh; y <= S; y += 3) {
          const x = xc + s * lw * 0.5 * Math.sin((Math.PI * (y - b)) / lh + Math.PI / 2);
          if (y === b - lh) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    for (let c = -1; c <= colonne; c++) {
      const xc = b + (c + 0.5) * lw;
      for (let r = -1; r < righe; r++) {
        ctx.save();
        ctx.translate(xc, b + r * lh);
        palmetta(ctx, lh * 0.78);
        ctx.restore();
        ctx.save();
        ctx.translate(xc + lw / 2, b + (r + 0.5) * lh);
        rosa(ctx, lw * 0.11);
        ctx.restore();
      }
    }
    ctx.restore();
  },

  rose(ctx, S) {
    const b = S * 0.085;
    bordo(ctx, S, b, 'rosette');
    ctx.save();
    ctx.beginPath();
    ctx.rect(b, b, S - 2 * b, S - 2 * b);
    ctx.clip();
    const n = 3;
    const cella = (S - 2 * b) / n;
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n; j++) {
        ctx.save();
        ctx.translate(b + cella * i, b + cella * j);
        rosa(ctx, cella * 0.24);
        ctx.restore();
        if (i < n && j < n) {
          ctx.save();
          ctx.translate(b + cella * (i + 0.5), b + cella * (j + 0.5));
          rosa(ctx, cella * 0.3);
          for (let k = 0; k < 4; k++) {
            ctx.save();
            ctx.rotate(k * Math.PI / 2 + Math.PI / 4);
            ctx.fillStyle = FIG;
            petalo(ctx, cella * 0.36, cella * 0.58, cella * 0.07);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
      }
    }
    ctx.restore();
  },

  rombi(ctx, S) {
    const b = S * 0.085;
    bordo(ctx, S, b, 'rosette');
    ctx.save();
    ctx.beginPath();
    ctx.rect(b, b, S - 2 * b, S - 2 * b);
    ctx.clip();
    const n = 4;
    const cella = (S - 2 * b) / n;
    ctx.strokeStyle = FIG;
    ctx.fillStyle = FIG;
    for (const larg of [S * 0.012, S * 0.004]) {
      ctx.lineWidth = larg;
      const off = larg > S * 0.005 ? 0 : cella * 0.07;
      for (let i = -n; i <= 2 * n; i++) {
        ctx.beginPath();
        ctx.moveTo(b + cella * i - off, b);
        ctx.lineTo(b + cella * (i + n) - off, S - b);
        ctx.moveTo(b + cella * i + off, S - b);
        ctx.lineTo(b + cella * (i + n) + off, b);
        ctx.stroke();
      }
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        ctx.save();
        ctx.translate(b + cella * (i + 0.5), b + cella * (j + 0.5));
        quadrifoglio(ctx, cella * 0.3);
        ctx.fillStyle = ACC;
        cerchio(ctx, 0, 0, cella * 0.05);
        ctx.restore();
        ctx.fillStyle = FIG;
        cerchio(ctx, b + cella * i, b + cella * j, cella * 0.06);
      }
    }
    ctx.restore();
  },
};

// Le combinazioni vere: le cinque coperte della foto d'archivio (tarante.webp, pagina Il museo),
// colori misurati sui pixel ben illuminati di ciascuna coperta (vedi FONTI.md).
// Sono coperte a due colori: il terzo colore del disegno diventa fondo, come al telaio.
// "tinte" nomina i colori del filo, nell'ordine fondo, figura: servono alle note sulle piante.
export const COLORI = {
  'nero-verde': { fondo: '#1A2216', figura: '#3D885B', tinte: ['nero', 'verde'], foto: 'fonte-neroverde.webp', grande: 'tarante.webp' },
  'nero-rosso': { fondo: '#231917', figura: '#C8162B', tinte: ['nero', 'rosso'], foto: 'fonte-telaio.webp', grande: 'telaio.webp' },
  'blu-rosso': { fondo: '#4A55BB', figura: '#DE1238', tinte: ['blu', 'rosso'], foto: 'fonte-blu.webp', grande: 'tarante.webp' },
  'rosso-verde': { fondo: '#D81E2A', figura: '#357A4B', tinte: ['rosso', 'verde'], foto: 'fonte-rossoverde.webp', grande: 'tarante.webp' },
  'viola-verde': { fondo: '#8F4A6C', figura: '#6F9283', tinte: ['viola', 'verde'], foto: 'fonte-viola.webp', grande: 'tarante.webp' },
  // la coperta gialla della collezione (tre colori): serve al primo piano della frangia
  'giallo-rosso-blu': { fondo: '#D8B45A', figura: '#C61B2E', accento: '#2E3F96', tinte: ['giallo', 'rosso', 'blu'], foto: 'fonte-gialla.webp', grande: 'coperta-gialla.webp' },
};
// le combinazioni della foto d'archivio, nell'ordine della pila
export const COMBINAZIONI = ['nero-verde', 'nero-rosso', 'blu-rosso', 'rosso-verde', 'viola-verde'];
for (const c of Object.values(COLORI)) if (!c.accento) c.accento = c.figura;

// ------------------------------------------------------------ dalla maschera al tessuto
function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export function generaTessuto(disegno, colori, S = 2048, { fili = 540 } = {}) {
  const maschera = document.createElement('canvas');
  maschera.width = maschera.height = S;
  const mctx = maschera.getContext('2d', { willReadFrequently: true });
  mctx.fillStyle = '#000';
  mctx.fillRect(0, 0, S, S);
  // riempitivo, poi il disegno principale con un alone nero che libera lo spazio intorno
  riempitivo(mctx, S, S * 0.085, RIEMPITIVI[disegno] || 'punti', S * 0.04);
  const strato = document.createElement('canvas');
  strato.width = strato.height = S;
  DISEGNI[disegno](strato.getContext('2d'), S);
  mctx.save();
  mctx.shadowColor = '#000';
  mctx.shadowBlur = S * 0.006;
  mctx.filter = 'brightness(0)';
  for (let k = 0; k < 3; k++) mctx.drawImage(strato, 0, 0);
  mctx.restore();
  mctx.drawImage(strato, 0, 0);
  const m = mctx.getImageData(0, 0, S, S).data;

  const fronte = document.createElement('canvas');
  const retro = document.createElement('canvas');
  const rilievo = document.createElement('canvas');
  for (const c of [fronte, retro, rilievo]) { c.width = c.height = S; }
  const fImg = fronte.getContext('2d').createImageData(S, S);
  const rImg = retro.getContext('2d').createImageData(S, S);
  const hImg = rilievo.getContext('2d').createImageData(S, S);
  const F = fImg.data, R = rImg.data, H = hImg.data;

  const g = hex(colori.fondo), f = hex(colori.figura), a = hex(colori.accento);
  // coperta a due colori: i dettagli del terzo colore sono fondo, e sul rovescio diventano figura
  const dueColori = (colori.tinte?.length ?? 3) === 2;
  const t = S / fili; // pixel per filo
  // profilo del filo: chiaro al centro, scuro ai lati
  const lut = new Float32Array(64);
  for (let i = 0; i < 64; i++) lut[i] = Math.sin(((i + 0.5) / 64) * Math.PI);
  const ombraBordo = Math.round(S * 0.004);

  for (let y = 0; y < S; y++) {
    const v = Math.floor(y / t);
    const fy = lut[Math.floor(((y / t) - v) * 64)];
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      const u = Math.floor(x / t);
      const fx = lut[Math.floor(((x / t) - u) * 64)];
      // il disegno si legge incrocio per incrocio, come al telaio jacquard,
      // con una piccola irregolarità dovuta alla tensione dei fili
      const sx = Math.min(S - 1, Math.max(0, Math.floor((u + 0.5 + Math.sin(v * 0.21 + u * 0.03) * 0.35) * t)));
      const sy = Math.min(S - 1, Math.max(0, Math.floor((v + 0.5 + Math.sin(u * 0.17) * 0.35) * t)));
      const j = (sy * S + sx) * 4;
      const ma = !dueColori && m[j + 1] > 127 ? 1 : 0; // terzo colore
      const mf = m[j] > 127 ? 1 : 0; // figura
      const fig = Math.max(mf, ma);
      // saia 2/2: direzione opposta per fondo e figura
      const ordFondo = (((u - v) % 4) + 4) % 4 < 2;
      const ordFig = (((u + v) % 4) + 4) % 4 < 2;
      const pFondo = ordFondo ? fx : fy;
      const pFig = ordFig ? fx : fy;
      const prof = pFondo * (1 - fig) + pFig * fig;
      const rumore = (hash(u, v) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.06 + (hash(7, v) - 0.5) * 0.05;
      const luce = 0.74 + 0.34 * prof + rumore;
      // colori del dritto e del rovescio
      for (let k = 0; k < 3; k++) {
        const colFig = f[k] * (1 - ma) + a[k] * ma;
        const colFigR = g[k] * (1 - ma) + a[k] * ma;
        const dritto = g[k] * (1 - fig) + colFig * fig;
        const rovescio = f[k] * (1 - fig) + colFigR * fig;
        F[i + k] = Math.min(255, dritto * luce);
        R[i + k] = Math.min(255, rovescio * luce);
      }
      F[i + 3] = R[i + 3] = 255;
      const h = (0.25 + 0.55 * prof + 0.2 * fig) * 255;
      H[i] = H[i + 1] = H[i + 2] = h;
      H[i + 3] = 255;
    }
  }
  // cimosa: bordo esterno leggermente più scuro
  const fctx = fronte.getContext('2d');
  const rctx = retro.getContext('2d');
  fctx.putImageData(fImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);
  rilievo.getContext('2d').putImageData(hImg, 0, 0);
  for (const c of [fctx, rctx]) {
    c.strokeStyle = 'rgba(0,0,0,0.25)';
    c.lineWidth = ombraBordo;
    c.strokeRect(ombraBordo / 2, ombraBordo / 2, S - ombraBordo, S - ombraBordo);
  }
  return { fronte, retro, rilievo, colori };
}

// ------------------------------------------------------------ da una foto reale
// Una coperta fotografata in piano diventa tessuto 3D. I suoi colori si riconoscono
// (fondo, figura, terzo colore) e si possono scambiare per il rovescio o ricolorare.
function caricaImmagine(url) {
  return new Promise((ok, ko) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => ok(img);
    img.onerror = () => ko(new Error(`immagine non trovata: ${url}`));
    img.src = url;
  });
}

function lum(r, g, b) { return 0.2126 * r + 0.7152 * g + 0.0722 * b; }

// tre gruppi di colore con k-means su un campione dei pixel
function gruppiColore(dati) {
  const campione = [];
  for (let i = 0; i < dati.length; i += 4 * 37) campione.push([dati[i], dati[i + 1], dati[i + 2]]);
  campione.sort((a, b) => lum(...a) - lum(...b));
  let centri = [campione[Math.floor(campione.length * 0.1)], campione[Math.floor(campione.length * 0.55)], campione[Math.floor(campione.length * 0.9)]].map((c) => c.slice());
  for (let it = 0; it < 12; it++) {
    const somme = centri.map(() => [0, 0, 0, 0]);
    for (const p of campione) {
      let best = 0, dmin = Infinity;
      centri.forEach((c, k) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (d < dmin) { dmin = d; best = k; } });
      const s = somme[best]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++;
    }
    centri = somme.map((s, k) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : centri[k]));
  }
  // fondo = il più scuro; figura = il più saturo tra gli altri; accento = il restante
  const sat = (c) => Math.max(...c) - Math.min(...c);
  const ordinati = centri.slice().sort((a, b) => lum(...a) - lum(...b));
  const fondo = ordinati[0];
  const resto = ordinati.slice(1).sort((a, b) => sat(b) - sat(a));
  return { fondo, figura: resto[0], accento: resto[1] };
}

const aHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export async function tessutoDaFoto(url, S = 1536, colori = null) {
  const img = await caricaImmagine(url);
  const base = document.createElement('canvas');
  base.width = base.height = S;
  const bctx = base.getContext('2d', { willReadFrequently: true });
  const lato = Math.min(img.naturalWidth, img.naturalHeight);
  bctx.drawImage(img, (img.naturalWidth - lato) / 2, (img.naturalHeight - lato) / 2, lato, lato, 0, 0, S, S);
  const src = bctx.getImageData(0, 0, S, S).data;
  const gruppi = gruppiColore(src);
  const ref = [gruppi.fondo, gruppi.figura, gruppi.accento];
  const meta = colori ? [hex(colori.fondo), hex(colori.figura), hex(colori.accento)] : ref;
  // con una combinazione a due colori il terzo gruppo della foto va con la figura, e sul rovescio con il fondo
  const retroMeta = colori && colori.tinte?.length === 2 ? [meta[1], meta[0], meta[0]] : [meta[1], meta[0], meta[2]];

  const fronte = document.createElement('canvas');
  const retro = document.createElement('canvas');
  const rilievo = document.createElement('canvas');
  for (const c of [fronte, retro, rilievo]) { c.width = c.height = S; }
  const fImg = fronte.getContext('2d').createImageData(S, S);
  const rImg = retro.getContext('2d').createImageData(S, S);
  const hImg = rilievo.getContext('2d').createImageData(S, S);
  const F = fImg.data, R = rImg.data, H = hImg.data;
  const sigma = 2 * 55 * 55;
  const w = [0, 0, 0];

  for (let i = 0; i < src.length; i += 4) {
    const r = src[i], g = src[i + 1], b = src[i + 2];
    let tot = 0;
    for (let k = 0; k < 3; k++) {
      const c = ref[k];
      w[k] = Math.exp(-((r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2) / sigma) + 1e-6;
      tot += w[k];
    }
    let lr = 0;
    for (let k = 0; k < 3; k++) { w[k] /= tot; lr += w[k] * lum(...ref[k]); }
    // dettaglio del filo: quanto il pixel è più chiaro o più scuro del suo colore di riferimento
    const dettaglio = Math.max(0.55, Math.min(1.5, (lum(r, g, b) + 8) / (lr + 8)));
    for (let ch = 0; ch < 3; ch++) {
      let d = 0, v = 0;
      for (let k = 0; k < 3; k++) { d += w[k] * meta[k][ch]; v += w[k] * retroMeta[k][ch]; }
      F[i + ch] = colori ? Math.min(255, d * dettaglio) : src[i + ch];
      R[i + ch] = Math.min(255, v * dettaglio);
    }
    F[i + 3] = R[i + 3] = 255;
    const h = Math.min(255, Math.max(0, (dettaglio - 0.55) * 200 + (1 - w[0]) * 60));
    H[i] = H[i + 1] = H[i + 2] = h;
    H[i + 3] = 255;
  }
  fronte.getContext('2d').putImageData(fImg, 0, 0);
  retro.getContext('2d').putImageData(rImg, 0, 0);
  rilievo.getContext('2d').putImageData(hImg, 0, 0);
  const usati = colori || { fondo: aHex(ref[0]), figura: aHex(ref[1]), accento: aHex(ref[2]) };
  return { fronte, retro, rilievo, colori: usati };
}
