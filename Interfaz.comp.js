/* Interfaz.comp.js · IFAZ-V1 (23-dic-2026) — interfaz nueva del área de alumnos, parte 1: ingreso, menú, cabecera e Inicio.
 * Diseño aprobado por la usuaria en el espejo «Interfaz del área de alumnos». Solo la VISTA cambia: racha, apto, tareas,
 * campeones y materiales salen de las mismas funciones de siempre. Quién la ve: window.JUCUM_UI.on(grupo). */
const JUI = () => window.JUCUM_UI;
/* HTML de la biblioteca (interfaz.js). onA recibe data-a al tocar; los dibujos no traen datos sin escapar */
function JHtml({ h, onA, className, tag, ...p }) {
  const T = tag || 'div';
  const go = e => { const t = e.target.closest && e.target.closest('[data-a]'); if (t && onA) onA(t.dataset.a, e); };
  return <T className={className || 'cont'} onClick={onA ? go : undefined} onKeyDown={onA ? (e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'BUTTON') { e.preventDefault(); go(e); } }) : undefined} dangerouslySetInnerHTML={{ __html: h }} {...p} />;
}
function jPc() { return window.matchMedia ? window.matchMedia('(min-width:861px)').matches : window.innerWidth > 860; }

/* ── Ventana única: sube desde abajo en celular, centrada en computadora ── */
function JVentana({ student, titulo, onClose, children }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const k = e => { if (e.key === 'Escape') onClose(); };
    const antes = document.activeElement, ov = document.body.style.overflow;
    document.addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    try { ref.current.focus(); } catch (e) {}
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ov; try { antes && antes.focus && antes.focus(); } catch (e) {} };
  }, []);
  return ReactDOM.createPortal(
    <div className={'j2 cu j2ven' + (jPc() ? ' pc' : '')} data-l={student.level}>
      <div className="ov" onClick={onClose}>
        <div className="sh" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={ref} onClick={e => e.stopPropagation()}>
          <header><h4>{titulo}</h4><button type="button" className="ic" aria-label="Cerrar" onClick={onClose}>✕</button></header>
          {children}
        </div>
      </div>
    </div>, document.body);
}

