/* Interfaz2.comp.js · IFAZ-P2-V1 (26-dic-2026): Mi práctica, Tareas, Mi seguimiento y «Mis niveles» con el diseño aprobado en el
 * espejo «Interfaz del área de alumnos». Solo cambia la vista: candados, notas, rutas, tareas y boletín salen de las funciones de siempre. */
function J2Pag({ student, ancho, children }) {
  return <div className={'j2 cu' + (jPc() ? ' pc' : '')} data-l={student.level}><div className="j2ini j2pag" style={ancho ? { maxWidth: ancho } : undefined}>{children}</div></div>;
}
const jNom = (n, m) => m && m.name && String(n).length > m.name.length + 3 ? String(n).replace(new RegExp('\\s*·?\\s*' + m.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$'), '') || n : n;   // quita el nombre del módulo, que ya se ve arriba
const jPctDe = e => { const D = window.JUCUM_DATA; return e ? (D.scorePct ? D.scorePct(e.score) : e.score) : null; };
const jHoyP = t => new Date((t == null ? Date.now() : t) - 5 * 3600e3).toISOString().slice(0, 10);
const jIr = v => { try { window.dispatchEvent(new CustomEvent('jucum-go', { detail: { view: v } })); } catch (e) {} };
const J_EMO = { story: '📗', dialog: '📗', reading: '📖', listening: '🎧', summary: '📘', quizlet: '🃏' };
const J_ACT = { 'act-escucha': '👂', 'act-detectives': '🔍', 'act-caza': '🎯', 'act-palabras': '🎩', 'act-mensaje': '✉️' };   // ACTIVIDADES-EXTRA-V1
const jEmo = a => J_ACT[a.id || a.activityId] || J_EMO[a.type] || (/transform/i.test(a.name || a.label) ? '🔁' : /identif/i.test(a.name || a.label) ? '🔎' : /orden/i.test(a.name || a.label) ? '🧩' : '✏️');
function JFila({ e, t, s, u, onClick, href, off }) {
  const c = <><em>{e}</em><div><b>{t}</b>{s && <span className={u ? 'u' : 'm'}>{s}</span>}</div>{!off && <i>›</i>}</>;
  return href ? <a className="r" href={href}>{c}</a> : off ? <div className="r" style={{ opacity: .75 }}>{c}</div> : <button type="button" className="r" onClick={onClick}>{c}</button>;
}
function JAcc({ t, children, abierto }) {
  const [o, setO] = React.useState(!!abierto);
  return <div className="acc"><button type="button" aria-expanded={o} onClick={() => setO(!o)}><span>{t}</span>{o ? '▴' : '▾'}</button>{o && <div>{children}</div>}</div>;
}

/* ═════ Mi práctica ═════ */
/* Pasos de hoy para quien no usa las rondas de Neuro (A1 y A2): mismo estado del día que «Tu práctica de hoy» */
function jPasosHoy(student) {
  const D = window.JUCUM_DATA, TT = window.JUCUM_TT, hoy = jHoyP(), mods = D.MODULE_CATALOG[student.level] || [], prog = D.getStudentProgress(student.id);
  const tp = TT ? TT.getTodayPracticeForStudent(student, hoy) : { items: [] }, items = (tp && tp.items) || [];
  const pasos = items.map((it, i) => {
    if (!it || it.taskId) return null;
    const mod = mods.find(m => m.id === it.moduleId), a = mod && (mod.activities || []).find(x => x.id === it.activityId); if (!mod || !a) return null;
    const e = prog.completed[mod.id + ':' + a.id], h = !!(e && e.date && jHoyP(Date.parse(e.date)) === hoy), sin = ['story', 'dialog', 'summary', 'quizlet'].includes(a.type || it.type);
    const ok = h && (sin || D.entryPassed(e, student.level, student.group)), pct = h && !sin ? jPctDe(e) : null, href = linkFor(a, mod, student.id), lock = isLockHref(href) && !h;
    let q = null; if (a.type === 'quizlet') { const gs = quizletGames(a), g = gs.find(x => x.key === it.quizKey) || gs[0]; q = g ? { ...g, url: it.quizUrl || g.url } : it.quizUrl ? { key: it.quizKey, url: it.quizUrl } : null; }
    return { k: i + mod.id + a.id, it, mod, a, ok, medio: h && !ok, lbl: pct != null ? pct + ' %' : '', lock, href: q ? null : href, q };
  }).filter(Boolean);
  return { pasos, items, generico: tp.isGeneric };
}
/* Texto «Cómo hacerlo»: el que escribió el teacher en su set; si no hay, el de la metodología por nivel (practice-guide.js) */
function jGuiaDe(student) {
  const G = window.JUCUM_GUIDE, TT = window.JUCUM_TT, plans = TT && TT.getPracticePlansForStudentOnDate ? TT.getPracticePlansForStudentOnDate(student, jHoyP()).filter(p => p.assignToStudents !== false) : [];
  const pl = plans.find(p => p.guide && p.guide.steps && p.guide.steps.length), S = pl ? pl.guide.steps : [];
  return it => S.find(s => s.moduleId === it.moduleId && s.activityId === it.activityId) || (G ? G.build(student.level, [{ ...it, label: it.label }], '').steps[0] : null) || {};
}
const J_REC = 'jucum_recarga_v1';
/* pasos: [{ k, it, a, ok, medio, lbl, lock, href | q | abrir }] · tareas/abajo = piezas de siempre */
function JGuia({ student, pasos, meta, arriba, abajo, generico }) {
  const U = JUI(), si = student.streakInfo || {}, D = window.JUCUM_DATA, min = (D.getStudentProgress(student.id) || {}).todayMinutes || 0;
  const de = jGuiaDe(student), hechos = pasos.filter(p => p.ok).length, n = pasos.length, k0 = pasos.findIndex(p => !p.ok && !p.lock && !p.medio), k = k0 >= 0 ? k0 : pasos.findIndex(p => !p.ok && !p.lock);
  const [ab, setAb] = React.useState(null), [en, setEn] = React.useState(false), [taps, setTaps] = React.useState(0), [rec, setRec] = React.useState(0), t0 = React.useRef(0);
  const cuenta = pasos.filter(p => p.ok || p.medio).length;
  React.useEffect(() => { if (n > 0 && hechos === n) window.JUCUM_PERS.anota(student.id, 'guia', jHoyP()); }, [hechos, n]);   // PERSONAJES-V1
  React.useEffect(() => {   // cada actividad terminada recarga a Neuro una vez
    const T = jLee(J_REC, {}), v = T[student.id], key = jHoyP(); let t; const L = v && v.d === key ? v.n : null;
    if (cuenta > (L || 0) && (L != null || cuenta)) { setRec(1); t = setTimeout(() => { setRec(2); t = setTimeout(() => setRec(0), 1900); }, 1500); }
    if (L !== cuenta) jPon(J_REC, { ...T, [student.id]: { d: key, n: cuenta } });
    return () => clearTimeout(t);
  }, [cuenta]);
  const g = U.guia({ n: si.streak || 0, min, meta, completa: n > 0 && hechos === n, taps, rec, w: jPc() ? 170 : window.innerWidth <= 360 ? 96 : 128 });
  const toca = () => { setTaps(x => x + 1); clearTimeout(t0.current); t0.current = setTimeout(() => setTaps(0), 3000); };
  const G = pasos.map(p => de(p.it)), tot = G.reduce((a, s) => a + (s.min || 0), 0);
  const boton = (p, i) => {
    const t = p.boton || (p.medio ? 'Repetir' : i === k ? '▶ Empezar' : 'Empezar');
    if (p.q) return <button type="button" className="go" onClick={() => { try { D.markActivityComplete(student.id, p.mod.id, p.a.id, null, 0, { quizlet: p.q.key }); } catch (e) {} window.open(p.q.url, '_blank', 'noopener'); }}>{t}</button>;
    if (p.abrir) return <button type="button" className="go" onClick={p.abrir}>{t}</button>;
    return p.href ? <a className="go" href={p.href}>{t}</a> : <p className="m">Este material se está preparando.</p>;
  };
  const cab = <div className="gu"><div className="cab"><span className="t" onClick={toca}><JHtml h={g.h} /></span><div><h4>Guía de práctica</h4><p aria-live="polite">{g.t}</p>
    {n > 0 && <><div className="pip" role="img" aria-label={`${hechos} de ${n} pasos`}>{pasos.map(p => <i key={p.k} className={p.ok ? 'y' : ''}></i>)}</div><span className="m">{hechos} de {n} {n === 1 ? 'paso' : 'pasos'}{tot ? ` · ${tot} min` : ''}</span></>}</div></div></div>;
  const lista = n > 0 ? <div className="gu">{!generico && <p className="j2dt">Lo que tu teacher te dejó para hoy</p>}<ol>{pasos.map((p, i) => {
    const s = G[i], o = ab === i || (ab === null && i === k), L = (en ? s.linesEn : s.linesEs) || s.lines || [], nt = en ? s.noteEn : (s.noteEs || s.note), hayEn = (s.linesEn || []).length > 0;
    return <li key={p.k} className={p.ok ? 'y' : i === k ? 'a' : ''}><span className="nd" aria-hidden="true">{p.ok ? '✓' : p.lock ? '🔒' : jEmo(p.a)}</span><div className="ps">
      <h5>{i + 1}. {jNom(p.it.label || p.a.name, p.mod)}<ModChip student={student} moduleId={p.it.moduleId} onlyReview /></h5>
      <span className="m">{[s.min ? s.min + ' min' : '', p.ok ? '✓ Hecho' + (p.lbl ? ', ' + p.lbl : '') : p.medio ? (p.lbl ? 'Tienes ' + p.lbl + '. Repítelo para aprobar' : 'A medias') : p.lbl].filter(Boolean).join(' · ')}</span>
      {p.it.note && <p style={{ margin: '4px 0 0' }}>{p.it.note}</p>}
      {p.lock && <p style={{ margin: '4px 0 0' }}>🔒 {lockMsgOf(p.href)}</p>}
      {L.length > 0 && <button type="button" className="lk bl" aria-expanded={o} onClick={() => setAb(o ? -1 : i)}>{o ? '▴ Guardar los pasos' : '▾ Cómo hacerlo'}</button>}
      {o && L.length > 0 && <><ul>{L.map((l, z) => <li key={z}>{l}</li>)}</ul>{nt && <div className="ojo"><b>{en ? 'Careful:' : 'Ojo:'}</b> {nt}</div>}
        {hayEn && <button type="button" className="lk bl" onClick={() => setEn(!en)}>{en ? 'Ver en español' : 'See it in English'}</button>}</>}
      {p.lock ? (lockGoOf(p.href) ? <a className="go" href={lockGoOf(p.href).url}>Hacer primero lo que falta</a> : null) : (!p.ok && (i === k || o)) || p.siempre ? boton(p, i) : null}
    </div></li>; })}</ol></div>
    : <div className="c"><h4>Hoy no tienes práctica pendiente</h4><p style={{ margin: '4px 0 0' }}>Avanza a tu ritmo en Explorar.</p></div>;
  return jPc() ? <div className="x2"><div>{cab}{arriba}</div><div>{lista}{abajo}</div></div> : <>{cab}{arriba}{lista}{abajo}</>;
}
/* Plantas listas para regar (Mi bosque) */
function JRiego({ student }) {
  let L = []; try { const B = window.JUCUM_BOSQUE; if (B && B.aplica(student)) L = B.modelo(student).regar.map(o => o.p.tema.nombre); } catch (e) { L = []; }
  if (!L.length) return null;
  return <JFila e="💧" t={L.length > 1 ? `Empieza regando tus ${L.length} plantas` : `Empieza regando «${L[0]}»`} s="Repaso corto. Cuenta en tu práctica" onClick={() => jIr('bosque')} />;
}

/* Estado de cada actividad de un módulo (misma regla que la lista de siempre) */
function jModelo(student, mod) {
  const D = window.JUCUM_DATA, prog = D.getStudentProgress(student.id), C = prog.completed || {}, set = D.getGroupSettings(student.group) || {}, F = window.JUCUM_EXAMFLOW, B = window.JUCUM_BOSQUE;
  const tdo = !!(window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student));   // AUDITOR-TODO-V1
  const lib = set.unlockMode === 'free', abre = new Set(set.unlockedActivities || []), regalo = window.prea1Desbloqueados ? window.prea1Desbloqueados(student, mod, C) : new Set();
  const I = (mod.activities || []).filter(a => !(F && F.isPreexamActivity && F.isPreexamActivity(a))).map(a => {
    const e = C[mod.id + ':' + a.id], bajo = a.type === 'summary' || a.type === 'quizlet', pasa = !!e && (D.entryPassed(e, student.level, student.group) || bajo);
    const lk = D.getActivityLock(student, mod, a, prog) || {}, tch = lib || (set.unlockMode === 'custom' && abre.has(mod.id + ':' + a.id));
    const cerr = !e && lk.locked && (lk.sum && lk.prev === lk.sum ? !lib : (!tch && a.open !== true)), nada = !a.url && !quizletGames(a).length;
    const bq = !tdo && pasa && B && B.pendiente(student, mod, a, C) ? B.estadoTema(student, mod, B.temaDeAct(mod, a), C, (window.__JEC_DAYACT || {})[student.id]) : null;
    const t = /^\s*([TG]\d+|★)/i.test(a.group || '') && (a.type === 'grammar' || a.type === 'summary') ? a.group : null;
    const nm = (a.name || '') + ' ' + (a.group || ''), h = a.hab ? a.hab : a.extra ? 'X' : /escucha y escribe|dictado|writing|escribir/i.test(nm) || a.type === 'writing' || a.type === 'dictation' ? 'W' : { story: 'L', dialog: 'L', reading: 'L', listening: 'E', quizlet: 'V' }[a.type] || 'G';
    return { a, h, t, x: !!a.extra, pct: typeof (e || {}).score === 'number' && !bajo ? jPctDe(e) : null, st: bq ? (bq.listo ? 'agua' : 'esp') : pasa ? 'done' : e ? 'redo' : nada ? 'prep' : cerr ? 'locked' : 'open', man: cerr && !!lk.manana, msg: lk.msg, bq, reg: regalo.has(a.id), href: nada ? null : linkFor(a, mod, student.id) };
  });
  const T = []; I.forEach(x => { if (!x.t) return; let t = T.find(z => z.g === x.t); if (!t) { const m = x.t.match(/^\s*([TG]\d+|★)\s*·?\s*(.*)$/i); T.push(t = { g: x.t, c: m[1].toUpperCase(), n: m[2] || x.t, it: [], reg: x.reg }); } t.it.push(x); });
  T.forEach(t => { t.ag = t.it.find(x => x.st === 'agua'); t.es = t.it.find(x => x.st === 'esp'); t.ok = t.it.every(x => x.st === 'done'); });
  const cta = x => !x.reg && !x.x, nx = I.find(x => x.st === 'redo' && cta(x) && !isLockHref(x.href)) || I.find(x => x.st === 'open' && cta(x) && !isLockHref(x.href)) || null;
  if (nx && nx.st === 'open') nx.sig = true;
  return { I, T, nx, cur: nx && nx.t ? T.find(t => t.g === nx.t) : T.find(t => !t.ok && !t.ag && !t.es && t.it.some(x => x.st !== 'locked')) || null };
}
const J_HAB = [['L', '📖', 'Leer'], ['E', '🎧', 'Escuchar'], ['G', '📝', 'Gramática'], ['V', '🔤', 'Vocabulario'], ['W', '✍️', 'Escribir']];
const jHecho = x => x.st === 'done' || x.st === 'agua' || x.st === 'esp';
const jMinimo = student => { const D = window.JUCUM_DATA; return D.passThreshold ? D.passThreshold(student.level, student.group) : ({ 'pre-a1': 75, a1: 78, a2: 85 })[student.level]; };
function JAlbum({ student, mod, onQuiz, regalo }) {
  const m = jModelo(student, mod), [op, setOp] = React.useState(null), [hech, setHech] = React.useState(false), [todo, setTodo] = React.useState(!!(window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student))), [etp, setEtp] = React.useState(null), mn = jMinimo(student);
  const abierta = op === null ? (m.nx ? m.nx.h : 'L') : op;
  const Mat = ({ x, className, children, ...p }) => x.a.type === 'quizlet' && x.st !== 'locked' ? <button type="button" className={className} onClick={() => onQuiz(x)} {...p}>{children}</button>
    : (x.st === 'agua' || x.st === 'esp') ? <button type="button" className={className} onClick={() => jIr('bosque')} {...p}>{children}</button>
    : x.st === 'locked' ? <button type="button" className={className} onClick={() => isLockHref(x.href) ? openMat(x.href) : showLockToast(x.msg || 'Primero completa la actividad anterior')} {...p}>{children}</button>
    : x.href ? <a className={className} href={x.href} {...p}>{children}</a> : <span className={className} {...p}>{children}</span>;
  const tag = x => ({ done: '✓', agua: '💧', esp: '⏳', redo: x.pct != null ? x.pct + '%' : '↻', locked: x.man ? '🌙' : '🔒', prep: '…' })[x.st];
  const est = x => x.st === 'done' ? '✓ ' + (x.pct != null ? x.pct + ' %' : 'Hecho') : x.st === 'redo' ? `Tienes ${x.pct == null ? 'poco' : x.pct + ' %'}. Repítela para llegar a ${mn} %` : x.st === 'agua' ? 'Aprobada. Riégala en Mi bosque' : x.st === 'esp' ? 'Aprobada. Mañana puedes regarla' : x.st === 'locked' ? (x.msg || `Se abre al aprobar lo anterior con ${mn} %`) : x.st === 'prep' ? 'Se está preparando' : x.sig ? 'Es lo que sigue' : 'Ábrela cuando quieras';
  const Stk = ({ x }) => <Mat x={x} className={x.st === 'open' ? '' : x.st === 'prep' ? 'locked' : x.st} aria-label={x.a.name + '. ' + est(x)}><i className="pz1" style={{ fontStyle: 'normal' }}>{jEmo(x.a)}{tag(x) ? <em>{tag(x)}</em> : null}</i>{jNom(x.a.name, mod)}{x.x && x.h !== 'X' ? <small style={{ display: 'block', fontWeight: 800, color: '#6b4a00' }}>⭐ Extra</small> : null}</Mat>;
  const etapa = (t, k) => {
    const l = t.it.filter(x => (x.a.type === 'summary') === (k === 'A')); if (!l.length) return <span key={k}></span>;
    const d = l.filter(x => x.st === 'done').length, st = d === l.length ? 'done' : l.some(x => x.st === 'redo') ? 'redo' : l.some(x => x.sig) ? 'next' : l.some(x => x.st === 'agua') ? 'agua' : l.some(x => x.st === 'esp') ? 'agua esp' : l.every(x => x.st === 'locked' || x.st === 'prep') ? 'locked' : '';
    const c = <>{st === 'done' ? '✓' : st === 'agua' ? '💧' : st === 'agua esp' ? '⏳' : k === 'A' ? (l.some(x => x.man) ? '🌙' : '📘') : '✏️'}{l.length > 1 && st !== 'done' && st !== 'locked' ? <em>{d}/{l.length}</em> : null}</>, ar = { 'aria-label': `${t.c}, ${k === 'A' ? 'Aprende' : 'Practica'}: ${d} de ${l.length}` };
    return l.length === 1 ? <Mat key={k} x={l[0]} className={'et ' + st} {...ar}>{c}</Mat> : <button key={k} type="button" className={'et ' + st} onClick={() => setEtp([t, k, l])} {...ar}>{c}</button>;
  };
  const fila = t => <div key={t.g} className={'tr' + (t === m.cur ? ' cur' : '')}><p><b>{t.c}</b> {t.ok ? '⭐' : t.reg ? '🎁' : ''}<br />{t.n}{t.ag ? <small>💧 Riégala en Mi bosque</small> : t.es ? <small>⏳ Riego mañana</small> : t.reg && !t.ok ? <small>Tema de regalo</small> : t.it.some(x => x.man) ? <small>🌙 Se abre mañana</small> : null}</p>{['A', 'P'].map(k => etapa(t, k))}</div>;
  const grama = sueltas => { const f = m.T.filter(t => t.ok), s = m.T.filter(t => !t.ok), v = todo ? s : s.slice(0, Math.max(3, s.indexOf(m.cur) + 2)), q = s.length - v.length;
    return <>{m.T.length > 0 && <div className="tm"><div className="th"><span></span><span>Aprende</span><span>Practica</span></div>
      {f.length > 0 && <>{hech && f.map(fila)}<button type="button" className="vm" aria-expanded={hech} onClick={() => setHech(!hech)}>{hech ? '▴ Guardar los terminados' : `⭐ ${f.length} ${f.length > 1 ? 'temas terminados' : 'tema terminado'} ▾`}</button></>}
      {v.map(fila)}{(q > 0 || (todo && s.length > 3)) && <button type="button" className="vm" onClick={() => setTodo(!todo)}>{todo ? '▴ Ver menos' : `▾ Ver ${q === 1 ? 'el tema que sigue' : `los ${q} temas que siguen`}`}</button>}</div>}
      {sueltas.length > 0 && <div className="sk">{sueltas.map(x => <Stk key={x.a.id} x={x} />)}</div>}</>; };
  const nx = m.nx, x0 = nx && <div className="nx"><div><b>{nx.st === 'redo' ? '↻ Mejora tu nota' : '▶ Lo que sigue'}</b><h4>{jNom(nx.a.name, mod)}</h4><p style={{ margin: 0 }}>{nx.st === 'redo' ? est(nx) + '.' : nx.t ? (m.T.find(t => t.g === nx.t) || {}).n : ({ L: 'Lee con calma y entiende la historia.', E: 'Entrena tu oído.', V: 'Aprende las palabras del módulo.' })[nx.h] || ''}</p><Mat x={nx} className="go">{nx.st === 'redo' ? 'Repetir' : 'Empezar'}</Mat></div><JHtml h={JUI().tira('p01-giuliana-practica', 150, 'Giuliana')} /></div>;
  return { sigue: x0 || (m.I.some(x => x.man) ? <div className="big"><b>🌙 ¡Buen trabajo por hoy!</b> Ya sembraste 2 temas. Mañana se abren los que siguen. Si quieres más, repasa o prueba una actividad Extra.</div> : m.T.some(t => t.ag || t.es) ? <div className="big"><b>🌳 Terminaste los ejercicios de este módulo.</b> Riega tus plantas en Mi bosque para que florezcan.</div> : <div className="big"><b>¡Álbum completo!</b> Terminaste todo lo de este módulo.</div>), habil: <>
    {regalo}
    {J_HAB.map(([k, e, n]) => { const l = m.I.filter(x => x.h === k); if (!l.length) return null; const c = l.filter(x => !x.reg && !x.x), nEx = l.filter(x => x.x).length, d = c.filter(x => x.st === 'done').length, dx = l.filter(x => x.x && x.st === 'done').length, p = c.length ? Math.round(d / c.length * 100) : nEx ? Math.round(dx / nEx * 100) : 100, o = abierta === k;
      return <div className="ab" key={k}><button type="button" aria-expanded={o} onClick={() => setOp(o ? '' : k)}><span className="rg" style={{ '--p': p + '%' }}><b>{p}%</b></span><span><h4>{e} {n}</h4><span className="m">{c.length || !nEx ? `${d} de ${c.length} ${c.length === 1 ? 'sticker' : 'stickers'}` : ''}{k === 'G' && m.T.length ? ` · ${m.T.length} temas` : ''}{nEx ? `${c.length ? ' · ' : ''}⭐ ${c.length ? '' : dx + ' de '}${nEx} ${nEx > 1 ? 'extras' : 'extra'}` : ''}</span></span><span>{o ? '▴' : '▾'}</span></button>
        {o && (k === 'G' ? grama(l.filter(x => !x.t)) : <div className="sk">{l.map(x => <Stk key={x.a.id} x={x} />)}</div>)}</div>; })}
    {m.I.some(x => x.h === 'X') && <div className="ab x"><button type="button" aria-expanded={abierta === 'X'} onClick={() => setOp(abierta === 'X' ? '' : 'X')}><span style={{ fontSize: 34, textAlign: 'center' }}>⭐</span><span><h4>Extra</h4><span className="m">Opcional. No cambia tu avance</span></span><span>{abierta === 'X' ? '▴' : '▾'}</span></button>{abierta === 'X' && <div className="sk">{m.I.filter(x => x.h === 'X').map(x => <Stk key={x.a.id} x={x} />)}</div>}</div>}
    {etp && <JVentana student={student} titulo={`${etp[0].c} · ${etp[1] === 'A' ? 'Aprende' : 'Practica'}`} onClose={() => setEtp(null)}><p style={{ margin: 0 }}>{etp[0].n}</p>{etp[2].map(x => <Mat key={x.a.id} x={x} className="r"><em>{x.st === 'locked' ? '🔒' : jEmo(x.a)}</em><div><b>{x.a.name}</b><span className={x.st === 'redo' ? 'u' : 'm'}>{est(x)}</span></div>{x.st !== 'locked' && <i>›</i>}</Mat>)}</JVentana>}
  </> };
}
/* ⭐ ACTIVIDADES-EXTRA-V1: tarjeta «Mis extras» (Mi avance) */
function JExtras({ student }) {
  const D = window.JUCUM_DATA, foco = D.getFocusModuleId(student), mod = (D.MODULE_CATALOG[student.level] || []).find(m => m.id === foco), [P, setP] = React.useState(null);
  React.useEffect(() => { let v = true; try { window.JUCUM_SB.getClient().from('activity_parts').select('module_id,activity_id,part,score').eq('user_id', student.id).eq('module_id', foco).like('activity_id', 'act-%').then(r => { if (v) setP((r && r.data) || []); }, () => {}); } catch (e) {} return () => { v = false; }; }, [student.id, foco]);
  if (!mod) return null; const L = jModelo(student, mod).I.filter(x => x.x); if (!L.length) return null;
  const mn = jMinimo(student), n = x => new Set((P || []).filter(p => p.activity_id === x.a.id && p.part > 0 && p.part < 5 && p.score >= mn).map(p => p.part)).size;
  return <div className={'j2' + (jPc() ? ' pc' : '')} data-l={student.level} style={{ marginBottom: 16 }}><div className="c"><h4>⭐ Mis extras · {L.filter(x => x.st === 'done').length} de {L.length}</h4><p style={{ margin: '4px 0 8px' }}>{mod.emoji} {mod.name}. Cuentan para tu práctica diaria. No son obligatorias para terminar el módulo.</p>
    {L.map(x => <JFila key={x.a.id} e={jEmo(x.a)} t={(x.st === 'done' ? '✓ ' : '') + x.a.name} s={[P && x.a.id !== 'act-palabras' ? n(x) + ' de 4 stories' : '', x.pct != null ? 'Mejor nota ' + x.pct + ' %' : 'Todavía no la juegas'].filter(Boolean).join(' · ')} href={x.href || undefined} off={!x.href} />)}</div></div>;
}
const J_EST = { done: '✓ Terminado', cur: 'En clase ahora', lock: 'Se abre en clase', ph: 'Próximamente' };
function JExplorar({ student, settings }) {
  const D = window.JUCUM_DATA, ruta = D.getModuleRoute(student), foco = D.getFocusModuleId(student), [sel, setSel] = React.useState(() => { try { const m = sessionStorage.getItem('jucum_exp_mod_v1'); if (m) return m; } catch (e) {} return foco; }), [ven, setVen] = React.useState(false), [quiz, setQuiz] = React.useState(null);
  const N = window.JUCUM_MODN, aud = D.isAuditGroup(student.group), nuevo = r => !!N && aud && !r.placeholder && r.state !== 'lock' && r.mod.id !== foco && !N.visto(student.id, r.mod.id) && !N.primero(student, r.mod.id);   // MODULO-NUEVO-V1 · PRIMER-MODULO-V1
  React.useEffect(() => { try { sessionStorage.removeItem('jucum_exp_mod_v1'); } catch (e) {} const f = e => setSel(e.detail.id); window.addEventListener('jucum-modn-ir', f); return () => window.removeEventListener('jucum-modn-ir', f); }, []);
  const x = ruta.find(r => r.mod.id === sel) || ruta.find(r => r.state === 'cur') || ruta[0]; if (!x) return <div className="c"><h4>Todavía no hay módulos abiertos</h4></div>;
  const i = ruta.indexOf(x), pre = student.level === 'pre-a1', es = r => r.placeholder ? 'ph' : r.state, txt = r => r.mod.id === foco ? 'En clase ahora' : es(r) === 'cur' ? 'Abierto' : J_EST[es(r)];
  const elige = r => { if (r.placeholder || r.state === 'lock') return; setVen(false); if (nuevo(r)) N.anuncia(r.mod.id); else { setSel(r.mod.id); if (N) N.listo(student.id, r.mod.id); } };
  const rutaM = <div className="rt"><ol>{ruta.map((r, k) => <li key={r.mod.id} className={r === x ? 'k1' : r.state === 'done' ? 'k2' : r.placeholder ? 'k3' : r.state === 'cur' ? 'k2 k9' : 'k0'}><button type="button" onClick={() => r.placeholder || r.state === 'lock' ? setVen(true) : elige(r)} aria-label={r.mod.name + ': ' + txt(r)}><span>{r !== x && r.state === 'done' ? '✓' : r.mod.emoji || '📦'}</span></button></li>)}</ol>
    <div className="pie"><div><span className="m">{txt(x)} · {i + 1} de {ruta.length}</span><h4>{pre ? 'M' + (i + 1) + ' · ' : ''}{x.mod.name}</h4></div><button type="button" className="lk" onClick={() => setVen(true)}>Ver todos</button></div></div>;
  const due = D.getDueReviews(student) || [], rep = !(window.JUCUM_MIX && window.JUCUM_MIX.enabledFor && window.JUCUM_MIX.enabledFor(student)) && (due.length || (D.getLastReviewResult && D.getLastReviewResult(student)));
  return <><JExpMod key={x.mod.id} student={student} x={x} rutaM={rutaM} onQuiz={setQuiz} rep={rep} due={due.length} />
    {ven && <JVentana student={student} titulo="Mis módulos" onClose={() => setVen(false)}>{ruta.map((r, k) => { const c = r.placeholder || r.state === 'lock'; return <JFila key={r.mod.id} e={r.mod.emoji || '📦'} t={(pre ? 'M' + (k + 1) + ' · ' : '') + r.mod.name} s={(c ? '🔒 ' : nuevo(r) ? '✨ Nuevo · ' : '') + txt(r) + (c ? '' : ` · ${r.doneCount} de ${r.total}`)} off={c} onClick={() => elige(r)} />; })}</JVentana>}
    {quiz && <JVentana student={student} titulo="Quizlet" onClose={() => setQuiz(null)}><p style={{ margin: 0 }}>Elige el juego. Se abre en otra pestaña.</p>{quizletGames(quiz.a).map(g => <JFila key={g.key} e={g.ico} t={g.label} s={g.sub} onClick={() => { try { D.markActivityComplete(student.id, x.mod.id, quiz.a.id, null, 0, { quizlet: g.key }); } catch (e) {} window.open(g.url, '_blank', 'noopener'); setQuiz(null); }} />)}</JVentana>}</>;
}
function JExpMod({ student, x, rutaM, onQuiz, rep, due }) {
  const reg = window.prea1Desbloqueados ? window.prea1Desbloqueados(student, x.mod, (window.JUCUM_DATA.getStudentProgress(student.id) || {}).completed) : new Set();
  const temas = [...new Set((x.mod.activities || []).filter(a => reg.has(a.id)).map(a => String(a.group).replace(/^([TG]\d+|★)\s*·?\s*/, '')))];
  const al = JAlbum({ student, mod: x.mod, onQuiz, regalo: temas.length ? <div className="big"><b>🎁 {temas.length === 1 ? '¡Desbloqueaste un tema nuevo!' : `¡Desbloqueaste ${temas.length} temas nuevos!`}</b><p style={{ margin: '3px 0 0' }}>Ya terminaste este módulo. {temas.join(', ')}: {temas.length === 1 ? 'está' : 'están'} en Gramática y no {temas.length === 1 ? 'cuenta' : 'cuentan'} como pendiente.</p></div> : null });
  const pie = <>{rep && <JAcc t={'🔁 Mis repasos' + (due ? ` (${due})` : '')}><ReviewSection student={student} /></JAcc>}{window.JUCUM_DATA.getRefuerzo && window.JUCUM_DATA.getRefuerzo(student, 1).length > 0 && <JAcc t="✨ Un refuerzo para hoy, si quieres más"><RefuerzoSection student={student} /></JAcc>}</>;
  return <div className="x2"><div>{rutaM}{al.sigue}</div><div>{al.habil}{pie}</div></div>;
}
function JPractica({ student, settings, hoy, explorar, n }) {
  const [tab, setTab] = React.useState(() => { try { return sessionStorage.getItem('jucum_nh_tab_v1') || 'hoy'; } catch (e) { return 'hoy'; } });
  const ir = t => { setTab(t); try { sessionStorage.setItem('jucum_nh_tab_v1', t); } catch (e) {} };
  React.useEffect(() => { const f = () => setTab('ex'); window.addEventListener('jucum-modn-ir', f); return () => window.removeEventListener('jucum-modn-ir', f); }, []);   // MODULO-NUEVO-V1
  return <J2Pag student={student} ancho={jPc() ? 1060 : 0}>
    <div className="tb" role="tablist">{[['hoy', '🎯 Hoy'], ['ex', '🧭 Explorar']].map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => ir(k)}>{t}</button>)}</div>
    {tab === 'hoy' ? <>{hoy}<JFila e="🧭" t="Seguir en mi álbum" s="Todo el material de tu módulo" onClick={() => { ir('ex'); window.scrollTo(0, 0); }} /></> : <JExplorar student={student} settings={settings} />}
  </J2Pag>;
}
/* A1 y A2 (y Pre-A1 si las rondas de Neuro estuvieran apagadas) */
function JPracticaSimple({ student, settings, extras }) {
  const P = jPasosHoy(student), si = student.streakInfo || {};
  return <JPractica student={student} settings={settings} hoy={<JGuia student={student} pasos={P.pasos} generico={P.generico} meta={si.goal || settings.dailyTargetMin || 15}
    arriba={<><JRiego student={student} />{window.StudentRhythmNotice && <StudentRhythmNotice student={student} />}{window.DocSetLiveBanner && <DocSetLiveBanner student={student} />}</>}
    abajo={<>{window.PracticeTaskStrip && <PracticeTaskStrip student={student} items={P.items} />}{extras}</>} />} />;
}

