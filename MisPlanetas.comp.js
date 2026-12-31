/* 🪐 MAPA-V1 (31-dic-2026 · aprobado por Ari en el espejo, «Mapa de planetas»): estilo nuevo con planetas dibujados y Neuro en su nave,
 *  que se acerca al planeta según el % de apto. Solo cambia la vista: mpPlanets, mpAtt, mpTag, la nube y las reglas son las de siempre. */
/* 🪐 PLANETAS-TODOS-V1 (16-dic-2026, aprobado por la usuaria en «Espejo · Apto a la vista y planetas dominados»):
 *  · Se ven TODOS los módulos del nivel (antes solo los que tenían examen); los que aún no existen = «próximamente».
 *  · 🚩 Planeta DOMINADO (turquesa) sin examen = SOLO por la regla de transición: el alumno trabajó ese módulo ANTES de
 *    MP_CORTE_DOMINADO y ya no es su módulo actual. Desde el corte, un planeta solo se domina APROBANDO su examen (dorado).
 *  · Al entrar: zoom a los planetas dominados + el que está por dominar; «▼ Ver los N planetas que faltan» muestra el resto.
 *  · Sin el recuadro «Meta» (fichas M1…Final): queda «X/Y dominados» arriba y el aviso de Neuro solo cuando hay algo que hacer.
 *  · «¡Planeta dominado!» sale UNA sola vez por planeta (clave 'dom:<módulo>' en jucum_planetas_vistos_v1).
 *  · «🚀 Tu nave hacia el examen» (tanque de combustible = apto) va abajo, plegado.
 * 🪐 MisPlanetas.comp.js · MIS-PLANETAS-V1 (30-oct-2026) — sección «Examen» del alumno aprobada por la usuaria en
 * «Propuesta - Examen del alumno v10 - mis planetas.html»: una galaxia con SOLO los exámenes del nivel (un planeta por
 * examen, en zigzag, unidos por una vía que se pinta de dorado). Aprobado = planeta DORADO con ✓ y su nota; el próximo
 * lleva el anillo verde de «apto»; tocarlo abre su tarjeta. Al aprobar, el planeta se transforma (una sola vez).
 *  · TODA la lógica de examen es la de siempre: JUCUM_EXAMFLOW.infoForModule (fase, apertura, enlace por parte, habilitados,
 *    pausa, recuperación) + la nota AUTOMÁTICA de diagnostic_attempts con notaOficialPartes / notaExamen (mismo cálculo que
 *    ModuleExamBanner). Aquí no se decide quién puede rendir: solo se muestra.
 *  · Examen abierto: SIN casillas que marcar (pedido 30-oct): 3 recordatorios y el botón listo.
 *  · Neuro guía: lo que le falta para ser apto, ordenado por lo que más suma (pilares de getStudentReadiness), con «Ir». */