/* ── La nave hacia el examen: qué pasa y qué hago (mismos datos que la banda «Mi apto») ── */
function jExamen(student) {
  let d = null; try { d = window.aptoData(student); } catch (e) { d = null; }
  if (!d) return null;
  const D = window.JUCUM_DATA, F = window.JUCUM_EXAMFLOW, mods = D.MODULE_CATALOG[student.level] || [];
  const mid = (D.examScopeModuleId && D.examScopeModuleId(student)) || (D.getFocusModuleId && D.getFocusModuleId(student));
  const mod = mods.find(m => m.id === mid) || null, r = d.r;
  let info = null; try { info = mod && F && F.infoForModule ? F.infoForModule(student, mod) : null; } catch (e) {}
  const outline = D.getLevelOutline ? D.getLevelOutline(student.level) : mods, n = mod ? outline.findIndex(o => o.name === mod.name) + 1 : 0;
  const falta = Math.max(0, d.thr - d.ov), ph = info && info.phase, res = (info && info.result) || {}, nota = typeof res.grade === 'number' ? Math.round(res.grade) : null;
  let T;
  if (ph === 'today') T = ['¡Tu examen está abierto!', 'Entra y empieza'];
  else if (info && info.paused) T = ['Tu acceso está en pausa', 'Escríbele a tu teacher'];
  else if (ph === 'waitgrade') T = ['Tu examen ya cerró', 'Tu nota sale en un momento'];
  else if (ph === 'done') T = res.passed ? ['¡Aprobaste tu examen' + (nota != null ? ' con ' + nota : '') + '!', 'Mira tu planeta dorado'] : [nota != null ? 'Faltó poquito: sacaste ' + nota : 'Tu examen ya tiene nota', 'Mira qué repasar'];
  else if (info && info.parte2) T = ['Te falta la Parte 2 de tu examen', d.fecha ? 'Es el ' + d.fecha : 'Pronto verás la fecha'];
  else if (d.habil) T = ['Tu teacher te habilitó el examen', 'Sigue practicando hasta ese día'];
  else if (d.blk) T = ['Termina el módulo para dar tu examen', `Llevas ${r.coverage || 0} % de tus prácticas y se pide ${r.needCoverage || 60} %`];
  else if (r.apt) T = ['¡Estás listo para tu examen!', d.fecha ? 'Es el ' + d.fecha : 'Practica un poco cada día para no bajar'];
  else T = [`Te falta ${falta} % para dar tu examen`, `Vas en ${d.ov} % y se abre con ${d.thr} %`];
  if (window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student)) return { ...d, t: '¡Todos los exámenes están abiertos!', u: 'Toca y elige cuál dar', n, mod, fase: ph, q: 1, listo: true, blk: false, aud: true };   // AUDITOR-TODO-V1
  return { ...d, t: T[0], u: T[1], n, mod, fase: ph, q: d.blk ? .86 : Math.min(1, d.ov / d.thr), listo: !!(r.apt || d.habil) };
}
const J_IR = { practices: 'practica', daily: 'practica', quality: 'practica', tasks: 'tasks' };
function JCriterios({ x, onGo }) {
  const g = x.listo ? null : window.aptoTopGain(x.r);
  return <>
    <p><b>{x.t}.</b> {x.u}.</p>
    {x.sub && <p className="m">{x.sub}</p>}
    <div className="crt">{(x.r.pillars || []).map(p => <div key={p.key}><span><b>{p.icon} {p.label}</b>{Math.round(p.value || 0)} %</span><i><u style={{ width: Math.min(100, p.value || 0) + '%' }}></u></i></div>)}</div>
    {g && <button type="button" className="go" onClick={() => onGo(J_IR[g.key] || 'practica')}>{g.txt}{g.gain ? ` · +${g.gain} %` : ''}</button>}
    <button type="button" className="lk" onClick={() => onGo('exam')}>Ver mis planetas</button>
  </>;
}

