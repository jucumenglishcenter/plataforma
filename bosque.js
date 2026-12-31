/* 🌳 BOSQUE-V2 (31-dic-2026 · espejo aprobado por Ari el 23-dic; reglas en claude/plantas-florecen.md) ═══════════════
 * Reemplaza BOSQUE-V1 (2 noches de espera, 1 riego y agua por leer).
 * Cada tema de gramática de un módulo (grupo «T# · …») es una planta. Un módulo = un bioma del Perú (dibujos: MiBosque.comp.js).
 *   📘 Resumen = semilla → ejercicios = brote y planta → 💧 3 riegos en 3 días distintos → 🌸 florece con el tercero.
 * · Semillas: 2 temas nuevos por día. Terminar un tema empezado otro día no gasta semilla. No aplica a grupos con candado libre, a lo que el
 *   teacher abre o asigna, ni al alumno a quien el teacher le quitó el límite (app_settings 'bosqlib_<id>'; el alumno no lo sabe).
 * · Riego = repaso corto (riego.html). 1 y 2: 3 preguntas, cuentan al terminar. 3: el reto, 5 preguntas y 4 correctas; 2 intentos por día.
 *   Basta con que sea otro día. Hasta 4 plantas por día. Si falta un día no pierde nada. Las de módulos anteriores se siguen regando.
 *   Se guarda en progress con las claves  <módulo>:riego1-<id>, riego2-<id> y riego-<id>  (id = última práctica del tema).
 * · Sol = leer una story; dura 2 días. Sin sol la planta crece y florece igual, pero se ve pálida.
 * · Animales = uno por día con una actividad Extra del módulo (app_settings 'bosq_<id>': { a:{ <módulo>:[días] } }).
 * · Hasta florecer, esa última práctica NO cuenta para el % del módulo ni para el «apto» (data.js pregunta con pendiente()).
 *   Lo que ya había florecido no se vuelve a cerrar. */