(function mpCss() {
  if (document.getElementById('mp-css')) return;
  const el = document.createElement('style'); el.id = 'mp-css';
  el.textContent = `.mpz .gal{background:linear-gradient(#1b1377,#3a27b8 55%,#6a3ed6);color:#fff;border-radius:24px;padding:14px 12px;flex:none;position:relative}
.mpz .gal .ms{margin:6px 4px 0;font-weight:700;font-size:16px}
.mpz .gtt{display:flex;align-items:center;gap:8px;padding:0 4px}
.mpz .gtt h4{flex:1;margin:0;font:600 22px Fredoka,sans-serif}
.mpz .gtt b{background:#ffd23a;color:#3d2a00;border-radius:14px;padding:4px 12px;font:600 15px Fredoka,sans-serif}
.mpz .map{position:relative;width:300px;margin:6px auto 0}
.mpz .map svg{position:absolute;left:0;top:0}
.mpz .map .ti{position:absolute;transform:translate(-50%,-50%);font-size:34px;text-align:center;line-height:1}
.mpz .map .pp{position:absolute;transform:translate(-50%,-50%);z-index:1}
.mpz .map .pp.in{animation:mp_ppin .45s var(--d) ease-out both}
.mpz .map .ps1,.mpz .plb .ps1,.mpz .cb1 .ps1{position:static;display:block;overflow:visible;flex:none}
.mpz .map .nav .ani{animation:tir 2.8s steps(4) infinite}
.mpz .ti small{display:block;font:800 13px Nunito,sans-serif;margin-top:3px}
.mpz .nav .nro{animation:flo 3s ease-in-out infinite}
.mpz .plb{display:flex;flex-direction:column;align-items:center;color:#fff;gap:8px}
.mpz .plg{position:relative;display:grid;place-items:center;width:var(--w);height:var(--w)}
.mpz .plg.ap{width:calc(var(--w) + 30px);height:calc(var(--w) + 30px);border-radius:50%}
.mpz .plg.ap:before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--f) var(--p),#ffffff38 0);-webkit-mask:radial-gradient(farthest-side,#0000 calc(100% - 10px),#000 calc(100% - 9px));mask:radial-gradient(farthest-side,#0000 calc(100% - 10px),#000 calc(100% - 9px))}
.mpz .plg.ab:after{content:"";position:absolute;inset:0;border-radius:50%;animation:mp_abre 1.6s ease-out infinite}
.mpz .plg i{font-style:normal;position:absolute;z-index:2}
.mpz .plg .fl{right:-4px;top:-14px;font-size:26px}
.mpz .plg .nt{bottom:-8px;left:50%;transform:translateX(-50%);background:#fff;color:#7a4b00;border-radius:12px;padding:0 9px;font:600 16px/24px Fredoka,sans-serif}
.mpz .plg .nt.fail{background:#ff8a1f;color:#2b1400}
.mpz .plg .pc.iz{right:auto;left:-14px}
.mpz .plg .pc{right:-20px;top:0;background:#fff;color:#1b1377;border-radius:12px;padding:0 8px;font:600 15px/26px Fredoka,sans-serif;white-space:nowrap}
.mpz .etq{background:#1a1270;color:#fff;border-radius:12px;padding:2px 11px;font:700 14px/22px Nunito,sans-serif;white-space:nowrap;font-style:normal}
.mpz .etq.y{background:#ffd23a;color:#3d2a00}
.mpz .etq.t{background:#35d0bf;color:#04332d}
.mpz .etq.o{background:#ff8a1f;color:#2b1400}
.mpz .etq.g{background:#35c94a;color:#03260b}
.mpz .etq.w{background:#fff;color:#1b1377}
.mpz .mas{display:block;margin:4px auto 0;min-height:46px;padding:0 18px;border-radius:15px;background:#ffffff26;color:#fff;font-weight:800}
.mpz .nvx{background:#160f66;border-radius:18px;margin-top:12px}
.mpz .nvx>button{display:flex;align-items:center;gap:12px;width:100%;text-align:left;color:#fff;padding:10px 14px;min-height:60px}
.mpz .nvx>button span{flex:1}
.mpz .nvx b{display:block;font:600 16px/1.2 Fredoka,sans-serif}
.mpz .nvx small{font-weight:700;font-size:14px}
.mpz .nvx>div,.mpz .nvs{padding:4px 14px 14px;display:grid;gap:10px}
.mpz .nvx h4,.mpz .nvs h4{font:600 18px Fredoka,sans-serif;margin:0}
.mpz .nvx .m{color:#d9d5ff}
.mpz .tnk{width:17px;height:40px;border-radius:7px;border:2px solid #fff;flex:none}
.mpz .tq{display:grid;grid-template-columns:62px 1fr;gap:14px;align-items:center}
.mpz .tk2{height:142px;border-radius:17px;border:3px solid #fff;position:relative;overflow:hidden;background:#0d0a52}
.mpz .tk2 i{position:absolute;left:0;right:0;bottom:0}
.mpz .tk2 s{position:absolute;left:0;right:0;border-top:3px dashed #fff}
.mpz .tk2 b{position:absolute;left:3px;right:3px;top:5px;text-align:center;font:600 18px Fredoka,sans-serif}
.mpz .cr{display:grid;grid-template-columns:1fr auto;gap:3px 8px;font-weight:700;font-size:15px}
.mpz .cr small{font-size:13px;opacity:.85}
.mpz .cr i{grid-column:1/-1;height:9px;border-radius:6px;background:#8f97c855;overflow:hidden}
.mpz .cr u{display:block;height:100%;border-radius:6px}
.mpz .cr b{font:600 15px Fredoka,sans-serif}
.mpz .gx{display:flex;align-items:center;gap:10px;background:#eef3f9;color:#14213d;border-radius:14px;padding:8px 10px}
.mpz .gx em{font-style:normal;font-size:22px}
.mpz .gx div{flex:1}
.mpz .gx b{display:block;font:700 15px/1.25 Nunito,sans-serif!important}
.mpz .gx small{font-size:13px}
.mpz .gx .ir{background:#ffd23a;color:#3d2a00;border-radius:12px;min-height:44px;padding:0 11px;font-weight:800;font-size:14px;white-space:nowrap}
.mpz .ci{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}
.mpz .ci span{background:#eef3f9;border-radius:14px;padding:8px 4px;text-align:center;font-weight:700;font-size:14px}
.mpz .ci b{display:block;font:600 21px Fredoka,sans-serif}
.mpz .cb1{display:flex;gap:14px;align-items:center}
.mpz .cb1 b{display:block;font:600 18px/1.2 Fredoka,sans-serif}
.mpz .ce1{position:relative;display:grid;place-items:center;height:190px}
.mpz .ce1>i{position:absolute;left:50%;top:50%;width:9px;height:13px;border-radius:3px;animation:mp_cf 1.5s ease-out both}
.mpz .fam{display:grid;place-items:center;overflow:hidden;margin-top:-52px}
.mpz .rq{background:#e5f8e9;color:#0b3a17;border-radius:14px;padding:11px 13px;display:grid;gap:4px;font-weight:700}
.mpz .pt1{display:flex;justify-content:space-between;background:#fff3c4;color:#3a2600;border-radius:13px;padding:11px 13px;font-weight:800}
.mpz .dt{background:#eef3f9;border-radius:14px;padding:0 12px}
.mpz .dt summary{min-height:48px;display:flex;align-items:center;font:600 16px Fredoka,sans-serif;cursor:pointer}
.mpz .dt summary:after{content:"▾";margin-left:auto}
.mpz .dt[open] summary:after{content:"▴"}
.mpz .dt>div,.mpz .dt>p,.mpz .dt>button{margin-bottom:10px}
.mpz .bb{display:block;position:relative;height:13px;background:#e4eaf2;border-radius:9px;margin:6px 0}
.mpz .bb i{display:block;height:100%;border-radius:9px}
.mpz .bb s{position:absolute;top:-4px;bottom:-4px;width:4px;border-radius:3px;background:#14213d}
@keyframes mp_ppin{from{opacity:0;transform:translate(-50%,-20%) scale(.7)}}
@keyframes mp_abre{from{box-shadow:0 0 0 0 #35c94ab0}to{box-shadow:0 0 0 18px #35c94a00}}
@keyframes mp_cf{from{transform:none;opacity:1}to{transform:translate(var(--x),var(--y)) rotate(300deg);opacity:.9}}
.mpz{display:grid;gap:12px}.mpz>*{min-width:0}.mpz p{margin:0}.mpz h4{margin:0;font:600 19px/1.25 Fredoka,sans-serif}.mpz.gx0{display:block;max-width:620px;margin:0 auto}
.mpz .plb{border:0;background:none;padding:0;cursor:pointer;font-family:inherit}.mpz .gal{padding:16px 12px}.mpz .gal .ms{background:#ffffff1f;border-radius:14px;padding:10px 13px;margin:8px 4px 4px}.mpz .gal button{font-family:inherit;border:0}.mpz .mas{cursor:pointer;font-size:16px}.mpz .nvx>button{background:none;cursor:pointer}.mpz .nvx>div{color:#fff}.mpz .gx .ir{cursor:pointer;border:0;font-family:inherit}
.mpz .cj{display:grid;gap:12px;color:#14213d}.mpz .cj p b{font-weight:800}.mpz a.go{display:grid;place-items:center;text-align:center;text-decoration:none}.mpz .rev{background:#eef3f9;border-radius:16px;padding:13px;display:grid;gap:10px}.mpz .nav{pointer-events:none}.mpz .plg .pc{right:-14px;top:-2px;background:#fff;color:#1b1377;border-radius:12px;padding:1px 9px;font:600 15px/24px Fredoka,sans-serif;white-space:nowrap}.mpz .plg .pc.iz{right:auto;left:-14px}.mpz .fin{text-align:center;padding:12px 4px 2px}
.mpz .map .nav{position:absolute;transform:translate(-50%,-50%);z-index:3;transition:top 1s,left 1s}
.mpz .gal h4,.mpz .gal .ti small,.mpz .nvx small,.mpz .nvx p,.mpz .nvx h4{color:inherit}.mpz .nvx .gx small{color:#3f4a63}.mpz .gx small{color:#3f4a63;display:block;line-height:1.3}.mpz .etq.t{display:block}
.mpz .go.off{background:#e4eaf2;color:#4d5b73;cursor:default}
@media(prefers-reduced-motion:reduce){.mpz .pp.in,.mpz .plg.ab:after,.mpz .ce1>i{animation:none}}`;
  document.head.appendChild(el);
})();

/* ✅ Módulos que la teacher dio por COMPLETADOS sin nota (pedido 30-oct-2026, SOLO este grupo): el planeta sale dorado con ✓,
 * sin número, y no festeja. No toca notas ni otras pantallas. Grupo → ids de módulo. */
const MP_DONE_SIN_NOTA = { 'df4b0fa8-048e-4840-999d-f6e73ec2657b': ['pa1-m1', 'pa1-m2'] };   // Pre-A1 - Lunes y Viernes
/* 🚩 PLANETAS-TODOS-V1 · regla de transición (pedido 16-dic-2026): lo trabajado ANTES de este día en un módulo que ya
 * no es el actual = planeta dominado aunque no tenga examen. Desde este día, solo el examen aprobado lo domina. */
const MP_CORTE_DOMINADO = '2026-12-18';
function mpLegacyDom(student, mod, focusId) {
  if (!mod || !mod.id || mod.id === focusId || String(mod.id).indexOf('exam:') === 0 || (window.JUCUM_AUD && window.JUCUM_AUD.es(student))) return false;
  try {
    const comp = (window.JUCUM_DATA.getStudentProgress(student.id) || {}).completed || {};
    const pre = mod.id + ':';
    return Object.keys(comp).some(k => { if (k.indexOf(pre) !== 0) return false; const e = comp[k] || {}; const d = e.date ? window.JUCUM_DAY.of(e.date) : null; return !!d && d < MP_CORTE_DOMINADO; });
  } catch (e) { return false; }
}
const MP_LVL = { 'pre-a1': 'Pre-A1', a1: 'A1', a2: 'A2' };
const MP_DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
function mpShort(d) { if (!d) return ''; const x = window.JUCUM_DAY.parse(d); return MP_DOW[x.getDay()] + ' ' + x.getDate(); }

