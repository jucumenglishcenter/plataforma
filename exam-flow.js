/* Bloque J2 · Flujo de examen "en el módulo" (carpetas por grupo + apertura automática)
 * Complementa exams.js (que guarda exámenes/ventanas/notas). Aquí vive lo NUEVO:
 *   - Anuncio con FECHA + HORA de apertura/cierre (hora de Perú) y apertura AUTOMÁTICA.
 *   - Versión del examen por grupo (niños/adultos).
 *   - Pre-examen controlado POR GRUPO (solo lo ven los grupos donde la profesora lo abra).
 *   - Registro de las notas del M1 rendido por Google Forms (primera nota enviada).
 *   - Eventos para el calendario de Planificar.
 * Persistencia: localStorage + app_settings(key 'exam_flow') en Supabase → llega a los alumnos.
 * ⚠ REGLA FIJA: todo cálculo de "hoy/hora" usa HORA DE PERÚ (UTC−5), jamás la local/UTC. */

(function () {
  const KEY = 'jucum_exam_flow_v1';

  /* ── Hora de Perú ── */
  function pNow() { return new Date(Date.now() - 5 * 3600000); }        // campos UTC = hora Perú
  function pDay() { return pNow().toISOString().slice(0, 10); } /* día-ok */
  function pMin() { const d = pNow(); return d.getUTCHours() * 60 + d.getUTCMinutes(); }
  function hm(s, fb) { if (!s || !/^\d{1,2}:\d{2}$/.test(s)) return fb; const [h, m] = s.split(':').map(Number); return h * 60 + m; }
  function fmtHora(s) { if (!s) return ''; const [h, m] = s.split(':').map(Number); const am = h < 12; const h12 = h % 12 || 12; return h12 + ':' + String(m).padStart(2, '0') + (am ? ' am' : ' pm'); }
  function fmtFecha(d) { if (!d) return ''; return new Date(d + 'T12:00:00Z').toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function daysTo(d) { return Math.round((Date.parse(d + 'T00:00:00Z') - Date.parse(pDay() + 'T00:00:00Z')) / 86400000); }

  /* ── Almacén (local + nube app_settings) ── */
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { ann: o.ann || {}, pre: o.pre || {}, ret: o.ret || {}, cfg: o.cfg || {} }; } catch (e) { return { ann: {}, pre: {}, ret: {}, cfg: {} }; } }
  function save(flow) {
    try { localStorage.setItem(KEY, JSON.stringify(flow)); } catch (e) {}
    try { if (window.JUCUM_SB) window.JUCUM_SB.getClient().from('app_settings').upsert({ key: 'exam_flow', value: flow }, { onConflict: 'key' }).then(function () {}, function () {}); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('jucum:examflow')); } catch (e) {}
  }
  async function hydrate() {
    try {
      if (!window.JUCUM_SB) return;
      const { data } = await window.JUCUM_SB.getClient().from('app_settings').select('value').eq('key', 'exam_flow').maybeSingle();
      if (data && typeof data.value === 'string') { try { data.value = JSON.parse(data.value); } catch (e) {} }
      if (data && data.value && typeof data.value === 'object') {
        localStorage.setItem(KEY, JSON.stringify({ ann: data.value.ann || {}, pre: data.value.pre || {}, ret: data.value.ret || {}, cfg: data.value.cfg || {} }));
        try { window.dispatchEvent(new CustomEvent('jucum:examflow')); } catch (e) {}
      }
    } catch (e) {}
  }
  // Hidratar al arrancar (cuando el cliente de Supabase ya existe) y despachar lo programado
  let tries = 0;
  (function boot() {
    if (window.JUCUM_SB) { hydrate().then(function () { runDue(); }); return; }
    if (tries++ < 40) setTimeout(boot, 500); else runDue();
  })();
  setInterval(function () { runDue(); }, 60000);

  /* ── Anuncio del examen de módulo (fecha + horas + versión + auto) ── */
  function getAnn(groupId, moduleId) { return load().ann[groupId + ':' + moduleId] || null; }
  function setAnn(groupId, moduleId, patch) {
    const flow = load(); const k = groupId + ':' + moduleId;
    if (patch === null) delete flow.ann[k];
    else flow.ann[k] = Object.assign({}, flow.ann[k] || {}, patch);
    save(flow);
    return flow.ann[k] || null;
  }

  /* ── Pre-examen por grupo (ventana de fechas y horas) ── */
  function preKey(groupId, moduleId) { return groupId + ':' + moduleId; }
  function getPre(groupId, moduleId) { return load().pre[preKey(groupId, moduleId)] || null; }
  function setPre(groupId, moduleId, patch) {
    const flow = load(); const k = preKey(groupId, moduleId);
    if (patch === null) delete flow.pre[k];
    else flow.pre[k] = Object.assign({}, flow.pre[k] || {}, patch);
    save(flow);
    return flow.pre[k] || null;
  }
  function isPreexamActivity(a) { return !!a && /pre-?examen/i.test(String(a.id || '') + ' ' + String(a.name || '')); }
  function preOpenNow(pre) {
    if (!pre || !pre.open) return false;
    const today = pDay(), min = pMin();
    if (pre.fromDate && today < pre.fromDate) return false;
    if (pre.toDate && today > pre.toDate) return false;
    if (pre.fromDate && today === pre.fromDate && min < hm(pre.from, 0)) return false;
    if (pre.toDate && today === pre.toDate && min > hm(pre.to, 1439)) return false;
    return true;
  }
  /* ¿Este alumno ve el pre-examen de este módulo? (abierto para su grupo, o ya lo hizo) */
  function preexamVisibleFor(student, mod) {
    if (!student || !mod) return false;
    return preOpenNow(getPre(student.group, mod.id));
  }

  /* ── ETAPA 1 (nuevo orden) · Reglas por grupo + ventana de RECUPERACIÓN ──
   * cfg[groupId] = { minGrade }  ·  nota mínima para aprobar el examen (default 75)
   * ret[groupId:moduleId] = { from, to, scope:'need'|'all'|'pick', ids:[], force:[], block:[], setAt }
   *   Ventana única para DESAPROBADOS y los que NO rindieron: dentro de ella cada uno
   *   rinde apenas cumple sus requisitos (apto ≥75% + práctica 10 de los últimos 14 días).
   *   force = la profesora se lo abre YA (última palabra) · block = se lo mantiene cerrado. */
  var RET_MIN_DIAS = 10, RET_DE_DIAS = 14;
  function pDayOf(t) { return new Date((typeof t === 'number' ? t : Date.parse(t)) - 5 * 3600000).toISOString().slice(0, 10); }
  function getCfg(groupId) { return load().cfg[groupId] || {}; }
  function setCfg(groupId, patch) { const flow = load(); flow.cfg[groupId] = Object.assign({}, flow.cfg[groupId] || {}, patch); save(flow); return flow.cfg[groupId]; }
  /* 🔒 Un examen NO puede haberse rendido antes de existir (23-ago-2026). Con esta fecha se
   * descartan notas heredadas de OTRO examen cuando un equipo arrastra un mapeo viejo en su
   * caché (bug real: la nota del M2 del 22-jul salía como "examen rendido" del M3). */
  function examDesde(exam) {
    try { const t = Date.parse((exam && exam.date) || ''); if (!t) return null; return new Date(t - 86400000).toISOString().slice(0, 10); } catch (e) { return null; } /* día-ok */
  }
  function minGradeFor(groupId) { const n = Number((load().cfg[groupId] || {}).minGrade); if (n >= 1 && n <= 100) return n;
    /* NOTA-MINIMA-70-V1 (31-dic-2026, Ari): 70 en los tres niveles, y se cambia por grupo en Exámenes («Aprueba con»). Los grupos ya finalizados conservan 75: sus diplomas no cambian */
    const D = window.JUCUM_DATA, g = D && (D.GROUPS || []).find(function (x) { return x.id === groupId; }); return g && g.finishedAt ? 75 : 70; }
  /* 🎓 NOTA OFICIAL del examen (23-ago-2026) · regla fija, no volver a promediar ni "la mejor":
   * vale el PRIMER intento. Un intento posterior solo cuenta si cayó DENTRO de la ventana de
   * recuperación que abrió la profesora (la única repetición autorizada). Devuelve además
   * cuántos intentos hay y cuántos fueron sin permiso, para poder avisarlo en pantalla.
   * list = [{score, date}] (de diagnostic_attempts o del registro de práctica). */
  /* 🧩 Exámenes de VARIAS partes (el final: día 1 + día 2). Cada parte lleva su propia nota
   * oficial (primer intento de ESA parte) y la nota del examen es el promedio de las partes
   * rendidas — sin esto, el día 2 se tomaba como “repetición” del día 1 y se descartaba.
   * list = [{score, date, part}] · 23-ago-2026. */
  function notaOficialPartes(list, ret, desde) {
    const by = {};
    (list || []).forEach(r => { if (r && typeof r.score === 'number') { const k = String(r.part || 'p1'); (by[k] = by[k] || []).push(r); } });
    const parts = Object.keys(by);
    if (!parts.length) return null;
    if (parts.length === 1) { const u = notaOficial(by[parts[0]], ret, desde); if (u) { u.detalle = [{ part: parts[0], score: u.score, date: u.date }]; u.totalPartes = 1; u.partes = 1; } return u; }
    let sum = 0, n = 0, date = '', intentos = 0, sinPermiso = 0, recu = false;
    const det = [];
    parts.forEach(k => {
      const of = notaOficial(by[k], ret, desde); if (!of) return;
      sum += of.score; n++; intentos += of.intentos; sinPermiso += of.sinPermiso || 0;
      det.push({ part: k, score: of.score, date: of.date });
      if (of.isRecovery) recu = true;
      if (String(of.date || '') > date) date = of.date;
    });
    if (!n) return null;
    return { score: Math.round(sum / n), date: date, isRecovery: recu, intentos: intentos, primera: null, sinPermiso: sinPermiso, partes: n, totalPartes: parts.length, detalle: det };
  }
  /* 🧩 Etiquetas de las partes de un examen (final: Día 1 / Día 2) · 24-ago-2026 */
  function partesDeExamen(exam) {
    const ps = ((exam && exam.parts) || []).filter(p => p && p.url);
    return ps.map((p, i) => {
      const key = (p.competency || 'p') + (i > 0 ? '-p' + (i + 1) : '');
      return { key: key, label: 'Parte ' + (i + 1) };   /* pedido 24-ago: siempre Parte 1/2, no “Día” */
    });
  }
  function lblParte(exam, key) { const p = partesDeExamen(exam).find(x => x.key === key); return p ? p.label : String(key); }
  /* 🔑 Canoniza la identidad de una parte (24-ago-2026, bug real): los intentos detallados
   * guardan 'examen-final-d1/d2' (identidad del archivo del examen) y el respaldo de progreso
   * guarda 'grammar/grammar-p2' (identidad de la plataforma). Sin canonizar, faltanPartes
   * creía que TODO estaba pendiente (“falta Parte 1 y Parte 2” con las dos rendidas). */
  function canonPart(exam, raw) {
    const ps = partesDeExamen(exam);
    const r = String(raw || '');
    if (!ps.length) return r || 'p1';
    if (ps.some(p => p.key === r)) return r;
    const m = r.match(/-(?:d|p|parte|dia)(\d+)$/i);
    if (m && ps[Number(m[1]) - 1]) return ps[Number(m[1]) - 1].key;
    return ps[0].key;
  }
  function faltanPartes(exam, detalle) {
    const falta = partesDeExamen(exam).filter(p => !(detalle || []).some(d => d.part === p.key));
    return falta.length ? falta.map(p => p.label).join(' y ') : null;
  }
  /* 🧮 Nota mostrada de un examen en partes (24-ago-2026): mientras falte una parte, la nota
   * es PROPORCIONAL (la pendiente cuenta 0) — un 91 en la mitad del examen NO es 91, es 46
   * parcial que sube al completar. Evita “aprobados” con medio examen rendido. */
  function notaExamen(exam, of) {
    if (!of) return null;
    const total = Math.max(partesDeExamen(exam).length, of.totalPartes || 0) || 1;
    const det = of.detalle || [];
    const falta = total > 1 ? faltanPartes(exam, det) : null;
    if (!falta || !det.length) return { score: of.score, parcial: false, falta: null, total: total };
    const sum = det.reduce((a, d) => a + (d.score || 0), 0);
    return { score: Math.round(sum / total), parcial: true, falta: falta, total: total };
  }
  /* DIA-PERU-V1: día Perú de una nota (un examen rendido a las 8 PM del último día de la recuperación contaba como del día siguiente) */