/* ── Cabecera + nave ── */
const J_TIT = { dashboard: 'Inicio', practica: 'Mi práctica', tasks: 'Tareas', bosque: 'Mi bosque', exam: 'Examen', seguimiento: 'Mi seguimiento', avance: 'Mi avance', report: 'Mi avance', diagnosis: 'Mi avance', mensajes: 'Hablemos', forum: 'Foro', profile: 'Mi perfil', payments: 'Pagos', boletin: 'Mi perfil' };
function JCabecera({ student, level, view, tick, abierto, onMenu, onCuenta, onGo, bell, aviso, alerta }) {
  const D = window.JUCUM_DATA, home = view === 'dashboard', pc = jPc();
  const [mini, setMini] = React.useState(false), [ver, setVer] = React.useState(false), pj = window.JUCUM_PERS; pj.useP(); const pjK = pj.lleva(student.id); let corona = false; try { corona = window.JUCUM_DATA.championRank(student) > 0; } catch (e) {}   // PERSONAJES-V1
  const x = React.useMemo(() => home || view === 'exam' ? null : jExamen(student), [student.id, student.group, student.level, view, tick]);
  React.useEffect(() => {
    setMini(false);
    const on = () => { const largo = document.documentElement.scrollHeight - window.innerHeight > 160, y = window.scrollY; setMini(m => largo && (m ? y > 12 : y > 60)); };
    window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on);
  }, [view]);
  React.useEffect(() => { document.body.setAttribute('data-j2', '1'); return () => document.body.removeAttribute('data-j2'); }, []);   // «Actualizar» vive en Mi cuenta: se esconde el botón flotante
  const mods = D.MODULE_CATALOG[student.level] || [], fid = D.getFocusModuleId && D.getFocusModuleId(student), mod = mods.find(m => m.id === fid);
  const outline = D.getLevelOutline ? D.getLevelOutline(student.level) : mods, n = mod ? outline.findIndex(o => o.name === mod.name) + 1 : 0;
  const cara = <span className="us us1"><u style={{ background: pj.N[pjK][1], borderColor: corona ? '#ffc414' : undefined }}></u>{corona && <b className="crw" aria-hidden="true">👑</b>}<i><img src={JUI().B + 'a-' + pjK + '.webp'} alt="" /></i>{alerta && <span className="dotn">!</span>}</span>;
  return (
    <div className={'j2 cu j2top' + (pc ? ' pc' : '')} data-l={student.level}>
      <div className="hd h1">
        <button type="button" className="ic mn" onClick={onMenu} aria-label={abierto ? 'Ocultar menú' : 'Mostrar menú'}>{abierto && pc ? '«' : '☰'}{!abierto && aviso > 0 && <span className="dotn">{Math.min(9, aviso)}</span>}</button>
        {home
          ? <button type="button" className="yo id" onClick={onCuenta} aria-label="Mi cuenta">{cara}<span className="qn"><b>{student.fullName.split(' ')[0]}</b><small>{level.code}{mod ? ' · ' + (pc ? mod.name : 'Module ' + (n || 1)) : ''}</small></span></button>
          : <strong>{J_TIT[view] || ''}</strong>}
        <span className="cam">{bell}</span>
        {!home && <button type="button" className="yo" onClick={onCuenta} aria-label="Mi cuenta">{cara}</button>}
      </div>
      {/* NAVE-QUIETA-V1 (28-dic): la copia invisible guarda siempre el mismo alto. Si la barra al adelgazarse mueve la página, crece y se achica sin parar */}
      {x && <div className="j2nv"><JHtml tag="div" className="bx na" aria-hidden="true" h={JUI().nave(x, student.level)} />
        <JHtml tag="button" type="button" className={'bx na' + (mini ? ' mini' : '')} aria-label={x.t + '. ' + x.u} h={JUI().nave(x, student.level)} onClick={() => x.aud ? onGo('exam') : setVer(true)} /></div>}
      {ver && x && <JVentana student={student} titulo="Tu camino al examen" onClose={() => setVer(false)}><JCriterios x={x} onGo={v => { setVer(false); onGo(v); }} /></JVentana>}
    </div>
  );
}