/* Nota automática (diagnostic_attempts + respaldo del registro de práctica) — MISMO cálculo que ModuleExamBanner */
function mpAtt(student, mod, info, rows) {
  const D = window.JUCUM_DATA, F = window.JUCUM_EXAMFLOW;
  const exam = info && info.exam;
  if (!exam || info.isForms || info.phase === 'none') return null;
  const slugs = (exam.parts || []).map(p => (((p.url || '').match(/\/(m\d+)\/examen/) || [])[1])).filter(Boolean);
  const desde0 = F.desdePara ? F.desdePara(exam, student.group, student.id) : (F.examDesde ? F.examDesde(exam) : null);
  const ret0 = F.getRet ? F.getRet(student.group, mod.id) : null;
  const rs = (rows || []).filter(r => (r.module_id === 'exam-' + exam.id || slugs.some(sl => r.activity_id === 'examen-' + sl)) && (F.despuesDe ? F.despuesDe(r.created_at, desde0) : (!desde0 || window.JUCUM_DAY.of(r.created_at) >= desde0)));
  if (rs.length) {
    const of0 = F.notaOficialPartes ? F.notaOficialPartes(rs.map(r => ({ score: r.score, date: r.created_at, part: F.canonPart ? F.canonPart(exam, r.activity_id) : r.activity_id })), ret0, desde0) : null;
    const src = (of0 && rs.find(r => r.created_at === of0.date)) || rs[0];
    const best = Object.assign({}, src, of0 ? { score: of0.score } : {});
    best._n = rs.length; best._recu = !!(of0 && of0.isRecovery);
    if (of0) { best._detalle = of0.detalle; best._totalPartes = of0.totalPartes; }
    if (of0 && F.notaExamen) { const adj = F.notaExamen(exam, of0); if (adj && adj.parcial) { best.score = adj.score; best._parcial = true; best._falta = adj.falta; } }
    return best;
  }
  const comp = (D.getStudentProgress(student.id) || {}).completed || {};
  const ks = Object.keys(comp).filter(k => k.indexOf('exam-' + exam.id + ':') === 0);
  if (!ks.length) return null;
  const rws = ks.map(k => ({ score: (comp[k] || {}).score, date: (comp[k] || {}).date, part: F.canonPart ? F.canonPart(exam, k.split(':').slice(1).join(':')) : k.split(':').slice(1).join(':') })).filter(r => typeof r.score === 'number');
  const of1 = (rws.length && F.notaOficialPartes) ? F.notaOficialPartes(rws, ret0, desde0) : null;
  if (!of1) return null;
  const best = { score: of1.score, created_at: of1.date, _n: of1.intentos, sections: null, fromProgress: true, _recu: of1.isRecovery, _detalle: of1.detalle, _totalPartes: of1.totalPartes };
  if (F.notaExamen) { const adj = F.notaExamen(exam, of1); if (adj && adj.parcial) { best.score = adj.score; best._parcial = true; best._falta = adj.falta; } }
  return best;
}

/* Nube: ventanas del grupo (lo que la profesora abre llega sin recargar) + intentos del alumno (nota automática) */
function useMpCloud(student) {
  const [st, setSt] = React.useState({ rows: null, err: false });
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const iv = setInterval(() => setTick(t => t + 1), 30000);
    const f = () => setTick(t => t + 1);
    window.addEventListener('focus', f); window.addEventListener('jucum:examflow', f);
    return () => { clearInterval(iv); window.removeEventListener('focus', f); window.removeEventListener('jucum:examflow', f); };
  }, []);
  React.useEffect(() => {
    let dead = false;
    (async () => {
      const SBW = window.JUCUM_SB, X = window.JUCUM_EXAMS;
      const sb = SBW && SBW.getClient ? SBW.getClient() : null;
      if (!sb) { if (!dead) setSt(s => ({ rows: s.rows || [], err: true })); return; }
      try { const w = await sb.from('exam_windows').select('*').eq('group_id', student.group); if (!dead && !w.error && Array.isArray(w.data) && X && X.mergeCloudWindows) X.mergeCloudWindows(w.data); } catch (e) {}
      let res = null;
      try {
        res = await Promise.race([
          sb.from('diagnostic_attempts').select('score,correct,total,sections,answers,created_at,activity_id,module_id,attempt_no').eq('user_id', student.id).order('created_at', { ascending: true }).limit(1000),
          new Promise(r => setTimeout(() => r({ timeout: true }), 12000)),
        ]);
      } catch (e) { res = { error: e }; }
      if (dead) return;
      const ok = res && !res.error && !res.timeout && Array.isArray(res.data);
      setSt(s => ({ rows: ok ? res.data : (s.rows || []), err: !ok }));
    })();
    return () => { dead = true; };
  }, [student.id, student.group, tick]);
  return st;
}

function mpPlanets(student, rows) {
  const D = window.JUCUM_DATA, F = window.JUCUM_EXAMFLOW, X = window.JUCUM_EXAMS;
  const mods = D.MODULE_CATALOG[student.level] || [], out = [];
  /* PLANETAS-TODOS-V1: todos los módulos del currículo (con o sin examen); los que aún no existen = «próximamente» */
  const outline = D.getLevelOutline ? D.getLevelOutline(student.level) : mods.map(m => ({ name: m.name, emoji: m.emoji }));
  outline.forEach((o, i) => {
    const m = mods.find(mm => mm.name === o.name);
    if (m) out.push({ mod: m, label: 'M' + (i + 1), emoji: m.emoji || o.emoji || '🪐' });
    else out.push({ mod: { id: '__ph' + i, name: o.name, emoji: o.emoji || '🪐', activities: [] }, label: 'M' + (i + 1), emoji: o.emoji || '🪐', soon: true });
  });
  const focusId = D.getFocusModuleId ? D.getFocusModuleId(student) : null;
  (F.standaloneExams ? F.standaloneExams(student.level) : []).forEach(e => out.push({ mod: { id: 'exam:' + e.id, name: e.title, emoji: '🎓', activities: [] }, label: 'Final', emoji: '🎓', final: true }));
  const min = F.minGradeFor ? F.minGradeFor(student.group) : 75;
  out.forEach(p => {
    if (p.soon) { p.info = { phase: 'none' }; p.kind = 'soon'; p.min = min; return; }
    p.info = F.infoForModule(student, p.mod);
    p.att = rows ? mpAtt(student, p.mod, p.info, rows) : null;
    p.min = min;
    /* 📝 nota a mano / Google Forms (30-oct, auditoría): mismo origen que el Boletín. Sin esto, quien rindió el M1
     * por Forms veía su M1 «sin rendir». Respeta el corte de «nota nueva» (NUEVA-NOTA-V1). */
    let man = null;
    try {
      if (p.final) { const w = X.windowForExamGroup && p.info.exam ? X.windowForExamGroup(p.info.exam.id, student.group) : null; const r = w && w.results ? w.results[student.id] : null; if (r) man = { grade: typeof r.grade === 'number' ? r.grade : null, passed: r.passed, gradedAt: r.gradedAt || '', feedback: r.feedback }; }
      else if (D.getModuleExamResult) man = D.getModuleExamResult(student, p.mod.id);
      const fr = p.info.exam && F.freshFor ? F.freshFor(p.info.exam, student.group, student.id) : null;
      if (man && fr && F.despuesDe && !F.despuesDe(man.gradedAt, fr)) man = null;
    } catch (e) { man = null; }
    p.man = man;
    const mg = man ? (typeof man.grade === 'number' ? man.grade : null) : null;
    if (p.info.phase === 'done') { const r = p.info.result || {}; p.grade = typeof r.grade === 'number' ? r.grade : null; p.kind = r.passed ? 'gold' : 'fail'; }
    else if (p.att && !(man && !p.att._parcial && mg != null && mg > p.att.score)) { p.grade = p.att.score; p.kind = p.att._parcial ? 'half' : (p.att.score >= min ? 'gold' : 'fail'); }
    else if (man) { p.grade = mg; p.kind = (mg != null ? mg >= min : !!man.passed) ? 'gold' : 'fail'; p.byMan = true; }
    else p.kind = 'none';
    if ((MP_DONE_SIN_NOTA[student.group] || []).indexOf(p.mod.id) >= 0) { p.kind = 'gold'; p.grade = null; p.noGrade = true; p.byMan = false; }
    /* 🚩 PLANETAS-TODOS-V1: dominado por la regla de transición (sin examen rendido ni examen abierto ahora) */
    if (p.kind === 'none' && !(p.info.phase === 'today' || p.info.phase === 'announced' || p.info.paused) && mpLegacyDom(student, p.mod, focusId)) p.kind = 'dom';
    /* el módulo actual sin examen publicado igual muestra su apto en el anillo */
    if (!p.info.r && p.mod.id === focusId) { try { p.info = Object.assign({}, p.info, { r: D.getStudentReadiness(student) }); } catch (e) {} }
    p.date = p.att && !p.byMan ? window.JUCUM_DAY.of(p.att.created_at) : (man && man.gradedAt ? window.JUCUM_DAY.of(man.gradedAt) : (p.info.result && p.info.result.date) || null);
  });
  const live = (p) => p.kind !== 'gold' && p.kind !== 'dom' && p.kind !== 'soon' && !(p.byMan && p.kind === 'fail' && !(p.info.phase === 'today' || p.info.phase === 'announced')) && (p.kind === 'half' || p.info.phase === 'today' || p.info.phase === 'announced' || p.info.paused ||
    (p.kind === 'fail' && F.retOpenFor && (() => { const r = F.retOpenFor(student, p.mod.id, true); return r.has && r.inScope && (r.active || F.pDay() < r.ret.from); })()));
  let cur = out.findIndex(live);
  /* auditoría 30-oct: un examen SIN rendir que quedó ANTES de otros ya rendidos no es «el próximo» (caso Jhia: M3 sin
   * rendir con M4–Final dorados) → queda como «sin rendir»; el próximo solo puede estar después del último rendido. */
  let lastDone = -1; out.forEach((p, i) => { if (p.kind !== 'none' && p.kind !== 'soon') lastDone = i; });
  if (cur < 0) { const fm = D.getFocusModuleId ? D.getFocusModuleId(student) : null; cur = out.findIndex((p, i) => i > lastDone && p.mod.id === fm && p.kind !== 'gold' && p.kind !== 'dom'); }
  if (cur < 0) cur = out.findIndex((p, i) => i > lastDone && p.kind === 'none');
  out.forEach((p, i) => {
    p.cur = i === cur;
    if (p.kind === 'none') p.kind = i === cur ? 'next' : (i < lastDone || (cur >= 0 && i < cur)) ? 'miss' : 'lock';
  });
  return { list: out, cur };
}

