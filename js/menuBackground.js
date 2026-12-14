// Latar animasi layar menu (canvas 2D)
const kanvas = document.getElementById('menu-bg');
const ctx = kanvas.getContext('2d');
const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
let L, T;                                   // lebar & tinggi layar
const acak = (a, b) => a + Math.random() * (b - a);

const bintang = Array.from({ length: 130 }, () => ({ x: Math.random(), y: Math.random() * .65, r: acak(.4, 1.8), f: acak(0, 6) }));
const bara = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), r: acak(1, 3.5), v: acak(.03, .11), f: acak(0, 6) }));
const simbol = Array.from({ length: 18 }, (_, i) => ({
  x: Math.random(), y: Math.random(), s: acak(20, 50), v: acak(.015, .05),
  huruf: ['?', '!', 'A', 'B', 'C', 'D', '★', '+'][i % 8], f: acak(0, 6)
}));
let tembakan = [], ledakan = [], jeda = 0, lalu = 0;

function ukur() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  L = kanvas.clientWidth; T = kanvas.clientHeight;
  kanvas.width = L * dpr; kanvas.height = T * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function cahaya(x, y, r, warna) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, warna); g.addColorStop(1, 'transparent');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function gunung(dasar, tinggi, geser, warna) {
  ctx.fillStyle = warna; ctx.beginPath(); ctx.moveTo(0, dasar);
  for (let x = 0; x <= L + 20; x += 20) {
    const n = Math.abs(Math.sin(x * .011 + geser)) * .65 + Math.abs(Math.sin(x * .029 + geser * 3)) * .35;
    ctx.lineTo(x, dasar - n * tinggi);
  }
  ctx.lineTo(L, dasar); ctx.fill();
}