/* ── Menú «Cuaderno» con el mini podio al pie ── */
function JAvatar({ c, w }) {
  return <PjCara id={c.student.id} w={w} />;   // PERSONAJES-V1: cada campeón sale con el personaje que lleva
}
function JPodio({ student, onOpen }) {
  const D = window.JUCUM_DATA, [, force] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => { let a = true; if (D.loadLeagueFromCloud) D.loadLeagueFromCloud().then(() => a && force()).catch(() => {}); const P = window.JUCUM_PTS; P.trae(student.group); window.addEventListener('jucum-pts', force); window.addEventListener('jucum-streak-change', force); return () => { a = false; window.removeEventListener('jucum-pts', force); window.removeEventListener('jucum-streak-change', force); }; }, [student.group]);
  let ch = []; try { ch = D.getWeekChampions(student.group).champions || []; } catch (e) {}
  let yo = null; try { yo = (D.getWeeklyRanking(student.group) || []).find(r => r.student.id === student.id); } catch (e) {}
  const mi = ch.find(c => c.student.id === student.id), nom = c => c.student.id === student.id ? 'Tú' : c.student.fullName.split(' ')[0];
  return (
    <div className="pie"><button type="button" className="pcd" onClick={onOpen} aria-label="Campeones de la semana. Ver podio">
      <strong>Campeones de la semana</strong>
      {ch.length ? <span className="mp3">{[2, 1, 3].map(k => { const c = ch.find(z => z.rank === k); return c ? <span key={k} className={'q' + k}>{k === 1 && <i>👑</i>}<u><JAvatar c={c} /></u><b>{nom(c)}</b><em>{k}</em></span> : <span key={k} className={'q' + k}></span>; })}</span>
        : <span style={{ display: 'block', fontWeight: 700, fontSize: 14, padding: '4px 0' }}>El lunes sale el primer podio</span>}
      <span className="mpt">Tú: <b>{((yo && yo.xp) || 0).toLocaleString()} {yo && yo.xp === 1 ? 'punto' : 'puntos'}</b> esta semana</span>
      {mi && !mi.emoji && <mark>🎁 Reclama</mark>}
    </button></div>
  );
}
function JMenu({ student, view, onView, n, onPodio }) {
  const v = { report: 'avance', diagnosis: 'avance' }[view] || view, U = JUI();
  const it = (k, ico, t, g, c) => <button key={k} type="button" className={g + (v === k ? ' on' : '')} aria-current={v === k ? 'page' : undefined} onClick={() => onView(k)}><i className="k"><img className="ico" src={U.B + 'i-' + ico + '.webp'} alt="" /></i><span>{t}</span>{c > 0 && <i className="n">{c > 9 ? '9+' : c}</i>}</button>;
  const bosque = window.MiBosque && window.JUCUM_BOSQUE && window.JUCUM_BOSQUE.aplica(student);
  const G = { dashboard: 'gz', practica: 'gh', tasks: 'gh', bosque: 'gh', exam: 'gp', seguimiento: 'gp', avance: 'gp', mensajes: 'gg', forum: 'gg' }[v] || 'gz';
  return (
    <nav className={'side ' + G} aria-label="Menú">
      <img className="lgm" style={{ height: v === 'dashboard' ? 46 : 30 }} src={U.LOGO} alt="JUCUM English Center" />
      {it('dashboard', 'home', 'Inicio', 'gz')}
      <h5 className="gh">Hoy</h5>
      {it('practica', 'pr', 'Mi práctica', 'gh')}{it('tasks', 'ta', 'Tareas', 'gh', n.tareas)}{bosque && it('bosque', 'bo', 'Mi bosque', 'gh', n.bosque)}
      <h5 className="gp">Mi progreso</h5>
      {it('exam', 'ex', 'Examen', 'gp')}{window.StudentSeguimiento && it('seguimiento', 'se', 'Mi seguimiento', 'gp')}{it('avance', 'av', 'Mi avance', 'gp')}
      <h5 className="gg">Mi grupo</h5>
      {it('mensajes', 'ha', 'Hablemos', 'gg', n.mensajes)}{it('forum', 'fo', 'Foro', 'gg', n.foro)}
      <JPodio student={student} onOpen={onPodio} />
    </nav>
  );
}
/* Contadores del menú: tareas que vencen hoy o mañana, plantas por regar */
function jTareas(student) {
  try {
    const T = window.JUCUM_TASKS, X = window.JUCUM_DOCSETS; if (!T) return { urg: 0, prox: null };
    const now = Date.now(), dia = window.JUCUM_DAY, hoy = dia.today(), man = dia.add(hoy, 1);
    const L = (T.assignmentsForStudent(student) || []).filter(a => !T.getSubmission(a.id, student.id) && !(X && X.isExtra && X.isExtra(a)))
      .map(a => ({ a, due: (T.dueFor ? T.dueFor(a, student.id) : a.dueAt) || null })).filter(x => x.due && Date.parse(x.due) > now).sort((p, q) => Date.parse(p.due) - Date.parse(q.due))
      .map(x => { const d = dia.of(x.due); return { ...x, u: d === hoy ? 0 : d === man ? 1 : 2 }; });
    return { urg: L.filter(x => x.u < 2).length, prox: L[0] || null };
  } catch (e) { return { urg: 0, prox: null }; }
}
function jBosque(student) { try { const q = window.JUCUM_BOSQUE; return q && q.aplica(student) && window.MiBosque ? q.siguientes(q.modelo(student)).filter(o => o.tipo === 'regar').length : 0; } catch (e) { return 0; } }