function mpHorario(F, ann) {
  if (!ann) return '';
  if (F.horarioTxt) return F.horarioTxt(ann);   /* EXAMEN-VARIOS-DIAS-V1 */
  return (ann.from ? F.fmtHora(ann.from) + (ann.to ? ' – ' + F.fmtHora(ann.to) : '') : 'todo el día') + (ann.dateTo && ann.dateTo !== ann.date ? ' · hasta el ' + F.fmtFecha(ann.dateTo) : '');
}
function mpTag(p, F) {
  const inf = p.info;
  if (p.kind === 'gold') return ['y', p.label + (p.noGrade ? ' ✓ completado' : ' ✓')];
  if (p.kind === 'dom') return ['t', p.label + ' ✓ dominado'];
  if (p.kind === 'soon') return ['', p.label + ' · próximamente'];
  if (p.kind === 'fail') return ['o', (p.grade != null ? p.grade + ' · ' : '') + '¡casi!'];
  if (p.kind === 'half') return ['y', 'Te falta la ' + (p.att && p.att._falta ? p.att._falta : 'otra parte')];
  if (p.kind === 'lock') { const np = p.final && p.info.exam && F.partesDeExamen ? F.partesDeExamen(p.info.exam).length : 0; return ['', p.final ? '🏁 Final' + (np > 1 ? ' · ' + np + ' partes' : '') : p.label]; }
  if (p.kind === 'miss') return ['', (p.final ? '🏁 Final' : p.label) + ' · sin rendir'];
  if (inf.phase === 'today') { const h = inf.ann && (F.abiertoAhoraHasta && F.abiertoAhoraHasta(inf.ann) ? new Date(Date.parse(inf.ann.openUntil) - 5 * 3600000).toISOString().slice(11, 16) : inf.ann.to); return ['g', '¡Abierto' + (h ? ' hasta ' + F.fmtHora(h) : '') + '!']; }
  if (inf.phase === 'announced' && inf.ann && inf.ann.date) return inf.days === 0 || inf.isToday ? ['y', 'HOY' + (inf.ann.from ? ' · ' + F.fmtHora(inf.ann.from) : '')] : ['', 'Examen · ' + mpShort(inf.ann.date)];
  if (inf.phase === 'waitgrade') return ['', 'Ya cerró'];
  return ['', 'Aún sin fecha'];
}