/* ═════ Tareas ═════ (modelo, tarjetas y reproductor: Assignments.comp.js) */
const jVence = x => x.u < 2 ? <span className={'tkd u' + x.u}>Vence {x.u ? 'MAÑANA' : 'HOY'}, {mtHour(x.due)}</span> : <span className="tkd">{x.due ? mtWhen(x.due, true) : 'Sin fecha'}</span>;
const JTks = ({ u, cur }) => <div className="tks" role="img" aria-label={`${u.filter(x => x.state === 'done').length} de ${u.length} hechas`}>{u.map(x => <i key={x.a.id} className={x.state === 'done' ? 'ok' : x === cur ? 'ya' : x.state === 'miss' ? 'no' : ''}></i>)}</div>;
function JTareas({ student, M, tab, setTab, go, openId, cerrar, fullCard, toast, player }) {
  const T = window.JUCUM_TASKS;
  const con = (x, b) => openId === x.a.id ? <div key={x.a.id} className="j2viejo">{fullCard(x.a)}<button type="button" className="lk" onClick={cerrar}>▴ Cerrar</button></div> : b;
  const fila = (x, al) => con(x, <button type="button" key={x.a.id} className={'tkr' + (x.u < 2 ? ' u' + x.u : '')} onClick={() => go(x)}>{al ? <i className={'tkh u' + x.u}>{x.u ? 'MAÑANA' : 'HOY'}<small>{mtHour(x.due)}</small></i> : <i>{mtIcon(x)}</i>}<div>{x.reopened && <em>🔓 Tu teacher te la abrió de nuevo</em>}<b>{mtName(x)}</b><small>{mtMeta(x)}</small>{!al && jVence(x)}</div><u aria-hidden="true">▶</u></button>);
  const ruta = r => { const c = r.cur; return con(c, <div className="tkc"><header><span>Ruta de {r.steps.length} pasos <b>{r.done} de {r.units.length} ✓</b></span><h4>{r.title}</h4><JTks u={r.units} cur={c} /></header>{r.steps.map(s => {
    const f = s.units.filter(x => x.state === 'pend'); if (!f.length) return null;
    return s.units.indexOf(c) >= 0 ? <div className="tka" key={s.key}><b>Paso {s.n}. {s.title}</b>{s.units.length > 1 && <div className="tkp">{s.units.map(x => <span key={x.a.id} className={x.state === 'done' ? 'ok' : x === c ? 'ya' : ''}>{x.state === 'done' ? '✓ ' : x === c ? '▶ ' : x.state === 'miss' ? '✕ ' : ''}Práctica {x.p}{x !== c && x.state === 'pend' && x.u < 2 ? (x.u ? ', mañana' : ', hoy') : ''}</span>)}</div>}<small>{mtMeta(c)}</small>{jVence(c)}<button type="button" className="go" onClick={() => go(c)}>▶ {c.prog ? 'Seguir' : 'Empezar'} {c.pn > 1 ? `práctica ${c.p} de ${c.pn}` : `paso ${s.n}`}</button></div>
      : <div className="tkz" key={s.key}><i>{s.n}</i><div><b>{s.title}</b><small>{s.n > c.stepN ? 'Después del paso ' + c.stepN : 'Te quedó pendiente'}</small></div><small>{f[0].due ? mtWhen(f[0].due, false) : ''}</small></div>; })}</div>); };
  const corta = r => con(r.cur, <div className="tkm" key={r.key}><span>Ruta de {r.steps.length} pasos <b>{r.done} de {r.units.length} ✓</b></span><b>{r.title}</b><JTks u={r.units} cur={r.cur} /><small>Empieza por: paso {r.cur.stepN}. {r.cur.stepTitle}</small><div>{jVence(r.cur)}<button type="button" className="go" onClick={() => go(r.cur)}>▶ Empezar</button></div></div>);
  const P = [['pend', 'Por entregar', M.pend.length], ['done', 'Entregadas', M.done.length], ['miss', 'No entregadas', M.miss.length]];
  return <J2Pag student={student}>
    <div className="tb tb3" role="tablist">{P.map(([k, t, n]) => <button key={k} type="button" role="tab" className={k === 'miss' ? 'rj' : ''} aria-selected={tab === k} onClick={() => setTab(k)}>{t}<b>{n}</b></button>)}</div>
    {toast && <div className="tke" role="status">✓ Entregaste «{toast}». La encuentras en Entregadas.</div>}
    {tab === 'pend' && <>
      {M.nUrg > 0 && <div className="tkv">⚠️ {M.nUrg} {M.nUrg === 1 ? 'vence' : 'vencen'} hoy o mañana</div>}
      {M.next ? <><h4 className="tkt">👉 Lo que sigue <small>en el orden de tu ruta</small></h4>{ruta(M.next)}</> : M.heroTask ? <><h4 className="tkt">👉 Lo que sigue</h4>{fila(M.heroTask)}</> : <div className="big"><b>🎉 ¡Estás al día!</b><p style={{ margin: 0 }}>No tienes tareas por entregar.</p></div>}
      {M.urgent.length > 0 && <section className="tku"><h4>🚨 Por vencer</h4><p>Hazlas aunque no sean lo siguiente de tu ruta.</p>{M.urgent.map(o => fila(o.x, 1))}</section>}
      {['📅 Esta semana', '🗓️ Más adelante'].map((t, k) => M.later[k].length > 0 && <React.Fragment key={t}><h4 className="tkt">{t}</h4>{M.later[k].map(o => o.t === 'route' ? corta(o.r) : fila(o.x))}</React.Fragment>)}
      {M.extras.length > 0 && <><h4 className="tkt">✨ Extra, si quieres más puntos</h4>{M.extras.map(x => con(x, <button type="button" key={x.a.id} className="tkr xt" onClick={() => go(x)}><i>✨</i><div><b>{mtName(x)}</b><small>Opcional. No cuenta en tu promedio.</small>{x.due && <span className="tkd">hasta el {mtWhen(x.due, false)}</span>}</div><u aria-hidden="true">▶</u></button>))}</>}
    </>}
    {tab === 'done' && (M.done.length ? <><p className="tkn">Toca una para ver tus respuestas y el comentario de tu teacher.</p>{M.done.map(x => con(x, <button type="button" key={x.a.id} className="tkr" onClick={() => go(x)}><i>✓</i><div><b>{x.ex ? '✨ ' : ''}{mtName(x)}</b><small>Entregada el {mtWhen(x.sub.submittedAt, false)}{T.isTeacherMark && T.isTeacherMark(x.sub) ? '. La marcó tu teacher' : ''}</small></div><strong>{typeof x.sub.grade === 'number' ? x.sub.grade + '/100' : x.sub.pendingSync ? '⏳ Sin enviar' : 'Tu teacher la revisa'}</strong></button>))}</> : <div className="c"><h4>Todavía no entregaste tareas</h4></div>)}
    {tab === 'miss' && (M.miss.length ? <><div className="tkw">Se cerraron y no las entregaste. Cuentan como no entregadas en tu avance.</div>{M.miss.map(x => con(x, <button type="button" key={x.a.id} className="tkr mi" onClick={() => go(x)}><i>✕</i><div><b>{mtName(x)}</b><small>Cerró el {mtWhen(x.due, true)}</small></div><strong>No entregada</strong></button>))}<button type="button" className="go" onClick={() => jIr('mensajes')}>Pedir otra oportunidad a mi teacher</button></> : <div className="c"><h4>🌟 ¡Muy bien!</h4><p style={{ margin: 0 }}>No se te pasó ninguna tarea.</p></div>)}
    {player}
  </J2Pag>;
}

