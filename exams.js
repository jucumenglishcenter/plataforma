/* Bloque J · Exámenes
 * Definiciones (catálogo) + ventanas (el profe "abre el momento").
 * localStorage como caché; JUCUM_SYNC a la nube.
 *
 * exams:   [ { id, level, moduleIds:[], title, parts:[{competency,name,url}], date } ]
 * windows: [ { id, examId, groupId, targetStudentIds:[], isOpen, closesAt,
 *             allowOverrides:[], results:{[sid]:{grade,passed,feedback,gradedAt}},
 *             submissions:{[sid]:{attachments,submittedAt}}, date } ]
 */

const EXAMS_KEY = 'jucum_exams_v1';
const EWIN_KEY  = 'jucum_exam_windows_v1';

function loadExams() { try { const a = JSON.parse(localStorage.getItem(EXAMS_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } }
function saveExams(a) { localStorage.setItem(EXAMS_KEY, JSON.stringify(a)); }
function loadWindows() { try { const a = JSON.parse(localStorage.getItem(EWIN_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } }
function saveWindows(a) { localStorage.setItem(EWIN_KEY, JSON.stringify(a)); }

function getExams() { return loadExams().sort((a, b) => (b.date || '').localeCompare(a.date || '')); }
function getExam(id) { return loadExams().find(e => e.id === id) || null; }

function createExam(data) {
  const arr = loadExams();
  const e = { id: 'ex-' + Date.now(), date: new Date().toISOString(), moduleIds: [], parts: [], ...data };
  arr.unshift(e);
  saveExams(arr);
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.pushExam) window.JUCUM_SYNC.pushExam(e);
  return e.id;
}
function updateExam(id, patch) {
  const arr = loadExams();
  const i = arr.findIndex(e => e.id === id);
  if (i < 0) return;
  arr[i] = { ...arr[i], ...patch };
  saveExams(arr);
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.pushExam) window.JUCUM_SYNC.pushExam(arr[i]);
}
function deleteExam(id) {
  saveExams(loadExams().filter(e => e.id !== id));
  saveWindows(loadWindows().filter(w => w.examId !== id));
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.deleteExamDb) window.JUCUM_SYNC.deleteExamDb(id);
}

function getWindows() { return loadWindows().sort((a, b) => (b.date || '').localeCompare(a.date || '')); }

function saveWindow(w) {
  const arr = loadWindows();
  const i = arr.findIndex(x => x.id === w.id);
  if (i >= 0) arr[i] = w; else arr.unshift(w);
  saveWindows(arr);
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.pushWindow) window.JUCUM_SYNC.pushWindow(w);
  return w;
}
function createWindow(data) {
  const w = {
    id: 'ew-' + Date.now(), date: new Date().toISOString(),
    targetStudentIds: [], isOpen: false, closesAt: null,
    allowOverrides: [], results: {}, submissions: {}, published: false, ...data,
  };
  // notificar si se abre de una vez
  saveWindow(w);
  if (w.isOpen) notifyWindowOpened(w);
  return w.id;
}
function deleteWindow(id) {
  saveWindows(loadWindows().filter(w => w.id !== id));
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.deleteWindowDb) window.JUCUM_SYNC.deleteWindowDb(id);
}

function recipientsOfWindow(w, STUDENTS) {
  const targeted = (w.targetStudentIds || []).length > 0;
  return targeted ? STUDENTS.filter(s => w.targetStudentIds.includes(s.id)) : STUDENTS.filter(s => s.group === w.groupId);
}

function notifyWindowOpened(w) {
  if (!window.JUCUM_NOTIF || !window.JUCUM_DATA) return;
  const exam = getExam(w.examId);
  const recips = recipientsOfWindow(w, window.JUCUM_DATA.STUDENTS);
  recips.forEach(s => {
    const apt = canTakeWindow(s, w);
    window.JUCUM_NOTIF.pushNotif(s.id, {
      type: 'assignment',
      title: apt ? '🎓 ¡Tu examen está habilitado!' : '🎓 Examen abierto',
      body: apt ? `"${exam?.title || 'Examen'}" ya está disponible. ¡Mucho éxito!`
                : `"${exam?.title || 'Examen'}" está abierto, pero aún no llegas al 75% de cumplimiento para rendirlo.`,
      link: 'exam',
    });
  });
}