/* ⭐ Pantalla «Mis planetas» */
function MisPlanetas({ student, onBack, onPractice, onTasks }) {
  const D = window.JUCUM_DATA, F = window.JUCUM_EXAMFLOW;
  const cloud = useMpCloud(student);
  const [open, setOpen] = React.useState(null);
  const [celebrate, setCelebrate] = React.useState(null);
  const [showAll, setShowAll] = React.useState(!!(window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student)));   // PLANETAS-TODOS-V1 · zoom a mis planetas / ver los que faltan
  const lvl = MP_LVL[student.level] || String(student.level).toUpperCase();
  const ready = cloud.rows !== null;
  const { list, cur } = ready ? mpPlanets(student, cloud.rows) : { list: [], cur: -1 };
  const audT = !!(window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student));   // AUDITOR-TODO-V1: todos los planetas abiertos, cada uno con su examen
  if (audT) list.forEach(p => { if (['none', 'next', 'miss', 'lock'].indexOf(p.kind) >= 0) p.kind = 'dom'; });
  const golds = list.filter(p => p.kind === 'gold' || p.kind === 'dom').length, total = list.length, all = total > 0 && golds === total;
  /* celebración una sola vez por examen aprobado (clave chiquita); los aprobados hace más de 14 días se marcan sin festejo */
  React.useEffect(() => {
    if (!ready || celebrate || audT) return;
    const KEY = 'jucum_planetas_vistos_v1';
    let seen = {}; try { seen = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    const mine = seen[student.id] = seen[student.id] || [];
    const lim = window.JUCUM_DAY.add(window.JUCUM_DAY.today(), -14);
    let show = null, changed = false;
    list.forEach(p => { const id = p.info.exam && p.info.exam.id; if (p.kind !== 'gold' || !id || mine.indexOf(id) >= 0) return; mine.push(id); changed = true; if (!show && !p.noGrade && (!p.date || p.date >= lim)) show = p; });
    /* 🚩 PLANETAS-TODOS-V1: los dominados por la regla de transición se anuncian una sola vez (juntos si son varios) */
    const doms = list.filter(p => p.kind === 'dom' && mine.indexOf('dom:' + p.mod.id) < 0);
    doms.forEach(p => mine.push('dom:' + p.mod.id));
    if (doms.length) { changed = true; if (!show) show = Object.assign({}, doms[doms.length - 1], { _doms: doms }); }
    if (changed) { try { if (window.JUCUM_STORE) window.JUCUM_STORE.setJSON(KEY, seen); else localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {} }
    if (show) setCelebrate(show);
  }, [ready, golds]);

  /* al entrar: los dominados + el que está por dominar */
  const zoom = !showAll && cur >= 0 && cur < total - 1, shown = zoom ? list.slice(0, cur + 1) : list, rest = total - shown.length;
  const OX = [96, 206, 92, 208, 100, 204, 96, 206], c = cur, pos = [], S0 = { x: 150, y: 36 };
  let yy = 36; shown.forEach((p, i) => { yy += i === 0 ? (c === 0 ? 190 : 134) : i === c ? 178 : i === c + 1 && c >= 0 ? 170 : 134; pos.push({ x: OX[i % 8], y: yy }); });
  const H = total ? yy + (zoom ? 108 : 84) : 0;
  /* al abrir, la página baja sola hasta el planeta actual (o el último dorado) */
  const mapRef = React.useRef(null), scrolled = React.useRef(false);
  React.useEffect(() => {
    if (!ready || scrolled.current || !mapRef.current || !total) return;
    scrolled.current = true;
    const k = cur >= 0 ? cur : (() => { let g = 0; shown.forEach((p, i) => { if (p.kind === 'gold' || p.kind === 'dom') g = i; }); return g; })();
    const el = mapRef.current, target = el.getBoundingClientRect().top + pos[k].y;
    let sc = el.parentElement; while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    const vh = (sc && sc !== document.body ? sc.clientHeight : window.innerHeight);
    const delta = target - vh / 2 - (sc && sc !== document.body ? sc.getBoundingClientRect().top : 0);
    if (Math.abs(delta) > 40) { if (sc && sc !== document.body) sc.scrollTop += delta; else window.scrollTo({ top: window.scrollY + delta, behavior: 'smooth' }); }
  }, [ready, total]);
  const curP = cur >= 0 ? list[cur] : null;
  const msg = (() => {
    /* PLANETAS-TODOS-V1: sin recuadro «Meta»; Neuro solo habla cuando hay algo que hacer con el examen */
    if (audT) return <span>Todos los planetas están abiertos para ti. Toca uno para dar su examen.</span>;
    if (all) return <span>¡Lo logramos! Completaste todo <b>{lvl}</b>. 🎉</span>;
    if (!curP) return <span>¡Vamos! Tu próximo examen aparecerá aquí.</span>;
    const last = cur === total - 1 ? <><b>¡Es el último examen de {lvl}!</b> </> : null;
    const inf = curP.info, r = inf.r || { overall: 0 };
    if (curP.kind === 'half') return <span>{last}¡Vas a medio camino! Te falta la <b>{curP.att._falta}</b>.</span>;
    if (curP.kind === 'fail') return <span>¡Faltó poquito! Toca tu planeta y te digo <b>qué repasar</b>.</span>;
    if (inf.phase === 'today') return <span>{last}<b>¡Tu examen está abierto!</b> Toca el planeta para empezar.</span>;
    if (inf.paused) return <span>Tu acceso está en pausa. Escríbele a tu teacher.</span>;
    if (inf.phase === 'waitgrade') return <span>Ese examen ya cerró. Toca el planeta para ver qué sigue.</span>;
    const habil = inf.canTake && !r.apt;
    if (inf.phase === 'announced' && (r.apt || habil)) return <span>{last}¡{r.apt ? 'Eres apto' : 'Tu teacher te habilitó'}! Tu examen es el <b>{mpShort(inf.ann && inf.ann.date)}</b>.</span>;
    return null;   // apto / falta %: lo dicen el anillo del planeta y «🚀 Tu nave» de abajo
  })();

  const A = mpApto(student, curP), q = !A ? 0 : A.ok || A.blk ? 1 : Math.min(1, A.ov / A.thr);
  const o = c > 0 ? pos[c - 1] : S0, n = curP && curP.kind !== 'fail' ? mpBez(o, pos[c], .26 + q * .26) : null;
  return (
    <main>
      <div className="j2 mpz gx0" data-l={student.level}><div className="gal">
        <div className="gtt"><h4>Mis planetas</h4>{total > 0 && <b>{golds}/{total} {total === 1 ? 'dominado' : 'dominados'}</b>}</div>
        {!ready ? <p className="ms">Cargando tus planetas…</p>
          : !total ? <p className="ms">Tu teacher aún no publicó exámenes para {lvl}. Cuando haya, aparecerán aquí como planetas.</p>
          : <>
            {msg && <p className="ms">{msg}</p>}
            {cloud.err && <p className="ms" role="status">⚠ No pude traer tus notas de la nube; muestro las de este equipo.</p>}
            <div className="map" ref={mapRef} style={{ height: H }}>
              <svg viewBox={'0 0 300 ' + H} width="300" height={H} aria-hidden="true">
                {pos.map((b, i) => { const d = mpCurva(i ? pos[i - 1] : S0, b), ok = shown[i].kind === 'gold' || shown[i].kind === 'dom';
                  return ok ? <g key={i} fill="none"><path d={d} stroke="#e79a00" strokeWidth="13" /><path d={d} stroke="#ffd23a" strokeWidth="8" /></g> : <path key={i} d={d} stroke="#fff" opacity={c >= 0 && i > c ? .35 : .75} strokeWidth="6" strokeLinecap="round" strokeDasharray="1 14" fill="none" />; })}
                {rest > 0 && <path d={`M${pos[pos.length - 1].x},${yy + 70}V${H}`} stroke="#fff" opacity=".4" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 14" />}
              </svg>
              <span className="ti" style={{ left: 150, top: 36 }}>🌍<small>Salida</small></span>
              {shown.map((p, i) => <span key={p.mod.id} className={'pp' + (showAll && c >= 0 && i > c ? ' in' : '')} style={{ left: pos[i].x, top: pos[i].y, '--d': Math.max(0, i - c) * 70 + 'ms' }}><MpPlaneta p={p} i={i} student={student} a={p.cur ? A : null} onClick={() => setOpen(i)} /></span>)}
              {n && <span className="nav" style={{ left: n.x, top: n.y }}><JHtml h={JUI().tira('n01-neuro-nave', 86, 'Neuro en su nave')} /></span>}
            </div>
            {rest > 0 ? <button type="button" className="mas" onClick={() => setShowAll(true)}>▼ Ver {rest === 1 ? 'el planeta que falta' : 'los ' + rest + ' planetas que faltan'}</button>
              : (showAll && cur >= 0 && cur < total - 1) ? <button type="button" className="mas" onClick={() => setShowAll(false)}>▲ Ver solo mis planetas</button> : null}
            {!audT && <MpFuel student={student} p={curP} onPractice={onPractice} onTasks={onTasks} />}
          </>}
      </div></div>
      {open != null && list[open] && <MpSheet p={list[open]} i={open} student={student} lvl={lvl} onClose={() => setOpen(null)} onPractice={onPractice} onTasks={onTasks} />}
      {celebrate && open == null && <MpCelebrate p={celebrate} i={list.findIndex(x => x.mod.id === celebrate.mod.id)} student={student} left={total - golds} lvl={lvl} onClose={() => setCelebrate(null)} />}
    </main>
  );
}
/* ── piezas del mapa ── */
const mpBez = (a, c, t) => { const m = (a.y + c.y) / 2, u = 1 - t; return { x: u * u * u * a.x + 3 * u * u * t * a.x + 3 * u * t * t * c.x + t * t * t * c.x, y: u * u * u * a.y + 3 * u * u * t * m + 3 * u * t * t * m + t * t * t * c.y }; };
const mpCurva = (a, c) => { const m = (a.y + c.y) / 2; return `M${a.x},${a.y}C${a.x},${m} ${c.x},${m} ${c.x},${c.y}`; };
/* apto del planeta actual, para la nave, el anillo y el tanque */
function mpApto(student, p) {
  let r = p && p.info && p.info.r; if (!r) { try { r = window.JUCUM_DATA.getStudentReadiness(student); } catch (e) { r = null; } } if (!r) return null;
  const thr = r.threshold || 75, ov = Math.round(r.overall || 0), hab = !!(p && p.info && p.info.canTake && !r.apt), ok = !!r.apt || hab, blk = !ok && r.blocker === 'coverage';
  return { r, thr, ov, hab, ok, blk, fc: ok ? '#35c94a' : blk ? '#ff8a1f' : ov >= 50 ? '#ffc21a' : '#ff5a4e', fa: Math.max(0, thr - ov) };
}
function MpImg({ p, i, student, w }) { return <img className={'ps1 pli ' + ({ gold: 'gold', dom: 'dom', soon: 'soon', miss: 'soon' }[p.kind] || '')} src={p.final ? JUI().B + 'pl-fin.webp' : p.kind === 'lock' ? JUI().B + 'pl-x.webp' : JUI().planeta(student.level, i + 1)} width={w} height={w} alt="" />; }
function MpPlaneta({ p, i, student, a, onClick }) {
  const w = p.cur ? 104 : 84, [k, t] = mpTag(p, window.JUCUM_EXAMFLOW), an = p.cur && (p.kind === 'next' || p.kind === 'half') && a, pc = p.kind === 'half' || (a && a.ok) ? 100 : a ? a.ov : 0;
  return <button type="button" className="plb" onClick={onClick} aria-label={(p.final ? 'Examen final' : 'Planeta ' + p.label) + ', ' + p.mod.name + '. ' + t}>
    <span className={'plg' + (an ? ' ap' : '') + (p.cur && p.info.phase === 'today' ? ' ab' : '')} style={{ '--p': Math.min(100, pc) + '%', '--w': w + 'px', '--f': a ? a.fc : '#fff' }}><MpImg p={p} i={i} student={student} w={w} />
      {(p.kind === 'gold' || p.kind === 'dom') && <i className="fl">🚩</i>}{(p.kind === 'gold' || p.kind === 'fail') && p.grade != null && <i className={'nt ' + p.kind}>{p.grade}</i>}
      {an && p.kind !== 'half' && <i className={'pc' + (i % 2 ? '' : ' iz')}>{a.hab ? '✓ habilitado' : a.ok ? '✓ APTO' : a.ov + ' %'}</i>}</span>
    <span className={'etq ' + (k || (p.cur ? 'w' : ''))}>{t}</span></button>;
}

function MpCelebrate({ p, i, student, left, lvl, onClose }) {
  const d = p._doms;
  return <JVentana student={student} titulo={d && d.length > 1 ? '¡' + d.length + ' planetas dominados!' : '¡Planeta dominado!'} onClose={onClose}><div className="mpz">
    <div className="ce1">{Array.from({ length: 14 }, (_, k) => <i key={k} style={{ '--x': Math.round(Math.cos(k / 14 * 6.28) * 130) + 'px', '--y': Math.round(Math.sin(k / 14 * 6.28) * 95) + 'px', background: ['#ffc928', '#35c94a', '#25c4e8', '#ff6fae'][k % 4] }}></i>)}<MpImg p={p} i={Math.max(0, i)} student={student} w={d ? 120 : 104} /></div>
    {!d && <div className="fam"><JHtml h={JUI().tira('p12-familia-celebra', 150, 'La familia JUCUM celebra')} /></div>}
    <p style={{ textAlign: 'center' }}>{d ? <>{d.length > 1 ? <>Trabajaste <b>{d.map(x => x.label).join(', ')}</b>: esos planetas ya son tuyos.</> : <>Trabajaste <b>{p.mod.name}</b>: ese planeta ya es tuyo.</>} Desde ahora, cada planeta nuevo se domina aprobando su examen. </> : <>Aprobaste <b>{p.mod.name}</b>{p.grade != null ? <> con <b>{p.grade}</b></> : null}. </>}{left > 0 ? <>Te falta{left > 1 ? 'n' : ''} <b>{left}</b> para completar {lvl}.</> : <>¡Completaste {lvl}!</>}</p>
    <button type="button" className="go" onClick={onClose}>Continuar</button></div></JVentana>;
}

/* Lo que le falta para ser apto, ordenado por lo que más suma (pilares reales de su preparación) */
function MpGuide({ student, p, onPractice, onTasks }) {
  const D = window.JUCUM_DATA, r = p.info.r || {};
  const minDia = ((D.getGroupSettings && D.getGroupSettings(student.group)) || {}).dailyTargetMin || 15;
  const improve = (D.getActivitiesToImprove ? D.getActivitiesToImprove(student) : []).filter(x => x.moduleId === p.mod.id).slice(0, 3);
  const TXT = {
    practices: ['📚', 'Termina tus prácticas del módulo', onPractice],
    daily: ['⏱️', 'Practica ' + minDia + ' min cada día', onPractice],
    quality: ['🎯', 'Repite las que quedaron bajas', onPractice],
    tasks: ['📝', 'Entrega tus tareas', onTasks],
  };
  const items = (r.pillars || []).map(x => ({ x, gain: Math.round((100 - (x.value || 0)) * (x.weight || 0)) })).filter(y => y.gain > 0 && TXT[y.x.key]).sort((a, b) => b.gain - a.gain);
  if (r.blocker === 'coverage' && !items.some(y => y.x.key === 'practices')) items.unshift({ x: { key: 'practices', detail: 'llevas ' + (r.coverage || 0) + ' % y necesitas ' + (r.needCoverage || 60) + ' %' }, gain: 0 });
  return <><h4>Lo que más suma, primero</h4>{items.map(({ x, gain }) => { const t = TXT[x.key]; return <div className="gx" key={x.key}><em>{t[0]}</em><div><b>{t[1]}</b><small>{x.key === 'quality' && improve.length ? improve.map(y => y.name + ' (' + y.pct + ' %)').join(' · ') : x.detail || 'Llevas ' + (x.value || 0) + ' %'}</small></div>{t[2] && <button type="button" className="ir" onClick={t[2]}>Ir{gain ? ' · +' + gain + ' %' : ''}</button>}</div>; })}
    <p className="m">Es lo máximo que puede subir cada una. Un poco cada día rinde más que todo de golpe.</p></>;
}

/* 🚀 PLANETAS-TODOS-V1 · «Tu nave hacia el examen» = el apto como tanque de combustible, plegado al final de Mis planetas.
 * Mismo cálculo que todo lo demás: el apto del examen del planeta actual (infoForModule) o getStudentReadiness. */
function MpFuel({ student, p, onPractice, onTasks }) {
  const D = window.JUCUM_DATA, [open, setOpen] = React.useState(false), a = mpApto(student, p);
  if (!a || !(a.r.pillars || []).length) return null;
  const r = a.r, lab = p ? (p.final ? 'el examen final' : 'el examen del ' + p.label) : 'tu examen', g = p && p.info && p.info.r ? p : { info: { r }, mod: { id: (D.getFocusModuleId && D.getFocusModuleId(student)) || '' } };
  return <div className="nvx"><button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)}><i className="tnk" style={{ background: `linear-gradient(to top,${a.fc} ${Math.min(100, a.ov)}%,#0d0a52 0)` }}></i><span><b>🚀 Tu nave hacia {lab}</b><small>{a.ov} % · {a.hab ? 'tu teacher te habilitó' : a.ok ? 'lista para aterrizar' : a.blk ? 'falta terminar el módulo' : 'te falta ' + a.fa + ' %'}</small></span>{open ? '▴' : '▾'}</button>
    {open && <div><div className="tq"><div className="tk2"><i style={{ height: Math.min(100, a.ov) + '%', background: a.fc }}></i><s style={{ bottom: a.thr + '%' }}></s><b>{a.ov}%</b></div><div><h4>{a.ok ? '¡Combustible completo!' : a.blk ? 'Falta encender el motor' : 'Le falta combustible'}</h4><p>{a.hab ? `Tu teacher te habilitó: no necesitas llegar al ${a.thr} %.` : a.ok ? 'Tu nave está lista. Practica un poco cada día para no bajar.' : a.blk ? `Ya tienes ${a.ov} %, pero llevas ${r.coverage || 0} % de tus prácticas aprobadas y se pide ${r.needCoverage || 60} %.` : `Con ${a.ov} % tu nave no llega. Le falta ${a.fa} %.`} La línea blanca es el mínimo: {a.thr} %.</p></div></div>
      {r.pillars.map(x => <div className="cr" key={x.key}><span>{x.icon} {x.label}{x.weight ? <small> vale {Math.round(x.weight * 100)} %</small> : null}</span><b>{x.value || 0} %</b><i><u style={{ width: Math.min(100, x.value || 0) + '%', background: x.value >= 75 ? '#35c94a' : x.value >= 50 ? '#ffc21a' : '#ff5a4e' }}></u></i></div>)}
      {!a.ok && <MpGuide student={student} p={g} onPractice={onPractice} onTasks={onTasks} />}</div>}</div>;
}