/* ── Mi cuenta ── */
function JCuenta({ student, group, level, alerta, onClose, onView, onLogout }) {
  const [sale, setSale] = React.useState(false), [alb, setAlb] = React.useState(false);
  const R = (e, t, s, f) => <button type="button" className="r" onClick={f}><em>{e}</em><div><b>{t}</b>{s && <span className={s[1] || 'm'}>{s[0]}</span>}</div><i>›</i></button>;
  if (alb) return <JVentana student={student} titulo="Mis personajes" onClose={onClose}><PjAlbum student={student} /></JVentana>;
  if (sale) return <JVentana student={student} titulo="¿Cerrar sesión?" onClose={onClose}><p>Tu avance ya está guardado.</p><button type="button" className="go" onClick={onClose}>Quedarme</button><button type="button" className="lk" onClick={onLogout}>Cerrar sesión</button></JVentana>;
  return (
    <JVentana student={student} titulo={student.fullName} onClose={onClose}>
      <p className="m">{group.name}</p>
      {R('🎭', 'Mis personajes', ['Elige con cuál te ven todos'], () => setAlb(true))}
      {R(<img className="ico" src={JUI().B + 'i-pe.webp'} width="34" alt="" />, 'Mi perfil', null, () => onView('profile'))}
      {R(<img className="ico" src={JUI().B + 'i-pa.webp'} width="34" alt="" />, 'Pagos', alerta ? ['Revisa tu fecha de pago', 'u'] : null, () => onView('payments'))}
      {R('🔄', 'Actualizar la plataforma', ['Si algo no se ve bien'], () => location.reload())}
      {R('🚪', 'Cerrar sesión', null, () => setSale(true))}
    </JVentana>
  );
}