/* Ventanas abiertas y vigentes que le tocan a un alumno.
 * Con exam-flow.js: una ventana también cuenta como abierta si su anuncio tiene
 * apertura AUTOMÁTICA y estamos dentro de la fecha y hora (hora de Perú). */
function openWindowsForStudent(student) {
  return loadWindows().filter(w => {
    const F = window.JUCUM_EXAMFLOW;
    const open = (F && F.winEffectiveOpen) ? F.winEffectiveOpen(w)
      : (w.isOpen && !(w.closesAt && new Date(w.closesAt) < new Date()));
    if (!open) return false;
    const targeted = (w.targetStudentIds || []).length > 0;
    return targeted ? w.targetStudentIds.includes(student.id) : (w.groupId === student.group);
  });
}

/* ¿Puede rendir? apto (≥75%) o habilitado por el profesor.
 * 🧩 28-ago-2026: quien YA rindió una parte de un examen de varias partes puede entrar a las
 * que le faltan sin volver a pasar el filtro de apto — un examen empezado se termina. */
function canTakeWindow(student, w) {
  /* ⏸ PANEL-UNICO-V1: acceso pausado por la profesora para este examen */
  try { const F = window.JUCUM_EXAMFLOW; const a = F && F.annForWindow ? F.annForWindow(w) : null; if (a && (a.paused || []).includes(student.id)) return false; } catch (e) {}
  if ((w.allowOverrides || []).includes(student.id)) return true;
  try {
    const ex = getExam(w.examId);
    const nParts = ((ex && ex.parts) || []).filter(p => p.url).length;
    if (nParts > 1 && window.JUCUM_DATA) {
      const comp = (window.JUCUM_DATA.getStudentProgress(student.id) || {}).completed || {};
      const hechas = Object.keys(comp).filter(k => k.indexOf('exam-' + w.examId + ':') === 0 && typeof (comp[k] || {}).score === 'number').length;
      if (hechas > 0 && hechas < nParts) return true;
    }
  } catch (e) {}
  const F = window.JUCUM_EXAMFLOW;   /* APTO-POR-EXAMEN-V1: el apto se mide con el módulo de ESTE examen */
  const r = F && F.readinessForExam ? F.readinessForExam(student, getExam(w.examId)) : (window.JUCUM_DATA ? window.JUCUM_DATA.getStudentReadiness(student) : { apt: false });
  return !!r.apt;
}

function toggleOverride(windowId, studentId) {
  const w = loadWindows().find(x => x.id === windowId);
  if (!w) return;
  const set = new Set(w.allowOverrides || []);
  if (set.has(studentId)) set.delete(studentId); else set.add(studentId);
  w.allowOverrides = Array.from(set);
  saveWindow(w);
}
/* 🔓 24-ago-2026: el equipo del ALUMNO se trae de la nube la ventana fresca de su examen
 * (isOpen + habilitados) sin esperar a recargar la app — antes “Habilitar”/“Abrir AHORA”
 * solo llegaba al alumno tras cerrar y volver a entrar, y parecía que seguía exigiendo el 75%. */
function mergeCloudWindows(rows) {
  if (!Array.isArray(rows)) return false;
  const arr = loadWindows(); let changed = false;
  rows.forEach(r => {
    if (!r || !r.id) return;
    const w = { id: r.id, examId: r.exam_id, groupId: r.group_id, targetStudentIds: r.target_student_ids || [],
      isOpen: r.is_open, closesAt: r.closes_at, allowOverrides: r.allow_overrides || [],
      results: r.results || {}, submissions: r.submissions || {}, published: r.published || false, date: r.created_at };
    const i = arr.findIndex(x => x.id === w.id);
    if (i >= 0) { if (JSON.stringify(arr[i]) !== JSON.stringify(w)) { arr[i] = w; changed = true; } }
    else { arr.unshift(w); changed = true; }
  });
  if (changed) saveWindows(arr);
  return changed;
}
function setWindowOpen(windowId, isOpen) {
  const w = loadWindows().find(x => x.id === windowId);
  if (!w) return;
  const was = w.isOpen;
  w.isOpen = isOpen;
  saveWindow(w);
  if (isOpen && !was) notifyWindowOpened(w);
}