/* Tarjeta del planeta (se abre al tocarlo) */
function MpSheet({ p, i, student, lvl, onClose, onPractice, onTasks }) {
  const F = window.JUCUM_EXAMFLOW, D = window.JUCUM_DATA;
  const inf = p.info, att = p.att, ex = inf.exam, min = p.min;
  const vq = inf.ann && /^(kids|adults)$/.test(inf.ann.variant || '') ? '&jucum_variant=' + encodeURIComponent(inf.ann.variant) : '';
  const partLink = (u, key) => u ? u.url + (u.url.includes('?') ? '&' : '?') + 'jucum_exam=1&jucum_uid=' + encodeURIComponent(student.id) + '&jucum_mod=' + encodeURIComponent('exam-' + ex.id) + '&jucum_act=' + encodeURIComponent(key) + vq + (F.retryQs ? F.retryQs(ex, student) : '') : null;
  const title = p.final ? 'Examen final de ' + lvl : 'Examen del ' + p.label.replace('M', 'Módulo ');
  let tit = title; const head = (a, h, sub) => { tit = h; return sub ? <p>{sub}</p> : null; };
  const go = (fn) => () => { onClose(); if (fn) fn(); };
  const PL = { L: '🎧 Listening', R: '📖 Comprensión lectora', X: '🧩 ¿Qué regla uso?', G: '📝 Gramática', V: '🔤 Vocabulario' };
  const weak = att && att.sections ? Object.keys(PL).filter(k => { const s = att.sections[k]; return s && s.t && (s.h / s.t) < 0.75; }).map(k => PL[k]) : [];
  const fecha = (d) => d ? new Date(d).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }) : '';
  let body;

  if (p.noGrade) body = <div className="cj">{head('#FFC531', '¡Planeta completado!', <><b>{p.mod.name}</b> quedó completado. ✓</>)}</div>;
  /* 🚩 PLANETAS-TODOS-V1 */
  else if (p.kind === 'dom') body = <div className="cj">{head('#4FD1C5', '¡Planeta dominado!', <>Trabajaste <b>{p.mod.name}</b>, así que ese planeta ya es tuyo.{ex ? ' Si tu teacher programa su examen, aquí verás tu nota y el planeta se vuelve dorado.' : ''}</>)}</div>;
  else if (p.kind === 'soon') body = <div className="cj">{head('#9AA6CF', 'Planeta ' + p.label, <>Próximamente: este módulo aún no tiene materiales.</>)}</div>;
  else if (p.kind === 'lock' && !ex) body = <div className="cj">{head('#9AA6CF', 'Planeta ' + p.label, <>Este planeta se desbloquea cuando llegues a este módulo. ¡Sigue avanzando! 🚀</>)}</div>;
  else if (!ex) body = <div className="cj">{head('#8EE6F2', 'Planeta ' + p.label, p.cur ? <>Es tu planeta actual. Se domina <b>aprobando su examen</b>: cuando tu teacher lo publique, aparecerá aquí. Mientras, sube tu % en «🚀 Tu nave hacia el examen».</> : <>Este planeta se domina aprobando su examen. Cuando tu teacher lo publique, aparecerá aquí.</>)}</div>;
  else if (p.kind === 'lock') body = <div className="cj">{head('#9AA6CF', title, <>{p.mod.name}<br />Este planeta se desbloquea cuando llegues a este módulo. ¡Sigue avanzando! 🚀</>)}</div>;
  else if ((inf.phase === 'done' && !att) || p.byMan) {
    const res = p.byMan ? Object.assign({}, p.man, { passed: p.kind === 'gold', grade: p.grade }) : (inf.result || {});
    body = <div className="cj">{head(res.passed ? '#FFC531' : '#FFB14D', res.passed ? '¡Planeta dominado!' : 'Aún no apruebas', p.mod.name)}
      {typeof res.grade === 'number' && <div className="ci"><span><b>{res.grade}</b>tu nota</span><span><b>{min}</b>para aprobar</span></div>}
      {res.feedback && <p>📝 Tu teacher: «{res.feedback}»</p>}</div>;
  } else if (att && att._parcial) {
    const ps = F.partesDeExamen ? F.partesDeExamen(ex) : [], urls = (ex.parts || []).filter(x => x.url);
    const abierto = !(inf.ann && inf.ann.date && F.pDay() < inf.ann.date);
    body = <div className="cj">{head('#FFC531', '¡Vas a medio camino!', <>Te falta la <b>{att._falta}</b>. Tu nota sube apenas la completes.</>)}
      {ps.map((pt, i) => { const d = (att._detalle || []).find(x => x.part === pt.key); if (d) return <div key={pt.key} className="pt1">✓ {pt.label}<b style={{marginLeft:'auto', fontFamily:"'Fredoka',sans-serif", fontSize:17}}>{d.score}</b></div>;
        const l = partLink(urls[i], pt.key);
        return abierto && l ? <a key={pt.key} className="go" href={l} target="_blank" rel="noreferrer">Empezar la {pt.label}</a>
          : <div key={pt.key} className="pt1">🕒 {pt.label} · se abre el {F.fmtFecha(inf.ann && inf.ann.date)}</div>; })}</div>;
  } else if (att) {
    const passed = (att.score || 0) >= min;
    const det = att._detalle && att._detalle.length > 1 ? att._detalle.map(d => (F.lblParte ? F.lblParte(ex, d.part) : d.part) + ': ' + d.score).join(' · ') : null;
    if (passed) body = <div className="cj">{head('#FFC531', '¡Planeta dominado!', <>Aprobaste <b>{p.mod.name}</b>{(att.attempt_no || 1) === 1 && !att._recu ? ' a tu primer intento 🏅' : ''}.</>)}
      <div className="ci"><span><b>{att.score}</b>tu nota</span>{att.correct != null && <span><b>{att.correct}/{att.total}</b>aciertos</span>}<span><b>{fecha(att.created_at)}</b>rendido</span></div>
      {det && <p>🧩 {det} → tu nota es el promedio.</p>}
      {weak.length > 0 && <p>Para dominarlo del todo, repasa: <b>{weak.join(' · ')}</b>.</p>}
      <p>La nota final del módulo combina examen + práctica: mírala en <b>Mi avance</b>.</p></div>;
    else {
      const rs = F.retOpenFor ? F.retOpenFor(student, p.mod.id, true) : { has: false };
      const part0 = (ex.parts || []).find(x => x.url);
      const retry = part0 ? part0.url + (part0.url.includes('?') ? '&' : '?') + 'jucum_exam=1&jucum_retry=1&jucum_uid=' + encodeURIComponent(student.id) + '&jucum_mod=' + encodeURIComponent('exam-' + ex.id) + '&jucum_act=' + encodeURIComponent(part0.competency || '') + vq : null;
      const R = rs.ret, q = rs.reqs || {};
      body = <div className="cj">{head('#FFB14D', '¡Faltó poquito! Sacaste ' + att.score, <>Necesitabas <b>{min}</b> en {p.mod.name}. Tu nota quedó registrada sola; tu teacher ve el detalle.</>)}
        {det && <p>🧩 {det}</p>}
        <p>Lo que más te costó: <b>{weak.length ? weak.join(' · ') : 'las prácticas del módulo'}</b>.</p>
        <button type="button" className="go" onClick={go(onPractice)}>Repasar en Mi práctica</button>
        {rs.has && rs.inScope ? (
          rs.open && retry ? <><a className="go" href={retry} target="_blank" rel="noreferrer">🔁 Rendir mi recuperación</a><p style={{textAlign:'center'}}>Abierta hasta el <b>{F.fmtFecha(R.to)}</b> · esta nota reemplaza la anterior.</p></>
          : rs.blocked ? <p>⏸ Tu teacher habilitará tu nueva oportunidad. Sigue practicando. 💬</p>
          : F.pDay() < R.from ? <p>🔁 <b>Tu nueva oportunidad:</b> del <b>{F.fmtFecha(R.from)}</b> al <b>{F.fmtFecha(R.to)}</b>. Llega apto practicando cada día.</p>
          : rs.active ? <p>🔁 <b>Recuperación abierta</b> hasta el <b>{F.fmtFecha(R.to)}</b>. Te falta: apto <b>{q.overall}%/{q.threshold}%</b>{q.dias14 != null ? <> · práctica <b>{q.dias14}/{F.retMin} días</b></> : null} · avance <b>{q.avance || 0}/{q.avanceMin || 2} días</b>. Apenas cumplas, el botón aparece aquí.</p> : null
        ) : <p>🔁 Si tu teacher te abre una nueva oportunidad, aparecerá aquí con su fecha.</p>}
        {window.RetPlanBlock && rs.has && rs.inScope && !rs.blocked && <div style={{color:'#2A2A2A'}}><RetPlanBlock student={student} mod={p.mod} att={att} /></div>}</div>;
    }
  } else if (inf.phase === 'today' && inf.link) {
    const ps = F.partesDeExamen ? F.partesDeExamen(ex) : [];
    body = <div className="cj">{head('#8BE34A', '¡Tu examen está abierto!', <>{mpHorario(F, inf.ann) || 'hoy'}</>)}
      <div className="rq"><b>Antes de empezar, recuerda:</b><span>🎧 Ponte los audífonos</span><span>📵 Quédate solo en la pestaña del examen</span><span>⭐ Vale tu primer intento</span></div>
      <a className="go" href={inf.link} target="_blank" rel="noreferrer">Empezar{ps.length > 1 ? ' la ' + ps[0].label : ''}</a>
      <p style={{textAlign:'center'}}>Tus respuestas se guardan solas. Al terminar, tu nota sale sola.</p></div>;
  } else if (inf.paused) body = <div className="cj">{head('#9AA6CF', title, <>Hoy es tu examen, pero <b>tu acceso está en pausa</b>. Escríbele a tu teacher por 💬 Hablemos.</>)}</div>;
  else if (inf.phase === 'waitgrade') {
    const rs = F.retOpenFor ? F.retOpenFor(student, p.mod.id, true) : { has: false };
    body = <div className="cj">{head('#9AA6CF', title + ' · ya cerró', <>Si lo rendiste, tu nota aparecerá aquí en un momento.</>)}
      {rs.has && rs.inScope && !rs.blocked && <p>🔁 Tienes una nueva oportunidad del <b>{F.fmtFecha(rs.ret.from)}</b> al <b>{F.fmtFecha(rs.ret.to)}</b>. Cuando cumplas los requisitos, el botón aparece aquí.</p>}</div>;
  } else {
    const r = inf.r || { overall: 0, apt: false }, habil = inf.canTake && !r.apt, ok = r.apt || habil;
    const nParts = Math.max(1, (F.partesDeExamen ? F.partesDeExamen(ex) : []).length);
    const color = ok ? '#58CC02' : r.overall >= 50 ? '#FFC531' : '#FF7A59';
    body = <div className="cj">{head('#8EE6F2', title, inf.ann && inf.ann.date ? <><b>{F.fmtFecha(inf.ann.date)}</b> · {mpHorario(F, inf.ann)}</> : 'Aún sin fecha: tu teacher la pondrá.')}
      <div className="ci">{inf.days != null && <span><b>{inf.days === 0 ? 'HOY' : inf.days}</b>{inf.days === 0 ? 'a la hora' : inf.days === 1 ? 'día' : 'días'}</span>}<span><b>{nParts}</b>{nParts === 1 ? 'parte' : 'partes'}</span><span><b>{min}</b>para aprobar</span></div>
      <div><div className="bb"><i style={{ width: Math.min(100, ok ? 100 : r.overall) + '%', background: color }}></i><s style={{ left: (r.threshold || 75) + '%' }}></s></div><b>{habil ? '✓ Habilitado' : r.apt ? '✓ APTO' : 'Vas en ' + r.overall + ' %'}</b></div>
      <p>{habil ? <><b>Tu teacher te habilitó</b>: no necesitas llegar al {r.threshold || 75} %. El botón aparecerá aquí el día del examen.</>
        : r.apt ? <>¡Eres apto! Ojo: si dejas de practicar puede bajar del {r.threshold || 75} %. Mantenlo con un poco cada día. El botón aparecerá aquí el día del examen.</>
        : r.blocker === 'coverage' ? <>Ya pasaste el {r.threshold || 75} % ({r.overall} %), pero también hay que <b>terminar el módulo</b>: llevas <b>{r.coverage || 0} %</b> de tus prácticas aprobadas y necesitas <b>{r.needCoverage || 60} %</b>.</>
        : <>El examen se abre para alumnos <b>aptos ({r.threshold || 75} %)</b>. Te falta <b>{Math.max(0, (r.threshold || 75) - r.overall)} %</b>: ¡aún estás a tiempo!</>}</p>
      {!ok && <MpGuide student={student} p={p} onPractice={go(onPractice)} onTasks={go(onTasks)} />}
      <button type="button" className="go off" disabled>{inf.ann && inf.ann.date ? 'Se abre el ' + mpShort(inf.ann.date) + (inf.ann.from ? ' · ' + F.fmtHora(inf.ann.from) : '') : 'Tu teacher pondrá la fecha'}</button></div>;
  }
  /* 📊 EXAM-REPORTE-V1: «Lo que más te costó» (sus partes y sus preguntas falladas) al tocar el planeta del examen rendido */
  if (window.ErStudentBlock && att && !att.fromProgress && !att._parcial && ex && !p.noGrade && !p.byMan) body = <>{body}<ErStudentBlock student={student} exam={ex} att={att} mod={p.mod} /></>;
  const audV = (window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student)) && p.kind === 'dom'; if (audV) tit = title;   // AUDITOR-TODO-V1
  const X = window.JUCUM_EXAMS;
  const canUp = !!(inf.win && F.winEffectiveOpen && F.winEffectiveOpen(inf.win) && X && X.canTakeWindow && X.canTakeWindow(student, inf.win) && window.TaskFilePicker && p.kind !== 'lock');
  return (
    <JVentana student={student} titulo={tit} onClose={onClose}><div className="mpz">
      <div className="cb1"><MpImg p={p} i={i} student={student} w={58} /><div><b>{p.mod.name}</b><span className="m">{p.final ? 'Final' : p.label} · {lvl}</span></div></div>
      {audV ? null : body}
      {(window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student)) && window.AuditorPlaneta && p.kind !== 'soon' && <AuditorPlaneta student={student} p={p} />}
      {canUp && <MpUpload w={inf.win} student={student} />}
    </div></JVentana>);
}