/* ═════ Mi seguimiento ═════ (datos: seguimiento.js) */
function JSeguimiento({ student, F, seg, cur, go, cells, byDay, worst, cnt, selDay, setSel, selList, hayItems }) {
  const C = { ok: ['ok', '✓', 'cumplida'], half: ['me', '½', 'a medias'], no: ['no', '✕', 'no cumplida'], run: ['ru', '•', 'en curso'], fut: ['fu', '·', 'por empezar'] }, t = window.JUCUM_SEG.today();
  const dia = selDay ? (() => { const x = window.JUCUM_DAY.parse(selDay), s = x.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }); return s[0].toUpperCase() + s.slice(1); })() : '';
  if (!F) return <div className="c">{seg.err ? <><h4>No pude traer tu seguimiento</h4><p style={{ margin: '4px 0 0' }}>Revisa tu internet.</p><button type="button" className="go" onClick={seg.reload}>Reintentar</button></> : <p style={{ margin: 0 }} role="status">Cargando tu seguimiento…</p>}</div>;
  return <div className={jPc() ? 'j2dos' : 't'}><div className="j2pil"><div className="c"><div className="j2mes"><button type="button" className="ic" aria-label="Mes anterior" onClick={() => go(-1)}>‹</button><h4 aria-live="polite">{SEG_MONTHS[cur.m]} {cur.y}</h4><button type="button" className="ic" aria-label="Mes siguiente" onClick={() => go(1)}>›</button></div>
    <div className="cal">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}{cells.map((d, i) => { if (!d) return <i key={i}></i>; const w = byDay[d] ? worst(byDay[d]) : null, c = w ? C[w] || C.fut : null; return <button type="button" key={d} className={(c ? c[0] : '') + (d === t ? ' hy' : '') + (d === selDay ? ' el' : '')} aria-pressed={d === selDay} aria-label={+d.slice(8) + (c ? ', ' + c[2] : '')} onClick={() => setSel(d)}>{+d.slice(8)}<small>{c ? c[1] : '\u00a0'}</small></button>; })}</div></div>
    <div className="x4" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>{[['ok', '✓ cumplida'], ['half', '½ a medias'], ['no', '✕ no cumplida']].map(([k, l]) => { const n = cnt(k); return <div key={k}><b>{n}</b>{k === 'half' ? l : l + (n === 1 ? '' : 's')}</div>; })}</div></div>
    <div className="j2pil"><h4 className="tkt">{dia}</h4>{!hayItems ? <div className="c"><p style={{ margin: 0 }}>Este mes no te dejaron prácticas ni tareas.</p></div> : !selList.length ? <div className="c"><p style={{ margin: 0 }}>Ese día no tenías práctica ni tarea. Toca un día con color.</p></div> : selList.map(x => <SegItem key={x.kind + x.id} x={x} />)}
      <JAcc t="¿Cómo se cuenta?"><p style={{ margin: 0 }}>Cada práctica sale en su primer día y cada tarea en el día que cierra. Está cumplida si hiciste todas sus actividades dentro de su plazo y aprobaste las que tienen nota.</p></JAcc>
      <SegAgo F={F} busy={seg.busy} err={seg.err} onReload={seg.reload} /></div></div>;
}