function submitExam(windowId, studentId, payload) {
  const w = loadWindows().find(x => x.id === windowId);
  if (!w) return;
  w.submissions = w.submissions || {};
  w.submissions[studentId] = { attachments: payload.attachments || [], submittedAt: new Date().toISOString() };
  saveWindow(w);
  if (window.JUCUM_NOTIF) window.JUCUM_NOTIF.pushNotif('teacher', { type:'assignment', title:'📥 Entrega de examen', body:'Un alumno envió material de su examen.', link:'exam' });
}

function gradeExam(windowId, studentId, grade, passed, feedback) {
  const w = loadWindows().find(x => x.id === windowId);
  if (!w) return;
  w.results = w.results || {};
  w.results[studentId] = { grade: (typeof grade === 'number' ? grade : null), passed: !!passed, feedback: feedback || '', gradedAt: new Date().toISOString() };
  saveWindow(w);
  // Si los resultados YA están publicados, notifica el cambio al alumno;
  // si no, el profesor califica en privado y luego pulsa "Compartir resultados".
  if (w.published && window.JUCUM_NOTIF) notifyResult(studentId, w.results[studentId]);
}

function notifyResult(studentId, res) {
  if (!window.JUCUM_NOTIF || !res) return;
  window.JUCUM_NOTIF.pushNotif(studentId, {
    type: 'teacher-feedback',
    title: res.passed ? '🎉 ¡Aprobaste tu examen!' : '📋 Resultado de tu examen',
    body: (typeof res.grade === 'number' ? `Obtuviste ${res.grade}/100. ` : '') + (res.feedback || (res.passed ? '¡Felicitaciones!' : 'Revisa la retroalimentación.')),
    link: 'exam',
  });
}

/* El profesor comparte los resultados con los alumnos cuando lo decide */
function publishResults(windowId) {
  const w = loadWindows().find(x => x.id === windowId);
  if (!w) return;
  w.published = true;
  saveWindow(w);
  Object.entries(w.results || {}).forEach(([sid, res]) => notifyResult(sid, res));
}
function unpublishResults(windowId) {
  const w = loadWindows().find(x => x.id === windowId);
  if (!w) return;
  w.published = false;
  saveWindow(w);
}

/* Peso de una parte (por defecto reparte igual entre las partes) */
function partWeight(exam, idx) {
  const parts = exam?.parts || [];
  const explicit = parts.map(p => (typeof p.weight === 'number' ? p.weight : null));
  const anySet = explicit.some(w => w != null && w > 0);
  if (!anySet) return parts.length ? Math.round(100 / parts.length) : 0;
  const sum = explicit.reduce((a, w) => a + (w || 0), 0) || 1;
  return Math.round((explicit[idx] || 0) / sum * 100);
}

/* Link de una parte del examen (modo examen: sin cooldown, no registra práctica).
 * partIdx (23-ago-2026): con varias partes de la MISMA competencia (final día 1/día 2), cada
 * parte registra con identidad propia — antes ambas escribían 'grammar' y el día 2 se
 * descartaba como "repetición" del día 1. */
function examPartLink(part, examId, studentId, partIdx) {
  if (!part.url) return null;
  const sep = part.url.includes('?') ? '&' : '?';
  const act = (part.competency || 'p') + (partIdx > 0 ? '-p' + (partIdx + 1) : '');
  /* 🔁 NUEVA-NOTA-V1: si la profesora aceptó que lo dé de nuevo, el examen no debe decirle “Ya rendiste” */
  let extra = '';
  try { const F = window.JUCUM_EXAMFLOW, D = window.JUCUM_DATA; const st = ((D && D.STUDENTS) || []).find(s => s.id === studentId); const ex = getExam(examId); if (F && F.retryQs && st && ex) extra = F.retryQs(ex, st); } catch (e) {}
  return `${part.url}${sep}jucum_exam=1&jucum_uid=${encodeURIComponent(studentId)}&jucum_mod=${encodeURIComponent('exam-' + examId)}&jucum_act=${encodeURIComponent(act)}${extra}`;
}

/* Grupos cuyo promedio de cumplimiento cruzó el 75% → listos para examen.
 * Devuelve [{ group, ready, total, pct }] para avisar al profesor. */
