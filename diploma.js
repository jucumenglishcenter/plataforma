/* 🎓 diploma.js · DIPLOMA-V1 (03-dic-2026 · aprobado por la usuaria en «Vista previa · Diploma Pre-A1»)
 * Diploma automático para los alumnos que APRUEBAN el nivel, visible en los GRUPOS FINALIZADOS.
 *
 * Reglas aprobadas (no cambiar sin pedido de la usuaria):
 *  - Solo Pre-A1 por ahora (NIVELES). A1/A2 se agregan después en NIVELES, sin tocar nada más.
 *  - EL EXAMEN FINAL DECIDE (DIPLOMA-DECIDE-EL-FINAL-V1): promedio del final ≥ nota mínima del grupo (75 en Pre-A1) =
 *    aprobó y recibe diploma; menos = no aprobó, ve «Tu diploma te espera». Lo marcado al cerrar el grupo no cuenta.
 *  - Muestra la nota final. Si aprobó en la recuperación: nota y fecha de la recuperación.
 *  - Firmas escaneadas + nombre de Adelaida Pacheco y Joseph Miller (app_settings 'diploma_firmas', script 41:
 *    las imágenes NO van en el repo público). Sin esa fila, salen los nombres sin firma.
 *  - El nombre se toma SIEMPRE de la ficha del alumno: si se corrige ahí, el diploma se rehace solo.
 *
 * Independiente de la reorganización de temas: NO usa el catálogo de módulos, ni posiciones, ni números de módulo.
 * El examen final se busca por NIVEL (examen suelto del nivel o con «final» en su nombre/enlace) y la nota se calcula
 * con las funciones oficiales de exam-flow.js (notaOficialPartes / notaExamen) y la regla de 🎓 Exámenes → Resultados
 * (la nota a mano del teacher manda siempre) · DIPLOMA-NOTA-RESULTADOS-V1.
 * DIPLOMA-CONGELADO-V1: al emitirse, el diploma se guarda en la tabla `diplomas` (script 41: solo leer e insertar,
 * nunca editar ni borrar). Desde ahí su nota, fecha y código ya no cambian, aunque cambien exámenes, módulos o temas.
 */