/* 📎 Subir material del examen (opcional · p.ej. el audio del Speaking) — igual que la tarjeta anterior */
function MpUpload({ w, student }) {
  const X = window.JUCUM_EXAMS;
  const sub = (w.submissions || {})[student.id];
  const [attachments, setAttachments] = React.useState(sub && sub.attachments ? sub.attachments : []);
  const [sent, setSent] = React.useState(false);
  return (
    <div className="rev">
      <b style={{fontSize:13, fontWeight:900, color:'#13255E'}}>📎 Subir material (opcional · ej. audio de tu Speaking)</b>
      <window.TaskFilePicker attachments={attachments} setAttachments={setAttachments} allowRecord={true} />
      {sent ? <div style={{fontSize:12.5, fontWeight:800, color:'#2E7D32'}}>✓ Enviado. Tu teacher ya lo puede ver.</div>
        : <button type="button" className="go" style={{fontSize:13}} onClick={() => { try { X.submitExam(w.id, student.id, { attachments }); setSent(true); } catch (e) { alert('No se pudo enviar. Inténtalo de nuevo.'); } }}>{sub ? '🔄 Actualizar entrega' : '📨 Enviar material'}</button>}
    </div>);
}

Object.assign(window, { MisPlanetas, MpSheet, MpGuide, MpCelebrate, MpUpload, MpFuel, MpPlaneta, mpPlanets, mpAtt, mpLegacyDom });