function groupsReadyForExam() {
  const D = window.JUCUM_DATA;
  if (!D) return [];
  return (D.GROUPS || []).map(g => {
    if (g.finishedAt) return null;   // GRUPOS-CERRADOS-FUERA-V1: un grupo cerrado no da examen
    const members = D.STUDENTS.filter(s => s.group === g.id);
    if (!members.length) return null;
    const readies = members.map(s => D.getStudentReadiness(s));
    const ready = readies.filter(r => r.overall >= (r.threshold || 75)).length;
    const pct = Math.round(readies.reduce((a, r) => a + r.overall, 0) / members.length);
    return { group: g, ready, total: members.length, pct, crossed: ready / members.length >= 0.6 };
  }).filter(Boolean);
}

/* El profesor avisa a un grupo que su examen está próximo (recordando el 75%) */
function notifyExamSoon(groupId) {
  const D = window.JUCUM_DATA;
  if (!D || !window.JUCUM_NOTIF) return 0;
  const members = D.STUDENTS.filter(s => s.group === groupId);
  members.forEach(s => {
    const r = D.getStudentReadiness(s);
    const apt = r.overall >= (r.threshold || 75);   // APTO-70-PREA1-V1
    window.JUCUM_NOTIF.pushNotif(s.id, {
      type: 'assignment',
      title: '🎓 ¡Tu examen se acerca!',
      body: apt
        ? `Vas listo (${r.overall}% de cumplimiento). Repasa y prepárate para demostrar cuánto dominas. ¡Tú puedes!`
        : `Pronto rendirás tu examen de avance. Recuerda: necesitas al menos 75% de cumplimiento para ser apto (vas en ${r.overall}%). Practica con constancia esta semana.`,
      link: 'exam',
    });
  });
  return members.length;
}

/* ── Panel por módulo (profesor): anuncio con fecha + publicación ──────
 * Correlación: Desarrollo DEFINE el examen (createExam, ligado a moduleIds).
 * El profesor solo lo ANUNCIA (con fecha → notifica a los alumnos) y luego lo
 * PUBLICA (abre la ventana para el grupo). */
const EANN_KEY = 'jucum_exam_announce_v1';
function loadAnn() { try { return JSON.parse(localStorage.getItem(EANN_KEY) || '{}'); } catch { return {}; } }
function saveAnn(a) { localStorage.setItem(EANN_KEY, JSON.stringify(a)); }
function getAnnouncement(groupId, moduleId) { return loadAnn()[groupId + ':' + moduleId] || null; }

/* Examen DEFINIDO (por Desarrollo) que cubre este módulo.
 * ⚠ Preferencia (fix 06-ago): un examen REAL gana siempre; luego el registro de Forms;
 * los 🧪 de PRUEBA al final — un examen de prueba olvidado ya no tapa las notas reales. */