(function () {
  'use strict';
  var BOSQUE_DESDE = '2026-12-17';        // lo aprobado antes de este día ya cuenta como florecido
  var SEMILLAS = 2, RIEGOS = 3, MAX_RIEGOS = 4, INTENTOS = 2, DIAS_SOL = 2, RETO_APRUEBA = 80;
  /* temas con preguntas en riegos-<nivel>.js; si un tema nuevo no las tiene, se riega repitiendo sus ejercicios */
  var BANCO = ["t1-tr","t2-tr","t2b-tr","pre-possessive-adj-tr","pre-a-an-plurals-tr","pre-this-that-tr","pre-possessive-s-tr","pre-there-is-are-tr","pre-the-tr","pre-prep-place-tr","pre-ps-affirmative-tr","pre-ps-negative-tr","pre-prep-time-tr","pre-ps-yes-no-tr","pre-ps-wh-tr","pre-pc-affirmative-tr","pre-pc-negative-tr","pre-can-tr","pre-was-were-tr","pre-past-verbs-tr","a1-adverbs-of-frequency-tr","a1-negatives-and-questions-tr","a1-routine-or-now-tr","a1-have-to-tr","a1-should-tr","a1-some-any-tr","a1-how-much-how-many-tr","a1-there-is-are-places-tr","a1-instructions-directions-tr","a1-wh-questions-past-tr","a1-going-to-tr","a1-will-tr","a1-requests-offers-tr","a1-possessives-tr","a1-comparatives-tr","a1-superlatives-tr","a1-was-were-ago-tr","a1-past-regular-tr","a1-past-irregular-tr","a1-did-didnt-tr","a1-want-need-would-like-to-tr","a1-present-continuous-future-tr","a2-past-continuous-tr","a2-past-simple-vs-continuous-tr","a2-linking-a-story-tr","a2-quantifiers-tr","a2-zero-first-conditional-tr","a2-present-perfect-ever-never-tr","a2-present-perfect-just-already-yet-tr","a2-present-perfect-for-since-tr","a2-present-perfect-vs-past-simple-tr","a2-present-simple-vs-continuous-tr","a2-comparing-tr","a2-too-enough-tr","a2-relative-clauses-tr","a2-could-may-tr","a2-must-have-to-tr","a2-future-forms-tr","a2-will-might-tr","a2-time-clauses-tr"];
  var enBanco = {}; BANCO.forEach(function (x) { enBanco[x] = 1; });
  var K = 'jucum_bosq_v1', KI = 'jucum_riego_int_v1';

  function D() { return window.JUCUM_DATA || {}; }
  function esAud(student) { return !!(window.JUCUM_AUD && window.JUCUM_AUD.es(student)); }
  function esTodo(student) { return !!(window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student)); }
  function corte(student) { return esAud(student) ? '2000-01-01' : BOSQUE_DESDE; }   // AUDITOR-DIAS-V1
  function J() { return window.JUCUM_DAY; }
  function hoy() { return J().today(); }
  function diaDe(x) { return x ? J().of(x) : ''; }
  function aplica(student) { return !!student && (student.level === 'pre-a1' || student.level === 'a1' || student.level === 'a2'); }
  function pctDe(e) { var p = D().scorePct ? D().scorePct(e && e.score) : null; return p == null ? null : p; }
  function lee(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  function pon(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ── temas de un módulo (cache por firma del catálogo) ── */
  var _temas = {};
  function temasDe(mod) {
    if (!mod) return [];
    var acts = mod.activities || [];
    var sig = mod.id + '|' + acts.length + '|' + (acts[0] && acts[0].id) + '|' + (acts[acts.length - 1] && acts[acts.length - 1].id);
    if (_temas[mod.id] && _temas[mod.id].sig === sig) return _temas[mod.id].v;
    var por = {}, orden = [];
    acts.forEach(function (a) {
      if (!a.group || !/^\s*[TG]\d+/i.test(a.group)) return;
      if (a.type !== 'grammar' && a.type !== 'summary') return;
      if (!por[a.group]) { por[a.group] = []; orden.push(a.group); }
      por[a.group].push(a);
    });
    var v = orden.map(function (g) {
      var pasos = por[g];
      var practicas = pasos.filter(function (a) { return a.type === 'grammar'; });
      var tr = practicas[practicas.length - 1] || null;
      var m = g.match(/^\s*[TG](\d+)/i);
      return { group: g, num: m ? +m[1] : 0, nombre: g.replace(/^\s*[TG]\d+\s*·\s*/i, ''), pasos: pasos, practicas: practicas, tr: tr };
    }).filter(function (t) { return t.tr; });
    v.sort(function (a, b) { return a.num - b.num; });
    _temas[mod.id] = { sig: sig, v: v };
    return v;
  }
  function temaDeAct(mod, a) {
    if (!a || !a.group) return null;
    var ts = temasDe(mod);
    for (var i = 0; i < ts.length; i++) if (ts[i].group === a.group) return ts[i];
    return null;
  }

  /* ── fechas ── */
  function diaAct(student) { return (window.__JEC_DAYACT || {})[student.id] || {}; }
  /* primer día que se hizo algo: la fecha de la nota cambia cada vez que se repite, los minutos por día no */
  function primerDia(student, key, completed) {
    var e = completed[key], d = e && e.date ? diaDe(e.date) : '', da = diaAct(student);
    Object.keys(da).forEach(function (x) { if (da[x] && da[x][key] != null && (!d || x < d)) d = x; });
    return d;
  }

  /* ── estado de un tema para un alumno ── */
  function aprobado(e, a, student) {
    if (!e) return false;
    if (a.type === 'summary' || a.type === 'quizlet') return true;
    return D().entryPassed ? D().entryPassed(e, student.level, student.group) : true;
  }
  function claveRiego(t, n) { return n === 3 ? 'riego-' + t.tr.id : 'riego' + n + '-' + t.tr.id; }
  function riegosDe(mod, t, completed, student) {
    var C = function (k) { return completed[mod.id + ':' + k]; };
    var r1 = C('riego1-' + t.tr.id), r2 = C('riego2-' + t.tr.id), r3 = C('riego-' + t.tr.id), rc = C('riegoc-' + t.tr.id);
    var ok3 = !!r3 && (pctDe(r3) == null || pctDe(r3) >= RETO_APRUEBA), okC = !!rc && aprobado(rc, t.tr, student);
    var ok = ok3 || okC, n = ok ? 3 : r1 && r2 ? 2 : r1 || r2 ? 1 : 0, ult = '';
    [r1, r2, ok ? (ok3 ? r3 : rc) : null].forEach(function (e) { var d = e && e.date ? diaDe(e.date) : ''; if (d > ult) ult = d; });
    var fallo = !ok && r3 && r3.date ? diaDe(r3.date) : '';
    return { n: n, ok: ok, ult: ult, fallo: fallo, pct: r3 ? pctDe(r3) : null };
  }
  function intentosHoy(student, mod, t) { var x = lee(KI)[student.id + '|' + mod.id + '|' + t.tr.id]; return x && x.d === hoy() ? x.n || 0 : 0; }
  function msManana() { return Math.max(0, Date.parse(J().add(hoy(), 1) + 'T05:00:00Z') - Date.now()); }
  function estadoTema(student, mod, t, completed) {
    completed = completed || {};
    var n = t.pasos.length, s = 0;
    for (var i = 0; i < n; i++) { if (aprobado(completed[mod.id + ':' + t.pasos[i].id], t.pasos[i], student)) s++; else break; }
    var trE = completed[mod.id + ':' + t.tr.id], trOk = s === n, rg = riegosDe(mod, t, completed, student);
    var viejo = trOk && trE && trE.date && diaDe(trE.date) < corte(student);
    var flor = trOk && (rg.ok || !!viejo), arbolito = trOk && !flor, listo = false, porque = '';
    if (arbolito) {
      var ult = rg.n ? rg.ult : primerDia(student, mod.id + ':' + t.tr.id, completed);
      if (ult >= hoy()) porque = rg.n ? 'regada' : 'nueva';
      else if (rg.n === 2 && intentosHoy(student, mod, t) >= INTENTOS) porque = 'intentos';
      else listo = true;
    }
    var ini = '';   // primer día del tema: decide si gastó una semilla hoy
    if (s > 0) t.pasos.forEach(function (a) { var k = mod.id + ':' + a.id; if (!completed[k]) return; var d = primerDia(student, k, completed); if (d && (!ini || d < ini)) ini = d; });
    var vis = flor ? 7 : trOk ? 4 + Math.min(2, rg.n) : s === 0 ? 0 : Math.max(1, Math.min(3, n >= 4 ? s : Math.ceil(s / n * 3)));
    return {
      tema: t, pasos: n, hechos: s, siguiente: trOk ? null : t.pasos[s], vis: vis, flor: flor, arbolito: arbolito, listo: listo, porque: porque,
      riegos: flor ? 3 : rg.n, riego: rg, inicio: ini, heredado: !!viejo && !rg.ok, faltaMs: arbolito && !listo ? msManana() : 0, banco: !!enBanco[t.tr.id],
    };
  }

  /* ── ¿Esta práctica está esperando sus riegos? (data.js: no cuenta para % ni apto hasta florecer) ── */
  function pendiente(student, mod, a, completed) {
    try {
      if (!aplica(student) || !a || a.type !== 'grammar' || !a.group) return false;
      var t = temaDeAct(mod, a);
      if (!t || t.tr.id !== a.id) return false;
      var e = (completed || {})[mod.id + ':' + a.id];
      if (!e || !aprobado(e, a, student)) return false;
      if (e.date && diaDe(e.date) < corte(student)) return false;
      return !riegosDe(mod, t, completed || {}, student).ok;
    } catch (x) { return false; }
  }

  /* ── ☀️ sol y ✨ ── */
  function modsDe(student) { return (D().MODULE_CATALOG || {})[student.level] || []; }
  function reciente(student, completed, mods, vale) {   // ¿hizo algo que vale hoy o ayer?
    var desde = J().add(hoy(), 1 - DIAS_SOL), da = diaAct(student), i, j;
    for (i = 0; i < mods.length; i++) { var acts = mods[i].activities || [];
      for (j = 0; j < acts.length; j++) { if (!vale(acts[j])) continue;
        var k = mods[i].id + ':' + acts[j].id, e = completed[k]; if (e && e.date && diaDe(e.date) >= desde) return true;
        for (var d in da) if (d >= desde && da[d] && da[d][k] != null) return true; } }
    return false;
  }
  var esStory = function (a) { return a.type === 'story' || a.type === 'dialog'; };
  var noStory = function (a) { return !esStory(a); };

  /* ── 🌰 semillas del día ── */
  function semillasHoy(student, completed) {
    var h = hoy(), n = 0;
    modsDe(student).forEach(function (m) { temasDe(m).forEach(function (t) { var e = estadoTema(student, m, t, completed); if (e.hechos > 0 && e.inicio === h) n++; }); });
    return n;
  }
  function sinLimite(student) {
    if (sinLim[student.id]) return true;
    try { return (D().getGroupSettings(student.group) || {}).unlockMode === 'free'; } catch (e) { return false; }
  }
  function asignada(student, mod, a) {   // lo que el teacher dejó para hoy o como tarea se abre siempre
    try { var P = window.JUCUM_TT && window.JUCUM_TT.getTodayPracticeForStudent(student, hoy());
      if (P && !P.isGeneric && (P.items || []).some(function (i) { return i && i.moduleId === mod.id && i.activityId === a.id; })) return true; } catch (e) {}
    try { var T = window.JUCUM_TASKS; return !!T && T.assignmentsForStudent(student).some(function (x) { if (T.getSubmission(x.id, student.id)) return false; var j = JSON.stringify(x); return j.indexOf('"' + a.id + '"') >= 0 && j.indexOf('"' + mod.id + '"') >= 0; }); } catch (e) {}
    return false;
  }
  /* data.js (getActivityLock): ¿este tema nuevo espera hasta mañana? */
  function esperaManana(student, mod, a, completed) {
    try {
      if (!aplica(student) || !mod || !a || !a.group) return false;
      var t = temaDeAct(mod, a); if (!t || t.pasos[0].id !== a.id) return false;
      completed = completed || {};
      if (t.pasos.some(function (x) { return completed[mod.id + ':' + x.id]; }) || sinLimite(student)) return false;
      return semillasHoy(student, completed) >= SEMILLAS && !asignada(student, mod, a);
    } catch (e) { return false; }
  }

  /* ── 🦋 animales y permiso del teacher (nube) ── */
  var pedido = {}, sinLim = {};
  function SB() { try { return window.JUCUM_SB && window.JUCUM_SB.getClient(); } catch (e) { return null; } }
  function valor(r) { var v = r && r.data && r.data.value; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } } return v && typeof v === 'object' ? v : null; }
  function une(a, b) { var o = {}; [a, b].forEach(function (x) { Object.keys(x || {}).forEach(function (m) { o[m] = (o[m] || []).concat(x[m] || []); }); }); Object.keys(o).forEach(function (m) { o[m] = o[m].filter(function (d, i, l) { return l.indexOf(d) === i; }).sort(); }); return o; }
  function carga(student) {
    if (!student || pedido[student.id]) return; pedido[student.id] = 1; var sb = SB(); if (!sb) { pedido[student.id] = 0; return; }
    sb.from('app_settings').select('key,value').in('key', ['bosq_' + student.id, 'bosqlib_' + student.id]).then(function (r) {
      if (!r || r.error) { setTimeout(function () { pedido[student.id] = 0; }, 20000); return; }
      (r.data || []).forEach(function (x) { var v = valor({ data: x }); if (!v) return;
        if (x.key === 'bosqlib_' + student.id) sinLim[student.id] = !!v.lib;
        else { var all = lee(K); all[student.id] = esAud(student) ? v.a || {} : une(all[student.id], v.a); pon(K, all); } });
      pedido[student.id] = 2; try { window.dispatchEvent(new CustomEvent('jucum-bosque')); } catch (e) {}
    }, function () { setTimeout(function () { pedido[student.id] = 0; }, 20000); });
  }
  function ponSinLimite(id, si) { return SB().from('app_settings').upsert({ key: 'bosqlib_' + id, value: { lib: !!si } }, { onConflict: 'key' }).then(function (r) { if (r && r.error) throw r.error; sinLim[id] = !!si; }); }
  function leeSinLimite(id) { return SB().from('app_settings').select('value').eq('key', 'bosqlib_' + id).maybeSingle().then(function (r) { if (r && r.error) throw r.error; var v = valor(r); return !!(v && v.lib); }); }
  function animales(student, mod, completed) {
    var all = lee(K), mio = all[student.id] || {}, dias = (mio[mod.id] || []).slice(), n0 = dias.length, da = diaAct(student), mas = function (d) { if (d && dias.indexOf(d) < 0) dias.push(d); };
    (mod.activities || []).forEach(function (a) { if (!a.extra) return; var k = mod.id + ':' + a.id, e = completed[k]; if (e && e.date) mas(diaDe(e.date)); Object.keys(da).forEach(function (d) { if (da[d] && da[d][k] != null) mas(d); }); });
    if (dias.length > n0 && pedido[student.id] === 2) {
      dias.sort(); mio[mod.id] = dias; all[student.id] = mio; pon(K, all);
      try { SB().from('app_settings').upsert({ key: 'bosq_' + student.id, value: { a: mio } }, { onConflict: 'key' }).then(function () {}, function () {}); } catch (e) {}
    }
    return dias.length;
  }

  /* ── modelo completo del bosque de un alumno ── */
  function modelo(student) {
    if (!aplica(student)) return null;
    carga(student);
    var Dd = D(), prog = Dd.getStudentProgress ? Dd.getStudentProgress(student.id) : { completed: {} }, completed = prog.completed || {};
    var route = Dd.getModuleRoute ? Dd.getModuleRoute(student) : [], focus = Dd.getFocusModuleId ? Dd.getFocusModuleId(student) : null;
    var meta = 15; try { meta = (Dd.getGroupSettings(student.group) || {}).dailyTargetMin || 15; } catch (e) {}
    var min = prog.todayMinutes || 0, sol = reciente(student, completed, modsDe(student), esStory), h = hoy(), regadas = 0;
    var islas = route.map(function (x, i) {
      if (x.placeholder || x.state === 'lock') return { idx: i, mod: x.mod, bloqueada: true, proximamente: !!x.placeholder, parcelas: [], animales: 0 };
      var actual = x.mod.id === focus, P = temasDe(x.mod).map(function (t) { return estadoTema(student, x.mod, t, completed); });
      P.forEach(function (p) { if ((p.riego.ult === h && p.riego.n) || p.riego.fallo === h) regadas++; });
      var so = actual ? sol : reciente(student, completed, [x.mod], esStory), llena = P.length > 0 && P.every(function (p) { return p.flor; });
      return { idx: i, mod: x.mod, actual: actual, parcelas: P, llena: llena, sol: so, radiante: so && (actual ? min >= meta : reciente(student, completed, [x.mod], noStory)), animales: llena && !actual ? 99 : animales(student, x.mod, completed) };
    });
    /* AUDITOR-TODO-V1: el auditor ve todos los lugares florecidos, con sol y con sus animales. Solo es la vista */
    if (esTodo(student)) islas.forEach(function (x) { if (x.proximamente) return; x.parcelas = x.parcelas.map(function (p) { return Object.assign({}, p, { flor: true, vis: 7, arbolito: false, listo: false, porque: '', riegos: 3, heredado: true, faltaMs: 0, real: p }); }); x.llena = x.parcelas.length > 0; x.sol = x.radiante = true; x.animales = 99; });
    var sed = [];
    islas.slice().sort(function (a, b) { return (b.actual ? 1 : 0) - (a.actual ? 1 : 0) || a.idx - b.idx; }).forEach(function (x) { x.parcelas.forEach(function (p) { if (p.listo) sed.push({ isla: x, p: p, hoy: p.riego.fallo === h }); }); });
    var queda = Math.max(0, MAX_RIEGOS - regadas), regar = sed.filter(function (o) { return o.hoy || queda-- > 0; });
    var sem = semillasHoy(student, completed), lib = sinLimite(student);
    return { islas: islas, focus: focus, sol: sol, regar: regar, sed: sed, regadas: regadas, semillas: lib ? null : Math.max(0, SEMILLAS - sem), sembradas: sem, min: min, meta: meta };
  }

  /* ── lo que sigue (globito, Inicio y Mi práctica) ── */
  function siguientes(mo) {
    if (!mo) return [];
    var out = mo.regar.map(function (o) { return { tipo: 'regar', p: o.p, isla: o.isla }; });
    var isla = mo.islas.filter(function (x) { return x.actual; })[0];
    if (isla) isla.parcelas.forEach(function (p) { if (p.hechos > 0 && !p.flor && !p.arbolito) out.push({ tipo: 'seguir', p: p, isla: isla }); });
    return out;
  }

  /* ── aviso: una sola notificación por día, no una por planta ── */
  function avisar(student) {
    try {
      var mo = modelo(student), N = window.JUCUM_NOTIF; if (!mo || !mo.regar.length || !N || !N.pushNotif || !window.__JEC_DAYACT) return;
      var k = 'jucum_bosque_aviso_v2', m = lee(k); if (m[student.id] === hoy()) return;
      m[student.id] = hoy(); pon(k, m);
      var n = mo.regar.length;
      N.pushNotif(student.id, { type: 'bosque', title: n > 1 ? '💧 ' + n + ' plantas tienen sed' : '💧 Una planta tiene sed', body: n > 1 ? 'Riégalas en Mi bosque. Es un repaso corto.' : 'Riega «' + mo.regar[0].p.tema.nombre + '» en Mi bosque. Es un repaso corto.', link: 'bosque' });
    } catch (e) {}
  }

  window.JUCUM_BOSQUE = {
    DESDE: BOSQUE_DESDE, SEMILLAS: SEMILLAS, RIEGOS: RIEGOS, MAX_RIEGOS: MAX_RIEGOS, INTENTOS: INTENTOS, RETO_APRUEBA: RETO_APRUEBA,
    aplica: aplica, temasDe: temasDe, temaDeAct: temaDeAct, estadoTema: estadoTema, pendiente: pendiente, claveRiego: claveRiego,
    esperaManana: esperaManana, modelo: modelo, siguientes: siguientes, avisar: avisar, ponSinLimite: ponSinLimite, leeSinLimite: leeSinLimite,
  };
})();
