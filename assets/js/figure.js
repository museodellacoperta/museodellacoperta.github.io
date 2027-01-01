// Figure a punti per la cronologia: piccole illustrazioni disegnate in vettoriale
// e restituite come retino di punti, lo stesso linguaggio della griglia del telaio.

const L = 200; // lato del disegno di base
const TAU = Math.PI * 2;

const DISEGNI = {
  transumanza(c) {
    c.beginPath();
    c.moveTo(0, 120); c.lineTo(40, 70); c.lineTo(62, 92); c.lineTo(105, 38); c.lineTo(140, 80); c.lineTo(160, 64); c.lineTo(200, 110); c.lineTo(200, 200); c.lineTo(0, 200);
    c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.fillRect(0, 150, 200, 50);
    c.globalCompositeOperation = 'source-over';
    for (const [x, s] of [[40, 1], [95, 0.85], [145, 1.1]]) {
      c.save(); c.translate(x, 168); c.scale(s, s);
      for (const [dx, dy] of [[-14, 0], [-4, -6], [8, -4], [14, 2], [0, 6]]) { c.beginPath(); c.arc(dx, dy, 9, 0, TAU); c.fill(); }
      c.beginPath(); c.ellipse(24, -4, 6, 5, 0, 0, TAU); c.fill();
      c.fillRect(-12, 8, 3, 14); c.fillRect(8, 8, 3, 14);
      c.restore();
    }
  },
  acqua(c) {
    c.lineWidth = 7;
    c.beginPath(); c.arc(70, 100, 52, 0, TAU); c.stroke();
    for (let i = 0; i < 12; i++) {
      c.save(); c.translate(70, 100); c.rotate((i / 12) * TAU);
      c.fillRect(-3, -58, 6, 22); c.restore();
    }
    c.beginPath(); c.arc(70, 100, 10, 0, TAU); c.fill();
    c.lineWidth = 6;
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      for (let x = 110; x <= 200; x += 4) { const y = 120 + k * 18 + Math.sin(x * 0.12 + k) * 6; if (x === 110) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
    }
  },
  vela(c) {
    c.fillRect(96, 20, 6, 150);
    c.beginPath(); c.moveTo(104, 26); c.quadraticCurveTo(170, 70, 160, 150); c.lineTo(104, 150); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(92, 40); c.quadraticCurveTo(50, 90, 52, 150); c.lineTo(92, 150); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(30, 160); c.lineTo(175, 160); c.lineTo(155, 186); c.lineTo(48, 186); c.closePath(); c.fill();
  },
  angelo(c) {
    c.beginPath(); c.arc(100, 46, 18, 0, TAU); c.fill();
    for (const s of [-1, 1]) {
      c.save(); c.translate(100, 80); c.scale(s, 1);
      c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(70, -50, 88, -10); c.quadraticCurveTo(60, 0, 70, 30); c.quadraticCurveTo(40, 20, 10, 30); c.closePath(); c.fill();
      c.restore();
    }
    c.beginPath(); c.moveTo(84, 70); c.lineTo(116, 70); c.lineTo(132, 170); c.lineTo(68, 170); c.closePath(); c.fill();
    c.fillRect(84, 170, 10, 18); c.fillRect(106, 170, 10, 18);
  },
  telaio(c) {
    c.fillRect(20, 20, 160, 10); c.fillRect(20, 150, 160, 10);
    c.fillRect(20, 20, 10, 170); c.fillRect(170, 20, 10, 170);
    for (let x = 40; x < 170; x += 8) c.fillRect(x, 30, 2, 70);
    c.fillRect(30, 98, 140, 8);
    for (let y = 108; y < 150; y += 7) c.fillRect(30, y, 140, 4);
    c.beginPath(); c.ellipse(100, 124, 26, 7, 0, 0, TAU); c.fill();
  },
  manifattura(c) {
    c.beginPath(); c.moveTo(20, 100); c.lineTo(80, 60); c.lineTo(80, 100); c.lineTo(140, 60); c.lineTo(140, 100); c.lineTo(180, 100); c.lineTo(180, 180); c.lineTo(20, 180); c.fill();
    c.fillRect(150, 30, 16, 70);
    c.globalCompositeOperation = 'destination-out';
    for (let x = 34; x < 170; x += 28) c.fillRect(x, 120, 14, 22);
    c.fillRect(92, 150, 18, 30);
    c.globalCompositeOperation = 'source-over';
    c.lineWidth = 5;
    c.beginPath(); for (let x = 0; x <= 200; x += 4) { const y = 192 + Math.sin(x * 0.1) * 4; if (!x) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
  },
  nome(c) {
    c.font = '900 44px "Stack Sans Notch", Arial Black, sans-serif';
    c.textAlign = 'center';
    c.fillText('TARANTOLA', 100, 80);
    c.fillRect(30, 98, 140, 6);
    c.font = '900 40px "Stack Sans Notch", Arial Black, sans-serif';
    c.fillText('TARANTA', 100, 150);
  },
  colori(c) {
    c.fillRect(20, 40, 90, 90);
    c.globalAlpha = 0.6; c.fillRect(60, 70, 90, 90);
    c.globalAlpha = 0.3; c.fillRect(100, 100, 80, 80);
    c.globalAlpha = 1;
  },
  frange(c) {
    c.fillRect(10, 20, 180, 36);
    for (let g = 0; g < 7; g++) {
      const x = 22 + g * 26;
      c.beginPath(); c.arc(x, 80, 8, 0, TAU); c.fill();
      for (let k = -2; k <= 2; k++) {
        c.beginPath(); c.moveTo(x + k * 3, 56); c.lineTo(x, 78); c.lineTo(x + k * 5, 180 - Math.abs(k) * 6);
        c.lineWidth = 3; c.stroke();
      }
    }
  },
  documentario(c) {
    c.lineWidth = 9;
    c.strokeRect(25, 45, 150, 110);
    c.beginPath(); c.moveTo(70, 20); c.lineTo(100, 45); c.lineTo(130, 20); c.stroke();
    c.fillRect(60, 160, 80, 10);
    c.globalAlpha = 0.6;
    for (let x = 45; x < 155; x += 12) c.fillRect(x, 60, 4, 80);
    c.globalAlpha = 1;
  },
  abito(c) {
    c.beginPath();
    c.moveTo(70, 20); c.lineTo(130, 20); c.lineTo(165, 70); c.lineTo(150, 80); c.lineTo(135, 60);
    c.lineTo(150, 170); c.lineTo(50, 170); c.lineTo(65, 60); c.lineTo(50, 80); c.lineTo(35, 70); c.closePath();
    c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(100, 20, 16, 0, Math.PI); c.fill();
    c.globalCompositeOperation = 'source-over';
    c.lineWidth = 3;
    for (let x = 54; x <= 146; x += 8) { c.beginPath(); c.moveTo(x, 170); c.lineTo(x + (x - 100) * 0.05, 194); c.stroke(); }
  },
  navetta(c) {
    c.beginPath(); c.moveTo(10, 100); c.quadraticCurveTo(100, 50, 190, 100); c.quadraticCurveTo(100, 150, 10, 100); c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.ellipse(100, 100, 40, 12, 0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'source-over';
    c.fillRect(66, 96, 68, 8);
  },
  museo(c) {
    c.fillRect(20, 24, 160, 6);
    c.fillRect(40, 30, 120, 120);
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(100, 90, 36, 0, TAU); c.fill();
    c.globalCompositeOperation = 'source-over';
    c.beginPath(); c.arc(100, 90, 26, 0, TAU); c.fill();
    c.lineWidth = 3;
    for (let x = 44; x <= 156; x += 8) { c.beginPath(); c.moveTo(x, 150); c.lineTo(x, 176); c.stroke(); }
  },
};

// Solo la sagoma (bianca su trasparente): la usa la cronologia 3D come disegno del damasco.
export function mascheraFigura(nome, lato = L) {
  const c = document.createElement('canvas');
  c.width = c.height = lato;
  const x = c.getContext('2d');
  x.scale(lato / L, lato / L);
  x.fillStyle = '#fff';
  x.strokeStyle = '#fff';
  x.lineCap = 'round';
  (DISEGNI[nome] || DISEGNI.museo)(x);
  return c;
}

// Disegna la figura `nome` come retino di punti sul canvas dato.
export function disegnaFigura(canvas, nome, { colore = '#c7c8bf', accento = '#8a9a4e', passo = 7 } = {}) {
  const base = document.createElement('canvas');
  base.width = base.height = L;
  const c = base.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#fff';
  c.strokeStyle = '#fff';
  c.lineCap = 'round';
  (DISEGNI[nome] || DISEGNI.museo)(c);
  const dati = c.getImageData(0, 0, L, L).data;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 240;
  const h = canvas.clientHeight || 240;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const lato = Math.min(w, h);
  const ox = (w - lato) / 2;
  const oy = (h - lato) / 2;
  const scala = L / lato;
  for (let y = passo / 2; y < lato; y += passo) {
    for (let x = passo / 2; x < lato; x += passo) {
      const sx = Math.floor(x * scala);
      const sy = Math.floor(y * scala);
      const v = dati[(sy * L + sx) * 4 + 3] / 255;
      if (v < 0.08) {
        ctx.fillStyle = 'rgba(199,200,191,0.08)';
        ctx.beginPath(); ctx.arc(ox + x, oy + y, 0.7, 0, TAU); ctx.fill();
        continue;
      }
      ctx.fillStyle = (Math.floor(x / passo) + Math.floor(y / passo)) % 9 === 0 ? accento : colore;
      ctx.beginPath(); ctx.arc(ox + x, oy + y, (passo / 2) * 0.82 * Math.sqrt(v), 0, TAU); ctx.fill();
    }
  }
}