function examForModule(moduleId, level) {
  const list = loadExams().filter(e => (e.moduleIds || []).includes(moduleId) && (!level || e.level === level));
  if (!list.length) return null;
  /* 🔒 23-ago-2026: si el módulo tiene materiales en una carpeta /m#/, gana el examen cuyas
   * partes apuntan a ESA carpeta. Así un examen con el mapeo viejo (otro módulo) no se
   * queda con la carpeta equivocada y no arrastra su nota. */
  const folder = (function () {
    try {
      const D = window.JUCUM_DATA; if (!D || !D.MODULE_CATALOG) return null;
      let mod = null;
      Object.keys(D.MODULE_CATALOG).forEach(lv => (D.MODULE_CATALOG[lv] || []).forEach(m => { if (m.id === moduleId) mod = m; }));
      const urls = ((mod && mod.activities) || []).map(a => a.url || '').filter(Boolean);
      for (let i = 0; i < urls.length; i++) { const m = urls[i].match(/\/(m\d+)\//); if (m) return m[1]; }
      return null;
    } catch (e) { return null; }
  })();
  const sameFolder = e => {
    if (!folder) return true;
    const urls = (e.parts || []).map(p => p.url || '').filter(Boolean);
    if (!urls.length) return true;
    return urls.some(u => u.indexOf('/' + folder + '/') > -1);
  };
  const rank = e => (sameFolder(e) ? 10 : 0) + (/^ex-m1forms-/.test(e.id) ? 1 : /🧪/.test(e.title || '') ? 0 : 2);
  return list.sort((a, b) => (rank(b) - rank(a)) || String(b.date || '').localeCompare(String(a.date || '')))[0];
}
/* Ventana de examen (grupo completo) para un examen + grupo.
 * ⚠ ANTI-SOMBRA (fix 06-ago): si hay DUPLICADOS (p.ej. una ventana vacía creada desde otro
 * equipo antes de hidratar la nube), SIEMPRE gana la que tiene notas (más results → published →
 * la más antigua). Así una ventana vacía jamás "desaparece" las notas ya registradas. */
function bestWindow(list) {
  if (list.length <= 1) return list[0] || null;
  return list.slice().sort((a, b) =>
    (Object.keys(b.results || {}).length - Object.keys(a.results || {}).length) ||
    ((b.published ? 1 : 0) - (a.published ? 1 : 0)) ||
    ((a.date || '').localeCompare(b.date || '')))[0];
}
function windowForExamGroup(examId, groupId) {
  return bestWindow(loadWindows().filter(w => w.examId === examId && w.groupId === groupId && !((w.targetStudentIds || []).length)));
}

/* 🚑 Reparación automática: fusiona ventanas duplicadas del MISMO examen+grupo (la que tiene
 * notas absorbe a las demás: results/entregas/habilitados/published) y borra las sobrantes,
 * en este equipo y en la nube. Corre sola al arrancar (tras hidratar) y puede llamarse a mano. */
function repairDuplicateWindows() {
  try {
    const arr = loadWindows();
    const groups = {};
    arr.forEach(w => { if ((w.targetStudentIds || []).length) return; const k = w.examId + '|' + w.groupId; (groups[k] = groups[k] || []).push(w); });
    let fixed = 0;
    Object.values(groups).forEach(list => {
      if (list.length <= 1) return;
      const best = bestWindow(list);
      let merged = false;
      list.forEach(w => {
        if (w.id === best.id) return;
        Object.entries(w.results || {}).forEach(([sid, r]) => {
          const cur = (best.results || {})[sid];
          if (!cur || (typeof r.grade === 'number' && typeof cur.grade !== 'number') || (typeof r.grade === 'number' && (r.gradedAt || '') > (cur.gradedAt || ''))) { best.results = best.results || {}; best.results[sid] = r; }
        });
        Object.entries(w.submissions || {}).forEach(([sid, s]) => { best.submissions = best.submissions || {}; if (!best.submissions[sid]) best.submissions[sid] = s; });
        (w.allowOverrides || []).forEach(id => { best.allowOverrides = best.allowOverrides || []; if (!best.allowOverrides.includes(id)) best.allowOverrides.push(id); });
        if (w.published) best.published = true;
        if (w.isOpen) best.isOpen = true;
        deleteWindow(w.id);
        merged = true; fixed++;
      });
      if (merged) saveWindow(best);
    });
    return fixed;
  } catch (e) { return 0; }
}
setTimeout(function () { try { const n = repairDuplicateWindows(); if (n) console.log('🚑 Exámenes: ' + n + ' ventana(s) duplicada(s) fusionada(s) — notas restauradas a la vista.'); } catch (e) {} }, 12000);

/* ETAPA 1 · Anunciar: avisa a los alumnos del grupo cuándo será su examen */
function announceExam(groupId, moduleId, examId, dateStr, dateToStr) {
  const D = window.JUCUM_DATA; if (!D) return 0;
  const ann = loadAnn();
  ann[groupId + ':' + moduleId] = { date: dateStr || null, dateTo: dateToStr || null, examId: examId || null, announcedAt: new Date().toISOString() };
  saveAnn(ann);
  const group = D.GROUPS.find(g => g.id === groupId);
  const mod = (D.MODULE_CATALOG[group?.level] || []).find(m => m.id === moduleId);
  const modName = mod?.name || (String(moduleId).indexOf('exam:') === 0 ? ((getExam(String(moduleId).slice(5)) || {}).title || 'tu examen') : 'tu módulo');
  const fecha = dateStr ? new Date(dateStr + 'T00:00:00').toLocaleDateString('es-PE', { weekday:'long', day:'numeric', month:'long' }) : null;
  const fechaFin = (dateToStr && dateToStr !== dateStr) ? new Date(dateToStr + 'T00:00:00').toLocaleDateString('es-PE', { weekday:'long', day:'numeric', month:'long' }) : null;
  const members = D.STUDENTS.filter(s => s.group === groupId);
  members.forEach(s => {
    const r = D.getStudentReadiness(s);
    const apt = r.overall >= (r.threshold || 75);   // APTO-70-PREA1-V1
    if (window.JUCUM_NOTIF) window.JUCUM_NOTIF.pushNotif(s.id, {
      type: 'assignment',
      title: '📣 Examen programado',
      body: `Tu examen de "${modName}"${fecha ? (fechaFin ? ` estará disponible del ${fecha} al ${fechaFin}` : ` será el ${fecha}`) : ' se acerca'}. ` +
        (apt ? '¡Vas listo! Repasa y prepárate. 💪' : `Recuerda: necesitas 75% de cumplimiento para rendirlo (vas en ${r.overall}%). Practica con constancia esta semana.`),
      link: 'exam',
    });
  });
  return members.length;
}
function cancelAnnouncement(groupId, moduleId) {
  const a = loadAnn(); delete a[groupId + ':' + moduleId]; saveAnn(a);
}

/* 🔎 Nota sugerida a partir de las partes rendidas en la nube (promedio ponderado).
 * partScores = { listening: 85, reading: 90, ... } (por competencia/actId). */
function suggestedGrade(exam, partScores) {
  var parts = (exam && exam.parts) || [];
  var acc = 0, wSum = 0, n = 0;
  parts.forEach(function (p, i) {
    var sc = partScores[p.competency];
    if (typeof sc !== 'number') return;
    var w = partWeight(exam, i) || 0;
    acc += sc * w; wSum += w; n++;
  });
  if (!n || !wSum) return null;
  return Math.round(acc / wSum);
}

/* 🧪 Examen de PRUEBA de 1 clic: arma un examen con materiales VIVOS del primer
 * módulo del nivel del grupo, lo abre para TODO el grupo (todos habilitados,
 * sin exigir 75%) y lo anuncia para dentro de 3 días (prueba la cuenta regresiva). */
function createDemoExam(groupId) {
  var D = window.JUCUM_DATA; if (!D) return null;
  var group = D.GROUPS.find(function (g) { return g.id === groupId; }); if (!group) return null;
  var mods = D.MODULE_CATALOG[group.level] || [];
  var mod = mods.find(function (m) { return (m.activities || []).some(function (a) { return a.url; }); });
  if (!mod) return null;
  var acts = mod.activities || [];
  function pick(pred) { return acts.find(pred); }
  var parts = [];
  var li = pick(function (a) { return a.type === 'listening' && a.url; });
  if (li) parts.push({ competency: 'listening', name: '🧪 ' + (li.name || 'Listening'), url: li.url });
  var re = pick(function (a) { return a.type === 'reading' && a.url; });
  if (re) parts.push({ competency: 'reading', name: '🧪 ' + (re.name || 'Reading'), url: re.url });
  var gr = pick(function (a) { return a.type === 'grammar' && a.url; }) || pick(function (a) { return a.type === 'summary' && a.url; });
  if (gr) parts.push({ competency: 'grammar', name: '🧪 ' + (gr.name || 'Grammar'), url: gr.url });
  if (!parts.length) return null;
  var examId = createExam({ level: group.level, title: '🧪 Examen de PRUEBA · ' + (mod.name || 'Módulo'), moduleIds: [mod.id], parts: parts });
  var members = D.STUDENTS.filter(function (s) { return s.group === groupId; }).map(function (s) { return s.id; });
  createWindow({ examId: examId, groupId: groupId, isOpen: true, allowOverrides: members });
  // Anuncio con fecha (hoy+3 en día de Perú) → activa la cuenta regresiva del panel del alumno
  var dateStr = new Date(Date.now() - 5 * 3600000 + 3 * 86400000).toISOString().slice(0, 10);
  announceExam(groupId, mod.id, examId, dateStr);
  return { examId: examId, module: mod.name, parts: parts.length, students: members.length, date: dateStr };
}

window.JUCUM_EXAMS = {
  getExams, getExam, createExam, updateExam, deleteExam,
  getWindows, createWindow, saveWindow, deleteWindow, recipientsOfWindow,
  openWindowsForStudent, canTakeWindow, toggleOverride, setWindowOpen, mergeCloudWindows,
  submitExam, gradeExam, publishResults, unpublishResults, partWeight, suggestedGrade, createDemoExam,
  groupsReadyForExam, notifyExamSoon, examPartLink,
  examForModule, windowForExamGroup, getAnnouncement, announceExam, cancelAnnouncement, repairDuplicateWindows,
};