function lantaiArena(t, h) {
  const g = ctx.createLinearGradient(0, h, 0, T);
  g.addColorStop(0, '#1b1152'); g.addColorStop(1, '#050816');
  ctx.fillStyle = g; ctx.fillRect(0, h, L, T - h);
  ctx.strokeStyle = '#25cfff'; ctx.lineWidth = 1.2;
  ctx.globalAlpha = .35;
  for (let i = -14; i <= 14; i++) {         // garis menuju titik tengah
    ctx.beginPath(); ctx.moveTo(L / 2 + i * 12, h); ctx.lineTo(L / 2 + i * L * .16, T); ctx.stroke();
  }
  for (let i = 0; i < 14; i++) {            // garis datar bergerak maju
    const p = ((i + t * .6) % 14) / 14;
    const y = h + p * p * (T - h);
    ctx.globalAlpha = p * .6;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#7de9ff'; ctx.fillRect(0, h - 1, L, 2);
}

// Bola energi: biru dari kiri, jingga dari kanan, meledak saat bertabrakan
function pertarungan(dt) {
  jeda -= dt;
  if (jeda <= 0) {
    const y = T * acak(.12, .88);
    tembakan.push({ x: -40, y, arah: 1, warna: '#29d3ff' }, { x: L + 40, y, arah: -1, warna: '#ff8a1f' });
    jeda = 1.8;
  }
  for (const b of tembakan) {
    b.x += b.arah * L * .55 * dt;
    const ekor = ctx.createLinearGradient(b.x - b.arah * 130, 0, b.x, 0);
    ekor.addColorStop(0, 'transparent'); ekor.addColorStop(1, b.warna);
    ctx.strokeStyle = ekor; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(b.x - b.arah * 130, b.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    cahaya(b.x, b.y, 26, b.warna);
    if (!b.habis && (b.x - L / 2) * b.arah >= 0) {
      b.habis = true;
      if (b.arah === 1) for (let i = 0; i < 34; i++) {
        const s = acak(0, Math.PI * 2), v = acak(70, 340);
        ledakan.push({ x: L / 2, y: b.y, vx: Math.cos(s) * v, vy: Math.sin(s) * v, umur: 1, warna: i % 2 ? '#29d3ff' : '#ffb21f' });
      }
    }
  }
  tembakan = tembakan.filter(b => !b.habis);
  for (const p of ledakan) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.umur -= dt * 1.3;
    ctx.globalAlpha = Math.max(p.umur, 0);
    ctx.strokeStyle = p.warna; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .05, p.y - p.vy * .05); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ledakan = ledakan.filter(p => p.umur > 0);
}

function gambar(waktu) {
  const t = waktu / 1000, dt = Math.min(t - lalu, .05); lalu = t;
  const h = T * .68;                        // garis cakrawala

  const langit = ctx.createLinearGradient(0, 0, 0, h);
  langit.addColorStop(0, '#050a1c'); langit.addColorStop(.65, '#151052'); langit.addColorStop(1, '#4a1b78');
  ctx.fillStyle = langit; ctx.fillRect(0, 0, L, T);

  cahaya(L * .15, T * .35, L * .38, '#0b7bff55');
  cahaya(L * .85, T * .35, L * .38, '#ff6a1a40');

  ctx.fillStyle = '#fff';
  for (const s of bintang) {
    ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * 1.5 + s.f));
    ctx.fillRect(s.x * L, s.y * T, s.r, s.r);
  }

  // sinar berputar di belakang logo
  ctx.save(); ctx.translate(L / 2, T * .4); ctx.rotate(t * .12);
  ctx.globalAlpha = .06; ctx.fillStyle = '#8fe6ff';
  for (let i = 0; i < 14; i++) {
    ctx.rotate(Math.PI / 7); ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(L, -L * .06); ctx.lineTo(L, L * .06); ctx.fill();
  }
  ctx.restore(); ctx.globalAlpha = 1;

  gunung(h, T * .24, 1.3, '#1c1458');
  gunung(h, T * .13, 4.1, '#100c3a');
  lantaiArena(t, h);

  ctx.textAlign = 'center';
  for (const s of simbol) {                 // simbol kuis melayang
    s.y -= s.v * dt; if (s.y < -.1) { s.y = 1.1; s.x = Math.random(); }
    ctx.save(); ctx.translate(s.x * L, s.y * T); ctx.rotate(Math.sin(t + s.f) * .35);
    ctx.globalAlpha = .28; ctx.font = `900 ${s.s}px 'Russo One', Verdana, sans-serif`;
    ctx.fillStyle = s.f > 3 ? '#ffc933' : '#5fe0ff';
    ctx.fillText(s.huruf, 0, 0); ctx.restore();
  }

  pertarungan(dt);

  for (const p of bara) {                   // partikel energi naik
    p.y -= p.v * dt; if (p.y < 0) { p.y = 1; p.x = Math.random(); }
    ctx.globalAlpha = .7 * p.y;
    ctx.fillStyle = p.x < .5 ? '#6fe4ff' : '#ffb347';
    ctx.beginPath(); ctx.arc(p.x * L + Math.sin(t * 2 + p.f) * 12, p.y * T, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  }

// Hanya digambar saat layar menu tampil, supaya tidak membebani pertandingan
let tampil = false, terakhirGambar = -1e9;

function putar(waktu) {
  requestAnimationFrame(putar);
  const perlu = !!document.querySelector('.overlay.menu:not(.hidden):not(.ingame)');
  const berubah = perlu !== tampil;
  if (berubah) { tampil = perlu; kanvas.classList.toggle('hidden', !perlu); }
  if (!perlu) return;
  const ubahUkuran = kanvas.clientWidth !== L || kanvas.clientHeight !== T;
  if (ubahUkuran) ukur();
  if (diam && !berubah && !ubahUkuran) return;   // "kurangi gerakan": gambar diam
  // Grafis Low: dibatasi sekitar 30 fps
  const hemat = document.querySelector('#seg-gfx .on')?.dataset.v === 'low';
  if (hemat && !berubah && !ubahUkuran && waktu - terakhirGambar < 32) return;
  terakhirGambar = waktu;
  gambar(waktu);
}
requestAnimationFrame(putar);