function rDay(x) { if (!x) return ''; if (/^\d{4}-\d{2}-\d{2}$/.test(String(x))) return String(x); var t = Date.parse(x); return isFinite(t) ? pDayOf(t) : ''; }
/* 🔁 NUEVA-NOTA-V1 (23-oct-2026): `desde` puede ser un DÍA ('aaaa-mm-dd', fecha de creación del
 * examen) o un INSTANTE ISO (la profesora aceptó que el alumno vuelva a dar el examen: todo lo
 * anterior a ese momento ya no cuenta y su próximo intento es la nota nueva). */
function despuesDe(x, desde) {
    if (!desde) return true;
    if (String(desde).indexOf('T') > 0) { const c = Date.parse(desde), t = Date.parse(x); return !isFinite(c) || (isFinite(t) && t >= c); }
    return rDay(x) >= desde;
  }
function notaOficial(list, ret, desde) {
    const rows = (list || []).filter(r => r && typeof r.score === 'number' && despuesDe(r.date, desde))
      .slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    if (!rows.length) return null;
    const first = rows[0];
    let rec = null;
    if (ret && ret.from && ret.to) rows.slice(1).forEach(r => { const d = rDay(r.date); if (d >= ret.from && d <= ret.to) rec = r; });
    const use = rec || first;
    return { score: use.score, date: use.date, isRecovery: !!rec, intentos: rows.length, primera: first.score, sinPermiso: rows.length - 1 - (rec ? 1 : 0) };
  }
  /* ── 🔁 NUEVA-NOTA-V1 · “que lo den de nuevo” ──
   * Al programar / publicar un examen, si alguien del grupo YA lo dio, la profesora decide si
   * lo vuelve a dar como NOTA NUEVA. Se guarda en ann['<grupo>:fresh:<examId>'].fresh =
   * {alumno: instante ISO}: lo rendido antes de ese instante deja de contar (no se borra nada)
   * y su enlace lleva jucum_retry=1 para que el examen no le diga “Ya rendiste”. Vive dentro de
   * `ann` a propósito: los equipos con código viejo conservan las claves de ann al guardar. */
  function freshKey(examId) { return 'fresh:' + examId; }
  function freshFor(exam, groupId, sid) { if (!exam || !groupId || !sid) return null; const a = getAnn(groupId, freshKey(exam.id)); return (a && a.fresh && a.fresh[sid]) || null; }
  function desdePara(exam, groupId, sid) { return freshFor(exam, groupId, sid) || examDesde(exam); }
  function setFresh(groupId, examId, sids) {
    if (!groupId || !examId || !(sids || []).length) return;
    const now = new Date().toISOString();
    const a = getAnn(groupId, freshKey(examId)) || {};
    const f = Object.assign({}, a.fresh || {});
    sids.forEach(function (s) { f[s] = now; });
    setAnn(groupId, freshKey(examId), { fresh: f, examId: examId });
  }
  function retryQs(exam, student) { return (student && freshFor(exam, student.group, student.id)) ? '&jucum_retry=1' : ''; }
  /* ¿Quiénes del grupo YA dieron este examen (después de su último “de nuevo”)?
   * Nube (diagnostic_attempts) + registro de práctica de este equipo + notas a mano. */
  async function yaRindieron(exam, groupId, members) {
    const X = window.JUCUM_EXAMS, D = window.JUCUM_DATA, out = {};
    if (!exam || /^ex-m1forms-/.test(exam.id) || !(members || []).length) return [];
    const slugs = (exam.parts || []).map(function (p) { return ((String(p.url || '').match(/\/(m\d+)\/examen/) || [])[1]); }).filter(Boolean);
    const add = function (sid, date, score) {
      if (!sid || !date || !despuesDe(date, desdePara(exam, groupId, sid))) return;
      const o = out[sid]; if (!o || String(date) < String(o.date)) out[sid] = { date: date, score: score };
    };
    try {
      const sb = window.JUCUM_SB && window.JUCUM_SB.getClient();
      if (sb) {
        const res = await Promise.race([
          sb.from('diagnostic_attempts').select('user_id,score,created_at,module_id,activity_id').in('user_id', members.map(function (s) { return s.id; })).order('created_at', { ascending: true }).limit(1000),
          new Promise(function (r) { setTimeout(function () { r({ data: [] }); }, 10000); }),
        ]);
        ((res && res.data) || []).forEach(function (r) { if (r.module_id === 'exam-' + exam.id || slugs.some(function (sl) { return r.activity_id === 'examen-' + sl; })) add(r.user_id, r.created_at, r.score); });
      }
    } catch (e) {}
    try {
      members.forEach(function (s) {
        const comp = ((D && D.getStudentProgress && D.getStudentProgress(s.id)) || {}).completed || {};
        Object.keys(comp).forEach(function (k) { if (k.indexOf('exam-' + exam.id + ':') === 0 && typeof (comp[k] || {}).score === 'number') add(s.id, comp[k].date, comp[k].score); });
      });
      const w = X && X.windowForExamGroup ? X.windowForExamGroup(exam.id, groupId) : null;
      Object.keys((w && w.results) || {}).forEach(function (sid) { const r = w.results[sid]; if (r && typeof r.grade === 'number') add(sid, r.gradedAt, r.grade); });
    } catch (e) {}
    return members.filter(function (s) { return out[s.id]; }).map(function (s) { return { student: s, date: out[s.id].date, score: out[s.id].score, today: pDayOf(out[s.id].date) === pDay() }; });
  }

  function getRet(groupId, moduleId) { return load().ret[groupId + ':' + moduleId] || null; }
  function setRet(groupId, moduleId, patch) {
    const flow = load(); const k = groupId + ':' + moduleId;
    if (patch === null) delete flow.ret[k];
    else flow.ret[k] = Object.assign({}, flow.ret[k] || {}, patch);
    save(flow);
    return flow.ret[k] || null;
  }
  function retActive(ret) { if (!ret || !ret.from || !ret.to) return false; const t = pDay(); return t >= ret.from && t <= ret.to; }
  /* Requisitos del alumno para rendir en recuperación. dias14 = días distintos con práctica
   * en los últimos 14 (día Perú). Si este equipo no tiene su historial (p.ej. el de la
   * profesora), dias14 = null y NO bloquea — el candado real corre en el equipo del alumno. */
  function retReqsFor(student) {
    const D = window.JUCUM_DATA;
    const r = (D && D.getStudentReadiness) ? D.getStudentReadiness(student) : { apt: false, overall: 0, threshold: 75 };
    var dias14 = null;
    try {
      if (D && D.getStudentProgress) {
        const comp = (D.getStudentProgress(student.id) || {}).completed || [];
        if (comp.length) {
          const lim = pDayOf(Date.now() - (RET_DE_DIAS - 1) * 86400000);
          const set = new Set();
          comp.forEach(function (e) { if (e && e.date) { const d = pDayOf(e.date); if (d >= lim) set.add(d); } });
          dias14 = set.size;
        }
      }
    } catch (e) {}
    const okDias = dias14 == null ? true : dias14 >= RET_MIN_DIAS;
    return { apt: !!r.apt, overall: r.overall || 0, threshold: r.threshold || 75, dias14: dias14, okDias: okDias, ok: !!r.apt && okDias };
  }
  /* Estado de la recuperación para UN alumno. needsIt = desaprobó o no rindió. */
  function retOpenFor(student, moduleId, needsIt) {
    const ret = getRet(student.group, moduleId);
    if (!ret) return { has: false, open: false };
    const act = retActive(ret);
    const blocked = (ret.block || []).includes(student.id);
    const forced = (ret.force || []).includes(student.id);
    const inScope = ret.scope === 'all' ? true : ret.scope === 'pick' ? (ret.ids || []).includes(student.id) : !!needsIt;
    const reqs = retReqsFor(student);
    /* ETAPA 3 · además debe mostrar AVANCE al menos 2 días dentro de la ventana */
    const av = retDias(student, ret);
    reqs.avance = av.avance; reqs.avanceMin = RET_AVANCE_MIN;
    reqs.okAvance = av.avance >= RET_AVANCE_MIN;
    reqs.ok = reqs.ok && reqs.okAvance;
    const open = act && inScope && !blocked && (forced || reqs.ok);
    return { has: true, ret: ret, active: act, inScope: inScope, blocked: blocked, forced: forced, reqs: reqs, open: open };
  }

  /* ── ETAPA 3 · Plan de refuerzo + seguimiento diario dentro de la ventana ── */
  var RET_AVANCE_MIN = 2;
  /* Días de la ventana con práctica (dailyData viene de la nube: sirve en el equipo de la profesora también) */
  function retDias(student, ret) {
    try {
      var D = window.JUCUM_DATA; if (!D || !D.dailyData || !ret || !ret.from) return { dias: [], avance: 0 };
      var hoy = pDay();
      var fin = ret.to && ret.to < hoy ? ret.to : hoy;
      var days = (D.dailyData(student) || []).filter(function (d) { return d.date >= ret.from && d.date <= fin; });
      return { dias: days, avance: days.filter(function (d) { return (d.total || 0) > 0; }).length, fin: fin };
    } catch (e) { return { dias: [], avance: 0 }; }
  }
  /* Plan de refuerzo del módulo según las partes flojas del examen (weak ⊆ ['L','R','G','X','V']).
   * Si la comprensión (R/L) está floja, agrega RELEER las stories de módulos ANTERIORES. */
  function retPlan(student, mod, weak) {
    var D = window.JUCUM_DATA; if (!D || !mod) return [];
    var acts = mod.activities || [];
    var out = [];
    var push = function (a, ic) { if (a && !out.some(function (x) { return x.actId === a.id && x.modId === mod.id; })) out.push({ modId: mod.id, actId: a.id, label: ic + ' ' + (a.name || a.id), type: a.type }); };
    var byType = function (t) { return acts.filter(function (a) { return a.type === t; }); };
    var w = (weak && weak.length) ? weak : ['G', 'R', 'L'];
    w.forEach(function (k) {
      if (k === 'L') byType('listening').slice(0, 1).forEach(function (a) { push(a, '🎧'); });
      if (k === 'R') { byType('reading').slice(0, 1).forEach(function (a) { push(a, '📖'); }); byType('story').slice(0, 1).forEach(function (a) { push(a, '📗'); }); }
      if (k === 'G' || k === 'X') { byType('summary').slice(0, 2).forEach(function (a) { push(a, '📘'); }); byType('grammar').slice(0, 3).forEach(function (a) { push(a, '✏️'); }); }
      if (k === 'V') byType('quizlet').slice(0, 1).forEach(function (a) { push(a, '🔤'); });
    });
    if (!out.length) { byType('summary').slice(0, 1).forEach(function (a) { push(a, '📘'); }); byType('grammar').slice(0, 2).forEach(function (a) { push(a, '✏️'); }); }
    out = out.slice(0, 6);
    if (w.indexOf('R') >= 0 || w.indexOf('L') >= 0) {
      var mods = D.MODULE_CATALOG[student.level] || [];
      var i = mods.findIndex(function (m) { return m.id === mod.id; });
      for (var j = Math.max(0, i - 2); j < i && out.length < 8; j++) {
        var st = (mods[j].activities || []).find(function (a) { return a.type === 'story'; });
        if (st) out.push({ modId: mods[j].id, actId: st.id, label: '📗 Vuelve a leer la story de ' + mods[j].name, type: 'story' });
      }
    }
    return out;
  }
  /* Qué items del plan ya hizo y QUÉ DÍA (día Perú) — progreso local del alumno.
   * Valor 'antes' = lo había hecho antes de la ventana (cuenta como pendiente de repasar). */
  function retPlanDone(student, plan, desde) {
    var D = window.JUCUM_DATA, out = {};
    try {
      var completed = (D.getStudentProgress(student.id) || {}).completed || {};
      plan.forEach(function (it) {
        var e = completed[it.modId + ':' + it.actId];
        if (e && e.date) { var d = pDayOf(e.date); out[it.actId] = (!desde || d >= desde) ? d : 'antes'; }
      });
    } catch (e) {}
    return out;
  }

  /* ── Apertura efectiva de una ventana de examen (manual O automática) ── */
  function annForWindow(w) {
    const X = window.JUCUM_EXAMS; if (!X || !w) return null;
    const exam = X.getExam(w.examId); if (!exam) return null;
    for (const mid of (exam.moduleIds || [])) { const a = getAnn(w.groupId, mid); if (a) return Object.assign({ moduleId: mid }, a); }
    /* examen suelto (el final): su anuncio vive en 'exam:<id>' — antes no se encontraba */
    const s = getAnn(w.groupId, 'exam:' + exam.id); if (s) return Object.assign({ moduleId: 'exam:' + exam.id }, s);
    return null;
  }
  /* 🧩 PANEL-UNICO-V1 (24-oct-2026): la Parte 2 del final va SEGUIDA (mismo horario, el examen
   * pasa solo de la Parte 1 a la 2) u OTRO DÍA (ann.p2mode='otro' + p2date/p2from/p2to).
   * “▶ Abrir ahora” guarda ann.openUntil: se cierra solo a esa hora — nada queda abierto. */
  function annFin(ann) { if (!ann || !ann.date) return null; if (ann.p2mode === 'otro' && ann.p2date) return ann.p2date > ann.date ? ann.p2date : ann.date; return ann.dateTo || ann.date; }
  function enFechaAnn(ann, hoy) {
    if (!ann || !ann.date) return false;
    if (ann.p2mode === 'otro' && ann.p2date) return hoy === ann.date || hoy === ann.p2date;
    return hoy >= ann.date && hoy <= (ann.dateTo || ann.date);
  }
  function enHorario(ann, hoy) {
    const min = pMin();
    if (ann.p2mode === 'otro' && ann.p2date && hoy === ann.p2date && hoy !== ann.date) return min >= hm(ann.p2from || ann.from, 0) && min <= hm(ann.p2to || ann.to, 1439);
    /* 📅 EXAMEN-VARIOS-DIAS-V1 (17-nov-2026): «corrido» (ann.cont) = se abre el primer día a «from»
     * y no se cierra hasta el último día a «to»; los días del medio, abierto día y noche. */
    if (ann.cont && ann.dateTo && ann.dateTo > ann.date) { if (hoy === ann.date) return min >= hm(ann.from, 0); if (hoy === ann.dateTo) return min <= hm(ann.to, 1439); return true; }
    return min >= hm(ann.from, 0) && min <= hm(ann.to, 1439);
  }
  /* EXAMEN-VARIOS-DIAS-V1: «▶ Abrir ahora» puede durar hasta OTRO día (openUntil en un día posterior) */
  function abiertoAhoraHasta(ann) { return !!(ann && ann.openedAt && ann.openUntil && (pDayOf(ann.openedAt) === pDay() || Date.now() < Date.parse(ann.openUntil))); }
  function horarioTxt(ann) {
    if (!ann) return '';
    if (ann.cont && ann.dateTo && ann.dateTo > ann.date) return 'abierto día y noche · hasta el ' + fmtFecha(ann.dateTo) + (ann.to ? ', ' + fmtHora(ann.to) : '');
    return (ann.from ? fmtHora(ann.from) + (ann.to ? ' – ' + fmtHora(ann.to) : '') : 'todo el día') + (ann.dateTo && ann.dateTo !== ann.date ? ' · hasta el ' + fmtFecha(ann.dateTo) : '');
  }
  function winEffectiveOpen(w) {
    if (!w) return false;
    const ann = annForWindow(w);
    if (ann && ann.forceClosed) return false;
    if (ann && ann.closedOn && ann.closedOn === pDay()) return false;   /* PANEL-UNICO-V1: “Cerrar ahora” vale solo HOY */
    if (abiertoAhoraHasta(ann)) return Date.now() < Date.parse(ann.openUntil);
    if (w.isOpen) {
      if (w.closesAt && new Date(w.closesAt) < new Date()) return false;
      /* 🔒 NUEVA-NOTA-V1 (23-oct, caso Camila): “Abrir / Publicar ahora” vale SOLO para el día
       * programado (o el día en que se abrió a mano). Antes quedaba abierto para siempre: el
       * examen del M3 abierto el 21-ago seguía apareciéndole al grupo el día del examen final. */
      if (ann && (ann.date || ann.openedAt)) {
        const hoy = pDay();
        const enFecha = enFechaAnn(ann, hoy);
        const abiertoHoy = !!ann.openedAt && pDayOf(ann.openedAt) === hoy;
        if (!enFecha && !abiertoHoy) return false;
      }
      return true;
    }
    if (ann && ann.auto !== false && ann.date) {
      /* 📅 23-ago-2026: el examen puede durar VARIOS días (ann.dateTo). Cada día del rango se
       * abre en el mismo horario; sin dateTo se comporta igual que antes (un solo día). */
      const hoy = pDay();
      if (!enFechaAnn(ann, hoy)) return false;
      return enHorario(ann, hoy);
    }
    return false;
  }

  /* ── Info completa del examen de UN módulo para UN alumno (alimenta el banner) ──
   * phase: none | ready | announced | today | waitgrade | done */
  /* 🔒 Coherencia examen↔módulo (23-ago-2026): el examen de un módulo debe apuntar a la MISMA
   * carpeta de materiales del módulo (/m3/ con /m3/examen/). Si no coincide, este equipo trae
   * un mapeo viejo en su caché y NO se muestra nada: así la nota de un examen no aparece en
   * la tarjeta de otro módulo (bug real: el 91 del M2 salía como "examen rendido" del M3). */
  function carpetaDe(urls) { for (let i = 0; i < (urls || []).length; i++) { const m = String(urls[i] || '').match(/\/(m\d+)\//); if (m) return m[1]; } return null; }
  function mismaCarpeta(mod, exam) {
    try {
      const f = carpetaDe(((mod && mod.activities) || []).map(a => a.url));
      const g = carpetaDe(((exam && exam.parts) || []).map(p => p.url));
      if (!f || !g) return true;
      return f === g;
    } catch (e) { return true; }
  }
  /* 🎯 APTO-POR-EXAMEN-V1 (24-oct-2026, pedido de la usuaria): el apto de un examen se mide con
   * SU módulo, no con todos los abiertos (caso Valentino: M1 completo, salía “falta módulo 54/60%”
   * porque contaba el M2 recién empezado). Examen FINAL (suelto) = TODO el nivel al 100%: sin
   * todo lo demás hecho no se da el final. */
  function readinessForExam(student, exam) {
    const D = window.JUCUM_DATA;
    if (!D || !student) return { apt: false, overall: 0 };
    const mods = (D.MODULE_CATALOG[student.level] || []).map(m => m.id);
    let ids = ((exam && exam.moduleIds) || []).filter(id => mods.includes(id));
    /* 🎯 APTO-MODULO-EXAMEN-A1A2-V1 (11-dic-2026): A1 y A2 no tienen examen final de nivel. Un examen sin
     * módulo marcado se ata al módulo de su carpeta (/m3/examen → módulo con materiales en /m3/) o, si no,
     * al «En clase ahora». Nunca se pide el nivel completo ni los módulos anteriores. */
    if (exam && !ids.length && (student.level === 'a1' || student.level === 'a2')) {
      const g = carpetaDe(((exam && exam.parts) || []).map(p => p.url));
      const byFolder = g ? (D.MODULE_CATALOG[student.level] || []).find(m => carpetaDe(((m && m.activities) || []).map(a => a.url)) === g) : null;
      const mid = byFolder ? byFolder.id : (D.examScopeModuleId ? D.examScopeModuleId(student) : null);
      if (mid) ids = [mid];
    }
    if (exam && !ids.length) return D.getStudentReadiness(student, { moduleIds: mods, needCoverage: 100, scopeLabel: 'nivel' });
    /* ✅ MODULO-COMPLETO-A1A2-V1 (23-dic-2026, pedido de Ari): en A1 y A2 el examen de fin de módulo pide el módulo
     * del examen TERMINADO (100 % de sus prácticas aprobadas). Pre-A1 sigue con 60 %. El 75 % de preparación no cambia. */
    if (exam) return D.getStudentReadiness(student, { moduleIds: ids, needCoverage: (student.level === 'a1' || student.level === 'a2') ? 100 : 60, scopeLabel: 'módulo' });
    return D.getStudentReadiness(student);
  }
  function infoForModule(student, mod) {
    const D = window.JUCUM_DATA, X = window.JUCUM_EXAMS;
    if (!D || !X || !student || !mod) return { phase: 'none' };
    /* mod.id 'exam:<id>' = examen suelto (final), no atado a un módulo del catálogo */
    const solo = String(mod.id).indexOf('exam:') === 0;
    const exam = solo ? X.getExam(String(mod.id).slice(5)) : X.examForModule(mod.id, student.level);
    if (!exam) return { phase: 'none' };
    if (!solo && !mismaCarpeta(mod, exam)) { try { console.warn('examen↔módulo incoherente (caché viejo): ' + mod.id + ' ≠ ' + exam.id); } catch (e) {} return { phase: 'none' }; }
    const isForms = /^ex-m1forms-/.test(exam.id);
    const win = X.windowForExamGroup(exam.id, student.group);
    const ann = getAnn(student.group, mod.id);
    const fr = freshFor(exam, student.group, student.id);
    let res = (win && win.published) ? (win.results || {})[student.id] : null;
    if (res && fr && !despuesDe(res.gradedAt, fr)) res = null;   /* la profesora aceptó que lo dé de nuevo */
    if (res) return { phase: 'done', exam: exam, win: win, ann: ann, result: res, isForms: isForms };
    if (isForms) return { phase: 'none' };                       // Forms sin nota propia: nada que mostrar
    const r = readinessForExam(student, exam);
    const overridden = !!(win && (win.allowOverrides || []).includes(student.id));
    /* ⏸ PANEL-UNICO-V1: la profesora puede PAUSAR el acceso de un alumno a este examen */
    const paused = !!(ann && (ann.paused || []).includes(student.id));
    const canTake = !paused && (r.apt || overridden || !!(ann && ann.free));
    const open = winEffectiveOpen(win);
    let linkPi = 0;
    const link = (function () {
      /* 🧩 23-ago-2026: con examen de varias partes (final día 1/día 2), el botón lleva a la
       * PRIMERA parte que el alumno aún no rindió — antes siempre abría el día 1. */
      const ps = (exam.parts || []).filter(function (x) { return x.url; });
      if (!ps.length) return null;
      const comp = ((D.getStudentProgress && D.getStudentProgress(student.id)) || {}).completed || {};
      let p = null, pi = 0;
      for (let i = 0; i < ps.length; i++) {
        const act = (ps[i].competency || 'p') + (i > 0 ? '-p' + (i + 1) : '');
        const e0 = comp['exam-' + exam.id + ':' + act];
        if (!e0 || (fr && !despuesDe(e0.date, fr))) { p = ps[i]; pi = i; break; }
      }
      if (!p) { p = ps[ps.length - 1]; pi = ps.length - 1; }
      linkPi = pi;
      const vq = (ann && /^(kids|adults)$/.test(ann.variant || '')) ? '&jucum_variant=' + encodeURIComponent(ann.variant) : '';
      let href = X.examPartLink(p, exam.id, student.id, pi) + vq;
      /* ➡️ PANEL-UNICO-V1: la página de la Parte 1 ofrece la Parte 2 al entregar (seguida) o
       * dice cuándo es (otro día) — el alumno ya no vuelve a la plataforma a buscarla. */
      if (ps.length > 1 && pi === 0) {
        if (ann && ann.p2mode === 'otro' && ann.p2date) href += '&jucum_p2when=' + encodeURIComponent(fmtFecha(ann.p2date) + (ann.p2from ? ', ' + fmtHora(ann.p2from) : ''));
        else {
          href += '&jucum_next=' + encodeURIComponent(X.examPartLink(ps[1], exam.id, student.id, 1) + vq);
          const hoyL = pDay();
          const cierre = abiertoAhoraHasta(ann) ? (pDayOf(ann.openUntil) === hoyL ? new Date(Date.parse(ann.openUntil) - 5 * 3600000).toISOString().slice(11, 16) : '') : (ann && ann.cont && ann.dateTo && hoyL < ann.dateTo) ? '' : (ann && ann.to) || '';
          if (cierre) href += '&jucum_close=' + encodeURIComponent(cierre);
        }
      }
      return href;
    })();
    /* 📅 Parte 2 “otro día”: quien ya entregó la Parte 1 ve la cuenta regresiva a la Parte 2 */
    if (linkPi >= 1 && ann && ann.p2mode === 'otro' && ann.p2date && pDay() < ann.p2date) {
      const a2 = Object.assign({}, ann, { date: ann.p2date, dateTo: null, from: ann.p2from || ann.from, to: ann.p2to || ann.to });
      return { phase: 'announced', exam: exam, win: win, ann: a2, r: r, canTake: canTake, days: daysTo(ann.p2date), isToday: false, parte2: true };
    }
    if (open && paused) return { phase: 'announced', exam: exam, win: win, ann: ann, r: r, canTake: false, paused: true, days: 0, isToday: true };
    if (open && canTake) return { phase: 'today', exam: exam, win: win, ann: ann, r: r, canTake: true, link: link, days: 0 };
    if (ann && ann.date) {
      const d = daysTo(ann.date);
      const dFin = daysTo(annFin(ann) || ann.date);
      if (d >= 0 && !open) return { phase: 'announced', exam: exam, win: win, ann: ann, r: r, canTake: canTake, days: d, isToday: d === 0 };
      if (open && !canTake) return { phase: 'announced', exam: exam, win: win, ann: ann, r: r, canTake: false, days: 0, isToday: true };
      if (dFin >= 0 && !open) return { phase: 'announced', exam: exam, win: win, ann: ann, r: r, canTake: canTake, days: 0, isToday: true };   // dentro del rango, fuera del horario de hoy
      if (dFin < 0) return { phase: 'waitgrade', exam: exam, win: win, ann: ann, r: r };   // ya pasó: sin recordatorios
    }
    if (open && !canTake) return { phase: 'announced', exam: exam, win: win, ann: null, r: r, canTake: false, days: null };
    return { phase: 'ready', exam: exam, win: win, ann: ann, r: r };
  }

  /* ── Registro de las notas del M1 (Google Forms · primera nota enviada) ── */
  function normName(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function nameMatch(a, b) {
    const ta = normName(a).split(' ').filter(Boolean), tb = normName(b).split(' ').filter(Boolean);
    if (!ta.length || !tb.length) return false;
    if (ta.join(' ') === tb.join(' ')) return true;
    const short = ta.length <= tb.length ? ta : tb, long = ta.length <= tb.length ? tb : ta;
    if (short.length < 2) return false;
    return short.every(function (t) { return long.some(function (u) { return u === t || (t.length > 3 && u.length > 3 && (u.startsWith(t) || t.startsWith(u))); }); });
  }
  function formsExamId(level) { return 'ex-m1forms-' + level; }
  function formsWindowFor(group) {
    const X = window.JUCUM_EXAMS;
    const list = X.getWindows().filter(function (w) { return w.examId === formsExamId(group.level) && w.groupId === group.id; });
    if (list.length <= 1) return list[0] || null;
    /* anti-sombra: gana la ventana CON notas */
    return list.sort(function (a, b) { return (Object.keys(b.results || {}).length - Object.keys(a.results || {}).length) || ((a.date || '').localeCompare(b.date || '')); })[0];
  }
  function registerM1Forms(group) {
    const D = window.JUCUM_DATA, X = window.JUCUM_EXAMS, F = window.JUCUM_M1FORMS;
    if (!D || !X || !F) return { error: 'Faltan datos (exam-m1-forms.js).' };
    const mods = D.MODULE_CATALOG[group.level] || [];
    const m1 = mods[0]; if (!m1) return { error: 'El nivel no tiene módulos.' };
    if (formsWindowFor(group)) return { already: true };
    let exam = X.getExam(formsExamId(group.level));
    if (!exam) { X.createExam({ id: formsExamId(group.level), level: group.level, title: '📋 Examen M1 · Google Forms (' + F.dates + ')', moduleIds: [m1.id], parts: [] }); }
    const members = D.STUDENTS.filter(function (s) { return s.group === group.id; });
    const results = {}; const matched = []; const usedRows = new Set();
    members.forEach(function (s) {
      const row = F.rows.find(function (r0) { return !usedRows.has(r0) && nameMatch(r0.n, s.fullName); });
      if (!row) return;
      // duplicados del mismo alumno (nombre con typo): marca TODAS sus filas como usadas
      F.rows.forEach(function (r2) { if (nameMatch(r2.n, s.fullName)) usedRows.add(r2); });
      results[s.id] = { grade: row.p, passed: row.p >= 75, feedback: 'Rendido por Google Forms el ' + new Date(row.d + 'T12:00:00Z').toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }) + ', fuera de la plataforma (primera nota enviada).', gradedAt: row.d + 'T17:00:00.000Z' };
      matched.push({ student: s, row: row });
    });
    if (!matched.length) return { error: 'Ningún nombre del Forms coincide con alumnos de este grupo.' };
    X.createWindow({ id: 'ew-m1forms-' + group.id, examId: formsExamId(group.level), groupId: group.id, isOpen: false, published: true, results: results });
    const unmatchedStudents = members.filter(function (s) { return !results[s.id]; });
    return { matched: matched, unmatchedStudents: unmatchedStudents };
  }

  /* ── Eventos para el calendario de Planificar ── */
  function eventsForDay(groupId, dstr) {
    const D = window.JUCUM_DATA; if (!D) return [];
    const g = (D.GROUPS || []).find(function (x) { return x.id === groupId; }); if (!g) return [];
    const mods = D.MODULE_CATALOG[g.level] || [];
    const out = [];
    mods.forEach(function (m) {
      const a = getAnn(groupId, m.id);
      if (a && a.date && dstr >= a.date && dstr <= (a.dateTo || a.date)) out.push({ kind: 'exam', icon: '🎓', moduleId: m.id, title: 'Examen · ' + m.name, sub: (a.from ? fmtHora(a.from) : '') + (a.to ? ' – ' + fmtHora(a.to) : '') + (a.dateTo && a.dateTo !== a.date ? ' · ventana del ' + fmtFecha(a.date) + ' al ' + fmtFecha(a.dateTo) : '') + (a.auto === false ? ' · apertura manual' : ' · se abre solo') + (a.variant ? ' · versión ' + (a.variant === 'kids' ? 'niños' : a.variant === 'adults' ? 'adultos' : 'la elige el alumno') : '') });
      const p = getPre(groupId, m.id);
      if (p && p.open) {
        if (false) out.push({ kind: 'preexam' /* SIN-PREEXAMEN-V1: sin eventos del pre-examen en el calendario */, icon: '🧭', moduleId: m.id, title: 'Abre pre-examen · ' + m.name, sub: (p.from ? fmtHora(p.from) : '') });
        if (false) out.push({ kind: 'preexam', icon: '🧭', moduleId: m.id, title: 'Cierra pre-examen · ' + m.name, sub: (p.to ? fmtHora(p.to) : '') });
      }
      const rt = getRet(groupId, m.id);
      if (rt && rt.from === dstr) out.push({ kind: 'exam', icon: '🔁', moduleId: m.id, title: 'Abre recuperación · ' + m.name, sub: 'hasta el ' + fmtFecha(rt.to) });
      if (rt && rt.to === dstr && rt.to !== rt.from) out.push({ kind: 'exam', icon: '🔁', moduleId: m.id, title: 'Último día de recuperación · ' + m.name, sub: '' });
    });
    return out;
  }

  /* ── Despachador de avisos PROGRAMADOS ──
   * El profesor deja el aviso agendado (notifyDate, día de Perú); la primera sesión
   * abierta ese día (profesor, alumno o soporte) lo envía una sola vez (notified). */
  function runDue() {
    try {
      const X = window.JUCUM_EXAMS, D = window.JUCUM_DATA;
      if (!X || !D || !(D.STUDENTS || []).length) return;
      const flow = load(); let dirty = false;
      Object.keys(flow.ann).forEach(function (k) {
        const a = flow.ann[k];
        if (!a || a.notified || !a.notifyDate || !a.date) return;
        if (pDay() < a.notifyDate) return;                    // aún no toca
        a.notified = true; a.notifiedAt = new Date().toISOString(); dirty = true;
        if (a.date < pDay()) return;                          // el examen ya pasó: no avisar
        const gi = k.indexOf(':');
        try { X.announceExam(k.slice(0, gi), k.slice(gi + 1), a.examId || null, a.date, a.dateTo || null); } catch (e) {}
      });
      /* ⏰ EXAMEN-VARIOS-DIAS-V1: el último día del rango, recordatorio SOLO a quien aún no lo dio */
      const recordar = [];
      Object.keys(flow.ann).forEach(function (k) {
        const a = flow.ann[k];
        if (!a || !a.remindLast || !a.date || !a.dateTo || a.dateTo <= a.date || a.forceClosed) return;
        if (pDay() !== a.dateTo || a.remindedOn === a.dateTo) return;
        a.remindedOn = a.dateTo; dirty = true; recordar.push([k, a]);
      });
      if (dirty) save(flow);
      recordar.forEach(function (ka) {
        const k = ka[0], a = ka[1], gi = k.indexOf(':'), gid = k.slice(0, gi);
        const exam = a.examId && X.getExam ? X.getExam(a.examId) : null;
        if (!exam || !window.JUCUM_NOTIF) return;
        const members = (D.STUDENTS || []).filter(function (s) { return s.group === gid; });
        yaRindieron(exam, gid, members).then(function (ya) {
          const dio = {}; (ya || []).forEach(function (x) { if (x && x.student) dio[x.student.id] = 1; });
          members.forEach(function (s) {
            if (dio[s.id] || (a.paused || []).indexOf(s.id) >= 0) return;
            window.JUCUM_NOTIF.pushNotif(s.id, { type: 'assignment', title: '⏰ Hoy es el último día', body: 'Hoy es el último día para dar tu examen "' + (exam.title || 'del módulo') + '"' + (a.to ? ': se cierra a las ' + fmtHora(a.to) : '') + '. ¡No lo dejes pasar!', link: 'exam' });
          });
        }).catch(function () {});
      });
    } catch (e) {}
  }

  /* Exámenes del nivel que NO pertenecen a ningún módulo del catálogo (el final, por ejemplo):
   * se programan igual que los de módulo, con su propia fila. */
  function standaloneExams(level) {
    try {
      const D = window.JUCUM_DATA, X = window.JUCUM_EXAMS;
      const ids = (D.MODULE_CATALOG[level] || []).map(function (m) { return m.id; });
      return (X.getExams() || []).filter(function (e) {
        if (e.level !== level) return false;
        if (/^ex-m1forms-/.test(e.id)) return false;
        const mine = e.moduleIds || [];
        return !mine.length || !mine.some(function (m) { return ids.indexOf(m) >= 0; });
      });
    } catch (e) { return []; }
  }

  window.JUCUM_EXAMFLOW = {
    standaloneExams: standaloneExams,
    pDay: pDay, pMin: pMin, fmtHora: fmtHora, fmtFecha: fmtFecha, daysTo: daysTo, runDue: runDue,
    getAnn: getAnn, setAnn: setAnn, getPre: getPre, setPre: setPre,
    isPreexamActivity: isPreexamActivity, preOpenNow: preOpenNow, preexamVisibleFor: preexamVisibleFor,
    annForWindow: annForWindow, winEffectiveOpen: winEffectiveOpen, infoForModule: infoForModule,
    annFin: annFin, enFechaAnn: enFechaAnn, horarioTxt: horarioTxt, readinessForExam: readinessForExam, abiertoAhoraHasta: abiertoAhoraHasta,
    registerM1Forms: registerM1Forms, formsWindowFor: formsWindowFor, eventsForDay: eventsForDay, hydrate: hydrate,
    despuesDe: despuesDe, freshFor: freshFor, desdePara: desdePara, setFresh: setFresh, retryQs: retryQs, yaRindieron: yaRindieron,
    getCfg: getCfg, setCfg: setCfg, minGradeFor: minGradeFor, notaOficial: notaOficial, notaOficialPartes: notaOficialPartes, examDesde: examDesde, partesDeExamen: partesDeExamen, lblParte: lblParte, faltanPartes: faltanPartes, notaExamen: notaExamen, canonPart: canonPart,
    getRet: getRet, setRet: setRet, retActive: retActive, retReqsFor: retReqsFor, retOpenFor: retOpenFor,
    retDias: retDias, retPlan: retPlan, retPlanDone: retPlanDone, retAvanceMin: RET_AVANCE_MIN,
    retMin: RET_MIN_DIAS, retDe: RET_DE_DIAS,
  };
})();
