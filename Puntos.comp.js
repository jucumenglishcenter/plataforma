/* Puntos.comp.js · PUNTOS-SEMANA-V1 (31-dic-2026 · valores y premios aprobados por Ari el 23-dic en el espejo)
 * Los puntos de la semana reemplazan al XP: empiezan en cero cada lunes y solo sirven para elegir a los campeones.
 *  · UNA sola cuenta (semana()) para la tabla, el detalle del alumno y los campeones.
 *  · Cada día: meta 20 · racha 5/10/15 · práctica de hoy completa 30 · materiales nuevos aprobados 10 (máx. 3) · un Extra 15 · repasar o regar 10 · palabra 5.
 *  · En la semana: 5 días de meta 100 · tarea a tiempo 25 (una con varios pasos vale por una) · clase 10 · participación 5 (máx. 3 por clase).
 *  · Día sin practicar −10: domingo y días de pausa libres, el escudo cubre uno por semana, nunca bajo cero.
 * Datos: daily_sessions (minutos y materiales por día), attendance, submissions y app_settings:
 *   pers_<id> (guía completa y palabra por día) · pts_<id> { ap:{ <mod:act>: día en que lo aprobó por primera vez } }, lo escribe el equipo del alumno.
 *   liga_<grupo>_<lunes> { list, mej }: campeones de esa semana. La escribe el primero que entra con todo cargado y nadie la pisa.
 *   ligae_<grupo>_<lunes> { e paisaje, f frase, s 'rev'|'ok'|'no', id }: lo que elige el 1.º y la revisión del teacher.
 *   podp_<id> { n }: premios de 4 podios ya entregados en clase. */