/* ── Inicio ── */
/* Lo que sigue: la primera actividad del módulo que no está aprobada y ya está abierta (mismos candados de siempre) */
function jSigue(student, mod) {
  try {
    const D = window.JUCUM_DATA, comp = (D.getStudentProgress(student.id) || {}).completed || {}; if (!mod) return null;
    for (const a of modCountActs(mod, comp, student)) {
      const e = comp[mod.id + ':' + a.id]; if (D.entryPassed(e, student.level, student.group)) continue;
      const href = linkFor(a, mod, student.id); if (!href || href === '#' || isLockHref(href)) continue;
      return { a, href, nota: e && typeof e.score === 'number' ? e.score : null };
    }
  } catch (e) {}
  return null;
}
const J_PAL = 'jucum_palabras_v1', J_VIO = 'jucum_frase_vista_v1';
const jLee = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const jPon = (k, v) => { try { window.JUCUM_STORE ? window.JUCUM_STORE.setJSON(k, v) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
function JInicio({ student, activeModule, todayMin, meta, tick, onView, children }) {
  const U = JUI(), D = window.JUCUM_DATA, lv = student.level;
  const [taps, setTaps] = React.useState(0), [ven, setVen] = React.useState(''), [es, setEs] = React.useState(lv === 'pre-a1'), [car, setCar] = React.useState(0), [, force] = React.useReducer(x => x + 1, 0);
  const t0 = React.useRef(0), t1 = React.useRef(0);
  React.useEffect(() => () => { clearTimeout(t0.current); clearTimeout(t1.current); }, []);
  const si = student.streakInfo || null, n = si ? si.streak : (student.streak || 0), idle = D.getRealInactiveDays ? D.getRealInactiveDays(student) : 0;
  const min = si ? Math.max(todayMin, si.todayMin || 0) : todayMin;
  const hoy = window.JUCUM_DAY.today(), idx = U.idxHoy(lv), pid = lv + ':' + idx, q = U.palabraHoy(lv);
  const visto = jLee(J_VIO, {})[student.id] === hoy, pals = jLee(J_PAL, {})[student.id] || [], guard = pals.includes(pid);
  const o = { n, min, meta, idle, best: (window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student)) ? 999 : si && si.best, si,   /* AUDITOR-TODO-V1 */
    taps, dicho: taps ? U.reaccion(taps - 1) : null, tipo: q[0], visto };
  const toca = a => {
    if (a === 'tap') { setTaps(x => x + 1); clearTimeout(t0.current); t0.current = setTimeout(() => setTaps(0), 3200); }
    else if (a === 'racha') setVen('racha');
    else if (a === 'frase') { const v = jLee(J_VIO, {}); v[student.id] = hoy; jPon(J_VIO, v); if (guard) window.JUCUM_PERS.anota(student.id, 'pal', hoy); setVen('frase'); }
  };
  const tocaPal = a => {
    if (a === 'es') setEs(x => !x);
    else if (a === 'oir') { try { speechSynthesis.cancel(); const s = new SpeechSynthesisUtterance(q[1] + ' ... ' + q[3].replace(/\*/g, '')); s.lang = 'en-US'; s.rate = .85; speechSynthesis.speak(s); } catch (e) {} }
    else if (a === 'guardar') {
      const T = jLee(J_PAL, {}), L = T[student.id] || []; T[student.id] = guard ? L.filter(x => x !== pid) : [...L, pid]; jPon(J_PAL, T); clearTimeout(t1.current);
      if (guard) { setCar(0); force(); } else { window.JUCUM_PERS.anota(student.id, 'pal', hoy); setCar(1); t1.current = setTimeout(() => { setCar(2); t1.current = setTimeout(() => setCar(0), 1700); }, 1350); }
    }
  };
  const x = React.useMemo(() => jExamen(student), [student.id, student.group, lv, tick]);
  const sg = jSigue(student, activeModule), ta = jTareas(student), nb = jBosque(student), g = x && !x.listo ? window.aptoTopGain(x.r) : null;
  const hora = ta.prox ? new Date(ta.prox.due).toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Lima' }) : '';
  const R = (e, t, s, f, u) => <button type="button" className="r" onClick={f}><em>{e}</em><div><b>{t}</b><span className={u ? 'u' : 'm'}>{s}</span></div><i>›</i></button>;
  return (
    <div className={'j2 cu' + (jPc() ? ' pc' : '')} data-l={lv}><div className="j2ini">
      {window.JModuloTarjeta && <JModuloTarjeta student={student} />}
      {children}
      <JHtml h={U.tarjeta(o)} onA={toca} />
      {sg ? <div className="nx"><div><b>{sg.nota != null ? '↻ Mejora tu nota' : '▶ Lo que sigue'}</b><h4>{sg.a.name}</h4><p>{sg.nota != null ? `Tienes ${sg.nota} %. Repítela para aprobarla.` : `${activeModule.emoji || ''} ${activeModule.name}`}</p><button type="button" className="go" onClick={() => openMat(sg.href)}>{sg.nota != null ? 'Repetir' : 'Empezar'}</button></div></div>
        : <div className="nx"><div><b>▶ Hoy</b><h4>Mi práctica</h4><p>Un poquito cada día. ¡Así se avanza!</p><button type="button" className="go" onClick={() => onView('practica')}>Ir a practicar</button></div></div>}
      {x && <div className="c"><h4>¿Listo para tu examen?</h4>{x.sub && <p className="m">{x.sub}</p>}
        <div className="ap1"><b>{x.ov}%</b><div className="bb"><i style={{ width: x.ov + '%', background: x.listo ? '#35c94a' : x.blk ? '#ff8a1f' : x.ov >= 50 ? '#ffc21a' : '#ff5a4e' }}></i><s style={{ left: x.thr + '%' }}></s></div></div>
        <p><b>{x.t}{/[!.]$/.test(x.t) ? '' : '.'}</b> {x.u}.</p>
        <button type="button" className="go" onClick={() => onView(g && x.fase !== 'today' ? J_IR[g.key] || 'practica' : 'exam')}>{x.fase === 'today' ? 'Ir a mi examen' : g ? g.txt + (g.gain ? ` · +${g.gain} %` : '') : 'Ver mi planeta'}</button>
        <button type="button" className="lk" onClick={() => setVen('apto')}>Ver los 4 criterios</button></div>}
      {ta.prox && R('📝', ta.prox.a.title, (ta.prox.u === 0 ? 'Vence hoy, ' : ta.prox.u === 1 ? 'Vence mañana, ' : 'Vence el ' + new Date(ta.prox.due).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', timeZone: 'America/Lima' }) + ', ') + hora, () => onView('tasks'), ta.prox.u < 2)}
      {nb > 0 && R('🌳', nb > 1 ? `${nb} plantas tienen sed` : 'Una planta tiene sed', 'Mi bosque', () => onView('bosque'))}
      {ven === 'racha' && <JVentana student={student} titulo="Neuro y tu racha" onClose={() => setVen('')}><JHtml h={U.vida(o)} /></JVentana>}
      {ven === 'frase' && <JVentana student={student} titulo="Hoy en inglés" onClose={() => { setVen(''); setCar(0); }}><JHtml h={U.palabra(lv, { es, guardada: guard, car })} onA={tocaPal} /><PtFrase student={student} />
        {pals.length > 0 && <button type="button" className="lk" onClick={() => setVen('pal')}>Mis palabras guardadas ({pals.length}) ›</button>}</JVentana>}
      {ven === 'pal' && <JVentana student={student} titulo="Mis palabras guardadas" onClose={() => setVen('')}>{pals.filter(p => p.indexOf(lv + ':') === 0).map(p => { const w = U.palabras(lv)[+p.split(':')[1]]; return w ? <div className="c" key={p}><b lang="en" style={{ font: '600 19px Fredoka,sans-serif' }}>{w[1]}</b><p>{w[2]}</p></div> : null; })}</JVentana>}
      {ven === 'apto' && x && <JVentana student={student} titulo="Tu camino al examen" onClose={() => setVen('')}><JCriterios x={x} onGo={v => { setVen(''); onView(v); }} /></JVentana>}
    </div></div>
  );
}
/* Quien presenta la sección (familia JUCUM) */
function JPresenta({ student, view }) {
  const h = JUI().HOST[{ report: 'avance', diagnosis: 'avance' }[view] || view]; if (!h) return null;
  return <div className={'j2 cu' + (jPc() ? ' pc' : '')} data-l={student.level}><div className="hostp"><div className={'host ' + h[3]}><div><b>{h[2]}</b>{h[1]}</div><JHtml h={JUI().tira(h[0], 138, h[1])} /></div></div></div>;
}
/* Ventana del podio: por dentro son las mismas tarjetas de siempre (premio y tabla) */
function JCampeones({ student, onClose }) {
  return <PtVentana student={student} onClose={onClose} />;   // PUNTOS-SEMANA-V1
}

/* ── Ingreso: la familia en Tingo María + la nave de Neuro ── */
function JIngreso({ onLogin }) {
  const U = JUI(), pc = jPc(), [cl] = React.useState(U.hora);
  const [user, setUser] = React.useState(''), [pass, setPass] = React.useState(''), [ver, setVer] = React.useState(false), [olv, setOlv] = React.useState(false), [busy, setBusy] = React.useState(false), [va, setVa] = React.useState(''), [err, setErr] = React.useState(null);
  const falla = (k, t) => { setErr([k, t]); setBusy(false); };
  const entra = async e => {
    e.preventDefault(); if (busy) return; setErr(null);
    if (!user.trim()) return falla('u', 'Escribe tu usuario.'); if (!pass) return falla('p', 'Escribe tu contraseña.');
    setBusy(true);
    let res;
    try { res = await window.JUCUM_SB.login(user, pass); } catch (x) { return falla('g', 'No hay conexión. Revisa tu internet y vuelve a intentar.'); }
    if (!res.ok) { const t = res.reason || ''; return falla(/contrase/i.test(t) ? 'p' : /usuario/i.test(t) ? 'u' : 'g', /contrase/i.test(t) ? 'Esa no es tu contraseña. Inténtalo otra vez.' : /usuario/i.test(t) ? 'Ese usuario no existe. Revisa que esté bien escrito y sin espacios.' : t || 'No se pudo entrar. Vuelve a intentar.'); }
    /* INGRESO-UNICO-V1 (26-dic, pedido de Ari): una sola puerta; la cuenta decide si abre el panel del equipo o el área del alumno */
    const eq = ['teacher', 'admin', 'dev'].includes(res.session.role);
    const quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (eq || quieto || !U.on(res.session.groupId)) return onLogin(res.session);
    setVa(String(res.session.name || '').split(' ')[0]);
    setTimeout(() => { window.__J2_LLEGA = { cl, t: Date.now() }; onLogin(res.session); }, 3100);
  };
  const E = k => err && err[0] === k ? <p className="ier" role="alert">{err[1]}</p> : null;
  return (
    <div className={'j2 cu j2in' + (pc ? ' pc' : '')} data-l="a1">
      <div className={'ing if2 ifm' + (va ? ' yav y-nav' : '')}>
        <JHtml h={U.fondo(cl, pc)} />
        <span className="ilo"><img src={U.LOGO} alt="JUCUM English Center" /></span>
        <div className="tk t-letrero" style={{ '--w': '100px' }}>
          <JHtml tag="span" className="n1" h={U.tira('p12-familia-celebra', pc ? 186 : 176, 'La familia JUCUM', va ? '' : 'quie')} />
          <div className="tx">
            <form className={'fin' + (err ? ' mal' : '')} onSubmit={entra}>
              <h3>¡Qué bueno verte!</h3><p>Entra con tu usuario y contraseña.</p>{E('g')}
              <label htmlFor="ius">Usuario</label><input id="ius" type="text" value={user} onChange={e => setUser(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} className={err && err[0] === 'u' ? 'e' : ''} />{E('u')}
              <label htmlFor="ipw">Contraseña</label><span className="pwd"><input id="ipw" type={ver ? 'text' : 'password'} value={pass} onChange={e => setPass(e.target.value)} autoComplete="current-password" className={err && err[0] === 'p' ? 'e' : ''} /><button type="button" onClick={() => setVer(v => !v)} aria-label={(ver ? 'Ocultar' : 'Ver') + ' la contraseña'}>{ver ? 'Ocultar' : 'Ver'}</button></span>{E('p')}
              <button type="submit" className="ienv" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
              {olv ? <p className="iol">Tu teacher o Administración te dan una nueva. Pídesela en clase o por WhatsApp.</p> : <button type="button" className="lk" onClick={() => setOlv(true)}>Olvidé mi contraseña</button>}
            </form>
            <div className="ipi"><span>¿No tienes usuario? Pídeselo a tu teacher.</span></div>
          </div>
        </div>
        {va && <><p className="hol" role="status">{U.saludo(cl)}, {va}!</p><JHtml h={U.viaje(cl, pc, 'cielo')} /></>}
      </div>
      {va && <JHtml h={U.viaje(cl, pc, 'cie2')} />}
    </div>
  );
}
/* La nave espera en el espacio mientras terminan de bajar los datos (reemplaza «Conectando con la base de datos…») */
function JEspera() {
  const U = JUI(), L = window.__J2_LLEGA || { cl: U.hora() };
  return <div className={'j2 cu j2car' + (jPc() ? ' pc' : '')} data-l="a1"><JHtml h={U.viaje(L.cl, jPc(), 'cielo')} /><div className="nvv"><div className="nvb"><i className="fue"></i><JHtml h={U.tira('n01-neuro-nave', 160, 'Neuro en su nave')} /></div></div><p role="status">Llegando a tu espacio…</p></div>;
}
/* Aterrizaje sobre Inicio (solo justo después de entrar) */
function JLlegada() {
  const [on, setOn] = React.useState(() => !!window.__J2_LLEGA && Date.now() - window.__J2_LLEGA.t < 60000), L = React.useRef(window.__J2_LLEGA);
  React.useEffect(() => { window.__J2_LLEGA = null; if (!on) return; const t = setTimeout(() => setOn(false), 1750); return () => clearTimeout(t); }, []);
  if (!on || !L.current) return null;
  return ReactDOM.createPortal(<div className={'j2 cu j2lle' + (jPc() ? ' pc' : '')} data-l="a1"><JHtml h={JUI().viaje(L.current.cl, jPc(), 'abre')} /></div>, document.body);
}
Object.assign(window, { JCabecera, JMenu, JCuenta, JInicio, JPresenta, JCampeones, JIngreso, JEspera, JLlegada, JVentana, JHtml, jExamen, jTareas, jBosque });