(function () {
  'use strict';
  var NIVELES = {
    'pre-a1': { code: 'Pre-A1', sello: 'Pre-A1', texto: 'el nivel <b>Pre-A1</b> de inglés', corto: 'Nivel Pre-A1' },
  };
  var FIRMAS_DEF = [{ nombre: 'Adelaida Pacheco', cargo: 'Administradora', img: '' }, { nombre: 'Joseph Miller', cargo: 'Administrador', img: '' }];
  var CIUDAD = 'Tingo María';
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  function D() { return window.JUCUM_DATA || {}; }
  function F() { return window.JUCUM_EXAMFLOW || {}; }
  function X() { return window.JUCUM_EXAMS || {}; }
  function G() { return window.JUCUM_GRAD || {}; }
  function DAY() { return window.JUCUM_DAY; }
  function SB() { try { return window.JUCUM_SB && window.JUCUM_SB.getClient ? window.JUCUM_SB.getClient() : null; } catch (e) { return null; } }
  function grp(id) { return (D().GROUPS || []).find(function (g) { return g.id === id; }) || null; }
  function stu(id) { return (D().STUDENTS || []).find(function (s) { return s.id === id; }) || null; }
  function hoy() { return DAY() ? DAY().today() : ''; }
  function dia(x) { return DAY() ? DAY().of(x) : ''; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fechaLarga(iso) { var p = String(iso || '').split('-'); if (p.length < 3) return ''; return Number(p[2]) + ' de ' + MESES[Number(p[1]) - 1] + ' de ' + p[0]; }
  function fechaCorta(iso) { var p = String(iso || '').split('-'); if (p.length < 3) return ''; return Number(p[2]) + ' ' + MESES[Number(p[1]) - 1].slice(0, 3) + ' ' + p[0]; }
  function nivelOn(level) { return !!NIVELES[level]; }
  function codigo(sid, level, fecha) {
    var h = 7; String(sid + '|' + level).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 2176782336; });
    return 'JEC-' + String(NIVELES[level] ? NIVELES[level].code : level).replace(/[^A-Za-z0-9]/g, '').toUpperCase() + '-' + String(fecha || hoy()).split('-')[0] + '-' + ('000000' + h.toString(36).toUpperCase()).slice(-6);
  }
  function idDe(sid, level) { return 'dip-' + sid + '-' + level; }
  function faltaTabla(e) { return /diplomas|relation|schema cache|does not exist/i.test(String((e && e.message) || e || '')); }

  /* ── Examen final del nivel: por NIVEL, nunca por módulo ni posición ── */
  function examenFinal(level) {
    var xs = []; try { xs = (X().getExams ? X().getExams() : []).filter(function (e) { return e && e.level === level && !/^ex-m1forms-/.test(e.id); }); } catch (e) { xs = []; }
    if (!xs.length) return null;
    var esFinal = function (e) { return /final/i.test(String(e.title || '')) || (e.parts || []).some(function (p) { return /examen-final|examen-dia\d/i.test(String((p && p.url) || '')); }); };
    var sueltos = []; try { sueltos = F().standaloneExams ? F().standaloneExams(level) : []; } catch (e) { sueltos = []; }
    var cand = xs.filter(esFinal);
    if (!cand.length) cand = xs.filter(function (e) { return sueltos.some(function (s) { return s.id === e.id; }); });
    if (!cand.length) return null;
    cand.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    return cand[0];
  }

  /* ── Nota oficial del final = la de 🎓 Exámenes → Resultados (a mano > automática) ── */
  function notaFinal(student, groupId, rows) {
    var f = F(), x = X(), d = D();
    var exam = examenFinal(student.level);
    var min = f.minGradeFor ? f.minGradeFor(groupId) : 75;
    if (!exam) return { min: min, sinExamen: true };
    var mod = { id: 'exam:' + exam.id, name: exam.title, emoji: '🎓', activities: [] };
    var ret = null; try { ret = f.getRet ? (f.getRet(groupId, mod.id) || (exam.moduleIds || []).map(function (m) { return f.getRet(groupId, m); }).filter(Boolean)[0] || null) : null; } catch (e) { ret = null; }
    var desde = null; try { desde = f.desdePara ? f.desdePara(exam, groupId, student.id) : (f.examDesde ? f.examDesde(exam) : null); } catch (e) { desde = null; }
    var slugs = (exam.parts || []).map(function (p) { return ((String((p && p.url) || '').match(/\/(m\d+)\/examen/) || [])[1]); }).filter(Boolean);
    var despues = function (t) { return f.despuesDe ? f.despuesDe(t, desde) : (!desde || dia(t) >= desde); };
    var att = null;
    var rs = (rows || []).filter(function (r) { return (r.module_id === 'exam-' + exam.id || slugs.some(function (sl) { return r.activity_id === 'examen-' + sl; })) && despues(r.created_at); });
    var of = null;
    if (rs.length && f.notaOficialPartes) of = f.notaOficialPartes(rs.map(function (r) { return { score: r.score, date: r.created_at, part: f.canonPart ? f.canonPart(exam, r.activity_id) : r.activity_id }; }), ret, desde);
    if (!of) {
      try {
        var comp = ((d.getStudentProgress && d.getStudentProgress(student.id)) || {}).completed || {};
        var rws = Object.keys(comp).filter(function (k) { return k.indexOf('exam-' + exam.id + ':') === 0; }).map(function (k) { var c = comp[k] || {}; var raw = k.split(':').slice(1).join(':'); return { score: c.score, date: c.date, part: f.canonPart ? f.canonPart(exam, raw) : raw }; }).filter(function (r) { return typeof r.score === 'number'; });
        if (rws.length && f.notaOficialPartes) of = f.notaOficialPartes(rws, ret, desde);
      } catch (e) { of = null; }
    }
    if (of) {
      att = { score: of.score, date: dia(of.date), recu: !!of.isRecovery, parcial: false };
      if (f.notaExamen) { var adj = f.notaExamen(exam, of); if (adj && adj.parcial) { att.score = adj.score; att.parcial = true; att.falta = adj.falta; } }
    }
    var man = null;
    try {
      var w = x.windowForExamGroup ? x.windowForExamGroup(exam.id, groupId) : null; var r0 = w && w.results ? w.results[student.id] : null;
      if (r0) man = { grade: typeof r0.grade === 'number' ? r0.grade : null, passed: r0.passed, date: dia(r0.gradedAt) };
      var fr = f.freshFor ? f.freshFor(exam, groupId, student.id) : null;
      if (man && fr && f.despuesDe && !f.despuesDe(r0.gradedAt, fr)) man = null;
    } catch (e) { man = null; }
    /* DIPLOMA-NOTA-RESULTADOS-V1 (03-dic, pedido de la usuaria): la MISMA nota que 🎓 Exámenes → Resultados:
     * si el teacher puso nota a mano, esa manda SIEMPRE; si no, la del examen automático. */
    var out = { min: min, examId: exam.id, examTitle: exam.title };
    if (man && man.grade != null) { out.nota = man.grade; out.fecha = man.date || (att && att.date) || ''; out.recu = false; out.porTeacher = true; }
    else if (att) { out.nota = att.score; out.fecha = att.date; out.recu = att.recu; out.parcial = att.parcial; out.falta = att.falta; }
    else if (man && man.passed === false) { out.reproboAMano = true; }
    return out;
  }

  /* ── Nube ── */
  var cacheRows = {}, cacheFirmas = null;
  async function intentos(sid) {
    var sb = SB(); if (!sb) return [];
    if (cacheRows[sid]) return cacheRows[sid];
    try {
      var r = await Promise.race([
        sb.from('diagnostic_attempts').select('score,correct,total,created_at,activity_id,module_id,attempt_no').eq('user_id', sid).order('created_at', { ascending: true }).limit(1000),
        new Promise(function (ok) { setTimeout(function () { ok({ timeout: true }); }, 12000); })]);
      if (r && !r.error && !r.timeout && Array.isArray(r.data)) { cacheRows[sid] = r.data; return r.data; }
    } catch (e) {}
    return [];
  }
  var ventanasOk = {};
  async function ventanas(groupId) {
    var sb = SB(); if (!sb || !groupId || ventanasOk[groupId]) return;
    try { var w = await sb.from('exam_windows').select('*').eq('group_id', groupId); if (!w.error && Array.isArray(w.data) && X().mergeCloudWindows) { X().mergeCloudWindows(w.data); ventanasOk[groupId] = 1; } } catch (e) {}
  }
  async function leer(sid, level) {
    var sb = SB(); if (!sb) return { row: null, tabla: false };
    try { var r = await sb.from('diplomas').select('*').eq('id', idDe(sid, level)).maybeSingle(); if (r.error) return { row: null, tabla: !faltaTabla(r.error) }; return { row: r.data || null, tabla: true }; }
    catch (e) { return { row: null, tabla: false }; }
  }
  async function leerGrupo(groupId) {
    var sb = SB(); if (!sb) return [];
    try { var r = await sb.from('diplomas').select('*').eq('group_id', groupId); return (!r.error && Array.isArray(r.data)) ? r.data : []; } catch (e) { return []; }
  }
  async function guardar(row) {   /* DIPLOMA-CONGELADO-V1: solo inserta; si ya existe, vale el que está */
    var sb = SB(); if (!sb) return Object.assign({ _sinGuardar: true }, row);
    try {
      var r = await sb.from('diplomas').insert(row).select('*').maybeSingle();
      if (!r.error) return r.data || row;
      var ya = await leer(row.student_id, row.level); if (ya.row) return ya.row;
      try { console.warn('diploma: no se pudo guardar', r.error && r.error.message); } catch (e) {}
    } catch (e) {}
    return Object.assign({ _sinGuardar: true }, row);
  }
  async function firmas() {
    if (cacheFirmas) return cacheFirmas;
    var sb = SB(), out = FIRMAS_DEF;
    if (sb) { try { var r = await sb.from('app_settings').select('value').eq('key', 'diploma_firmas').maybeSingle(); var v = r && r.data && r.data.value; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (x) { v = null; } } if (v && Array.isArray(v.firmas) && v.firmas.length) out = v.firmas.slice(0, 2); } catch (e) {} }
    cacheFirmas = out; return out;
  }

  /* ── Estado del alumno ──
   * opts.groupId = grupo donde cerró (por defecto su grupo real) · opts.aprobado = true al emitir desde «Finalizar grupo».
   * kind: 'ok' (diploma) · 'reprobo' · 'bajo' (marcado aprobado, nota < mínima) · 'pendiente' (sin nota del final)
   *       · 'activo' (grupo sin cerrar o sigue en recuperación) · 'nivel' (nivel sin diploma todavía) */
  async function estado(student, opts) {
    opts = opts || {};
    if (!student) return { kind: 'nivel' };
    var level = opts.level || student.level;   /* al pasar a otro grupo, finishGroup ya le cambió el nivel: vale el del grupo que cerró */
    var groupId = opts.groupId || (G().homeGroup ? G().homeGroup(student) : (student.closedGroup || student.group));
    var group = grp(groupId);
    var hecho = await leer(student.id, level);
    var row = hecho.row;
    if (!nivelOn(level) && !row) return { kind: 'nivel' };
    /* DIPLOMA-DECIDE-EL-FINAL-V1 (03-dic, pedido de la usuaria): el PROMEDIO DEL EXAMEN FINAL decide quién aprobó y
     * quién no. Lo que se marcó al finalizar el grupo («Aprobó»/«Reprobó») ya no cuenta para esto; solo «Sigue activo»
     * (recuperación pendiente) deja el diploma en espera hasta que egrese. */
    if (!opts.aprobado) {
      if (!group || !(G().isFinished && G().isFinished(group))) return { kind: row ? 'ok' : 'activo', dip: row ? armar(row, student) : null };
      if ((G().keepList ? G().keepList(group) : []).indexOf(student.id) >= 0) return { kind: 'activo' };
    }
    if (row) return { kind: 'ok', dip: armar(row, student) };
    await ventanas(groupId);
    var n = notaFinal(Object.assign({}, student, { level: level }), groupId, await intentos(student.id));
    if (n.reproboAMano) return { kind: 'reprobo', nota: n };
    if (n.nota == null || n.parcial) return { kind: 'pendiente', nota: n };
    if (n.nota < n.min) return { kind: 'reprobo', nota: n };
    var nuevo = {
      id: idDe(student.id, level), student_id: student.id, student_name: student.fullName || '', level: level,
      group_id: groupId || null, group_name: group ? group.name : '', exam_id: n.examId || null,
      score: n.nota, passed_on: n.fecha || hoy(), recovery: !!n.recu, code: codigo(student.id, level, n.fecha || hoy()),
      issued_by: opts.por || 'plataforma',
    };
    var saved = hecho.tabla ? await guardar(nuevo) : Object.assign({ _sinGuardar: true }, nuevo);
    return { kind: 'ok', dip: armar(saved, student), nuevo: !saved._sinGuardar };
  }
  function armar(row, student) {
    var s = student || stu(row.student_id);
    return { id: row.id, sid: row.student_id, nombre: (s && s.fullName) || row.student_name || '', level: row.level, nota: row.score,
      fecha: row.passed_on, recu: !!row.recovery, code: row.code, grupo: row.group_name || '', sinGuardar: !!row._sinGuardar };
  }
  /* Al finalizar un grupo (FinishGroupModal): congela el diploma de cada aprobado, incluidos los que pasan a otro grupo */
  async function emitirGrupo(groupId, ids) {
    var out = [];
    for (var i = 0; i < (ids || []).length; i++) {
      var s = stu(ids[i]); var lv = (grp(groupId) || {}).level || (s && s.level); if (!s || !nivelOn(lv)) continue;
      try { out.push(await estado(s, { groupId: groupId, level: lv, aprobado: true, por: 'teacher' })); } catch (e) {}
    }
    return out;
  }

  /* ── El diploma (A4 horizontal, 1123×794 px = 297×210 mm) ── */
  (function css() {
    if (document.getElementById('jdip-css')) return;
    try {
      var l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&display=swap';
      document.head.appendChild(l);
    } catch (e) {}
    var el = document.createElement('style'); el.id = 'jdip-css';
    el.textContent = [
      '.jdip{width:1123px;height:794px;background:#FFFDF7;position:relative;color:#0D1B5A;font-family:Nunito,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}',
      '.jdip *{box-sizing:border-box}',
      '.jdip .b1{position:absolute;inset:22px;border:3px solid #0D1B5A}.jdip .b2{position:absolute;inset:32px;border:1.5px solid #C9A227}',
      '.jdip .in{position:absolute;inset:32px;display:flex;flex-direction:column;align-items:center;padding:30px 80px 38px;text-align:center}',
      '.jdip .logo{height:112px;max-width:300px;object-fit:contain}',
      '.jdip .inst{font-size:13px;font-weight:900;letter-spacing:.32em;text-transform:uppercase;color:#5A6B86;margin-top:10px}',
      '.jdip .ttl{font-family:"Cormorant Garamond",Georgia,serif;font-weight:700;font-size:60px;line-height:1;margin-top:12px;letter-spacing:.02em}',
      '.jdip .sub{font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:500;font-size:24px;color:#4A5468;margin-top:16px}',
      '.jdip .name{font-family:"Cormorant Garamond",Georgia,serif;font-weight:700;color:#0D1B5A;white-space:nowrap;line-height:1.1;margin-top:12px;padding:0 10px 6px;border-bottom:1.5px solid #C9A227;max-width:820px;font-size:70px}',
      '.jdip .why{font-size:18px;color:#33415C;line-height:1.55;margin-top:20px;max-width:760px}.jdip .why b{color:#0D1B5A}',
      '.jdip .foot{margin-top:auto;width:100%;display:grid;grid-template-columns:1fr 150px 1fr;align-items:end;gap:30px}',
      '.jdip .sigw{display:flex;flex-direction:column;align-items:center}',
      '.jdip .sigimg{display:block;height:100px;max-width:320px;object-fit:contain;margin-bottom:-16px;position:relative}',
      '.jdip .sig{width:100%;border-top:1.5px solid #0D1B5A;padding-top:8px;font-size:14px;font-weight:800;color:#33415C}',
      '.jdip .sig small{display:block;font-weight:700;color:#6B7A93;font-size:12.5px}',
      '.jdip .seal{width:130px;height:130px;border-radius:50%;margin:0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#FFF0B8,#E0AE1E 60%,#B8860B);border:4px solid #A67C00;box-shadow:0 0 0 6px #FFFDF7,0 0 0 8px #C9A227;color:#5C4300;font-family:Fredoka,sans-serif}',
      '.jdip .seal b{font-size:26px;font-weight:700;line-height:1}.jdip .seal span{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}',
      '.jdip .code{position:absolute;bottom:42px;left:0;right:0;text-align:center;font-size:11.5px;font-weight:700;color:#8A94A6;letter-spacing:.04em}',
      '.jdip-scale{position:relative;overflow:hidden}.jdip-scale>.jdip{position:absolute;left:0;top:0;transform-origin:top left}',
      '#jdip-print{display:none}',
      '@media print{@page{size:A4 landscape;margin:0}',
      'html.jdip-printing,html.jdip-printing body{background:#fff!important;margin:0!important;padding:0!important}',
      'html.jdip-printing body>*:not(#jdip-print){display:none!important}',
      'html.jdip-printing #jdip-print{display:block!important}',
      '#jdip-print .jdip-page{width:297mm;height:210mm;overflow:hidden;page-break-after:always;break-after:page}',
      '#jdip-print .jdip-page:last-child{page-break-after:auto;break-after:auto}',
      '#jdip-print .jdip{transform:scale(var(--k,1));transform-origin:top left}}',
    ].join('\n');
    document.head.appendChild(el);
  })();

  function html(dip, fs) {
    var N = NIVELES[dip.level] || { code: dip.level, sello: dip.level, texto: 'el nivel <b>' + esc(dip.level) + '</b> de inglés' };
    var como = dip.recu ? 'aprobando el examen de recuperación con una nota de <b>' + esc(dip.nota) + '/100</b>' : 'aprobando el examen final con una nota de <b>' + esc(dip.nota) + '/100</b>';
    var sig = function (f) { f = f || {}; return '<div class="sigw">' + (f.img ? '<img class="sigimg" src="' + esc(f.img) + '" alt="Firma de ' + esc(f.nombre) + '">' : '<div style="height:84px"></div>') + '<div class="sig">' + esc(f.nombre) + '<small>' + esc(f.cargo || '') + ' · JUCUM English Center</small></div></div>'; };
    fs = fs || FIRMAS_DEF;
    return '<div class="jdip"><div class="b1"></div><div class="b2"></div><div class="in">'
      + '<img class="logo" src="' + esc(window.JUCUM_LOGO || 'logo-jucum.png') + '" alt="JUCUM English Center"><div class="inst">JUCUM English Center</div>'
      + '<div class="ttl">Diploma</div><div class="sub">otorgado a</div>'
      + '<div class="name" data-fit>' + esc(dip.nombre) + '</div>'
      + '<div class="why">por haber completado con éxito ' + N.texto + ', ' + como + '.<br>' + esc(CIUDAD) + ', ' + esc(fechaLarga(dip.fecha)) + '.</div>'
      + '<div class="foot">' + sig(fs[0]) + '<div class="seal"><b>' + esc(N.sello) + '</b><span>Aprobado</span></div>' + sig(fs[1]) + '</div>'
      + '</div><div class="code">Código de verificación: ' + esc(dip.code) + '</div></div>';
  }
  function ajustar(root) {
    (root.querySelectorAll ? root.querySelectorAll('[data-fit]') : []).forEach(function (el) { var f = 70; el.style.fontSize = f + 'px'; while (el.scrollWidth > 820 && f > 30) { f -= 2; el.style.fontSize = f + 'px'; } });
  }
  /* Pinta el diploma a un ancho dado (miniatura o vista grande) */
  function montar(host, dip, width, fs) {
    host.className = 'jdip-scale'; host.innerHTML = html(dip, fs);
    var d = host.firstElementChild, k = width / 1123;
    host.style.width = width + 'px'; host.style.height = Math.round(794 * k) + 'px';
    ajustar(host); d.style.transform = 'scale(' + k + ')';
  }
  /* Imprimir / Guardar como PDF: una hoja A4 horizontal por diploma */
  async function imprimir(dips) {
    dips = (dips || []).filter(Boolean); if (!dips.length) return;
    var fs = await firmas();
    var p = document.getElementById('jdip-print'); if (!p) { p = document.createElement('div'); p.id = 'jdip-print'; document.body.appendChild(p); }
    p.innerHTML = dips.map(function (d) { return '<div class="jdip-page">' + html(d, fs) + '</div>'; }).join('');
    p.style.cssText = 'display:block;position:absolute;left:-99999px;top:0';
    ajustar(p);
    p.querySelectorAll('.jdip').forEach(function (el) { el.style.setProperty('--k', String((297 / 25.4 * 96) / 1123)); });
    p.style.cssText = '';
    var root = document.documentElement;
    var fin = function () { root.classList.remove('jdip-printing'); window.removeEventListener('afterprint', fin); };
    root.classList.add('jdip-printing'); window.addEventListener('afterprint', fin);
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}
    setTimeout(function () { try { window.print(); } catch (e) {} setTimeout(fin, 1500); }, 60);
  }

  /* ── Pantallas (React sin JSX: este archivo no pasa por app-build.js) ── */
  var h = function () { return React.createElement.apply(React, arguments); };
  var GOLD = { bg: '#FFF8E1', bd: '#E3C466', ink: '#7A5A00', deep: '#5C4300' };
  var FT = "'Fredoka',sans-serif";
  var btnS = { minHeight: 36, borderRadius: 10, border: '1.5px solid #C9D3E3', background: '#fff', color: '#1F3A8A', fontFamily: 'inherit', fontWeight: 800, fontSize: 13, padding: '0 12px', cursor: 'pointer' };
  var card = { background: '#fff', border: '1px solid #E8E5DC', borderRadius: 16, padding: 16, boxShadow: '0 1px 2px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.07)' };
  var btn = function (gold) { return { minHeight: 46, borderRadius: 23, border: gold ? 0 : '1.5px solid #C9D3E3', background: gold ? 'linear-gradient(135deg,#E0AE1E,#B8860B)' : '#fff', color: gold ? '#fff' : '#1F3A8A', fontFamily: 'inherit', fontWeight: 800, fontSize: 14, cursor: 'pointer', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }; };

  function useFirmas() {
    var s = React.useState(cacheFirmas); var v = s[0], set = s[1];
    React.useEffect(function () { var vivo = true; firmas().then(function (f) { if (vivo) set(f); }); return function () { vivo = false; }; }, []);
    return v || FIRMAS_DEF;
  }
  function Miniatura(props) {
    var ref = React.useRef(null), fs = useFirmas();
    React.useLayoutEffect(function () { if (ref.current) montar(ref.current, props.dip, props.width, fs); });
    return h('div', { ref: ref, onClick: props.onClick, style: { cursor: props.onClick ? 'pointer' : 'default', borderRadius: 8, border: '1px solid #E1E7F0', background: '#fff' } });
  }
  function Visor(props) {
    var w = Math.max(260, Math.min(1000, (window.innerWidth || 800) - 48));
    var dips = props.dips || [];
    return h('div', { onClick: props.onClose, style: { position: 'fixed', inset: 0, background: 'rgba(13,27,90,.55)', zIndex: 1300, overflowY: 'auto', padding: '24px 12px' } },
      h('div', { onClick: function (e) { e.stopPropagation(); }, style: { background: '#fff', borderRadius: 16, padding: 14, maxWidth: w + 28, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 } },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } },
          h('b', { style: { fontFamily: FT, fontWeight: 600, fontSize: 17, color: '#0D1B5A', flex: 1, minWidth: 160 } }, props.title || 'Diploma'),
          h('button', { type: 'button', style: btn(true), onClick: function () { imprimir(dips); } }, dips.length > 1 ? '🖨️ Imprimir los ' + dips.length : '🖨️ Imprimir / Guardar PDF'),
          h('button', { type: 'button', style: btn(false), onClick: props.onClose }, '✕ Cerrar')),
        dips.map(function (d) { return h(Miniatura, { key: d.id, dip: d, width: w }); }),
        h('div', { style: { fontSize: 12.5, color: '#5A6B86', fontWeight: 700, lineHeight: 1.45 } }, 'Para guardarlo en PDF: toca «Imprimir» y elige «Guardar como PDF». El nombre sale de la ficha del alumno: si hay un error, se corrige ahí y el diploma se rehace solo.')));
  }

  /* 🎓 Mi etapa (alumno egresado) · DIPLOMA-V1 */
  function DiplomaEtapaCard(props) {
    var student = props.student, group = props.group;
    var s = React.useState(null); var st0 = s[0], setSt = s[1];
    var st = props.estado !== undefined ? props.estado : st0;   /* lo calcula StudentGraduated (useResultadoFinal) */
    var v = React.useState(false); var ver = v[0], setVer = v[1];
    React.useEffect(function () { var vivo = true; if (props.estado !== undefined || !student || !nivelOn(student.level)) return; estado(student, { groupId: group && group.id }).then(function (r) { if (vivo) setSt(r); }, function () { if (vivo) setSt({ kind: 'error' }); }); return function () { vivo = false; }; }, [student && student.id, group && group.id]);
    if (!student || !nivelOn(student.level)) return null;
    var N = NIVELES[student.level];
    if (!st) return h('div', { style: Object.assign({}, card, { fontSize: 13.5, color: '#5A6B86', fontWeight: 700 }) }, '🎓 Revisando tu diploma…');
    if (st.kind === 'ok') {
      var dip = st.dip, w = Math.min(420, Math.max(240, (window.innerWidth || 400) - 72));
      return h('div', { style: Object.assign({}, card, { border: '2px solid ' + GOLD.bd, background: GOLD.bg, display: 'flex', flexDirection: 'column', gap: 10 }) },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
          h('span', { style: { width: 44, height: 44, borderRadius: 12, background: '#fff', border: '1.5px solid ' + GOLD.bd, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flex: 'none' } }, '🎓'),
          h('div', { style: { flex: 1, minWidth: 0 } },
            h('b', { style: { display: 'block', fontFamily: FT, fontWeight: 600, fontSize: 17, color: GOLD.deep } }, 'Tu diploma está listo'),
            h('span', { style: { fontSize: 12.5, fontWeight: 700, color: GOLD.ink } }, N.corto + ' · nota ' + dip.nota + (dip.recu ? ' (recuperación)' : '') + ' · ' + fechaCorta(dip.fecha)))),
        h('div', { style: { display: 'flex', justifyContent: 'center' } }, h(Miniatura, { dip: dip, width: w, onClick: function () { setVer(true); } })),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 8 } },
          h('button', { type: 'button', style: btn(true), onClick: function () { setVer(true); } }, '🎓 Ver mi diploma'),
          h('button', { type: 'button', style: btn(false), onClick: function () { imprimir([dip]); } }, '⬇️ Descargar en PDF')),
        ver && h(Visor, { dips: [dip], title: 'Tu diploma · ' + N.corto, onClose: function () { setVer(false); } }));
    }
    if (st.kind === 'reprobo' || st.kind === 'bajo') {   /* Propuesta para quien no aprobó: el diploma lo espera, sin mostrar uno «falso» */
      var nf = st.nota || {};
      return h('div', { style: Object.assign({}, card, { display: 'flex', flexDirection: 'column', gap: 10, border: '1.5px dashed #B9C6DA' }) },
        h('div', { style: { position: 'relative', borderRadius: 10, background: 'repeating-linear-gradient(135deg,#F4F6FA 0 10px,#EEF1F6 10px 20px)', border: '1px solid #E1E7F0', height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 4 } },
          h('span', { style: { fontSize: 30 } }, '🔒'),
          h('span', { style: { fontFamily: 'Cormorant Garamond,Georgia,serif', fontWeight: 700, fontSize: 24, color: '#8A94A6' } }, 'Diploma ' + N.code),
          h('span', { style: { fontSize: 11.5, fontWeight: 800, color: '#8A94A6', letterSpacing: '.08em', textTransform: 'uppercase' } }, 'con tu nombre')),
        h('b', { style: { fontFamily: FT, fontWeight: 600, fontSize: 17, color: '#0D1B5A' } }, 'Tu diploma te espera'),
        nf.nota != null && !nf.parcial ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 5 } },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800, color: '#33415C' } }, h('span', null, 'Tu nota del examen final: ' + nf.nota), h('span', null, 'Para aprobar: ' + nf.min)),
          h('div', { style: { position: 'relative', height: 10, borderRadius: 6, background: '#EEF1F6' } },
            h('span', { style: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 6, width: Math.max(4, Math.min(100, nf.nota)) + '%', background: 'linear-gradient(90deg,#FFB74D,#F57C00)' } }),
            h('i', { style: { position: 'absolute', top: -3, bottom: -3, left: nf.min + '%', width: 2, background: '#1F3A8A' } }))) : null,
        h('p', { style: { fontSize: 13.5, color: '#4A5468', lineHeight: 1.5, margin: 0 } }, 'Cuando apruebes el ' + N.corto + ', tu diploma aparecerá aquí con tu nombre, listo para descargar.'),
        h('ol', { style: { margin: 0, paddingLeft: 20, fontSize: 13, color: '#33415C', lineHeight: 1.55, fontWeight: 600 } },
          h('li', null, 'Escríbenos para conocer los nuevos horarios.'),
          h('li', null, 'Inscríbete y vuelve a llevar el nivel.'),
          h('li', null, 'Al aprobarlo, tu diploma sale solo.')));
    }
    if (st.kind === 'pendiente') {
      return h('div', { style: Object.assign({}, card, { display: 'flex', gap: 10, alignItems: 'center', background: '#F4F7FB', boxShadow: 'none' }) },
        h('span', { style: { fontSize: 24 } }, '🎓'),
        h('div', { style: { fontSize: 13.5, color: '#33415C', lineHeight: 1.45 } }, h('b', { style: { display: 'block', color: '#0D1B5A' } }, 'Tu diploma se está preparando'), 'Tu teacher está revisando la nota de tu examen final. Cuando esté lista, tu diploma aparecerá aquí.'));
    }
    return null;
  }

  /* DIPLOMA-DECIDE-EL-FINAL-V1: StudentGraduated usa esto para mostrar «¡Lo lograste!» o «¡no te rindas!» según el
   * promedio del examen final (no según lo marcado al cerrar el grupo). Devuelve undefined en niveles sin diploma
   * (ahí manda lo de siempre), null mientras calcula, o el estado. */
  function useResultadoFinal(student, group) {
    var on = !!(student && nivelOn(student.level));
    var s = React.useState(null); var st = s[0], set = s[1];
    React.useEffect(function () { var vivo = true; if (!on) return; estado(student, { groupId: group && group.id }).then(function (r) { if (vivo) set(r); }, function () { if (vivo) set({ kind: 'error' }); }); return function () { vivo = false; }; }, [student && student.id, group && group.id]);
    return on ? st : undefined;
  }

  /* 🎓 Diplomas del grupo finalizado (teacher) · DIPLOMA-GRUPO-V1 */
  function DiplomaGroupPanel(props) {
    var group = props.group;
    var s = React.useState(null); var list = s[0], setList = s[1];
    var v = React.useState(null); var ver = v[0], setVer = v[1];
        React.useEffect(function () {
      var vivo = true;
      cacheRows = {}; ventanasOk = {};   /* cada vez que se abre: notas al día */
      (async function () {
        var D0 = D(), rows = await leerGrupo(group.id);
        var miembros = (D0.STUDENTS || []).filter(function (x) { return (x.closedGroup || x.group) === group.id; });
        var out = [];
        for (var i = 0; i < miembros.length; i++) { var m = miembros[i]; var e = { kind: 'error' }; try { e = await estado(m, { groupId: group.id, level: group.level, por: 'teacher' }); } catch (x) {} out.push({ s: m, e: e }); }
        rows.forEach(function (r) { if (!out.some(function (o) { return o.s.id === r.student_id; })) out.push({ s: stu(r.student_id) || { id: r.student_id, fullName: r.student_name, level: r.level }, e: { kind: 'ok', dip: armar(r), fuera: true } }); });
        out.sort(function (a, b) { return String(a.s.fullName || '').localeCompare(String(b.s.fullName || ''), 'es'); });
        if (vivo) setList(out);
      })();
      return function () { vivo = false; };
    }, [group.id]);
    var oks = (list || []).filter(function (o) { return o.e.kind === 'ok'; }).map(function (o) { return o.e.dip; });
    var chip = function (t, bg, c) { return h('span', { style: { fontSize: 11.5, fontWeight: 800, borderRadius: 12, padding: '3px 9px', background: bg, color: c, whiteSpace: 'nowrap' } }, t); };
    var fila = function (o) {
      var e = o.e, n = e.nota || {}, extra = null, der = null;
      if (e.kind === 'ok') { extra = chip(e.dip.recu ? '🎓 Diploma · recuperación' : '🎓 Diploma', '#FFF1C9', GOLD.ink); der = h('button', { type: 'button', style: btnS, onClick: function () { setVer([e.dip]); } }, '👁 Ver'); }
      else if (e.kind === 'reprobo') extra = chip('❌ No aprobó el final · sin diploma', '#FFEBEE', '#8E1B1B');
      else if (e.kind === 'activo') extra = chip('⏳ Sigue activo · sale cuando egrese', '#FFF3E0', '#8A4B00');
      else if (e.kind === 'pendiente') extra = chip('⚠ Falta su nota del final', '#FFF3E0', '#8A4B00');
      else if (e.kind === 'bajo') extra = chip('No llegó a ' + n.min + ' en el final · sin diploma', '#FFEBEE', '#8E1B1B');
      else if (e.kind === 'nivel') extra = chip('Sin diploma en este nivel', '#F4F7FB', '#5A6B86');
      else extra = chip('No se pudo revisar', '#F4F7FB', '#5A6B86');
      var nota = e.kind === 'ok' ? e.dip.nota : (n.nota != null && !n.parcial ? n.nota : '—');
      return h('div', { key: o.s.id, style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '8px 4px', borderBottom: '1px solid #F0EDE4' } },
        h('div', { style: { flex: 1, minWidth: 170, fontSize: 13.5, fontWeight: 800, color: '#222' } }, o.s.fullName || '', e.fuera ? h('span', { style: { display: 'block', fontSize: 11.5, fontWeight: 700, color: '#8A94A6' } }, 'Pasó a otro grupo') : null),
        h('b', { style: { fontFamily: FT, fontSize: 17, color: e.kind === 'ok' ? '#2E7D32' : '#5A6B86', minWidth: 30, textAlign: 'right' } }, String(nota)),
        extra, der);
    };
    return h('div', { onClick: props.onClose, style: { position: 'fixed', inset: 0, background: 'rgba(13,27,90,.42)', zIndex: 1000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '32px 14px', overflow: 'auto' } },
      h('div', { onClick: function (e) { e.stopPropagation(); }, style: { background: '#fff', borderRadius: 18, width: '100%', maxWidth: 680, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 } },
        h('h3', { style: { fontFamily: FT, fontWeight: 600, fontSize: 19, color: '#0D1B5A', margin: 0 } }, '🎓 Diplomas · ' + group.name),
        h('p', { style: { fontSize: 13, color: '#5A6B86', fontWeight: 700, lineHeight: 1.45, margin: 0 } }, 'El examen final decide: con un promedio de ' + ((F().minGradeFor ? F().minGradeFor(group.id) : 75)) + ' o más el alumno aprobó y recibe su diploma; con menos, no aprobó. La nota es la de 🎓 Exámenes → Resultados. Una vez emitido, el diploma guarda su nota y su fecha.'),
        list == null ? h('div', { style: { fontSize: 13.5, color: '#5A6B86', fontWeight: 700, padding: 10 } }, 'Revisando notas del examen final…')
          : list.length ? h('div', { style: { border: '1px solid #E8E5DC', borderRadius: 12, padding: '4px 10px' } }, list.map(fila))
          : h('div', { style: { fontSize: 13.5, color: '#888', padding: 10 } }, 'Este grupo no tiene alumnos.'),
        list && list.some(function (o) { return o.e.kind === 'pendiente'; }) ? h('div', { style: { fontSize: 12.5, background: '#FFF8E1', border: '1px solid #FFE08A', borderRadius: 10, padding: '8px 10px', color: '#6B4A00', lineHeight: 1.45, fontWeight: 700 } }, '⚠ A quien le falta la nota del final, pónsela en 🎓 Exámenes → Resultados (examen final). Su diploma sale solo cuando la nota llega al mínimo.') : null,
        h('div', { style: { display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' } },
          h('button', { type: 'button', style: btnS, onClick: props.onClose }, 'Cerrar'),
          oks.length ? h('button', { type: 'button', onClick: function () { setVer(oks); }, style: { minHeight: 40, borderRadius: 10, border: 0, background: '#B8860B', color: '#fff', fontFamily: 'inherit', fontWeight: 800, fontSize: 13.5, padding: '0 16px', cursor: 'pointer' } }, '🖨️ Ver e imprimir todos (' + oks.length + ')') : null),
        ver && h(Visor, { dips: ver, title: ver.length > 1 ? 'Diplomas · ' + group.name : 'Diploma · ' + ver[0].nombre, onClose: function () { setVer(null); } })));
  }
  function DiplomaGroupButton(props) {
    var s = React.useState(false); var open = s[0], set = s[1];
    var g = props.group; if (!g || !nivelOn(g.level)) return null;
    return h(React.Fragment, null,
      h('button', { type: 'button', className: 'btn-settings', onClick: function () { set(true); } }, '🎓 Diplomas'),
      open && h(DiplomaGroupPanel, { group: g, onClose: function () { set(false); } }));
  }

  window.JUCUM_DIPLOMA = { NIVELES: NIVELES, nivelOn: nivelOn, examenFinal: examenFinal, notaFinal: notaFinal, estado: estado, emitirGrupo: emitirGrupo, imprimir: imprimir, html: html, montar: montar, firmas: firmas, codigo: codigo, fechaLarga: fechaLarga };
  window.DiplomaEtapaCard = DiplomaEtapaCard;
  window.useResultadoFinal = useResultadoFinal;
  window.DiplomaGroupButton = DiplomaGroupButton;
  window.DiplomaGroupPanel = DiplomaGroupPanel;
})();