/* ═════ Mi perfil y Mis niveles ═════ (las notas son las del Boletín: Boletin.comp.js) */
const J_NIV = [['pre-a1', 'Pre-A1', 'Doy mis primeros pasos', 'nv1-pre-a1'], ['a1', 'A1', 'Me muevo solo en lo cotidiano', 'nv2-a1'], ['a2', 'A2', 'Cuento lo que viví', 'nv3-a2']];
const J_BO = [['prac', 'Práctica diaria', '🔥'], ['dom', 'Dominio de temas', '🧠'], ['exam', 'Examen', '🎓'], ['parti', 'Participación', '🙋']];
const JNvi = ({ q, w, gris }) => <span className={'nvi' + (gris ? ' qt' : '')} style={{ '--z': w + 'px', backgroundImage: `url(${JUI().B}${q[3]}.webp)` }}></span>;
function JNotas({ student, q, rel, onClose }) {
  const D = window.JUCUM_DATA, yo = React.useMemo(() => ({ ...student, level: q[0] }), [student.id, q[0]]), [atts, setAtts] = React.useState(null);
  React.useEffect(() => { let v = true; boFetchExamAtts(yo).then(r => { if (v) setAtts(r || {}); }); return () => { v = false; }; }, [yo]);
  const partis = boPartis(student.id), F = (D.MODULE_CATALOG[q[0]] || []).map(m => { try { return boModulo(yo, m, atts || {}, partis); } catch (e) { return null; } }).filter(Boolean), con = F.filter(f => f.dias !== 0 && (f.diasPracticados || f.examNota != null));
  const foco = rel === 0 ? con.filter(f => f.estado === 'curso' || f.estado === 'rec').slice(-1)[0] : null, dias = f => { const d = {}; (f.evs || []).forEach(p => { (d[p.dia] = d[p.dia] || []).push(p); }); return Object.keys(d).sort().reverse().map(k => [k, d[k]]); };
  return <JVentana student={student} titulo={'Nivel ' + q[1]} onClose={onClose}>
    <div className="nvc"><JNvi q={q} w={118} /><div><b>{rel < 0 ? '¡Nivel dominado!' : 'Lo estás dominando'}</b><p>{q[2]}.</p></div></div>
    <h4>Mis notas</h4>{atts === null && <p style={{ margin: 0 }} role="status">Buscando tus notas de examen…</p>}
    {!con.length && atts !== null && <p style={{ margin: 0 }}>No hay notas de este nivel guardadas en la plataforma.</p>}
    {F.map(f => { const hay = con.indexOf(f) >= 0, fin = f.estado === 'curso' && f.examNota == null ? 'En curso' : f.final != null ? f.final : '—', nm = `${f.mod.emoji || ''} ${f.mod.name}`;
      if (!hay) return con.length ? <div className="nvf" key={f.mod.id}><span>{nm}</span><b>{rel < 0 ? '—' : '🔒'}</b></div> : null;
      return <JAcc key={f.mod.id} t={<>{nm} <b className="nvn">{fin}</b></>}>
        {f.estado === 'rec' && <p style={{ margin: 0 }}>Te falta aprobar el examen. Si tu teacher te abre otra oportunidad, tu nota nueva reemplaza a esta.</p>}
        {J_BO.map(([k, t, e]) => { const v = k === 'exam' ? f.examNota : f[k]; return <div key={k}><b>{e} {t}: {v == null ? 'aún sin nota' : v}</b> <span className="m">vale {BO_PESOS[k]} %{k === 'prac' && f.daysOpen ? `, ${f.diasPracticados} de ${f.daysOpen} días` : ''}{k === 'dom' && v != null && f.examNota == null ? ', solo tus prácticas' : ''}</span><div className="pb"><i style={{ width: (v || 0) + '%', background: 'var(--lv)' }}></i></div>
          <details className="j2de"><summary>Cómo se saca y cómo subirla</summary><p>{BO_EXPL[k][1]}</p><p>{BO_EXPL[k][2]}</p>{k === 'parti' && dias(f).map(([d, L]) => <p key={d}><b>{boFecha(d)}:</b> {L.map(p => boCritLabel(p.crit) + ' ' + p.pct).join(', ')}</p>)}</details></div>; })}</JAcc>; })}
    {foco && <div className="c"><h4>¿Cómo llego a 100?</h4><p className="m" style={{ margin: 0 }}>{foco.mod.name}</p>{boComo(student, foco).map((c, i) => <p key={i} style={{ margin: '8px 0 0' }}>{c}</p>)}<p style={{ margin: '8px 0 0' }}>🎁 Si sigues practicando puedes sumar hasta 5 puntos a tu nota final. Se entregan al terminar el programa.</p></div>}
  </JVentana>;
}
function JNiveles({ student }) {
  const [ab, setAb] = React.useState(null), yo = J_NIV.findIndex(q => q[0] === student.level);
  return <><h4 className="tkt">Mis niveles</h4><div className="lvt">{J_NIV.map((q, i) => { const r = i - yo; return <button key={q[0]} type="button" className={'lvb ' + (r < 0 ? 'ok' : r ? 'lvx' : 'ya')} disabled={r > 0} onClick={() => setAb([q, r])}><JNvi q={q} w={92} gris={r > 0} /><b>{q[1]}</b><small>{r < 0 ? '✓ Dominado' : r ? '🔒 Después' : 'En curso'}</small></button>; })}</div>
    <p className="m" style={{ margin: 0 }}>Toca un nivel para ver tus notas.</p>{ab && <JNotas student={student} q={ab[0]} rel={ab[1]} onClose={() => setAb(null)} />}</>;
}
function JPerfil({ student, group, level, hechas, total, onClave }) {
  const D = window.JUCUM_DATA, si = student.streakInfo || {}, r = si.streak != null ? si.streak : student.streak || 0, m = student.totalMinutes || 0, [pal, setPal] = React.useState(false), U = JUI(), pals = (jLee(J_PAL, {})[student.id] || []).filter(p => p.indexOf(student.level + ':') === 0);
  return <J2Pag student={student}>
    <div className="big"><b style={{ font: '600 24px Fredoka,sans-serif' }}>{student.fullName}</b><p style={{ margin: 0 }}>{group ? group.name : ''} · {level.code}</p><p style={{ margin: 0 }}>Usuario: {student.username}</p></div>
    <JNiveles student={student} />
    <div className="x4"><div><em>🔥</em><b>{r}</b>{r === 1 ? 'día seguido' : 'días seguidos'}</div><div><em>📊</em><b>{student.avgScore || '—'}</b>promedio</div><div><em>✅</em><b>{hechas} de {total}</b>actividades</div><div><em>⏱️</em><b>{m >= 60 ? Math.floor(m / 60) + ' h' : m + ' min'}</b>de práctica</div></div>
    <PtFila student={student} />
    <PjPerfil student={student} />
    <JFila e="⭐" t="Mis palabras guardadas" s={pals.length ? pals.length + (pals.length === 1 ? ' palabra' : ' palabras') : 'Guarda la palabra del día en Inicio'} onClick={() => setPal(true)} />
    <JFila e="🪐" t="Mis planetas" s="Lo que ya dominaste y lo que falta" onClick={() => jIr('exam')} />
    <JAcc t="🏆 Mis logros">{window.BadgeShelf && window.JUCUM_BADGES && window.JUCUM_BADGES.enabledFor(student) && <BadgeShelf student={student} />}{window.AchievementWarning && <AchievementWarning student={student} />}<MedalShowcase student={student} defs={D.ACHIEVEMENT_DEFS} /></JAcc>
    <JAcc t="📝 Mi asistencia"><StudentAttendanceCard student={student} /></JAcc>
    <JAcc t="🗣️ Lo que dice mi teacher"><StudentEvaluations studentId={student.id} isStudent={true} /></JAcc>
    <JAcc t="📋 Notas de tareas y exámenes"><GradesRecord student={student} /></JAcc>
    <JFila e="🔑" t="Cambiar contraseña" onClick={onClave} />
    {pal && <JVentana student={student} titulo="Mis palabras guardadas" onClose={() => setPal(false)}>{pals.length ? pals.map(p => { const w = U.palabras(student.level)[+p.split(':')[1]]; return w ? <div className="c" key={p}><b lang="en" style={{ font: '600 19px Fredoka,sans-serif' }}>{w[1]}</b><p style={{ margin: 0 }}>{w[2]}</p></div> : null; }) : <p style={{ margin: 0 }}>Todavía no guardas palabras. La palabra del día está en Inicio.</p>}</JVentana>}
  </J2Pag>;
}
window.JExtras = JExtras;
Object.assign(window, { J2Pag, JGuia, JRiego, JPractica, JPracticaSimple, JTareas, JSeguimiento, JPerfil, JNiveles, JFila, JAcc });
