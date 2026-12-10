/* Animations SVG génériques pour les nouveaux chapitres : ['g', {k:'chain'|'tree'|'stack'|'queue'|'rows'|'bars', ...}]. Repère 480 x 270. */
{
const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const S = (d, ex = '') => `style="--d:${d}s;${ex}"`;
const T = (x, y, s, c = '', an = '', d = 0, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c} ${an}" ${S(d)}>${E(s)}</text>`;
const R = (x, y, w, h, c = 'bx', an = '', d = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${c} ${an}" ${S(d)}/>`;
const G = (s, an = '', d = 0) => `<g class="${an}" ${S(d)}>${s}</g>`;
const f = n => Math.round(n * 10) / 10;
const A = (x1, y1, x2, y2, c = '', d = 0) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 9 * Math.cos(a), hy = y2 - 9 * Math.sin(a), px = 5 * Math.sin(a), py = -5 * Math.cos(a);
  return `<g class="ar ${c}"><path pathLength="1" d="M${x1} ${y1}L${f(hx)} ${f(hy)}" class="dr" ${S(d)}/><polygon points="${x2},${y2} ${f(hx + px)},${f(hy + py)} ${f(hx - px)},${f(hy - py)}" class="fo" ${S(d + .4)}/></g>`;
};
const note = (s, d) => s ? T(240, 256, s, 'lb', 'fi', d) : '';

const K = {
  chain(o) {
    const n = o.n, w = 62, gap = n.length > 1 ? Math.min(52, (440 - n.length * w) / (n.length - 1)) : 0, tot = n.length * w + (n.length - 1) * gap + (o.circ ? 0 : 76);
    const x0 = Math.max(12, (480 - tot) / 2), cy = 120; let s = '';
    n.forEach((t, i) => {
      const x = x0 + i * (w + gap), d = .15 + i * .25, hot = (o.hl || []).includes(i);
      s += G(R(x, cy - 22, w, 44, hot ? 'hot' : 'bx') + T(x + w / 2, cy + 5, t, 'sm'), 'pop', d);
      if (o.dbl) s += T(x + 8, cy - 28, 'prev', 'sm tm', 'fi', d, 'start');
      if (i < n.length - 1) {
        s += A(x + w, cy - (o.dbl ? 7 : 0), x + w + gap, cy - (o.dbl ? 7 : 0), '', d + .15);
        if (o.dbl) s += A(x + w + gap, cy + 9, x + w, cy + 9, 'pk', d + .25);
      }
    });
    const last = x0 + (n.length - 1) * (w + gap);
    if (o.circ) {
      const a = x0 + w / 2, b = last + w / 2;
      s += `<g class="ar pk"><path pathLength="1" d="M${f(b)} ${cy - 22}C${f(b)} ${cy - 92} ${f(a)} ${cy - 92} ${f(a)} ${cy - 25}" class="dr" ${S(1.3)}/><polygon points="${f(a)},${cy - 22} ${f(a - 5)},${cy - 32} ${f(a + 5)},${cy - 32}" class="fo" ${S(2)}/></g>` + T(240, cy - 86, 'le dernier pointe vers le premier', 'sm tp', 'fi', 1.6);
    } else {
      s += A(last + w, cy - (o.dbl ? 7 : 0), last + w + 30, cy - (o.dbl ? 7 : 0), '', 1.2) + G(R(last + w + 32, cy - 16, 44, 32, 'ro') + T(last + w + 54, cy + 5, 'NULL', 'sm tm'), 'fi', 1.4);
    }
    if (o.head !== false) s += G(T(x0 + w / 2, cy + 58, 'head', 'sm tp') + A(x0 + w / 2, cy + 44, x0 + w / 2, cy + 26, 'pk', 0), 'fi', .1);
    if (o.tail) s += G(T(last + w / 2, cy + 58, 'tail', 'sm tp') + A(last + w / 2, cy + 44, last + w / 2, cy + 26, 'pk', 0), 'fi', .9);
    return (o.title ? T(240, 28, o.title, 'hd', 'fi', 0) : '') + s + note(o.note, 2.2);
  },
  tree(o) {
    const pos = [], walk = (t, dep) => { if (!t) return; walk(t.l, dep + 1); t.dep = dep; t.i = pos.length; pos.push(t); walk(t.r, dep + 1); };
    walk(o.t, 0);
    const m = pos.length, X = i => m > 1 ? 36 + i * 408 / (m - 1) : 240, Y = d => 42 + d * 58;
    const seq = [], pre = t => { if (t) { seq.push(t); pre(t.l); pre(t.r); } }, ino = t => { if (t) { ino(t.l); seq.push(t); ino(t.r); } }, post = t => { if (t) { post(t.l); post(t.r); seq.push(t); } };
    ({ pre, in: ino, post }[o.order] || (() => {}))(o.t);
    const when = new Map(seq.map((t, i) => [t, i]));
    let s = '', e = '';
    pos.forEach(t => { [t.l, t.r].forEach(c => { if (c) e += `<line x1="${f(X(t.i))}" y1="${Y(t.dep)}" x2="${f(X(c.i))}" y2="${Y(c.dep)}" class="br fo" ${S(.1)}/>`; }); });
    pos.forEach(t => {
      const d = o.order ? .3 + when.get(t) * .55 : .1 + t.dep * .25, hot = (o.hl || []).includes(t.v) || (o.leaves && !t.l && !t.r);
      s += G(`<circle cx="${f(X(t.i))}" cy="${Y(t.dep)}" r="17" class="${hot ? 'nbp' : 'nb'}"/>` + T(X(t.i), Y(t.dep) + 5, t.v, 'sm ' + (hot ? 'tk' : 'tw')), 'pop', d);
      if (o.order) s += T(X(t.i), Y(t.dep) + 36, when.get(t) + 1, 'sm tp', 'fi', d + .15);
      const lab = o.lab && o.lab[t.v]; if (lab) s += T(X(t.i) + (t.i < m / 2 ? -24 : 24), Y(t.dep) - 18, lab, 'sm tp', 'fi', .9, t.i < m / 2 ? 'end' : 'start');
    });
    const out = seq.length ? T(240, 252, seq.map(t => t.v).join('  →  '), 'bg tp', 'fi', .3 + seq.length * .55) : '';
    return e + s + out + (o.note ? T(240, 258, o.note, 'lb', 'fi', 1.4) : '');
  },
  stack(o) {
    const it = o.items, bx = 150, h = 34; let s = '';
    s += `<path d="M${bx - 8} 40V${230}H${bx + 158}V40" class="dash"/>`;
    it.forEach((t, i) => {
      const y = 228 - (i + 1) * (h + 4), top = i == it.length - 1, box = R(bx, y, 150, h, top ? 'hot' : 'bx') + T(bx + 75, y + 22, t, 'sm');
      if (top && o.op == 'push') s += `<g class="fly" style="--d:.8s;--fy:-70px;--t:.7s">${box}</g>`;
      else if (top && o.op == 'pop') s += `<g class="out" style="--d:1.6s"><g class="pop" style="--d:.1s">${box}</g></g>`;
      else s += G(box, 'pop', .1 + i * .15);
    });
    const ty = 228 - it.length * (h + 4);
    s += G(A(bx + 214, ty + 16, bx + 160, ty + 16, 'pk', 0) + T(bx + 218, ty + 21, 'sommet', 'sm tp', '', 0, 'start'), 'fi', 1);
    if (o.op) s += T(40, 70, o.op, 'hd tp', 'fi', .4, 'start') + T(40, 92, o.op == 'push' ? 'ajoute au sommet' : 'retire le sommet', 'lb', 'fi', .6, 'start');
    return s + (o.txt || []).map((l, i) => T(20, 150 + i * 22, l, 'lb', 'fi', 1.2 + i * .3, 'start')).join('') + note(o.note, 2);
  },
  queue(o) {
    const it = o.items, w = 66, gap = 6, tot = it.length * (w + gap) - gap, x0 = (480 - tot) / 2, cy = 120; let s = '';
    it.forEach((t, i) => { s += G(R(x0 + i * (w + gap), cy - 22, w, 44, i == 0 ? 'ok' : i == it.length - 1 ? 'hot' : 'bx') + T(x0 + i * (w + gap) + w / 2, cy + 5, t, 'sm'), 'pop', .1 + i * .15); });
    s += G(A(x0 - 6, cy - 50, x0 + w / 2, cy - 26, '', 0) + T(x0 - 8, cy - 58, 'sortie : dequeue (head)', 'sm to', '', 0, 'start'), 'fi', 1);
    s += G(A(x0 + tot + 6, cy + 56, x0 + tot - w / 2, cy + 26, 'pk', 0) + T(x0 + tot + 8, cy + 76, 'entrée : enqueue (tail)', 'sm tp', '', 0, 'end'), 'fi', 1.4);
    return (o.title ? T(240, 28, o.title, 'hd', 'fi', 0) : '') + s + note(o.note, 2);
  },
  rows(o) {
    const n = o.rows.length, h = Math.min(40, 200 / n);
    return (o.title ? T(240, 26, o.title, 'hd', 'fi', 0) : '') + o.rows.map((r, i) => {
      const y = 44 + i * (h + 6), hot = (o.hot || []).includes(i);
      return G(R(20, y, 440, h, hot ? 'hot' : 'bx') + T(34, y + h / 2 + 5, r[0], 'sm ' + (hot ? 'tp' : ''), '', 0, 'start') + (r[1] != null ? T(448, y + h / 2 + 5, r[1], 'sm tm', '', 0, 'end') : ''), 'fi', .15 + i * .3);
    }).join('') + note(o.note, .3 + n * .3);
  },
  bars(o) {
    const v = o.vals, n = v.length, w = Math.min(54, 400 / n - 8), mx = Math.max(...v), x0 = (480 - n * (w + 8) + 8) / 2; let s = '';
    v.forEach((a, i) => { const h = Math.max(14, a / mx * 150), x = x0 + i * (w + 8), hot = (o.hi || []).includes(i);
      s += G(R(x, 200 - h, w, h, hot ? 'hot' : 'bx') + T(x + w / 2, 200 - h / 2 + 5, a, 'sm' + (hot ? ' tp' : '')), 'pop', .1 + i * .12);
      if (o.names) s += T(x + w / 2, 222, o.names[i], 'sm tm', 'fi', .3 + i * .12); });
    return (o.title ? T(240, 26, o.title, 'hd', 'fi', 0) : '') + s + note(o.note, 1.4);
  }
};
const old = window.viz;
window.viz = v => v && v[0] == 'g' ? `<svg viewBox="0 0 480 270" role="img" aria-label="Animation qui illustre la réponse">${K[v[1].k](v[1])}</svg>` : old(v);
}
