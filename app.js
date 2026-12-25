/* Học thuộc Khải Huyền. BOOK (data.js) = [{t: tiêu đề, h: [[câu, tiêu đề mục]], v: [câu 1, câu 2, ...]}] */
{
const app = document.getElementById('app'), $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const N = BOOK.length, TOTAL = BOOK.reduce((n, c) => n + c.v.length, 0), KEY = 'khai-huyen-1925';
const PASS2 = 90, DAY = 864e5, GAPS = [1, 3, 7, 16, 30, 60];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => new Date().toLocaleDateString('vi-VN');

/* ---------- Tiến độ ---------- */
const fresh = () => ({ name: '', e1: null, d1: null, e2: {}, d2: {}, v: {}, d3: {}, strict: false, book: [], ch: 1, vs: 1 });
let S = fresh();
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const done2 = () => Object.values(S.e2).filter(p => p >= PASS2).length;
const done3 = () => Object.keys(S.v).length;
const inCh = c => Object.keys(S.v).filter(k => k.startsWith(c + ':')).length;
const due = () => Object.keys(S.v).filter(k => S.v[k].d <= Date.now());
const all = () => !!S.e1 && done2() === N && done3() === TOTAL;
const pct = () => ((S.e1 ? 1 : 0) + done2() / N + done3() / TOTAL) / 3;

/* ---------- So chữ ---------- */
// Dấu thanh dời về cuối tiếng để "hòa" và "hoà" được coi là một.
const tone = s => s.normalize('NFD').replace(/[\p{L}\p{M}]+/gu, w => { let t = ''; w = w.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, m => (t += m, '')); return w + t; });
const plain = s => s.normalize('NFC').replace(/[“”„«»]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...').replace(/(?<=\p{L})-(?=\p{L})/gu, ' ').replace(/[–—]|-+/g, ' ');
const same = (a, b) => tone(plain(a).toLowerCase()) === tone(plain(b).toLowerCase());
const fits = (g, t = g.value) => same(t.trim(), g.dataset.w);
const loose = s => tone(plain(s).toLowerCase()).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const toks = s => plain(s).match(/[\p{L}\p{M}\p{N}]+|[^\s\p{L}\p{M}\p{N}]/gu) || [];
let hard = false; // mức Khó luôn chấm chữ hoa
const eq = (a, b) => S.strict || hard ? tone(a) === tone(b) : same(a, b);
function diff(want, got) {
  const a = toks(want), b = toks(got), L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = eq(a[i], b[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && eq(a[i], b[j])) { out.push(['', a[i]]); i++; j++; }
    else if (j < b.length && (i === a.length || L[i][j + 1] >= L[i + 1][j])) out.push(['del', b[j++]]);
    else out.push(['ins', a[i++]]);
  }
  return out;
}

/* ---------- Tiện ích ---------- */
const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
let tt; const toast = m => { const e = document.getElementById('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };
const bar = p => `<div class="bar"><i style="width:${p * 100}%"></i></div>`;
const seg = (id, items, cur) => `<div class="seg" id="${id}">${items.map(([v, t]) => `<button data-v="${v}" aria-pressed="${v == cur}">${t}</button>`).join('')}</div>`;
const onSeg = (id, fn) => $$('#' + id + ' button').forEach(b => b.onclick = () => fn(b.dataset.v));
const center = () => $$('#chs, #vs').forEach(r => { const b = r.querySelector('[aria-pressed=true]'); if (b) r.scrollLeft = b.offsetLeft - r.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2; });
const chapters = (cur, info) => `<div class="chs" id="chs">${BOOK.map((_, i) => { const [t, ok] = info(i + 1); return `<button data-v="${i + 1}" aria-label="Đoạn ${i + 1}, ${t}" class="${ok ? 'done' : ''}" aria-pressed="${cur === i + 1}">${i + 1}<small>${t}</small></button>`; }).join('')}</div>`;
const noAuto = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"';
let voice = null;
const findVoice = () => { voice = self.speechSynthesis?.getVoices().find(v => /^vi/i.test(v.lang)) || null; $$('.say').forEach(b => b.hidden = !voice); };
if (self.speechSynthesis) speechSynthesis.onvoiceschanged = findVoice;
const say = t => { if (!voice) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = .9; speechSynthesis.speak(u); };
const noPaste = e => { e.onpaste = e.ondrop = x => { x.preventDefault(); toast('Phần này cần tự gõ, không dán được.'); }; };

/* ---------- Trang đầu ---------- */
function lamps() {
  const n = Math.floor(pct() * 7 + 1e-9), pine = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0h10v16H-10z" fill="#4a1a12"/><path d="M0-120 26-74H14l24 38H22L48 0H-48l26-36h-16l24-38h-12z" fill="${c}"/><path d="M0-120 13-97q-7 6-13 0-6 6-13 0zM-14-74h28l9 14q-9 7-17 0-8 8-15 0-7 6-14 0zM-22-36h44l11 16q-11 8-21 0-11 9-22 0-12 8-23 0z" fill="#fff" opacity=".92"/></g>`;
  return `<svg class="lamps" viewBox="0 0 640 350" role="img" aria-label="Bảy chân đèn vàng giữa rừng thông phủ tuyết, ${n} đèn đã sáng">${[[20, 318, 1.5, '#0f4a3a'], [112, 312, 1.1, '#17604b'], [214, 314, 1.35, '#0f4a3a'], [322, 312, 1, '#17604b'], [428, 314, 1.4, '#0f4a3a'], [532, 312, 1.15, '#17604b'], [622, 318, 1.55, '#0f4a3a']].map(p => pine(...p)).join('')}
  <path d="M320 4c2 17 4 19 20 22-16 3-18 5-20 34-2-29-4-31-20-34 16-3 18-5 20-22z" fill="#fff3c9"/>${[0, 1, 2, 3, 4, 5, 6].map(i => {
    const x = 50 + i * 90, y = 134 + Math.abs(3 - i) * 18;
    return `<g class="${i < n ? 'lit' : ''}"><g class="flame"><circle cx="${x}" cy="${y - 32}" r="44" fill="#f6c343" opacity=".18"/><circle cx="${x}" cy="${y - 32}" r="27" fill="#f6c343" opacity=".28"/><path d="M${x} ${y - 66}c5 17 15 24 15 39a15 15 0 0 1-30 0c0-11 9-19 15-39z" fill="#ffb02e"/><path d="M${x} ${y - 42}c3 8 7 11 7 19a7 7 0 0 1-14 0c0-6 4-10 7-19z" fill="#fff3c9"/></g>
    <path d="M${x - 25} ${y - 10}h50c-2 15-11 22-25 22s-23-7-25-22z" fill="#f6c343"/><path d="M${x + 4} ${y - 10}h21c-2 15-11 22-25 22 8-3 7-14 4-22z" fill="#c98a1d"/><ellipse cx="${x}" cy="${y - 10}" rx="25" ry="5" fill="#ffe08a"/>
    <path d="M${x - 5} ${y + 11}h10v${288 - y}h-10z" fill="#f6c343"/><path d="M${x + 1} ${y + 11}h4v${288 - y}h-4z" fill="#c98a1d"/>
    ${[34, 82].map(d => `<ellipse cx="${x}" cy="${y + d}" rx="12" ry="7" fill="#f6c343"/><path d="M${x + 2} ${y + d - 7}a12 7 0 0 1 0 14z" fill="#c98a1d"/>`).join('')}
    <path d="M${x - 30} 322c3-15 17-15 24-30h12c7 15 21 15 24 30z" fill="#f6c343"/><path d="M${x + 2} 292h4c7 15 21 15 24 30h-22c4-10 0-20-6-30z" fill="#c98a1d"/></g>`; }).join('')}</svg>`;
}
function home() {
  const next = !S.e1 ? ['#tieu-de', 'Học 22 tiêu đề'] : done2() < N ? ['#dien-cho', 'Tiếp tục điền chỗ trống'] : done3() < TOTAL ? ['#thuoc-long', 'Tiếp tục học từng câu'] : ['#sach', 'Mở sách sự sống'];
  const flakes = [...Array(22).keys()].map(i => `<svg class="fl" style="left:${(i * 37 + 5) % 100}%;top:${(i * 53) % 88}%;width:${10 + i * 7 % 14}px;animation-duration:${9 + i * 5 % 9}s;animation-delay:-${i * 3 % 13}s" aria-hidden="true"><use href="#i-tuyet"/></svg>`).join('');
  const step = (h, i, t, d, n, m) => `<section>${ic(i, 'medal')}<h2>${t}</h2><p class="soft">${d}</p><div class="big">${n}<small> / ${m}</small></div>${bar(n / m)}<a class="btn" href="${h}">Vào học</a></section>`;
  app.innerHTML = `<div class="hero"><div class="sky" aria-hidden="true">${flakes}</div><div><h1>Học thuộc sách Khải Huyền</h1><p>Ba đợt: thuộc tiêu đề, điền chỗ trống, rồi thuộc từng chữ từng dấu. Học đến đâu, bảy chân đèn sáng đến đó.</p><div class="row"><a class="btn" href="${next[0]}">${ic('sao')}${next[1]}</a></div></div>${lamps()}<svg class="drift" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20C140 2 260 4 400 14S660 20 800 10 1060 2 1200 16V60H0z"/></svg></div>
  <div class="wrap"><div class="steps">${step('#tieu-de', 'chuong', 'Đợt 1: 22 tiêu đề', 'Chọn 10, 15, 22 hay số bất kỳ để luyện, rồi thi đủ 22.', S.e1 ? N : Math.min(N, S.best1 || 0), N)}${step('#dien-cho', 'qua', 'Đợt 2: Điền chỗ trống', `Ba mức khó. Mỗi đoạn thi đúng từ ${PASS2}% là đạt.`, done2(), N)}${step('#thuoc-long', 'nen', 'Đợt 3: Từng câu từng chữ', 'Viết lại từng câu, đúng cả dấu phẩy và dấu chấm.', done3(), TOTAL)}</div>
  ${due().length ? `<div class="box"><h3>Có ${due().length} câu tới ngày ôn lại</h3><p>Ôn đúng lúc sắp quên thì nhớ lâu hơn.</p><div><a class="btn" href="#on-lai">Ôn ngay</a></div></div>` : ''}</div>`;
}

/* ---------- Mức khó và kéo thả ---------- */
const LV = [['de', 'Dễ'], ['tb', 'Trung bình'], ['kho', 'Khó']];
const levels = (id, cur, note) => `<div class="lvs" id="${id}">${LV.map(([v, t], i) => `<button data-v="${v}" aria-pressed="${v === cur}"><span class="fk" aria-hidden="true">${ic('tuyet').repeat(i + 1)}</span><b>${t}</b><small>${note[i]}</small></button>`).join('')}</div>`;
// Khay gợi ý: kéo từ thả vào ô, hoặc chạm từ để điền vào ô đang chọn.
function tray(gs, box, extra, done) {
  let cur = 0;
  const focus = i => { gs.forEach(g => g.classList.remove('cur')); cur = i; gs[i]?.classList.add('cur'); };
  const put = (b, g) => {
    if (!g || g.classList.contains('ok')) return;
    if (!fits(g, b.textContent)) { [b, g].forEach(x => x.classList.add('no')); setTimeout(() => [b, g].forEach(x => x.classList.remove('no')), 500); return; }
    b.remove(); g.value = g.dataset.w; g.classList.add('ok');
    const from = gs.indexOf(g), left = [...gs.keys()].filter(i => !gs[i].classList.contains('ok'));
    if (!left.length) { focus(-1); box.innerHTML = `<b class="fix">Đúng hết rồi!</b>`; done?.(); return; }
    focus(left.find(i => i > from) ?? left[0]);
  };
  gs.forEach((g, i) => { g.readOnly = true; g.tabIndex = -1; g.onclick = () => g.classList.contains('ok') || focus(i); });
  box.innerHTML = shuffle([...gs.map(g => g.dataset.w), ...extra]).map(w => `<button class="chip">${esc(w)}</button>`).join('');
  box.querySelectorAll('button').forEach(b => {
    let x0, y0, ghost, over, x, y, raf, moved, wait = 0;
    const end = () => { cancelAnimationFrame(raf); ghost?.remove(); ghost = null; b.classList.remove('lift'); over?.classList.remove('over'); };
    const roll = () => { const top = box.closest('.dock').getBoundingClientRect().top; const dir = y < 80 ? -7 : y > top - 34 && y < top ? 7 : 0; wait = dir ? wait + 1 : 0; if (wait > 24) scrollBy(0, dir); raf = requestAnimationFrame(roll); };
    b.onpointerdown = e => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; moved = false; b.setPointerCapture(e.pointerId); };
    b.onpointermove = e => {
      if (!b.hasPointerCapture(e.pointerId)) return;
      if (!ghost) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return; moved = true; ghost = b.cloneNode(true); ghost.className = 'chip ghost'; document.body.append(ghost); b.classList.add('lift'); y = e.clientY; roll(); }
      x = e.clientX; y = e.clientY; ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-70%)`;
      const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.gap'); if (t !== over) { over?.classList.remove('over'); over = t; over?.classList.add('over'); }
    };
    b.onpointerup = () => { if (!ghost) return; end(); over = null; put(b, document.elementFromPoint(x, y)?.closest('.gap')); };
    b.onpointercancel = () => { end(); over = null; };
    b.onclick = () => { if (moved) { moved = false; return; } const g = gs[cur]; put(b, g); gs[cur]?.scrollIntoView({ block: 'nearest' }); };
  });
  focus(0);
}

/* ---------- Đợt 1: tiêu đề ---------- */
let m1 = 'hoc', covered = false, q1;
const cnt = () => Math.max(1, Math.min(N, S.n1 || N));
const pool = () => S.r1 ? shuffle([...Array(N).keys()]).slice(0, cnt()) : [...Array(cnt()).keys()];
function titles() {
  const n = cnt(), own = ![10, 15, N].includes(n);
  app.innerHTML = `<div class="wrap"><div class="row sp"><h1>22 tiêu đề</h1>${seg('m1', [['hoc', 'Học'], ['luyen', 'Luyện'], ['thi', 'Thi']], m1)}</div>
  ${m1 === 'hoc' ? '' : `<div class="box pickn"><div><b>Số tiêu đề</b><div class="row">${seg('n1', [[10, '10'], [15, '15'], [N, 'Cả 22']], n)}<label class="num" for="nn">hoặc nhập <input id="nn" type="number" inputmode="numeric" min="1" max="${N}" value="${own ? n : ''}" placeholder="1-22"></label></div></div><div><b>Lấy từ</b>${seg('r1', [['', `Đoạn 1 đến ${n}`], ['1', 'Ngẫu nhiên']], S.r1 ? '1' : '')}</div></div>`}<div id="p" class="wrap in"></div></div>`;
  onSeg('m1', v => { m1 = v; q1 = null; titles(); });
  const reset = () => { q1 = null; S.d1 = null; save(); titles(); };
  onSeg('n1', v => { S.n1 = +v; reset(); }); onSeg('r1', v => { S.r1 = !!v; reset(); });
  if ($('#nn')) $('#nn').onchange = e => { const v = Math.round(+e.target.value); if (!(v >= 1 && v <= N)) { toast(`Nhập một số từ 1 đến ${N} nhé.`); e.target.value = ''; return; } S.n1 = v; reset(); };
  ({ hoc: t1study, luyen: t1quiz, thi: t1exam })[m1]();
}
function t1study() {
  $('#p').innerHTML = `<div class="row"><button id="cv">${covered ? 'Hiện tất cả' : 'Che tiêu đề để tự nhớ'}</button></div><ol class="list">${BOOK.map((c, i) => `<li><b class="n">${i + 1}</b>${covered ? `<button class="cover" data-i="${i}">Chạm để xem</button>` : `<div><div class="t">${c.t}</div>${c.h.length > 1 || c.h[0][1] !== c.t ? `<div class="soft">${c.h.map(h => h[1]).join('; ')}</div>` : ''}</div>`}</li>`).join('')}</ol>`;
  $('#cv').onclick = () => { covered = !covered; t1study(); };
  $$('.cover').forEach(b => b.onclick = () => { const d = document.createElement('div'); d.className = 't'; d.textContent = BOOK[b.dataset.i].t; b.replaceWith(d); });
}
function t1quiz() { // đi hết số tiêu đề đã chọn, câu sai được hỏi lại ở cuối
  q1 ||= { list: shuffle(pool()), total: cnt(), ok: 0, miss: new Set() };
  if (!q1.list.length) {
    const good = q1.total - q1.miss.size;
    $('#p').innerHTML = `<div class="box">${ic('sao', 'medal')}<h2>Xong ${q1.total} tiêu đề</h2><p>Đúng ngay lần đầu ${good} / ${q1.total}.${q1.miss.size ? ` Nên xem lại đoạn ${[...q1.miss].map(i => i + 1).sort((a, b) => a - b).join(', ')}.` : ' Sẵn sàng thi rồi!'}</p><div class="row"><button class="main" id="ag">Luyện lại</button><button id="ex">Sang phần thi</button></div></div>`;
    $('#ag').onclick = () => { q1 = null; t1quiz(); }; $('#ex').onclick = () => { m1 = 'thi'; q1 = null; titles(); }; return;
  }
  const i = q1.list[0], rev = Math.random() < .5;
  const near = shuffle([...Array(N).keys()].filter(k => k !== i)).sort((a, b) => (Math.abs(a - i) > 4) - (Math.abs(b - i) > 4)).slice(0, 3), opts = shuffle([i, ...near]);
  $('#p').innerHTML = `<div>${bar(q1.ok / q1.total)}<p class="soft" aria-live="polite">Đã xong ${q1.ok} / ${q1.total}</p></div><h2>${rev ? `“${BOOK[i].t}” là đoạn mấy?` : `Đoạn ${i + 1} có tiêu đề là gì?`}</h2><div class="quiz">${opts.map(o => `<button data-o="${o}">${rev ? 'Đoạn ' + (o + 1) : BOOK[o].t}</button>`).join('')}</div><div id="nx"></div>`;
  const here = q1;
  $$('.quiz button').forEach(b => b.onclick = () => {
    const ok = +b.dataset.o === i; $$('.quiz button').forEach(x => { x.disabled = true; if (+x.dataset.o === i) x.classList.add('ok'); });
    q1.list.shift();
    if (ok) { q1.ok++; setTimeout(() => q1 === here && $('.quiz') && t1quiz(), 650); }
    else { q1.miss.add(i); q1.list.push(i); b.classList.add('no'); $('#nx').innerHTML = '<button class="main">Câu tiếp</button>'; $('#nx button').onclick = t1quiz; $('#nx button').focus(); }
  });
}
function t1exam() {
  S.d1 ||= { order: shuffle(pool()), a: {} }; const d = S.d1, M = d.order.length;
  $('#p').innerHTML = `<p>Viết tiêu đề của ${M} đoạn theo trí nhớ. Chưa tính chữ hoa và dấu câu, nhưng phải đúng dấu tiếng Việt. ${M < N ? 'Đây là bài thi thử; thi đủ 22 và đúng hết thì mới đạt đợt 1.' : 'Đúng cả 22 là đạt đợt 1.'}</p>${S.e1 ? `<p class="fix">Bạn đã đạt đợt 1 ngày ${esc(S.e1)}.</p>` : ''}<ol class="list">${d.order.map(i => `<li><b class="n">${i + 1}</b><div><input id="t${i}" aria-label="Tiêu đề đoạn ${i + 1}" ${noAuto}><div class="fix" id="f${i}"></div></div></li>`).join('')}</ol><div id="r" aria-live="polite"></div><div class="row"><button class="main" id="go">Chấm bài</button></div>`;
  d.order.forEach(i => { const e = $('#t' + i); e.value = d.a[i] || ''; noPaste(e); e.oninput = () => { d.a[i] = e.value; save(); }; });
  $('#go').onclick = () => {
    let n = 0; d.order.forEach(i => { const e = $('#t' + i), ok = loose(e.value) === loose(BOOK[i].t); n += ok; e.readOnly = true; e.classList.add(ok ? 'ok' : 'no'); if (!ok) $('#f' + i).textContent = BOOK[i].t; });
    S.best1 = Math.max(S.best1 || 0, n); S.d1 = null; if (n === N) S.e1 ||= today(); save();
    $('#r').innerHTML = `<div class="box"><h2>Đúng ${n} / ${M}</h2><p>${n < M ? 'Xem lại những ô đỏ rồi thi lại nhé.' : M < N ? 'Giỏi lắm! Tăng thêm số tiêu đề rồi thi tiếp.' : 'Bạn đã qua đợt 1.'}</p>${n === N ? '<div><a class="btn" href="#dien-cho">Sang đợt 2</a></div>' : ''}</div>`;
    $('#go').textContent = 'Thi lại'; $('#go').onclick = titles; $('#r').scrollIntoView({ block: 'center' }); enroll();
  };
}

/* ---------- Đợt 2: điền chỗ trống ---------- */
let m2 = 'luyen', page = 0;
const words = v => v.split(' ').map(w => { const m = w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u); return { a: m[1], w: m[2], z: m[3] }; });
const VS = c => BOOK[c - 1].v;
function pick(c, vs, lv) { // ô trống = [từ bắt đầu, số từ]; mức Khó giấu cả cụm từ
  const out = {};
  vs.forEach(n => {
    const ws = words(VS(c)[n - 1]), got = [];
    if (lv === 'kho') { let i = Math.random() * 3 | 0; while (i < ws.length) { const len = Math.min(3 + (Math.random() * 3 | 0), ws.length - i); got.push([i, len]); i += len + 3 + (Math.random() * 2 | 0); } }
    else { const can = shuffle([...ws.keys()].filter(i => ws[i].w)), want = lv === 'de' ? (ws.length > 24 ? 2 : 1) : Math.max(1, Math.round(can.length * .2)); for (const i of can) { if (got.length >= want) break; if (!got.some(g => Math.abs(g[0] - i) < 2)) got.push([i, 1]); } }
    out[n] = got.sort((a, b) => a[0] - b[0]);
  });
  return out;
}
const span = (ws, i, len) => ws.slice(i, i + len).map((w, k) => (k ? w.a : '') + w.w + (k < len - 1 ? w.z : '')).join(' ');
function gapsHtml(c, bl) {
  return Object.keys(bl).map(Number).map(n => {
    const ws = words(VS(c)[n - 1]), out = [];
    for (let i = 0; i < ws.length;) { const g = bl[n].map(x => [x].flat()).find(x => x[0] === i); if (!g) { out.push(esc(ws[i].a + ws[i].w + ws[i].z)); i++; continue; }
      const len = g[1] || 1, w = span(ws, i, len); out.push(`${esc(ws[i].a)}<input class="gap${len > 1 ? ' long' : ''}" id="g${n}-${i}" data-w="${esc(w)}" style="width:${Math.round(w.length * (len > 1 ? .95 : 1)) + 3}ch" aria-label="Ô trống câu ${n}, ${len} từ" ${noAuto}>${esc(ws[i + len - 1].z)}`); i += len; }
    return `<p><sup>${n}</sup>${out.join(' ')}</p>`; }).join('');
}
const right = g => g.classList.contains('long') ? loose(g.value) === loose(g.dataset.w) : fits(g);
const reveal = g => { const f = document.createElement('span'); f.className = 'fix'; f.textContent = ' ' + g.dataset.w; g.after(f); };
function blanks() {
  const c = S.ch, V = VS(c).length, lv = S.l2 || 'de'; if (lv === 'de') m2 = 'luyen';
  app.innerHTML = `<div class="wrap"><h1>Điền chỗ trống</h1>${levels('l2', lv, ['Có từ gợi ý để kéo vào ô', 'Không gợi ý, tự gõ', 'Không gợi ý, giấu cả cụm từ'])}${chapters(c, i => [S.e2[i] === undefined ? 'chưa thi' : S.e2[i] + '%', S.e2[i] >= PASS2])}<div class="row sp"><h2>Đoạn ${c}. ${BOOK[c - 1].t}</h2>${lv === 'de' ? '' : seg('m2', [['luyen', 'Luyện 5 câu'], ['thi', 'Thi cả đoạn']], m2)}</div><div id="p" class="wrap in"></div></div>`;
  onSeg('l2', v => { S.l2 = v; save(); blanks(); });
  onSeg('m2', v => { m2 = v; page = 0; blanks(); });
  onSeg('chs', v => { S.ch = +v; page = 0; save(); blanks(); });
  center();
  if (m2 === 'thi') return f2exam(V, lv);
  const pages = Math.ceil(V / 5); page = Math.min(page, pages - 1);
  const vs = [...Array(V).keys()].map(i => i + 1).slice(page * 5, page * 5 + 5), bl = pick(c, vs, lv);
  $('#p').innerHTML = `<div class="scr">${gapsHtml(c, bl)}</div><div class="dock">${lv === 'de' ? '<div class="chips" id="cp"></div>' : ''}<div class="row">${lv === 'de' ? '' : '<button class="main" id="ck">Kiểm tra</button>'}<button id="pv" ${page ? '' : 'disabled'}>Trước</button><button id="nx" ${page < pages - 1 ? '' : 'disabled'}>Tiếp</button><button id="nw">Đổi ô trống</button><span class="soft">Câu ${vs[0]} đến ${vs.at(-1)}${lv === 'de' ? ', thi ở mức Trung bình hoặc Khó' : ''}</span></div></div>`;
  const turn = d => { page += d; blanks(); $('#p').scrollIntoView(); };
  $('#pv').onclick = () => turn(-1); $('#nx').onclick = () => turn(1); $('#nw').onclick = blanks;
  const gs = $$('.gap');
  if (lv === 'de') { const other = shuffle(vs.flatMap(n => words(VS(c)[n - 1])).map(w => w.w).filter(w => w && !gs.some(g => fits(g, w)))).slice(0, 2); return tray(gs, $('#cp'), other); }
  gs.forEach((g, i) => { g.oninput = () => g.classList.remove('no'); g.onkeydown = e => { if (e.key !== 'Enter' || e.isComposing || !g.value.trim()) return; if (right(g)) { g.classList.add('ok'); g.readOnly = true; gs.find((x, k) => k > i && !x.readOnly)?.focus(); } else { g.classList.add('no'); g.select(); } }; });
  $('#ck').onclick = () => {
    let bad = 0; gs.forEach(g => { if (g.readOnly) return; if (right(g)) { g.classList.add('ok'); g.readOnly = true; } else { bad++; g.classList.add('no'); } });
    if (!bad) return toast('Đúng hết rồi!');
    $('#ck').textContent = 'Xem đáp án'; $('#ck').onclick = () => { gs.filter(g => !g.readOnly).forEach(g => { g.readOnly = true; reveal(g); }); $('#ck').disabled = true; }; toast(`Còn ${bad} ô chưa đúng.`);
    gs.forEach(g => g.addEventListener('input', () => { if ($('#ck').textContent === 'Xem đáp án') { $('#ck').textContent = 'Kiểm tra'; $('#ck').onclick = check; } }, { once: true }));
  };
  const check = $('#ck').onclick;
}
function f2exam(V, lv) {
  const c = S.ch, key = lv === 'kho' ? c + 'k' : c, d = S.d2[key] ||= { b: pick(c, [...Array(V).keys()].map(i => i + 1), lv), a: {} };
  $('#p').innerHTML = `<p>Tự gõ hết các ô rồi chấm một lần. Đúng từ ${PASS2}% là đạt đoạn này. Bài làm dở vẫn được giữ lại.${S.h2?.[c] >= PASS2 ? ' <b class="fix">Bạn đã đạt đoạn này ở mức Khó.</b>' : ''}</p><div class="scr">${gapsHtml(c, d.b)}</div><div class="dock"><div id="r" aria-live="polite"></div><div class="row"><button class="main" id="go">Chấm bài</button></div></div>`;
  const gs = $$('.gap');
  gs.forEach((g, i) => { g.value = d.a[g.id] || ''; noPaste(g); g.oninput = () => { d.a[g.id] = g.value; save(); }; g.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) gs[i + 1]?.focus(); }; });
  $('#go').onclick = () => {
    let n = 0; gs.forEach(g => { const ok = right(g); n += ok; g.readOnly = true; g.classList.add(ok ? 'ok' : 'no'); if (!ok) reveal(g); });
    const p = Math.floor(n / gs.length * 100); S.e2[c] = Math.max(S.e2[c] || 0, p); if (lv === 'kho') (S.h2 ||= {})[c] = Math.max(S.h2[c] || 0, p); delete S.d2[key]; save();
    $('#r').innerHTML = `<h3>Đúng ${n} / ${gs.length} ô, ${p}%. ${p >= PASS2 ? 'Đạt!' : 'Chưa đạt, luyện thêm rồi thi lại nhé.'}</h3>`;
    $('#go').textContent = p >= PASS2 && c < N ? `Sang đoạn ${c + 1}` : 'Thi lại'; $('#go').onclick = () => { if (p >= PASS2 && c < N) S.ch++; save(); blanks(); scrollTo(0, 0); }; enroll();
  };
}

/* ---------- Đợt 3: từng câu từng chữ ---------- */
let show = 'doc', peek = false, review = null;
const masks = { doc: w => esc(w.a + w.w + w.z), an: (w, i) => i % 2 ? esc(w.a) + `<span class="hid" aria-hidden="true">${esc(w.w)}</span>` + esc(w.z) : esc(w.a + w.w + w.z), dau: w => esc(w.a) + (w.w ? esc(w.w[0]) + '<span class="soft">' + '·'.repeat(Math.min(5, w.w.length - 1)) + '</span>' : '') + esc(w.z) };
function verses() {
  const c = S.ch, V = VS(c), lv = review ? 'tb' : S.l3 || 'de'; S.vs = Math.min(S.vs, V.length);
  const n = S.vs, len = lv === 'kho' ? Math.min(3, V.length - n + 1) : 1, ks = [...Array(len).keys()].map(i => c + ':' + (n + i)), text = V.slice(n - 1, n - 1 + len).join(' ');
  const dk = lv === 'kho' ? ks[0] + 'k' : ks[0], name = ks[0] + (len > 1 ? '-' + (n + len - 1) : '');
  const typing = `${seg('sh', [['doc', 'Đọc'], ['an', 'Che bớt'], ['dau', 'Chữ đầu'], ['kin', 'Che hết']], show)}<div class="scr" id="tx"></div>
  <div class="box"><label for="ta"><b>Viết lại ${len > 1 ? `liền ${len} câu` : 'cả câu'}</b></label><textarea id="ta" ${noAuto}></textarea><p class="soft">Che hết rồi viết đúng thì mới tính là thuộc.${lv === 'kho' ? ' Mức này chấm cả chữ hoa.' : ''}</p>${lv === 'kho' ? '' : `<label class="ck"><input type="checkbox" id="st" ${S.strict ? 'checked' : ''}>Chấm cả chữ hoa, chữ thường</label>`}<div class="row"><button class="main" id="go">Chấm bài</button><button id="nx">Câu tiếp</button></div><div id="r" aria-live="polite"></div></div>`;
  app.innerHTML = `<div class="wrap">${review ? `<div class="row sp"><h1>Ôn lại</h1><span class="soft">Còn ${review.length} câu</span></div>` : `<h1>Từng câu từng chữ</h1>${levels('l3', lv, ['Kéo các cụm từ về đúng chỗ', 'Không gợi ý, viết từng câu', 'Không gợi ý, viết liền 3 câu'])}${chapters(c, i => [inCh(i) + '/' + VS(i).length, inCh(i) === VS(i).length])}<div class="chs vs" id="vs">${V.map((_, i) => `<button data-v="${i + 1}" aria-label="Câu ${i + 1}" class="${S.v[c + ':' + (i + 1)] ? 'done' : ''}" aria-pressed="${i + 1 >= n && i + 1 < n + len}">${i + 1}</button>`).join('')}</div>`}
  <div class="row sp"><h2>Khải Huyền ${name}</h2><button class="say" id="say" hidden>Nghe đọc</button></div>${lv === 'de' ? '<div id="p" class="wrap in"></div>' : typing}</div>`;
  center(); findVoice();
  onSeg('l3', v => { S.l3 = v; save(); show = 'doc'; verses(); });
  onSeg('chs', v => { S.ch = +v; S.vs = 1; save(); show = 'doc'; verses(); });
  onSeg('vs', v => { S.vs = +v; save(); show = 'doc'; verses(); });
  const next = () => {
    if (review) { review = review.filter(x => x !== ks[0]); if (!review.length) { review = null; toast('Ôn xong hết rồi!'); location.hash = ''; return; } [S.ch, S.vs] = review[0].split(':').map(Number); show = 'kin'; }
    else { if (n + len <= V.length) S.vs = n + len; else if (c < N) { S.ch++; S.vs = 1; } show = 'doc'; }
    save(); verses(); };
  if (lv === 'de') { // xếp lại câu từ các cụm từ
    const ws = words(text), size = Math.max(2, Math.ceil(ws.length / 9)), parts = []; for (let i = 0; i < ws.length; i += size) parts.push([i, Math.min(size, ws.length - i)]);
    if (parts.length > 1 && parts.at(-1)[1] === 1) { parts.pop(); parts.at(-1)[1]++; }
    $('#p').innerHTML = `<div class="scr">${gapsHtml(c, { [n]: parts })}</div><div class="dock flow"><div class="chips" id="cp"></div><div class="row"><button id="see">Xem câu gốc</button><button id="nx">Câu tiếp</button><span class="soft">Muốn được tính là thuộc, hãy viết lại ở mức Trung bình hoặc Khó.</span></div></div>`;
    const gs = $$('.gap'); tray(gs, $('#cp'), [], () => $('#nx').classList.add('main'));
    $('#see').onclick = () => { const s = $('#see').dataset.on = $('#see').dataset.on ? '' : '1'; $('#see').textContent = s ? 'Che câu gốc' : 'Xem câu gốc'; gs.forEach(g => g.classList.contains('ok') || (g.value = s ? g.dataset.w : '')); };
    $('#say').onclick = () => say(text); $('#nx').onclick = next; return;
  }
  hard = lv === 'kho';
  const ta = $('#ta'), draw = () => { $('#tx').innerHTML = show === 'kin' ? '<span class="soft">Câu gốc đang được che.</span>' : words(text).map(masks[show]).join(' '); };
  ta.value = S.d3[dk]?.t || ''; peek = !!S.d3[dk]?.p; draw(); noPaste(ta);
  const keep = () => { if (ta.value) S.d3[dk] = { t: ta.value, p: peek }; else delete S.d3[dk]; save(); };
  onSeg('sh', v => { show = v; if (v !== 'kin' && ta.value.trim()) { peek = true; keep(); } $$('#sh button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); draw(); });
  $('#say').onclick = () => { if (ta.value.trim()) { peek = true; keep(); } say(text); };
  if ($('#st')) $('#st').onchange = e => { S.strict = e.target.checked; save(); };
  ta.oninput = () => { if (!ta.value.trim()) peek = false; else if (show !== 'kin') peek = true; keep(); };
  $('#nx').onclick = next;
  $('#go').onclick = () => {
    if (!ta.value.trim()) return ta.focus();
    const d = diff(text, ta.value), bad = d.filter(x => x[0]).length, r = $('#r');
    if (bad) {
      if (review) { S.v[ks[0]] = { n: 0, d: Date.now() }; save(); }
      r.innerHTML = `<h3>Còn ${bad} chỗ chưa đúng</h3><p class="soft">Gạch ngang là thừa hoặc sai, xanh là chữ đúng còn thiếu. Xóa hết rồi viết lại từ đầu để được tính.</p><p class="scr diff">${d.map(([t, w]) => t ? `<${t}>${esc(w)}</${t}>` : esc(w)).join(' ').replace(/ ([,.;:!?])(?= |$)/g, '$1')}</p>`;
      peek = true; keep(); return;
    }
    if (peek) { r.innerHTML = '<h3>Đúng hết!</h3><p>Lần này bạn còn nhìn câu gốc. Che hết và viết lại một lần nữa để được tính.</p><div><button id="ag">Che hết, viết lại</button></div>'; $('#ag').onclick = () => { ta.value = ''; peek = false; keep(); show = 'kin'; verses(); $('#ta').focus(); }; return; }
    ks.forEach(k => { const o = S.v[k], step = o ? Math.min(o.n + 1, GAPS.length - 1) : 0; if (!o || o.d <= Date.now()) S.v[k] = { n: step, d: Date.now() + GAPS[step] * DAY }; if (hard) S.v[k].h = 1; });
    delete S.d3[dk]; save(); toast('Đúng từng chữ, từng dấu!'); ta.value = '';
    if (!enroll()) next();
  };
}

/* ---------- Đọc ---------- */
function read() {
  const c = S.ch, b = BOOK[c - 1];
  app.innerHTML = `<div class="wrap"><h1>Đoạn ${c}</h1>${seg('chs', BOOK.map((_, i) => [i + 1, i + 1]), c)}<div class="scr">${b.v.map((v, i) => b.h.filter(h => h[0] === i + 1).map(h => `<h3>${h[1]}</h3>`).join('') + `<p><sup>${i + 1}</sup>${esc(v)}</p>`).join('')}</div><div class="row"><button id="pv" ${c > 1 ? '' : 'disabled'}>Đoạn trước</button><button id="nx" ${c < N ? '' : 'disabled'}>Đoạn sau</button></div></div>`;
  const go = v => { S.ch = +v; S.vs = 1; save(); read(); scrollTo(0, 0); };
  center(); onSeg('chs', go); $('#pv').onclick = () => go(c - 1); $('#nx').onclick = () => go(c + 1);
}

/* ---------- Sách sự sống ---------- */
function enroll() { // đủ ba đợt thì mời ghi tên
  if (!all() || S.book.some(b => b.name === S.name && S.name)) return false;
  toast('Bạn đã xong cả ba đợt!'); location.hash = '#sach'; return true;
}
const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const report = () => `Học thuộc Khải Huyền (bản 1925)\nTên: ${S.name || '(chưa ghi)'}\nĐợt 1, 22 tiêu đề: ${S.e1 ? 'đạt ngày ' + S.e1 : 'chưa đạt'}\nĐợt 2, điền chỗ trống: ${done2()}/${N} đoạn\nĐợt 3, từng câu từng chữ: ${done3()}/${TOTAL} câu`;
function book() {
  const need = [!S.e1 && 'thi 22 tiêu đề', done2() < N && `${N - done2()} đoạn điền chỗ trống`, done3() < TOTAL && `${TOTAL - done3()} câu học thuộc`].filter(Boolean);
  app.innerHTML = `<div class="wrap"><h1>Sách sự sống</h1><p>Ai thi đủ cả ba đợt thì được ghi tên vào đây. Đây là sổ khích lệ việc học của tổ.</p>
  <div class="book"><div class="leaf"><p class="scr">“${BOOK[2].v[4]}” <small>Khải Huyền 3:5</small></p>${S.book.length ? `<ul class="list">${S.book.map(b => `<li>${esc(b.name)}<small>Hoàn thành ngày ${esc(b.date)}</small></li>`).join('')}</ul>` : '<p>Chưa có tên nào. Mong bạn là người đầu tiên.</p>'}</div></div>
  <div class="box"><label for="nm"><b>Tên của bạn</b></label><input id="nm" maxlength="60" autocomplete="name"><p>${need.length ? 'Còn lại: ' + need.join(', ') + '.' : 'Bạn đã đủ cả ba đợt.'}</p><div class="row"><button class="main" id="en" ${need.length ? 'disabled' : ''}>Ghi tên vào sách</button><button id="rp">Chép kết quả gửi tổ trưởng</button></div></div>
  <details><summary>Chuyển tiến độ sang máy khác</summary><div class="box"><p>Chép mã ở máy cũ, dán vào máy mới rồi nhấn Nạp mã. Tiến độ đang có trên máy mới sẽ được thay bằng mã này.</p><textarea id="cd" aria-label="Mã tiến độ" spellcheck="false"></textarea><div class="row"><button id="ex">Chép mã máy này</button><button id="im">Nạp mã</button></div></div></details></div>`;
  const nm = $('#nm'); nm.value = S.name; nm.oninput = () => { S.name = nm.value.trim(); save(); };
  const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Đã chép.'); } catch { $('details').open = true; $('#cd').value = t; $('#cd').select(); toast('Hãy tự chép phần chữ trong ô bên dưới.'); } };
  $('#en').onclick = () => { if (!S.name) return nm.focus(), toast('Ghi tên bạn trước nhé.'); if (!S.book.some(b => b.name === S.name)) S.book.push({ name: S.name, date: today() }); save(); book(); };
  $('#rp').onclick = () => copy(report()); $('#ex').onclick = () => copy(code());
  $('#im').onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#cd').value.trim())))); if (!o || typeof o.v !== 'object' || typeof o.e2 !== 'object' || !Array.isArray(o.book)) throw 0; S = { ...fresh(), ...o }; save(); book(); toast('Đã nạp tiến độ.'); } catch { toast('Mã chưa đúng, hãy chép lại cả đoạn mã.'); } };
}

/* ---------- Điều hướng ---------- */
const startReview = () => { review = due(); if (!review.length) { review = null; location.replace('#'); return; } [S.ch, S.vs] = review[0].split(':').map(Number); show = 'kin'; verses(); };
function route() {
  const h = location.hash.slice(1); self.speechSynthesis?.cancel(); if (h !== 'on-lai') review = null; hard = false; if (h === 'thuoc-long') { show = 'doc'; if (!done3()) S.ch = S.vs = 1; }
  ({ 'tieu-de': titles, 'dien-cho': blanks, 'thuoc-long': verses, 'on-lai': startReview, doc: read, sach: book }[h] || home)();
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo(0, 0);
}
addEventListener('hashchange', route); route();
}
