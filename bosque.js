/* 🌳 BOSQUE-V1 (16-dic-2026 · pedido de la usuaria, espejo «Mi bosque» v6) ═══════════════════════════════
 * Reemplaza el candado de 7 días de las prácticas «latentes» (PASO 5): ya NO se bloquea nada.
 * Pre-A1, A1 y A2 (17-dic: todos los niveles y módulos). Cada tema de gramática de un módulo (grupo «T# · …») es una PARCELA de su ecosistema:
 *   tierra seca → 📘 Resumen = semilla → ✏️ Fill in = brote → 🔍 Identification = plantón → 🔁 Transform = arbolito
 *   → 💧 RIEGO (2 noches después) = árbol florecido.
 * · Aprobar el Transform abre el tema siguiente como siempre (candado por nota normal) y cuenta como la práctica del día.
 * · El árbol FLORECE con el riego: el «reto del tema» (5 preguntas tipo examen, florece con 4/5 = 80 %) o rehacer el
 *   Transform completo. El riego se registra con jucum-connect en la clave  <módulo>:riego-<id Transform>  (reto) o
 *   <módulo>:riegoc-<id Transform>  (práctica completa): nunca pisa la nota del Transform.
 * · Hasta florecer, ese Transform NO cuenta para el % del módulo ni para el «apto» (data.js lo pregunta con
 *   JUCUM_BOSQUE.pendiente). Lo aprobado ANTES de BOSQUE_DESDE ya está florecido (nadie pierde lo que tenía).
 * · Agua: 1 💧 por cada story, reading, listening o Quizlet practicado en el día (daily_sessions, máx. 3 al día).
 *   Cada riego usa 1 💧. Se cuenta desde BOSQUE_DESDE y en la ventana de daily_sessions que carga data.js (6 semanas).
 * · «Necesita ser regada»: tema empezado y sin terminar, sin práctica en 3 días o más (solo aviso, no se pierde nada).
 * Todo se calcula con datos que la plataforma ya tiene (progress + daily_sessions): sin tablas nuevas ni SQL. */