(function () {
  const D = () => window.JUCUM_DATA, SB = () => window.JUCUM_SB && window.JUCUM_SB.getClient(), J = () => window.JUCUM_DAY, PJ = () => window.JUCUM_PERS;
  const DESDE = '2026-12-28', KP = 'jucum_pts_v1', KL = 'jucum_liga_v1', KT = 'jucum_ptstabla_v1', KV = 'jucum_ptsvisto_v1';
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }, pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const obj = v => { if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } } return v && typeof v === 'object' ? v : null; };
  const lunes = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); return x.toISOString().slice(0, 10); }; /* día-ok */
  const esteLunes = () => lunes(J().today()), lunesPasado = () => J().add(esteLunes(), -7), ev = () => { try { window.dispatchEvent(new CustomEvent('jucum-pts')); } catch (e) {} };
  const xpd = r => r >= 14 ? 15 : r >= 7 ? 10 : 5, FUERA = /^(retirad|retired|inactiv|baja|withdrawn)/i, aud = g => D().isAuditGroup(g);
  const grupo = g => (D().STUDENTS || []).filter(s => s.group === g && !s.closedAt && !FUERA.test(String(s.status || '')));
  const PTD = [['m', '⏱️', 'Llegar a tu meta de minutos', 20, 1], ['h', '🎯', 'Completar tu práctica de hoy', 30, 1], ['a', '📚', 'Aprobar materiales nuevos', 10, 3], ['e', '⭐', 'Hacer un Extra', 15, 1], ['n', '🧠', 'Repasar con Neuro o regar una planta', 10, 1], ['p', '💬', 'Guardar la palabra del día', 5, 1]];
  const PTW = [['5 días cumpliendo tu meta', 100], ['Cada tarea entregada a tiempo. Si tiene varios pasos, suma al terminarla', 25], ['Cada clase a la que vienes', 10], ['Cada vez que participas en clase, hasta 3 por clase', 5]];

  /* ── datos del grupo ── */
  const G = {}, EN = {}; let CAT = null, nCat = 0;
  const tipoDe = k => { const M = D().MODULE_CATALOG || {}, n = Object.keys(M).reduce((a, l) => a + M[l].reduce((b, m) => b + (m.activities || []).length, 0), 0); if (!CAT || n !== nCat) { CAT = {}; nCat = n; Object.keys(M).forEach(l => M[l].forEach(m => (m.activities || []).forEach(a => { CAT[m.id + ':' + a.id] = a.extra ? 'e' : a.type === 'quizlet' ? 'q' : 'a'; }))); } return CAT[k] || ''; };
  const minutosListos = () => !!(window.__JEC_DAYMIN && window.__JEC_DAYACT && window.__JEC_OK && window.__JEC_OK.days && window.__JEC_OK.weeks);
  const todas = async f => { let o = [], i = 0; for (;;) { const r = await f(i, i + 999); if (r.error) throw r.error; o = o.concat(r.data || []); if ((r.data || []).length < 1000) return o; i += 1000; } };
  function trae(g, fuerza) {
    if (!g || !SB()) return Promise.resolve(); if (EN[g]) return EN[g]; if (!fuerza && G[g] && Date.now() - G[g].at < 120000) return Promise.resolve();
    const sb = SB(), ids = grupo(g).map(s => s.id), l0 = lunesPasado(); if (!ids.length) return Promise.resolve();
    return EN[g] = (async () => {
      const [ap, at, su, li] = await Promise.all([
        todas((a, b) => sb.from('app_settings').select('key,value').in('key', [].concat(...ids.map(i => ['pers_' + i, 'pts_' + i, 'podp_' + i]))).order('key').range(a, b)),
        todas((a, b) => sb.from('attendance').select('date,student_id,status,participation').in('student_id', ids).gte('date', l0).order('date').order('student_id').range(a, b)),
        todas((a, b) => sb.from('submissions').select('assignment_id,student_id,submitted_at,status').in('student_id', ids).gte('submitted_at', l0 + 'T05:00:00Z').order('id').range(a, b)),
        todas((a, b) => sb.from('app_settings').select('key,value').like('key', 'liga%\\_' + g + '\\_%').order('key').range(a, b)),
      ]);
      const o = { at: Date.now(), pers: {}, pts: {}, podp: {}, att: at, sub: {}, liga: {}, elige: {} };
      ap.forEach(x => { const i = x.key.indexOf('_'); o[x.key.slice(0, i)][x.key.slice(i + 1)] = obj(x.value) || {}; });
      su.forEach(x => { if (x.status === 'draft' || x.status === 'void') return; (o.sub[x.student_id] = o.sub[x.student_id] || {})[x.assignment_id] = x.submitted_at; });
      li.forEach(x => { const w = x.key.slice(-10), v = obj(x.value); if (v) o[x.key.indexOf('ligae_') === 0 ? 'elige' : 'liga'][w] = v; });
      G[g] = o; const C = lee(KL, {}); C[g] = { liga: o.liga, elige: o.elige }; pon(KL, C);
      await congela(g);
    })().catch(e => { try { console.warn('puntos:', e && e.message); } catch (x) {} }).then(() => { delete EN[g]; ev(); });
  }

  /* ── la cuenta ── */
  function dias(st) {
    if (st.streakInfo && (st.streakInfo.days || []).length) return st.streakInfo.days;
    const d = D(), i = d.computeStreakInfo ? d.computeStreakInfo(st, 0) : null; return (i && i.days) || [];
  }
  const nomTarea = a => { try { const X = window.JUCUM_DOCSETS; if (X && X.isDocset(a)) { const m = X.meta(a); if (m && m.mode === 'class') return null; if (m && !(X.isExtra && X.isExtra(a))) return 'doc:' + mtDocName(m); } } catch (e) {} return a.id; };
  function tareas(st, o) {   // [día] de cada tarea terminada a tiempo; una con varios pasos vale por una
    const T = window.JUCUM_TASKS, S = o.sub[st.id] || {}, R = {}; if (!T) return [];
    (T.assignmentsForStudent(st) || []).forEach(a => { const k = nomTarea(a); if (k) (R[k] = R[k] || []).push(a); });
    return Object.keys(R).map(k => { let u = ''; for (const a of R[k]) { let at = S[a.id]; if (!at) { const s = T.getSubmission(a.id, st.id); at = s && s.submittedAt; if (!at) return null; } const due = (T.dueFor ? T.dueFor(a, st.id) : a.dueAt) || null; if (due && Date.parse(at) > Date.parse(due)) return null; if (at > u) u = at; } return J().of(u); }).filter(Boolean);
  }
  function semana(st, lun) {
    const o = G[st.group]; if (!o || !minutosListos()) return null;
    const id = st.id, hoy = J().today(), I = {}; dias(st).forEach(x => { I[x.d] = x; });
    const DM = (window.__JEC_DAYMIN || {})[id] || {}, DA = (window.__JEC_DAYACT || {})[id] || {}, pe = lee('jucum_pers_v1', {})[id] || o.pers[id] || {}, ap = (lee(KP, {})[id] || o.pts[id] || {}).ap || {}, TA = tareas(st, o), alta = st.createdAt ? J().of(st.createdAt) : '';
    const A = {}; Object.keys(ap).forEach(k => { const q = tipoDe(k); if (ap[k] && q && q !== 'q') { const z = A[ap[k]] = A[ap[k]] || { a: 0, e: 0 }; z[q]++; } });
    let tot = 0, esc = 1, cum = 0, nT = 0, nC = 0, nP = 0, ho = [0, 0, 0, 0, 0, 0], hr = 0; const W = [];
    for (let i = 0; i < 7; i++) {
      const d = J().add(lun, i); if (d > hoy) { W.push({ v: null }); continue; }
      const x = I[d] || {}, min = Math.max(DM[d] || 0, x.m || 0), ks = Object.keys(DA[d] || {}), z = A[d] || { a: 0, e: 0 };
      const h = [x.st === 'on' ? 1 : 0, (pe.guia || []).indexOf(d) >= 0 ? 1 : 0, Math.min(3, z.a), Math.min(1, z.e), ks.some(k => /:(mixed$|riego)/.test(k)) ? 1 : 0, (pe.pal || []).indexOf(d) >= 0 ? 1 : 0];
      let v = PTD.reduce((a, q, j) => a + h[j] * q[3], 0) + (h[0] ? xpd(x.streak || 1) : 0), sh = 0;
      if (h[0] && ++cum === 5) v += 100;
      const t = TA.filter(q => q === d).length, at = o.att.find(q => q.date === d && q.student_id === id), c = at && (at.status === 'asistio' || at.status === 'tarde') ? 1 : 0, p = c ? Math.min(3, at.participation || 0) : 0;
      nT += t; nC += c; nP += p; v += t * 25 + c * 10 + p * 5;
      if (x.st === 'shield') { esc = 0; sh = 1; }
      const nada = !min && !ks.length && !h.some(Boolean);
      if (nada && d < hoy && i < 6 && d >= alta && !sh && !D().isPausedDay(d, st.group, id)) { if (esc) { esc = 0; sh = 1; } else v -= 10; }
      v = Math.max(-tot, v) || 0; tot += v; W.push({ v: v, esc: sh && v <= 0 ? 1 : 0 });
      if (d === hoy) { ho = h; hr = x.streak || 0; }
    }
    const ex = []; if (cum >= 5) ex.push(['5 días cumpliendo la meta', 100]); if (nT) ex.push([nT + (nT === 1 ? ' tarea a tiempo' : ' tareas a tiempo'), nT * 25]); if (nC) ex.push([nC + (nC === 1 ? ' clase' : ' clases'), nC * 10]); if (nP) ex.push([nP + (nP === 1 ? ' participación' : ' participaciones'), nP * 5]);
    const j = J().parse && Math.round((Date.parse(hoy) - Date.parse(lun)) / 864e5);
    return { tot, D: W, ex, hoy: ho, hv: W[j] ? W[j].v || 0 : 0, r: hr };
  }
  function tabla(g, lun) {
    const w = lun || esteLunes(), L = grupo(g).map(s => { const x = semana(s, w); return x && { student: s, xp: x.tot }; });
    if (L.length && L.every(Boolean)) { L.sort((a, b) => b.xp - a.xp || a.student.fullName.localeCompare(b.student.fullName)); if (!lun) { const C = lee(KT, {}); C[g] = { w, l: L.map(r => [r.student.id, r.xp]) }; pon(KT, C); } return L; }
    const C = lee(KT, {})[g], by = {}; if (C && C.w === w) C.l.forEach(q => { by[q[0]] = q[1]; });
    return grupo(g).map(s => ({ student: s, xp: by[s.id] || 0 })).sort((a, b) => b.xp - a.xp);
  }
  const listo = g => !!G[g] && minutosListos();

  /* ── campeones ── */
  const calcula = (g, w) => {
    const L = tabla(g, w).filter(r => r.xp > 0).slice(0, 3).map((r, i) => ({ id: r.student.id, name: r.student.fullName, xp: r.xp, rank: i + 1 })), DM = window.__JEC_DAYMIN || {};
    const sum = (s, l) => { let t = 0; for (let i = 0; i < 7; i++) t += (DM[s.id] || {})[J().add(l, i)] || 0; return Math.round(t); };
    const M = grupo(g).map(s => { const a = sum(s, J().add(w, -7)), b = sum(s, w); return { id: s.id, name: s.fullName, min: a > 0 ? b - a : 0 }; }).filter(q => q.min > 0).sort((a, b) => b.min - a.min)[0];
    return { list: L, mej: M || null };
  };
  async function congela(g) {
    const o = G[g], w = lunesPasado(), gr = (D().GROUPS || []).find(x => x.id === g); if (!o || w < DESDE || o.liga[w] || aud(g) || (gr && gr.finishedAt) || !minutosListos()) return;
    const v = calcula(g, w); if (!v.list.length) return;
    const k = 'liga_' + g + '_' + w, r = await SB().from('app_settings').upsert({ key: k, value: v }, { onConflict: 'key', ignoreDuplicates: true }); if (r.error) return;
    const c = await SB().from('app_settings').select('value').eq('key', k).maybeSingle(); o.liga[w] = obj(c.data && c.data.value) || v;
    const C = lee(KL, {}); C[g] = { liga: o.liga, elige: o.elige }; pon(KL, C);
  }
  /* los minutos pueden llegar después que lo demás: se vuelve a intentar */
  let fila = Promise.resolve(); window.addEventListener('jucum-streak-change', () => { Object.keys(G).forEach(g => { if (!G[g].liga[lunesPasado()]) fila = fila.then(() => congela(g)).then(ev, () => {}); }); });
  const pedidos = {};
  function liga(g) {   // { week, list, mej, e, f, s }
    const w = lunesPasado(), o = G[g] || lee(KL, {})[g] || {}, L = aud(g) ? (listo(g) ? calcula(g, w) : null) : (o.liga || {})[w];
    if (!G[g] && !pedidos[g]) { pedidos[g] = 1; setTimeout(() => trae(g), 50); }
    return Object.assign({ week: w, list: [], mej: null }, L || {}, (o.elige || {})[w] || {});
  }
  function campeones(g) {   // misma forma que usaba data.js
    const l = liga(g);
    return { week: l.week, scenario: 'theme-gold', champions: l.list.map(c => ({ student: (D().STUDENTS || []).find(s => s.id === c.id) || { id: c.id, fullName: c.name, group: g }, xp: c.xp, rank: c.rank, emoji: (PJ().est(c.id).rec || []).indexOf(l.week) >= 0 ? 'pj' : '' })) };
  }
  async function elige(g, c) {   // lee lo último antes de escribir: el teacher y el 1.º guardan en el mismo lugar
    const k = 'ligae_' + g + '_' + lunesPasado(), r = await SB().from('app_settings').select('value').eq('key', k).maybeSingle(); if (r.error) throw r.error;
    const v = Object.assign({}, obj(r.data && r.data.value), c), w = await SB().from('app_settings').upsert({ key: k, value: v }, { onConflict: 'key' }); if (w.error) throw w.error;
    if (G[g]) G[g].elige[lunesPasado()] = v; ev(); return v;
  }
  const podios = st => { const o = G[st.group] || {}, s = new Set(PJ().est(st.id).pod || []); ((o.pers || {})[st.id] || {}).pod && o.pers[st.id].pod.forEach(w => s.add(w)); Object.keys(o.liga || {}).forEach(w => { if ((o.liga[w].list || []).some(c => c.id === st.id)) s.add(w); }); return s.size; };

  /* ── lo que aprueba por primera vez (solo el equipo del alumno) ── */
  function anotaAprobados(st) {
    const o = G[st.group], d = D(); if (!o || !window.__JEC_PROG_OK) return;
    const C = (d.getStudentProgress(st.id) || {}).completed || {}, all = lee(KP, {}), nube = (o.pts[st.id] || {}).ap || {}, ap = aud(st.group) ? Object.assign({}, nube) : Object.assign({}, (all[st.id] || {}).ap, nube); let c = 0;
    Object.keys(C).forEach(k => { const q = tipoDe(k); if (k in ap || !q || q === 'q' || !C[k] || !C[k].date || !d.entryPassed(C[k], st.level, st.group)) return; ap[k] = J().of(C[k].date); c = 1; });
    if (!c && all[st.id]) return; all[st.id] = { ap }; pon(KP, all); setTimeout(ev, 0); if (!c) return;
    o.pts[st.id] = { ap }; SB().from('app_settings').upsert({ key: 'pts_' + st.id, value: { ap } }, { onConflict: 'key' }).then(() => {}, () => {});
  }

  /* ── piezas ── */
  const CSS = `.ptz .ptt{background:var(--lv);color:var(--li);border-radius:20px;padding:12px 16px;display:grid;grid-template-columns:auto auto 1fr;align-items:baseline;gap:8px}
.ptz .ptt>b{font:600 44px/1 Fredoka,sans-serif}
.ptz .ptt>span{font:600 18px Fredoka,sans-serif}
.ptz .ptt p{margin:0;text-align:right}
.ptz .ptb{display:grid;grid-template-columns:repeat(var(--n,6),1fr);gap:7px;align-items:end;min-height:150px;font-weight:800;text-align:center;font-size:14px}
.ptz .ptb i{display:block;border-radius:9px 9px 4px 4px;background:#ffb01f;margin:3px 0 5px}
.ptz .ptb b{font:600 16px Fredoka,sans-serif}
.ptz .ptb .ng i{background:#d3202b}
.ptz .ptb .ng b{color:#a3101b}
.ptz .ptx{display:flex;flex-wrap:wrap;gap:6px}
.ptz .ptx span{background:#e5f8e9;color:#0b3a17;border-radius:14px;padding:5px 11px;font-weight:700;font-size:15px}
.ptz .ptl{display:grid;gap:6px}
.ptz .ptl>div{display:flex;align-items:center;gap:10px;background:#f1f6fc;border-radius:14px;padding:9px 12px;font-weight:700;line-height:1.25}
.ptz .ptl i{font-style:normal;font-size:22px}
.ptz .ptl span{flex:1}
.ptz .ptl small{display:block;font-size:14px;font-weight:600;color:#3f4d66}
.ptz .ptl b{font:600 18px Fredoka,sans-serif;white-space:nowrap}
.ptz .ptl .ok{background:#fff0b8}
.ptz .ptl .ok b::after{content:" ✓";color:#12702c}
.ptz .tpf{display:flex;align-items:center;gap:10px;background:#eef3f9;border-radius:14px;padding:10px 13px;min-height:46px}
.ptz .tpf b{font:600 18px Fredoka,sans-serif;width:20px}
.ptz .tpf span{flex:1;font-weight:800}
.ptz .tpf em{font-style:normal;background:#ffd23a;color:#3d2a00;border-radius:10px;padding:2px 9px;font-weight:800;font-size:13px}
.ptz .tpf.yo2{outline:3px solid var(--lv)}
.ptz{display:grid;gap:12px}.ptz>*{min-width:0}.ptz h4{font:600 19px/1.2 Fredoka,sans-serif;margin:4px 0 -2px}.ptz p{margin:0}.ptz:empty{display:none}.ptz .vo{justify-self:start}
.ptz .cmp0 .mn1{position:absolute;inset:0;width:100%;height:100%}.ptz .cmp0 .mi{width:100%;height:100%;display:block}.ptz .cmp0{padding-top:12px}
.ptz .pai{grid-template-columns:repeat(2,1fr)}.ptz .pai button{border:3px solid transparent;background:#eef3f9;border-radius:18px;padding:5px;cursor:pointer;font:inherit;color:inherit}.ptz .pai button[aria-pressed=true]{border-color:#ffb01f;background:#fff0b8}.ptz .pai .mn1{display:block}
.ptz textarea{width:100%;border:2px solid #9fb3cc;border-radius:14px;padding:12px;font:600 18px Nunito,sans-serif;resize:none}
.ptvu{position:fixed;left:50%;top:40%;z-index:9000;pointer-events:none}.ptvu b{position:absolute;transform:translate(-50%,-50%);background:#ffd23a;color:#2b1d00;border-radius:20px;padding:9px 18px;font:600 25px/1.1 Fredoka,sans-serif;white-space:nowrap;box-shadow:0 5px 16px #0004;animation:ptb1 2.5s both}
.ptvu i{position:absolute;left:-13px;top:-13px;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0 0 18%,#ffd23a 19% 58%,#f0a800 59%);border:2px solid #c98300;opacity:0;animation:ptb2 .9s cubic-bezier(.5,0,.8,.6) both}
@keyframes ptb1{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}20%,82%{opacity:1;transform:translate(-50%,-50%)}100%{opacity:0;transform:translate(-50%,-50%)}}
@keyframes ptb2{0%{opacity:0;transform:translate(var(--s),0)}15%{opacity:1;transform:translate(var(--s),24px)}90%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(.5)}}
@media(prefers-reduced-motion:reduce){.ptvu i{display:none}.ptvu b{animation-name:ptb3}@keyframes ptb3{0%,90%{opacity:1}100%{opacity:0}}}
`;
  const css = () => { if (!document.getElementById('pt-css')) { const s = document.createElement('style'); s.id = 'pt-css'; s.textContent = CSS; document.head.appendChild(s); } };
  const usePts = g => { const [, f] = React.useReducer(x => x + 1, 0); React.useEffect(() => { const va = () => trae(g).then(f); va(); const t = setInterval(va, 120000); window.addEventListener('jucum-pts', f); window.addEventListener('jucum-streak-change', f); return () => { clearInterval(t); window.removeEventListener('jucum-pts', f); window.removeEventListener('jucum-streak-change', f); }; }, [g]); };
  const Bo = ({ c, f, children, ...o }) => <button type="button" className={c} onClick={f} {...o}>{children}</button>;
  const n1 = s => String(s.fullName || s.name || '').split(' ')[0], pt = n => n + (n === 1 ? ' punto' : ' puntos');
  const Frase = ({ g, yo }) => { const l = liga(g), c = l.list[0]; return l.f && l.s === 'ok' && c ? <div className="frs"><small>{c.id === yo ? 'Tu frase de la semana' : `La frase de ${n1(c)}, 1.er lugar de la semana`}</small><b lang="en">“{l.f}”</b></div> : null; };
  function PtFrase({ student }) { css(); usePts(student.group); return <div className="ptz"><Frase g={student.group} yo={student.id} /></div>; }
  const Fila = ({ i, n, x, yo, em }) => <div className={'tpf' + (yo ? ' yo2' : '')}><b>{i + 1}</b><span>{n}</span>{em && <em>próx. campeón</em>}<strong>{pt(x)}</strong></div>;
  const DS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
  function Detalle({ student, onTop }) {
    const M = semana(student, esteLunes()); if (!M) return <p>Sumando tus puntos…</p>;
    const mx = Math.max(130, ...M.D.map(q => q.v || 0)), meta = (student.streakInfo || {}).goal || 15;
    return <><div className="ptt"><b>{M.tot}</b><span>{M.tot === 1 ? 'punto' : 'puntos'}</span><p>Hoy sumaste <b>{M.hv}</b></p></div>
      <div className="ptb" style={{ '--n': 7 }} role="img" aria-label={'Puntos de cada día: ' + M.D.map((q, i) => DS[i] + ' ' + (q.esc ? 'escudo' : q.v == null ? 'aún no llega' : q.v)).join(', ')}>{M.D.map((q, i) => <div key={i} className={q.v < 0 ? 'ng' : ''}><b>{q.esc ? '🛡️' : q.v == null ? '·' : q.v < 0 ? '−' + -q.v : q.v}</b><i style={{ height: (q.v > 0 ? Math.round(q.v / mx * 96) : q.v < 0 ? 10 : 4) + 'px' }}></i>{DS[i]}</div>)}</div>
      {M.ex.length > 0 && <div className="ptx">{M.ex.map(([t, v]) => <span key={t}>{t} <b>+{v}</b></span>)}</div>}
      <h4>Cada día puedes sumar</h4><div className="ptl"><div className={M.hoy[0] ? 'ok' : ''}><i>🔥</i><span>Tu racha<small>Más días, más puntos: 5, 10 o 15</small></span><b>+{xpd(M.r || 1)}</b></div>
        {PTD.map(([k, e, t, v, x], i) => <div key={k} className={M.hoy[i] >= x ? 'ok' : ''}><i>{e}</i><span>{k === 'm' ? `Llegar a tu meta de ${meta} minutos` : t}{x > 1 && <small>{M.hoy[i]} de {x} hoy</small>}</span><b>+{v}{x > 1 ? ' c/u' : ''}</b></div>)}</div>
      <p>Cada cosa suma <b>una vez al día</b>. Mañana vuelven a estar disponibles.</p>
      <h4>También suma en la semana</h4><div className="ptl">{PTW.map(([t, v]) => <div key={t}><span>{t}</span><b>+{v}</b></div>)}</div>
      <p>Un día sin practicar resta <b>10 puntos</b>. El domingo es libre y tu escudo 🛡️ cubre un día. Nunca bajas de cero.</p>
      <Bo c="go" f={onTop}>Ver cómo va mi grupo</Bo></>;
  }
  const falta = (L, y) => y > 0 ? L[y - 1].xp - L[y].xp + 1 : 0;
  function Tabla({ student, onPts }) {
    const L = tabla(student.group), y = L.findIndex(r => r.student.id === student.id), f = falta(L, y), cero = L[0] && !L[0].xp;
    return <>{L.map((r, i) => <Fila key={r.student.id} i={i} n={r.student.id === student.id ? 'Tú' : n1(r.student)} x={r.xp} yo={r.student.id === student.id} em={i < 3 && r.xp > 0} />)}
      <p>{cero ? 'Todos empiezan de cero.' : y > 0 ? <>Te {f === 1 ? 'falta' : 'faltan'} <b>{pt(f)}</b> para pasar a {n1(L[y - 1].student)}.</> : '¡Vas primero!'} El lunes se coronan los 3 primeros y todos empiezan de cero.</p><Bo c="go" f={onPts}>Ver mis puntos</Bo></>;
  }
  const PAI = [4, 5, 6, 7, 8, 9], Mini = ({ e }) => <JHtml tag="span" className="mn1" h={JUI().mini(e)} />;
  function FraseV({ student, onVolver }) {
    const l = liga(student.group), [t, setT] = React.useState(l.f || ''), [no, setNo] = React.useState(''), [ed, setEd] = React.useState(!l.f || l.s === 'no');
    if (!ed) return <><div className="frs"><small>Tu frase</small><b lang="en">“{l.f}”</b><span>{l.s === 'ok' ? 'Tu grupo ya la ve.' : 'Sale para tu grupo cuando tu teacher la apruebe.'}</span></div>{l.s !== 'ok' && <Bo c="lk" f={() => setEd(true)}>Cambiarla</Bo>}<Bo c="go" f={onVolver}>Volver al podio</Bo></>;
    const manda = () => { const x = t.trim(); if (x.length < 3) { setNo('Escribe tu frase primero.'); return; } setNo('Enviando…'); elige(student.group, { f: x.slice(0, 70), s: 'rev', id: student.id }).then(() => { setNo(''); setEd(false); }, () => setNo('No se pudo enviar. Revisa tu internet y prueba otra vez.')); };
    return <><p>{l.s === 'no' ? 'Tu teacher te pide otra frase. ' : ''}Escribe una frase corta en inglés que anime a tu grupo. Tu teacher la revisa antes de que salga.</p><textarea maxLength={70} rows={2} aria-label="Tu frase en inglés" placeholder="Ej.: You can do it!" value={t} onChange={e => setT(e.target.value)}></textarea><Bo c="go" f={manda}>Enviar a mi teacher</Bo>{no && <p role="status">{no}</p>}<p className="m">¿Sin ideas? Never give up. · Keep going! · We learn together.</p></>;
  }
  /* Ventana que se abre desde el podio del menú */
  function PtVentana({ student, onClose, ini }) {
    css(); usePts(student.group); PJ().useP(); const [v, setV] = React.useState(ini || 'podio'), [no, setNo] = React.useState('');
    React.useEffect(() => { try { document.querySelector('.j2ven .sh').scrollTop = 0; } catch (e) {} }, [v]);
    const g = student.group, l = liga(g), rk = (l.list.find(c => c.id === student.id) || {}).rank || 0, T = { podio: 'Campeones de la semana', pts: 'Mis puntos de la semana', top: 'Así va esta semana', pers: 'Tu personaje en el podio', frase: 'La frase de la semana', pais: 'El paisaje del podio' };
    const L = tabla(g), y = L.findIndex(r => r.student.id === student.id), tot = y >= 0 ? L[y].xp : 0, f = falta(L, y), np = podios(student), po = np ? (np - 1) % 4 + 1 : 0, rec = (PJ().est(student.id).rec || []).indexOf(l.week) >= 0;
    const pm = (ic, t, d, x) => <div className="pm1"><em>{ic}</em><div><b>{t}</b><span>{d}</span></div>{x}</div>, ir = (k, t, p) => <Bo c={p ? 'pr1' : ''} f={() => setV(k)}>{t}</Bo>, si = <i className="ok1">✓</i>;
    const pais = e => { setNo(''); elige(g, { e }).catch(() => setNo('No se pudo guardar. Revisa tu internet y prueba otra vez.')); };
    const vol = () => setV('podio');
    return <JVentana student={student} titulo={T[v]} onClose={onClose}><div className="ptz">
      {v !== 'podio' && !ini && <Bo c="lk vo" f={vol}>‹ Volver al podio</Bo>}
      {v === 'pts' ? <Detalle student={student} onTop={() => setV('top')} /> : v === 'top' ? <Tabla student={student} onPts={() => setV('pts')} />
        : v === 'pers' ? <PjAlbum student={student} onElige={() => PJ().anota(student.id, 'rec', l.week)} />
        : v === 'frase' ? <FraseV student={student} onVolver={vol} />
        : v === 'pais' ? <><p>Tu grupo lo verá hasta el lunes.</p><div className="pai">{PAI.map(e => <button type="button" key={e} aria-pressed={l.e === e} onClick={() => pais(e)}><Mini e={e} /><b>{JUI().NMP[e]}</b></button>)}</div>{no && <p role="status">{no}</p>}<Bo c="go" f={vol}>Volver al podio</Bo></>
        : <><h4>Esta semana</h4>
          <button type="button" className="pth" onClick={() => setV('pts')}><b>{tot}</b><div>{tot === 1 ? 'punto' : 'puntos'}<small>{!listo(g) ? 'Sumando los puntos de tu grupo…' : L[0] && !L[0].xp ? 'Todos empiezan de cero. ¡Suma los primeros!' : y === 0 ? 'Vas primero en tu grupo. ¡Sigue así!' : y > 0 ? `Vas en el puesto ${y + 1}. Te ${f === 1 ? 'falta' : 'faltan'} ${f} para pasar a ${n1(L[y - 1].student)}.` : ''}</small></div><i>›</i></button>
          <h4>Campeones de la semana pasada</h4>
          {l.list.length ? <div className="cmp0">{l.e ? <Mini e={l.e} /> : <JHtml tag="span" className="mn1" h='<svg class="mi" viewBox="0 0 340 300" preserveAspectRatio="none" aria-hidden="true"><rect width="340" height="300" fill="#8fdcff"/><path d="M0,150Q90,96 180,144T340,120V300H0Z" fill="#54cf86"/><path d="M0,196Q120,156 220,190T340,178V300H0Z" fill="#2fae6a"/></svg>' />}<div className="chh"><span>Hasta el lunes</span></div><div className="pdm">{[2, 1, 3].map(k => { const c = l.list.find(z => z.rank === k); return c ? <div key={k} className={'p' + k}>{k === 1 && <i className="cor">👑</i>}<span className="avt"><PjCara id={c.id} /></span><b>{c.id === student.id ? 'Tú' : n1(c)}</b><em>{k}</em></div> : <div key={k}></div>; })}</div></div>
            : <p>Aún no hay campeones. El lunes sale el primer podio con los puntos de esta semana.</p>}
          {rk > 0 ? <><h4>Tus premios por el {{ 1: '1.er', 2: '2.º', 3: '3.er' }[rk]} lugar</h4>
            {pm(<PjCara id={student.id} w={46} />, 'Tu personaje en el podio', rec ? 'Todos te ven así hasta el lunes.' : 'Elige con cuál te verán todos.', ir('pers', rec ? 'Cambiar' : 'Elegir', !rec))}
            {pm('👑', 'Corona y marco dorado', 'Ya están en tu personaje, arriba. Duran hasta el lunes.', si)}
            {rk === 1 && pm('✍️', 'La frase de la semana', !l.f ? 'Escríbela en inglés para tu grupo.' : l.s === 'ok' ? 'Tu grupo ya la ve.' : l.s === 'no' ? 'Tu teacher te pide otra frase.' : 'Tu teacher la está revisando.', l.s === 'ok' ? si : ir('frase', l.s === 'rev' ? 'Ver' : 'Escribir', l.s !== 'rev'))}
            {rk === 1 && pm('🏞️', 'El paisaje del podio', 'Elige el fondo que verá tu grupo.', ir('pais', l.e ? 'Cambiar' : 'Elegir', !l.e))}</>
            : l.list.length > 0 && <p>Esta semana no llegaste al podio. Los puntos empiezan en cero cada lunes: ¡vas de nuevo!</p>}
          <Frase g={g} yo={student.id} />
          {l.mej && <div className="pm1 mej"><img src={JUI().B + 'k-trofeo.webp'} width="52" height="52" alt="" /><div><b>Quien más mejoró: {l.mej.id === student.id ? '¡tú!' : n1(l.mej)}</b><span>Practicó {l.mej.min} min más que la semana anterior.</span></div></div>}
          <div className="pod4"><b>Tus podios: {po} de 4</b><div>{[1, 2, 3, 4].map(i => <img key={i} className={i <= po ? '' : 'no'} src={JUI().B + 'k-trofeo.webp'} width="50" height="50" alt="" />)}</div><span>{po === 4 ? '¡Los juntaste! Tu teacher te entrega tu premio en clase.' : 'Al juntar 4, tu teacher te entrega un premio en clase.'}</span></div></>}
    </div></JVentana>;
  }
  function PtFila({ student }) { css(); usePts(student.group); const [ver, setVer] = React.useState(false), r = tabla(student.group).find(q => q.student.id === student.id); return <><JFila e="🏁" t="Mis puntos de la semana" s={pt(r ? r.xp : 0)} onClick={() => setVer(true)} />{ver && <PtVentana student={student} ini="pts" onClose={() => setVer(false)} />}</>; }

  /* «+25 puntos»: vuelan al podio (o al botón del menú si está cerrado). Un solo aviso con el total; si resta, no sale nada */
  function PtVuela({ student, listoNube, libre }) {
    css(); usePts(student.group); const [vu, setVu] = React.useState(null), t0 = React.useRef(0);
    React.useEffect(() => { if (listoNube) anotaAprobados(student); });
    const x = listoNube && lee(KP, {})[student.id] ? semana(student, esteLunes()) : null, tot = x ? x.tot : null;
    React.useEffect(() => {
      if (tot == null || !libre) return; const V = lee(KV, {}), a = V[student.id], w = esteLunes(), n = a ? tot - (a.w === w ? a.t : 0) : 0;
      if (a && a.w === w && a.t === tot) return; V[student.id] = { w, t: tot }; pon(KV, V); if (n <= 0) return;
      const m = Array.from(document.querySelectorAll('.pcd .mpt')).find(e => { const r = e.getBoundingClientRect(); return r.width && r.left >= 0 && r.top < innerHeight; }) || document.querySelector('.j2top .mn'); if (!m) return;
      const r = m.getBoundingClientRect(); setVu({ n, k: Date.now(), X: r.left + r.width / 2 - innerWidth / 2, Y: r.top + r.height / 2 - innerHeight * .4 }); clearTimeout(t0.current); t0.current = setTimeout(() => setVu(null), 2600);
    }, [tot, libre]);
    React.useEffect(() => () => clearTimeout(t0.current), []);
    return vu ? ReactDOM.createPortal(<div className="ptvu" key={vu.k} role="status" style={{ '--x': vu.X + 'px', '--y': vu.Y + 'px' }}><b>+{pt(vu.n)}</b>{Array.from({ length: Math.min(9, 3 + Math.round(vu.n / 12)) }, (_, i) => <i key={i} style={{ animationDelay: .65 + i * .07 + 's', '--s': (i % 5 - 2) * 22 + 'px' }}></i>)}</div>, document.body) : null;
  }

  /* ── teacher: campeones del grupo, frase por revisar, premios de 4 podios ── */
  const porRevisar = g => { const l = liga(g), o = G[g]; return (l.f && l.s === 'rev' ? 1 : 0) + (o ? grupo(g).filter(s => Math.floor(podios(s) / 4) > ((o.podp[s.id] || {}).n || 0)).length : 0); };
  function PtTeacher({ groupId }) {
    css(); usePts(groupId); const [no, setNo] = React.useState(''), l = liga(groupId), o = G[groupId], c1 = l.list[0], L = tabla(groupId), B = { border: 'none', borderRadius: 12, padding: '10px 14px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: 14 }, C = { background: '#F6F8FD', borderRadius: 14, padding: '12px 14px', marginTop: 12 };
    const rev = s => { setNo('Guardando…'); elige(groupId, { s }).then(() => { setNo(''); try { window.JUCUM_NOTIF.pushNotif(l.id || c1.id, { type: 'teacher-feedback', title: s === 'ok' ? '✍️ Tu frase ya está en el podio' : '✍️ Tu teacher te pide otra frase', body: s === 'ok' ? 'Tu grupo ya puede leerla.' : 'Escribe otra desde Campeones de la semana.' }); } catch (e) {} }, () => setNo('No se pudo guardar. Prueba otra vez.')); };
    const P = o ? grupo(groupId).map(s => ({ s, d: Math.floor(podios(s) / 4), n: (o.podp[s.id] || {}).n || 0 })).filter(q => q.d > q.n) : [];
    const dio = q => { const v = { n: q.n + 1 }; SB().from('app_settings').upsert({ key: 'podp_' + q.s.id, value: v }, { onConflict: 'key' }).then(r => { if (r.error) { setNo('No se pudo guardar. Prueba otra vez.'); return; } o.podp[q.s.id] = v; setNo(''); ev(); }, () => setNo('No se pudo guardar. Prueba otra vez.')); };
    return <div className="scard" style={{ marginBottom: 16, padding: 16 }}>
      <div style={{ fontFamily: 'Fredoka,sans-serif', fontWeight: 600, fontSize: 17 }}>🏆 Campeones de la semana pasada</div>
      {l.list.length ? <div style={{ display: 'flex', gap: 18, justifyContent: 'center', alignItems: 'flex-end', marginTop: 12 }}>{[2, 1, 3].map(k => { const c = l.list.find(z => z.rank === k); return c ? <div key={k} style={{ textAlign: 'center', fontWeight: 800, fontSize: 14 }}>{k === 1 && <div style={{ fontSize: 20 }}>👑</div>}<PjCara id={c.id} w={k === 1 ? 74 : 58} /><div>{k}. {n1(c)}</div><div style={{ fontWeight: 700, color: '#5A6478' }}>{pt(c.xp)}</div></div> : null; })}</div>
        : <p style={{ margin: '8px 0 0' }}>Aún no hay campeones. El lunes sale el podio con los puntos de esta semana.</p>}
      {l.f && c1 && <div style={{ ...C, background: '#F0E8FF' }}><b>La frase de {n1(c1)}</b><div lang="en" style={{ fontSize: 18, margin: '4px 0 8px' }}>“{l.f}”</div>{l.s === 'rev' ? <><button type="button" style={{ ...B, background: '#1B7A35', color: '#fff', marginRight: 8 }} onClick={() => rev('ok')}>Aprobar</button><button type="button" style={{ ...B, background: '#fff' }} onClick={() => rev('no')}>Pedir otra</button></> : l.s === 'ok' ? <span>✓ El grupo ya la ve. <button type="button" style={{ ...B, background: 'none', textDecoration: 'underline', padding: 4 }} onClick={() => rev('no')}>Quitarla</button></span> : 'Le pediste otra frase.'}</div>}
      {P.map(q => <div key={q.s.id} style={{ ...C, background: '#FFF3C4' }}><b>{q.s.fullName} juntó 4 podios.</b> Le toca su premio en clase. <button type="button" style={{ ...B, background: '#fff', marginLeft: 6 }} onClick={() => dio(q)}>Ya se lo entregué</button></div>)}
      {no && <p role="status" style={{ margin: '8px 0 0' }}>{no}</p>}
      <div style={C}><b>Esta semana</b>{listo(groupId) ? L.slice(0, 5).map((r, i) => <div key={r.student.id} style={{ display: 'flex', gap: 8, marginTop: 6 }}><span style={{ width: 20 }}>{i + 1}.</span><span style={{ flex: 1 }}>{r.student.fullName}</span><b>{pt(r.xp)}</b></div>) : <p style={{ margin: '6px 0 0' }}>Sumando los puntos del grupo…</p>}</div>
    </div>;
  }
  window.JUCUM_PTS = { VERSION: 'PUNTOS-SEMANA-V1', DESDE, trae, listo, semana, tabla, liga, campeones, podios, porRevisar, lunesPasado, esteLunes, vigente: () => lunesPasado() >= DESDE };
  Object.assign(window, { PtVentana, PtFila, PtFrase, PtVuela, PtTeacher });
})();