(function () {
  'use strict';
  var BOSQUE_DESDE = '2026-12-17';        // antes de este día: no da agua y lo ya aprobado cuenta como florecido
  var NOCHES = 2, DIAS_SECA = 3, AGUA_DIA = 3, RETO_APRUEBA = 80, VENTANA = 41;
  var INPUT = { story: 1, reading: 1, listening: 1, quizlet: 1 };
  /* Módulos con «reto del tema» listo en GitHub (carpeta <nivel>/<m#>/reto/). Los demás riegan rehaciendo el Transform. */
  var RETOS = { 'PRE-A1/m1': 1, 'PRE-A1/m2': 1, 'PRE-A1/m3': 1, 'PRE-A1/m4': 1, 'PRE-A1/m5': 1, 'PRE-A1/m6': 1, 'PRE-A1/m7': 1,
    /* A12-PLAN-V1 (26-dic-2026): en A1/A2 solo los temas con reto listo; los demás riegan rehaciendo el Transform */
    'A1/m1': ["a1-adverbs-of-frequency-tr", "a1-negatives-and-questions-tr", "a1-routine-or-now-tr", "a1-have-to-tr", "a1-should-tr"],
    'A1/m2': ["a1-some-any-tr", "a1-how-much-how-many-tr"],
    'A1/m3': ["a1-there-is-are-places-tr", "a1-instructions-directions-tr"],
    'A1/m4': ["a1-wh-questions-past-tr"],
    'A1/m5': ["a1-going-to-tr", "a1-will-tr"],
    'A2/m1': ["a2-past-continuous-tr", "a2-past-simple-vs-continuous-tr", "a2-linking-a-story-tr"],
    'A2/m2': ["a2-quantifiers-tr"],
    'A2/m3': ["a2-zero-first-conditional-tr"],
    'A2/m4': ["a2-present-perfect-ever-never-tr", "a2-present-perfect-just-already-yet-tr", "a2-present-perfect-for-since-tr", "a2-present-perfect-vs-past-simple-tr"],
    'A2/m5': ["a2-present-simple-vs-continuous-tr", "a2-comparing-tr", "a2-too-enough-tr", "a2-relative-clauses-tr"] };
  var ECOS = [
    { k: 'selva', e: '🌴', n: 'Selva amazónica', g: 'f' },
    { k: 'sierra', e: '🏔️', n: 'Sierra andina', g: 'f' },
    { k: 'neblina', e: '☁️', n: 'Bosque de neblina', g: 'm' },
    { k: 'lomas', e: '🌊', n: 'Lomas y costa', g: 'fp' },
    { k: 'manglar', e: '🦀', n: 'Manglar', g: 'm' },
    { k: 'titicaca', e: '🦩', n: 'Lago Titicaca', g: 'm' },      // Pre-A1 tiene 7 módulos
    { k: 'seco', e: '🌵', n: 'Bosque seco', g: 'm' },
  ];

  function D() { return window.JUCUM_DATA || {}; }
  function corte(student) { return window.JUCUM_AUD && window.JUCUM_AUD.es(student) ? '2000-01-01' : BOSQUE_DESDE; }   // AUDITOR-DIAS-V1
  function J() { return window.JUCUM_DAY; }
  function hoy() { return J().today(); }
  function diaDe(x) { return x ? J().of(x) : ''; }
  function msMedianoche(d) { return Date.parse(d + 'T05:00:00Z'); }   // 00:00 de Lima de ese día
  function diasEntre(a, b) { return Math.round((msMedianoche(b) - msMedianoche(a)) / 86400000); }
  function aplica(student) { return !!student && (student.level === 'pre-a1' || student.level === 'a1' || student.level === 'a2'); }
  function pctDe(e) { var p = D().scorePct ? D().scorePct(e && e.score) : null; return p == null ? null : p; }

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
      return { group: g, num: m ? +m[1] : 0, nombre: g.replace(/^\s*[TG]\d+\s*·\s*/i, ''), pasos: pasos, tr: tr };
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
  function retoUrl(t) {
    var u = t && t.tr && t.tr.url ? String(t.tr.url) : '';
    var m = u.match(/^(https?:\/\/[^?#]+?\/(Pre-a1|A1|A2)\/(m\d+))\//i);
    if (!m) return null;
    var k = m[2].toUpperCase() + '/' + m[3].toLowerCase();
    var r = RETOS[k];
    if (!r) return null;
    if (r !== 1 && r.indexOf && r.indexOf(t.tr.id) < 0) return null;   // A12-PLAN-V1: lista de temas con reto en ese módulo
    return m[1] + '/reto/index.html?t=' + encodeURIComponent(t.tr.id);
  }

  /* ── estado de un tema para un alumno ── */
  function aprobado(e, a, student) {
    if (!e) return false;
    if (a.type === 'summary' || a.type === 'quizlet') return true;
    return D().entryPassed ? D().entryPassed(e, student.level, student.group) : true;
  }
  function riegoDe(mod, t, completed, student) {
    var r = completed[mod.id + ':riego-' + t.tr.id], c = completed[mod.id + ':riegoc-' + t.tr.id];
    var okR = r && (pctDe(r) == null || pctDe(r) >= RETO_APRUEBA);
    var okC = c && aprobado(c, t.tr, student);
    var ok = okR ? r : okC ? c : null;
    return { ok: !!ok, entry: ok, intento: r || c || null };
  }
  function estadoTema(student, mod, t, completed, diaAct) {
    completed = completed || {};
    var n = t.pasos.length, s = 0;
    for (var i = 0; i < n; i++) { var a = t.pasos[i]; if (aprobado(completed[mod.id + ':' + a.id], a, student)) s++; else break; }
    var trE = completed[mod.id + ':' + t.tr.id];
    var trOk = s === n;
    var rg = riegoDe(mod, t, completed, student);
    var viejo = trOk && trE && trE.date && diaDe(trE.date) < corte(student);
    var flor = trOk && (rg.ok || !!viejo);
    var listoDia = null, faltaMs = 0, listo = false;
    if (trOk && !flor) {
      listoDia = J().add(diaDe(trE && trE.date) || hoy(), NOCHES);
      faltaMs = Math.max(0, msMedianoche(listoDia) - Date.now());
      listo = faltaMs <= 0;
    }
    /* último día con práctica en el tema (nota o tiempo) */
    var ult = '';
    t.pasos.forEach(function (a) {
      var e = completed[mod.id + ':' + a.id]; var d = e && e.date ? diaDe(e.date) : '';
      if (d > ult) ult = d;
    });
    if (diaAct) Object.keys(diaAct).forEach(function (d) {
      var row = diaAct[d] || {};
      t.pasos.forEach(function (a) { if (row[mod.id + ':' + a.id] != null && d > ult) ult = d; });
    });
    var empezado = s > 0 || !!ult;
    var seca = !flor && !trOk && empezado && !!ult && diasEntre(ult, hoy()) >= DIAS_SECA;
    var etapa = flor ? 5 : trOk ? 4 : n >= 4 ? s : (s === 0 ? 0 : Math.max(1, Math.ceil(s / n * 3)));
    return {
      tema: t, pasos: n, hechos: s, siguiente: trOk ? null : t.pasos[s], etapa: etapa, flor: flor, arbolito: trOk && !flor,
      listo: listo, listoDia: listoDia, faltaMs: faltaMs, seca: seca, ultimo: ult, diasSin: ult ? diasEntre(ult, hoy()) : null,
      riego: rg, retoUrl: retoUrl(t), heredado: !!viejo && !rg.ok,
    };
  }

  /* ── ¿Este Transform está esperando su riego? (data.js: no cuenta para % ni apto hasta florecer) ── */
  function pendiente(student, mod, a, completed) {
    try {
      if (!aplica(student) || !a || a.type !== 'grammar' || !a.group) return false;
      var t = temaDeAct(mod, a);
      if (!t || t.tr.id !== a.id) return false;
      var e = (completed || {})[mod.id + ':' + a.id];
      if (!e || !aprobado(e, a, student)) return false;
      if (e.date && diaDe(e.date) < corte(student)) return false;
      return !riegoDe(mod, t, completed || {}, student).ok;
    } catch (x) { return false; }
  }

  /* ── agua 💧 ── */
  function tipoDe(key) {
    var p = key.indexOf(':'); if (p < 0) return null;
    var modId = key.slice(0, p), actId = key.slice(p + 1);
    var cat = D().MODULE_CATALOG || {};
    for (var lv in cat) { var mods = cat[lv] || []; for (var i = 0; i < mods.length; i++) if (mods[i].id === modId) {
      var acts = mods[i].activities || []; for (var j = 0; j < acts.length; j++) if (acts[j].id === actId) return acts[j].type; } }
    return null;
  }
  function agua(student, completed) {
    var desde = J().add(hoy(), -VENTANA); if (desde < corte(student)) desde = corte(student);
    var porDia = {};
    var nube = (window.__JEC_DAYACT || {})[student.id] || {};
    var put = function (d, k) { if (!d || d < desde) return; if (!INPUT[tipoDe(k)]) return; (porDia[d] = porDia[d] || {})[k] = 1; };
    Object.keys(nube).forEach(function (d) { Object.keys(nube[d] || {}).forEach(function (k) { put(d, k); }); });
    Object.keys(completed || {}).forEach(function (k) { var e = completed[k]; if (e && e.date) put(diaDe(e.date), k); });
    var ganada = 0, hoyN = 0;
    Object.keys(porDia).forEach(function (d) { var c = Math.min(AGUA_DIA, Object.keys(porDia[d]).length); ganada += c; if (d === hoy()) hoyN = c; });
    var usada = 0;
    Object.keys(completed || {}).forEach(function (k) {
      if (!/:riegoc?-/.test(k)) return;
      var e = completed[k]; var d = e && e.date ? diaDe(e.date) : '';
      if (d && d >= desde) usada++;
    });
    return { agua: Math.max(0, ganada - usada), hoy: hoyN, tope: AGUA_DIA, hechasHoy: porDia[hoy()] || {}, cargada: !!window.__JEC_DAYACT };
  }

  /* ── modelo completo del bosque de un alumno ── */
  function modelo(student) {
    if (!aplica(student)) return null;
    var Dd = D();
    var prog = Dd.getStudentProgress ? Dd.getStudentProgress(student.id) : { completed: {} };
    var completed = prog.completed || {};
    var route = Dd.getModuleRoute ? Dd.getModuleRoute(student) : [];
    var focus = Dd.getFocusModuleId ? Dd.getFocusModuleId(student) : null;
    var diaAct = (window.__JEC_DAYACT || {})[student.id] || null;
    var islas = route.map(function (x, i) {
      var eco = ECOS[i % ECOS.length];
      if (x.placeholder) return { idx: i, eco: eco, mod: x.mod, bloqueada: true, proximamente: true, parcelas: [] };
      var bloqueada = x.state === 'lock';
      var parcelas = temasDe(x.mod).map(function (t) { return estadoTema(student, x.mod, t, completed, diaAct); });
      var input = (x.mod.activities || []).filter(function (a) { return INPUT[a.type]; });
      return { idx: i, eco: eco, mod: x.mod, bloqueada: bloqueada, actual: x.mod.id === focus, parcelas: parcelas, input: input };
    });
    var a = agua(student, completed);
    return { islas: islas, focus: focus, agua: a.agua, aguaHoy: a.hoy, aguaTope: a.tope, hechasHoy: a.hechasHoy, cargada: a.cargada };
  }

  /* ── lo que sigue (en el módulo actual) ── */
  function siguientes(mo) {
    if (!mo) return [];
    var isla = mo.islas.filter(function (x) { return x.actual; })[0];
    if (!isla || isla.bloqueada) return [];
    var out = [];
    isla.parcelas.forEach(function (p) {
      if (p.flor) return;
      if (p.arbolito && p.listo) out.push({ pr: mo.agua > 0 ? 0 : 1, tipo: mo.agua > 0 ? 'regar' : 'agua', p: p });
      else if (p.seca) out.push({ pr: 2, tipo: 'seca', p: p });
      else if (p.hechos > 0 && !p.arbolito) out.push({ pr: 3, tipo: 'seguir', p: p });
      else if (p.arbolito) out.push({ pr: 4, tipo: 'espera', p: p });
    });
    var nueva = isla.parcelas.filter(function (p) { return p.hechos === 0 && !p.flor; })[0];
    if (nueva && !out.some(function (o) { return o.p === nueva; })) out.push({ pr: 5, tipo: 'empezar', p: nueva });
    out.sort(function (a, b) { return a.pr - b.pr || a.p.tema.num - b.p.tema.num; });
    return out.map(function (o) { o.isla = isla; return o; });
  }

  /* ── aviso: «¡Tu planta ya se puede regar!» (una vez por tema; queda en la campanita hasta leerla) ── */
  function avisar(student) {
    try {
      var mo = modelo(student); if (!mo) return;
      var N = window.JUCUM_NOTIF; if (!N || !N.pushNotif) return;
      var k = 'jucum_bosque_aviso_v1', m = {};
      try { m = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) {}
      var mine = m[student.id] = m[student.id] || {};
      var ya = (N.getNotifs ? N.getNotifs(student.id) : []).map(function (n) { return n.body || ''; });
      mo.islas.forEach(function (isla) {
        if (!isla.actual) return;
        isla.parcelas.forEach(function (p) {
          if (!(p.arbolito && p.listo)) return;
          var id = isla.mod.id + ':' + p.tema.tr.id;
          if (mine[id]) return;
          var body = 'Riega «' + p.tema.nombre + '» y haz que florezca 🌸';
          mine[id] = hoy();
          if (ya.indexOf(body) >= 0) return;
          N.pushNotif(student.id, { type: 'bosque', title: '💧 ¡Tu planta ya se puede regar!', body: body, link: 'bosque' });
        });
      });
      localStorage.setItem(k, JSON.stringify(m));
    } catch (e) {}
  }

  window.JUCUM_BOSQUE = {
    DESDE: BOSQUE_DESDE, NOCHES: NOCHES, DIAS_SECA: DIAS_SECA, AGUA_DIA: AGUA_DIA, RETO_APRUEBA: RETO_APRUEBA, ECOS: ECOS,
    aplica: aplica, temasDe: temasDe, temaDeAct: temaDeAct, estadoTema: estadoTema, pendiente: pendiente,
    agua: agua, modelo: modelo, siguientes: siguientes, avisar: avisar, retoUrl: retoUrl,
  };
})();
