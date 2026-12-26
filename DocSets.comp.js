/* ✍️ SETS DESDE DOCUMENTO · DOCSETS-V1 (22-oct-2026) — interfaz
 * Aprobado en `Espejo - Documento a sets - clase o casa.html`. Lógica en docsets.js (window.JUCUM_DOCSETS).
 *  - DocSetReview ........ (teacher) sets por título → No asignar · 🏫 En clase (día del plan + tiempo) · 🏠 Para casa
 *  - DocSetClassPanel .... (teacher, ▶ Modo clase) Abrir ahora · reloj · ＋min · 🔒 Cerrar · tablero en vivo · resultados
 *  - DocSetResults ....... (teacher) notas, 🟨 por revisar, 👁 actividad tal como la hizo (◀ ▶), cambiar entrega
 *  - DocSetLiveBanner .... (alumno) “🏫 En clase ahora” en Inicio y en Mi práctica (solo mientras está abierta)
 *  - DocSetTaskCard ...... (alumno) tarjeta de la tarea para casa en Mis tareas
 *  - DocSetPlayer ........ (alumno) un ejercicio a la vez · 1 intento · 🌐 Traducir · avisos sin bajar nota */
const dsUS = React.useState, dsUE = React.useEffect, dsUR = React.useRef;
const DSX = () => window.JUCUM_DOCSETS;
const dsFmt = (iso) => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; return d.toLocaleString('es-PE', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); };
const dsHM = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit' }); };
const dsLocalInput = (iso) => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const dsDayLabel = (ymd) => { try { const d = window.JUCUM_DAY.parse(ymd); return d.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return ymd; } };
const dsMMSS = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); if (m >= 120) return Math.round(m / 60) + ' h'; return m + ':' + String(s % 60).padStart(2, '0'); };
const DS_TIMES = [5, 10, 15, 20, 30];
const dsTimeLabel = (ds) => ds.time === 'fin' ? 'hasta el final de la clase' : ds.time === 'mas' ? 'hasta ' + dsFmt(ds.until) : (ds.time || 10) + ' min';
const DS_KIND = { exact: { t: '⚙️ Nota exacta', bg: '#E8F5E9', c: '#2E7D32' }, rule: { t: '📏 Respuesta libre · nota por regla', bg: '#FFF8E1', c: '#8A5A00' }, manual: { t: '✍️ La revisas tú', bg: '#F2F0EA', c: '#555' }, sent: { t: '💬 Oración completa · se corrige sola', bg: '#E3F2FD', c: '#0D47A1' } };
/* DOCSETS-A2-V1 (03-nov, aprobado): opción múltiple · una palabra · oración completa (Answer + Also + Source) · Look in · Word bank · Message */
const DS_TYPE = { mcq: '🔘 Opción múltiple', word: '✏️ Una palabra', hunt: '👆 Toca los errores' };
const dsKeyed = s => !!s && (s.grade === 'exact' || s.grade === 'sent');
const dsLbl = { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', fontSize: 11, fontWeight: 800, color: 'var(--text-soft)' };
const dsIn = { flex: 1, minWidth: 180, padding: '5px 8px', fontSize: 12.5 };
const dsMsgSplit = m => { const p = String(m || '').split(/\s+\|\s+/); return { en: p[0] || '', es: p.slice(1).join(' · ') }; };
const DS_PUR = '#6A1B9A', DS_PURL = '#F3E5F5';
const dsChip = (txt, bg, c) => <span style={{ fontSize: 11, fontWeight: 900, borderRadius: 20, padding: '3px 9px', background: bg, color: c, whiteSpace: 'nowrap' }}>{txt}</span>;
const dsBtn = (on, col) => ({ border: '1.5px solid ' + (on ? col.b : 'var(--border)'), background: on ? col.bg : '#fff', color: on ? col.c : '#444', borderRadius: 11, padding: '7px 11px', fontWeight: 800, fontSize: 12.5, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', lineHeight: 1.25 });
const DS_CLS = { b: '#BA68C8', bg: DS_PURL, c: DS_PUR }, DS_HOME = { b: '#FFB74D', bg: '#FFF3E0', c: '#BF360C' }, DS_NO = { b: '#CFC9B8', bg: '#F2F0EA', c: '#555' };
function dsActive(s) { const st = String(s.status || '').toLowerCase(); if (['retirado', 'retirada', 'retired', 'inactivo', 'inactiva', 'inactive', 'baja', 'withdrawn'].includes(st)) return false; if (s.closedAt) return false; try { const G = window.JUCUM_GRAD; if (G && G.isGraduated && G.isGraduated(s.id)) return false; } catch (e) {} return true; }
const dsRoster = (gid) => (window.JUCUM_DATA.STUDENTS || []).filter(s => s.group === gid && dsActive(s));
/* 👥 TAREAS-ENTREGAS-V1 (26-oct): los alumnos reales traen fullName (no name) → en Resultados salían SIN NOMBRE y
 * “👁 Ver su actividad” se caía (s.name.split) → la app entera se recargaba en el 📅 Calendario. Nombre SIEMPRE con dsName. */
const dsName = (s) => String((s && (s.fullName || s.name || s.username)) || '').trim() || 'Alumno sin nombre';
const dsFirst = (s) => dsName(s).split(/\s+/)[0];
const dsIni = (s) => dsName(s).split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
/* El grupo de hoy + quien entregó aunque ya no esté en él (cambió de grupo, pausa, egresó) o ya no tenga cuenta: nadie desaparece */
function dsRosterFor(a, rows) {
  const all = window.JUCUM_DATA.STUDENTS || [], base = dsRoster(a.groupId), seen = {}; base.forEach(s => { seen[s.id] = 1; });
  const extra = []; (rows || []).forEach(r => { const id = r && r.student_id; if (!id || seen[id]) return; seen[id] = 1; const s = all.find(x => x.id === id); extra.push(s ? Object.assign({}, s, { _away: true }) : { id, fullName: 'Alumno sin cuenta activa', _away: true, _gone: true }); });
  return base.concat(extra);
}
/* Si la nube no responde: lo guardado en este equipo (antes se quedaba en “Cargando entregas…” para siempre) */
function dsLocalRows(aid) { try { const subs = (window.JUCUM_TASKS && window.JUCUM_TASKS.submissionsFor(aid)) || {}; const l = Object.keys(subs).map(sid => { const x = subs[sid] || {}; return { id: x.id || null, assignment_id: aid, student_id: sid, status: x.status || 'submitted', text: x.text || '', grade: x.grade != null ? x.grade : null, feedback: x.feedback || null, submitted_at: x.submittedAt || null, _local: true }; }); l._loc = 1; return l; } catch (e) { const l = []; l._loc = 1; return l; } }
function dsSafe(el, onClose, modal) { const S = window.TaskSafe; return S ? <S onClose={onClose} modal={modal}>{el}</S> : el; }
function dsPlanEnd(plan) { try { const d = window.JUCUM_DAY.parse(plan.date); const [h, m] = String(plan.startTime || '18:00').split(':').map(Number); d.setHours(h, m || 0, 0, 0); return new Date(d.getTime() + (plan.lengthMin || 60) * 60000); } catch (e) { return new Date(Date.now() + 3600000); } }

/* ═══════════ 1 · REVISIÓN DE LOS SETS (teacher) ═══════════ */
function DocSetReview({ doc, groupId, fileName, onClose, onDone }) {
  const D = window.JUCUM_DATA, TT = window.JUCUM_TT, PI = window.JUCUM_PLANIMPORT, X = DSX();
  const group = (D.GROUPS || []).find(g => g.id === groupId) || {};
  const today = window.JUCUM_DAY.today();
  const plans = (TT && TT.getClassPlans ? TT.getClassPlans() : []).filter(p => p.groupId === groupId && p.date >= today).sort((a, b) => (a.date + (a.startTime || '')).localeCompare(b.date + (b.startTime || ''))).slice(0, 6);
  const gm = (PI && PI.groupMeta ? PI.groupMeta(groupId) : null) || { next: [], start: '' };
  const nextDay = plans[0] ? plans[0].date : ((gm.next || []).find(d => d >= today) || today);
  const nextHome = (() => { const d = (gm.next || []).find(x => x > today) || nextDay; return d + 'T' + (gm.start || '23:59'); })();
  const [sets, setSets] = dsUS(() => JSON.parse(JSON.stringify(doc.sets)));
  const [cfg, setCfg] = dsUS(() => { const o = {}; doc.sets.forEach(s => { o[s.id] = { dest: doc.suggest === 'split' ? (s.practice === 1 ? 'cls' : 'home') : '', day: nextDay, time: 10, until: dsLocalInput(new Date(Date.now() + 2 * 86400000).toISOString()), due: nextHome }; }); return o; });
  const [open, setOpen] = dsUS({});
  const [busy, setBusy] = dsUS(false); const [err, setErr] = dsUS(''); const [tvBusy, setTvBusy] = dsUS(false);
  const fileRef = dsUR(null);
  const setC = (id, p) => setCfg(c => ({ ...c, [id]: { ...c[id], ...p } }));
  const setItem = (si, ii, p) => setSets(ss => ss.map((s, k) => k !== si ? s : { ...s, items: s.items.map((x, j) => j !== ii ? x : { ...x, ...p }) }));
  const addTeacher = async (f) => {
    if (!f) return; setTvBusy(true); setErr('');
    try { const r = await PI.readFile(f); const t = X.detect(PI.jLines(r)); if (!t.sets.length) throw new Error('No encontré los mismos “Step …” en ese archivo.'); setSets(ss => X.merge({ sets: JSON.parse(JSON.stringify(ss)) }, t).sets); }
    catch (e) { setErr(e && e.message ? e.message : 'No pude leer la versión del teacher.'); }
    setTvBusy(false);
  };
  const chosen = sets.filter(s => cfg[s.id].dest === 'cls' || cfg[s.id].dest === 'home');
  const amber = chosen.filter(s => dsKeyed(s) && s.items.some(x => x.src !== 'teacher' && x.src !== 'ok')).length;
  const missingKey = chosen.filter(s => dsKeyed(s) && s.items.some(x => !String(x.key || '').trim()));
  const badOpt = chosen.filter(s => s.kind === 'mcq' && s.items.some(x => x.opts && String(x.key || '').trim() && !x.opts.some(o => X.norm(o) === X.norm(x.key))));
  const noHunt = chosen.filter(s => s.kind === 'hunt' && !s.items.length); /* TAREAS-DESAFIO-V1 */
  const publish = async () => {
    if (noHunt.length) { setErr('A «' + noHunt.map(s => X.setLabel(s)).join(', ') + '» le faltan los errores (líneas Fix:). Sube también la versión del teacher.'); return; }
    if (missingKey.length) { setErr('Falta la respuesta de algún ejercicio en: ' + missingKey.map(s => X.setLabel(s)).join(', ') + '. Ábrelo en 👁 y escríbela.'); return; }
    if (badOpt.length) { setErr('En opción múltiple la respuesta tiene que ser una de las opciones: revisa ' + badOpt.map(s => X.setLabel(s)).join(', ') + ' (toca la opción correcta).'); return; }
    setBusy(true); setErr(''); let ok = 0, fail = 0;
    for (const s of chosen) {
      const c = cfg[s.id]; const mode = c.dest === 'cls' ? 'class' : 'home';
      const ds = { v: 1, step: s.step, title: s.title, part: s.part, kind: s.kind, grade: s.grade, en: s.en, es: s.es, ex: s.ex, file: fileName || '', docTitle: doc.title || '', lab: s.lab || 'Step', ...(doc.extra ? { extra: true } : {}), ...(s.ws ? { ws: s.ws } : {}), ...((s.bank || []).length ? { bank: s.bank } : {}), ...((s.msg || []).length ? { msg: s.msg } : {}), ...((s.listen || []).length ? { listen: s.listen } : {}), ...(s.tap ? { tap: true } : {}), ...((s.guide || []).length ? { guide: s.guide } : {}), ...(s.hunt ? { hunt: true, stories: s.stories || [] } : {}),
        items: s.items.map(x => ({ q: x.q, cue: x.cue, ces: x.ces || X.cueEs(x.cue), key: String(x.key || '').trim(), also: (x.also || []).filter(Boolean), tr: x.tr || '', ...(x.opts ? { opts: x.opts } : {}), ...(String(x.look || '').trim() ? { look: String(x.look).trim() } : {}), ...(String(x.story || '').trim() ? { story: String(x.story).trim() } : {}), ...(x.listen ? { listen: x.listen } : {}), ...(x.mean ? { mean: x.mean } : {}), ...(x.why ? { why: x.why } : {}), ...((x.wrong || []).length ? { wrong: x.wrong } : {}), ...(x.hunt ? { hunt: x.hunt } : {}) })), mode, live: {} };
      if (mode === 'class') { ds.planDate = c.day; ds.time = c.time; if (c.time === 'mas') ds.until = new Date(c.until).toISOString(); }
      else ds.dueAt = new Date(c.due).toISOString();
      try { const r = await window.JUCUM_TASKS.createAssignment({ groupId, targetStudentIds: [], title: X.setLabel(s) + ': ' + s.title + (s.part ? ' · Practice ' + s.part : ''), description: X.describe(ds), dueAt: mode === 'home' ? ds.dueAt : null, gradable: true, xp: doc.extra ? 60 : 40, attachments: [] }); /* TAREA-EXTRA-V1: la extra da más XP */ (r && r.synced === false) ? fail++ : ok++; }
      catch (e) { fail++; }
    }
    setBusy(false);
    if (fail) { setErr(`Se guardaron ${ok}. ${fail} quedaron solo en este equipo (sin internet): se reintentan solas al abrir Tareas.`); return; }
    onDone(ok);
  };
  return (
    <div className="modal-backdrop" onClick={busy ? undefined : onClose}>
      <div className="modal settings-modal" style={{ maxWidth: 760 }} onClick={e => e.stopPropagation()}>
        <div className="modal-head"><div className="modal-title">✍️ Sets de práctica de tu documento</div><button className="modal-close" onClick={onClose} disabled={busy}>✕</button></div>
        <div className="modal-body">
          <div style={{ flexShrink: 0, background: '#F6F8FD', border: '1px solid #DCE4F7', borderRadius: 14, padding: '11px 13px', marginBottom: 12, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 26 }}>📄</span>
            <div style={{ flex: 1, minWidth: 200 }}><div style={{ fontWeight: 900, fontSize: 15 }}>{doc.title || fileName}{doc.extra ? <span style={{ marginLeft: 8, fontSize: 11.5, fontWeight: 900, background: '#F3E5F5', color: '#7B1FA2', borderRadius: 12, padding: '2px 9px', verticalAlign: 'middle' }}>✨ Extra · opcional · +60 XP</span> : null}</div><div style={{ fontSize: 12, fontWeight: 700, color: '#5A6A90' }}>{sets.length} set{sets.length === 1 ? '' : 's'} · {sets.reduce((n, s) => n + s.items.length, 0)} ejercicios · {group.name || 'grupo'}</div></div>
            <button className="att-btn" disabled={tvBusy} onClick={() => fileRef.current && fileRef.current.click()}>{tvBusy ? 'Leyendo…' : '＋ Versión del teacher (Answer / Also)'}</button>
            <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" style={{ display: 'none' }} onChange={e => { addTeacher(e.target.files[0]); e.target.value = ''; }} />
          </div>
          {err && <div className="err" style={{ marginBottom: 12 }}>⚠ {err}</div>}
          <div style={{ flexShrink: 0, background: '#EEF2FC', border: '1px solid #C9D4F0', borderRadius: 11, padding: '9px 12px', fontSize: 12.8, fontWeight: 700, color: '#1F3A8A', lineHeight: 1.5, marginBottom: 12 }}>
            {doc.suggest === 'split' ? <>📌 Tu documento dice <i>“{doc.intro}”</i>: te marqué la práctica 1 <b>en clase</b> y la 2 <b>para casa</b>. Cámbialo con un toque.</> : <>📌 {doc.intro ? <>Tu documento dice <i>“{doc.intro}”</i>: </> : null}<b>elige tú</b> qué hacer con cada set.</>}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10, fontSize: 12, fontWeight: 800, color: 'var(--text-soft)' }}>Atajo:
            <button className="preset" onClick={() => setCfg(c => { const o = { ...c }; sets.forEach(s => o[s.id] = { ...o[s.id], dest: 'cls' }); return o; })}>🏫 Todo en clase</button>
            <button className="preset" onClick={() => setCfg(c => { const o = { ...c }; sets.forEach(s => o[s.id] = { ...o[s.id], dest: 'home' }); return o; })}>🏠 Todo para casa</button>
          </div>
          {sets.map((s, si) => { const c = cfg[s.id], k = DS_KIND[s.grade] || DS_KIND.manual, op = open[s.id], am = dsKeyed(s) && s.items.some(x => x.src !== 'teacher' && x.src !== 'ok');
            return (
              <div key={s.id} style={{ border: '1.5px solid ' + (c.dest === 'cls' ? '#CE93D8' : c.dest === 'home' ? '#FFB74D' : 'var(--border)'), borderRadius: 16, marginBottom: 10, overflow: 'hidden', background: '#fff', flexShrink: 0 }}>
                <div style={{ display: 'flex', gap: 11, alignItems: 'flex-start', padding: '12px 13px' }}>
                  <span style={{ flex: 'none', width: 34, height: 34, borderRadius: 10, background: '#EEF2FC', color: '#1F3A8A', fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.step}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 900, fontSize: 15 }}>{X.setLabel(s)}: {s.title}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-soft)', lineHeight: 1.45 }}>{s.en}{s.es ? <> · <i>{s.es}</i></> : null}</div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>{dsChip(s.items.length + ' ejercicios', '#F2F0EA', '#555')}{DS_TYPE[s.kind] && dsChip(DS_TYPE[s.kind], '#EEF2FC', '#1F3A8A')}{dsChip(k.t, k.bg, k.c)}{s.part && dsChip('Practice ' + s.part, '#F2F0EA', '#555')}{dsKeyed(s) && (am ? dsChip('🟨 respuestas propuestas', '#FFF8E1', '#8A5A00') : dsChip('✓ respuestas listas', '#E8F5E9', '#2E7D32'))}</div>
                  </div>
                  <button className="att-btn" onClick={() => setOpen(o => ({ ...o, [s.id]: !o[s.id] }))}>{op ? '▲ Ocultar' : '👁 Ver y revisar'}</button>
                </div>
                {op && (
                  <div style={{ padding: '4px 13px 12px', borderTop: '1px solid var(--border-soft,#F0EDE4)' }}>
                    {s.ex[0] && <div style={{ background: '#F6F8FC', borderRadius: 10, padding: '8px 11px', margin: '8px 0', fontSize: 12.5, fontWeight: 700, color: '#33456E' }}><b>Ejemplo:</b> {s.ex[0]} → <i>{s.ex[1]}</i></div>}
                    {(s.msg || []).length > 0 && <div style={{ background: '#E0F2F1', borderRadius: 10, padding: '8px 11px', margin: '8px 0', fontSize: 12.5, fontWeight: 700, color: '#004D40', lineHeight: 1.5 }}><b>✉️ Mensaje que lee el alumno:</b>{s.msg.map((m, k2) => { const p = dsMsgSplit(m); return <div key={k2}>{p.en}{p.es ? <i style={{ color: '#00796B' }}> · {p.es}</i> : null}</div>; })}</div>}
                    {s.kind === 'word' && <label style={{ ...dsLbl, margin: '8px 0' }}>Banco de palabras
                      <input className="input-text" style={dsIn} value={s.bankTxt != null ? s.bankTxt : (s.bank || []).join(' · ')} placeholder="(opcional) palabras separadas con · o coma · el alumno las toca" onChange={e => { const v = e.target.value; setSets(ss => ss.map((z, k2) => k2 !== si ? z : { ...z, bankTxt: v, bank: v.split(/\s*[·•,;|\/]\s*/).map(t => t.trim()).filter(Boolean) })); }} /></label>}
                    {s.items.map((x, ii) => (
                      <div key={ii} style={{ display: 'grid', gridTemplateColumns: '22px minmax(0,1fr)', gap: 8, padding: '7px 0', borderBottom: '1px dashed #F0EDE4' }}>
                        <span style={{ fontWeight: 900, color: '#1F3A8A', fontSize: 13 }}>{ii + 1}.</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <div style={{ fontSize: 13, fontWeight: 800 }}>{x.q} {x.cue && dsChip(x.cue, '#EDE7F6', '#4527A0')}</div>
                          {x.opts && <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>{x.opts.map((o, k2) => { const on = X.norm(o) === X.norm(x.key || ''); return <button key={k2} type="button" title="Marcar como la respuesta correcta" onClick={() => setItem(si, ii, { key: o, src: 'ok' })} style={{ border: '1.5px solid ' + (on ? '#66BB6A' : 'var(--border)'), background: on ? '#E8F5E9' : '#fff', color: on ? '#1B5E20' : '#444', borderRadius: 9, padding: '4px 10px', fontWeight: 800, fontSize: 12.5, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', flex: 'none' }}>{on ? '✓ ' : ''}({'abcd'[k2]}) {o}</button>; })}</div>}
                          <label style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', fontSize: 11, fontWeight: 800, color: 'var(--text-soft)' }}>🌐 Traducción
                            <input className="input-text" style={{ flex: 1, minWidth: 180, padding: '5px 8px', fontSize: 12.5 }} value={x.tr || ''} placeholder="(opcional) cómo se dice en español" onChange={e => setItem(si, ii, { tr: e.target.value })} /></label>
                          {s.grade !== 'manual' && <label style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', fontSize: 11, fontWeight: 800, color: 'var(--text-soft)' }}>{dsKeyed(s) ? 'Answer' : 'Ejemplo (opcional)'}
                            <input className="input-text" style={{ flex: 1, minWidth: 180, padding: '5px 8px', fontSize: 12.5, background: dsKeyed(s) && x.src !== 'teacher' && x.src !== 'ok' ? '#FFF8E1' : '#F7FBF7', borderColor: dsKeyed(s) && !String(x.key || '').trim() ? '#E57373' : undefined }} value={x.key || ''} onChange={e => setItem(si, ii, { key: e.target.value, src: 'ok' })} /></label>}
                          {s.kind === 'combine' && (() => { const alts = X.combineAlts(x.q, x.cue).filter(t => X.norm(t) !== X.norm(x.key || '')); return alts.length ? <div style={{ fontSize: 11, fontWeight: 700, color: '#2E7D32', lineHeight: 1.45 }}>✓ También acepto solo: {alts.map(t => '«' + t + '»').join(' · ')}</div> : null; })()}
                          {x.opts && String(x.key || '').trim() && !x.opts.some(o => X.norm(o) === X.norm(x.key)) && <div style={{ fontSize: 11, fontWeight: 800, color: '#C62828' }}>⚠ La respuesta no es ninguna de las opciones: toca la correcta.</div>}
                          {dsKeyed(s) && <label style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', fontSize: 11, fontWeight: 800, color: 'var(--text-soft)' }}>También vale
                            <input className="input-text" style={{ flex: 1, minWidth: 180, padding: '5px 8px', fontSize: 12.5 }} value={x.alsoTxt != null ? x.alsoTxt : (x.also || []).join(' | ')} placeholder="otras formas correctas, separadas con |" onChange={e => setItem(si, ii, { alsoTxt: e.target.value, also: e.target.value.split('|').map(t => t.trim()).filter(Boolean) })} /* DOCSETS-ESPACIOS-V1 (03-nov) · se guarda el texto tal cual mientras se escribe: antes se recortaba en cada tecla y no dejaba poner espacios */ /></label>}
                          {s.grade === 'sent' && <label style={dsLbl}>📖 Source<input className="input-text" style={dsIn} value={x.story || ''} placeholder="(opcional) la oración de la historia · también vale · el alumno no la ve" onChange={e => setItem(si, ii, { story: e.target.value })} /></label>}
                          {(DS_TYPE[s.kind] || s.grade === 'sent' || x.look) && <label style={dsLbl}>🔎 Look in<input className="input-text" style={dsIn} value={x.look || ''} placeholder="(opcional) dónde buscar · el alumno lo ve" onChange={e => setItem(si, ii, { look: e.target.value })} /></label>}
                        </div>
                      </div>))}
                    {dsKeyed(s) && am && <button className="att-btn" style={{ marginTop: 8, borderColor: '#81C784', color: '#2E7D32' }} onClick={() => setSets(ss => ss.map((z, k2) => k2 !== si ? z : { ...z, items: z.items.map(y => ({ ...y, src: y.src === 'teacher' ? 'teacher' : 'ok' })) }))}>✓ Confirmar las {s.items.length} respuestas</button>}
                    {s.grade === 'sent' && <div className="settings-hint" style={{ marginTop: 6 }}>Vale si coincide con Answer, También vale o Source (mayúsculas, tildes, comas y contracciones no cuentan; Lucía ↔ She se cruza solo). Si tiene un error que la plataforma sabe nombrar (artículo, tiempo del verbo, preposición…) sale ✘ con la pista. Si lo dice con otras palabras, te llega como “🟨 por revisar”.</div>}
                    {s.grade === 'rule' && <div className="settings-hint" style={{ marginTop: 6 }}>Vale si conserva la oración y responde la pregunta (lugar / momento / manera). Lo dudoso te llega como “🟨 por revisar”; al alumno le decimos que <b>no es un error</b>.</div>}
                  </div>)}
                <div style={{ padding: '10px 13px 12px', borderTop: '1px solid #F0EDE4', background: '#FCFBF8' }}>
                  <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.05em', textTransform: 'uppercase', color: '#555', marginBottom: 6 }}>¿Dónde se hace este set? (elige uno)</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 6 }}>
                    <button style={dsBtn(c.dest === 'no', DS_NO)} onClick={() => setC(s.id, { dest: 'no' })}>🚫 No asignar</button>
                    <button style={dsBtn(c.dest === 'cls', DS_CLS)} onClick={() => setC(s.id, { dest: 'cls' })}>🏫 En clase<div style={{ fontSize: 10.5, fontWeight: 700, opacity: .8 }}>en un día de tu plan</div></button>
                    <button style={dsBtn(c.dest === 'home', DS_HOME)} onClick={() => setC(s.id, { dest: 'home' })}>🏠 Para casa<div style={{ fontSize: 10.5, fontWeight: 700, opacity: .8 }}>con fecha de entrega</div></button>
                  </div>
                  {c.dest === 'cls' && <>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 9, alignItems: 'center' }}><span style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-soft)' }}>En la clase del:</span>
                      {plans.map(p => <button key={p.id || p.date} style={dsBtn(c.day === p.date, DS_CLS)} onClick={() => setC(s.id, { day: p.date })}>{dsDayLabel(p.date)}<div style={{ fontSize: 10.5, fontWeight: 700, opacity: .8 }}>{p.startTime || ''} · {p.sessionLabel || p.moduleName || 'plan'}</div></button>)}
                      <input type="date" className="input-text" style={{ padding: '6px 8px', fontSize: 12.5, width: 'auto' }} value={c.day} onChange={e => setC(s.id, { day: e.target.value })} title="Otro día" /></div>
                    {!plans.some(p => p.date === c.day) && <div className="settings-hint" style={{ marginTop: 4 }}>Ese día aún no tiene plan de clase: la actividad igual te espera en el ▶ Modo clase cuando lo crees.</div>}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}><span style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-soft)' }}>⏱ Tiempo:</span>
                      {DS_TIMES.map(t => <button key={t} style={dsBtn(c.time === t, DS_CLS)} onClick={() => setC(s.id, { time: t })}>{t} min</button>)}
                      <input type="number" min="1" max="180" className="input-text" style={{ width: 72, padding: '6px 8px', fontSize: 12.5 }} placeholder="min" value={typeof c.time === 'number' && !DS_TIMES.includes(c.time) ? c.time : ''} onChange={e => +e.target.value > 0 && setC(s.id, { time: +e.target.value })} />
                      <button style={dsBtn(c.time === 'fin', DS_CLS)} onClick={() => setC(s.id, { time: 'fin' })}>Hasta el final de la clase</button>
                      <button style={dsBtn(c.time === 'mas', DS_CLS)} onClick={() => setC(s.id, { time: 'mas' })}>Más allá de la clase…</button></div>
                    {c.time === 'mas' && <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6, flexWrap: 'wrap' }}><span style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-soft)' }}>Abierta hasta:</span><input type="datetime-local" className="input-text" style={{ width: 'auto', padding: '6px 8px' }} value={c.until} onChange={e => setC(s.id, { until: e.target.value })} /></div>}
                    <div className="settings-hint" style={{ marginTop: 6 }}>Puedes cambiar el tiempo después, incluso en plena clase (＋5 min, hasta una hora exacta o 🔒 cerrar ya).</div>
                  </>}
                  {c.dest === 'home' && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 9, alignItems: 'center' }}><span style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-soft)' }}>Entrega hasta:</span>
                    <input type="datetime-local" className="input-text" style={{ width: 'auto', padding: '6px 8px' }} value={c.due} onChange={e => setC(s.id, { due: e.target.value })} />
                    <button className="preset" onClick={() => setC(s.id, { due: nextHome })}>Antes de la próxima clase</button></div>}
                </div>
              </div>); })}
          <div style={{ position: 'sticky', bottom: -1, flexShrink: 0, zIndex: 2, background: '#fff', borderTop: '1.5px solid var(--border)', padding: '11px 0 2px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 220, fontSize: 12.5, fontWeight: 800, color: '#444', lineHeight: 1.55 }}>
              {chosen.length ? <>{sets.filter(s => cfg[s.id].dest === 'cls').length} 🏫 en clase · {sets.filter(s => cfg[s.id].dest === 'home').length} 🏠 para casa{amber ? <> · 🟨 al publicar se dan por buenas las respuestas propuestas</> : null}</> : 'Elige 🏫 o 🏠 en al menos un set.'}
              <div style={{ fontSize: 11.5, color: 'var(--text-soft)' }}>🏫 = participación de clase · 🏠 = cuenta como tarea cumplida.</div>
            </div>
            <button className="btn-cancel" onClick={onClose} disabled={busy}>Cancelar</button>
            <button className="btn-save" disabled={busy || !chosen.length} onClick={publish}>{busy ? 'Publicando…' : amber ? '✓ Confirmar respuestas y publicar' : '✓ Publicar'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════ 2 · TABLERO / RESULTADOS (teacher) ═══════════ */
function dsUseSubs(aid, ms) {
  const [rows, setRows] = dsUS(null); const [tick, setTick] = dsUS(0);
  dsUE(() => { let stop = false; const go = async () => { const r = await DSX().fetchSubs(aid); if (stop) return; if (r) setRows(r); else setRows(p => (p && !p._loc) ? p : dsLocalRows(aid)); };
    go(); const id = ms ? setInterval(() => { if (document.visibilityState !== 'hidden') go(); }, ms) : null; return () => { stop = true; if (id) clearInterval(id); }; }, [aid, ms, tick]);
  return [rows, () => setTick(t => t + 1), setRows];
}
function dsRowsBy(rows) { const o = {}; (rows || []).forEach(r => { o[r.student_id] = r; }); return o; }
function DocSetBoard({ a, ds, onView }) {
  const X = DSX(); const [rows] = dsUseSubs(a.id, 8000); const by = dsRowsBy(rows); const roster = dsRosterFor(a, rows); const n = ds.items.length;
  const info = roster.map(s => { const r = by[s.id], z0 = r ? X.unpack(r.text) : null, an = z0 ? X.upgrade(ds, z0).ans : null, res = (an && an.res) || [], k = res.filter(Boolean).length, done = !!(r && r.status !== 'draft');
    const stuck = r && !done && k < n && (Date.now() - new Date(r.submitted_at).getTime()) > 3 * 60000; return { s, r, an, res, k, done, stuck, g: done ? r.grade : null, at: r ? new Date(r.submitted_at).getTime() : 0 }; });
  const sent = info.filter(x => x.done).sort((p, q) => p.at - q.at);
  const fails = ds.items.map((it, i) => info.filter(x => x.res[i] === 'bad').length); const mx = Math.max(0, ...fails), hard = fails.indexOf(mx);
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ fontSize: 12, fontWeight: 800, color: DS_PUR, marginBottom: 6 }}>👆 Toca a un alumno para ver su actividad mientras la hace · {sent.length}/{roster.length} entregaron</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))', gap: 7 }}>
        {info.map(x => (
          <button key={x.s.id} onClick={() => x.k ? onView(x.s.id) : null} title={x.k ? 'Ver su actividad' : 'Aún no responde'} style={{ textAlign: 'left', border: '1px solid ' + (x.stuck ? '#FFB74D' : 'var(--border)'), background: x.stuck ? '#FFF8E1' : x.done ? '#F5FBF5' : '#FAFAF6', borderRadius: 11, padding: '8px 10px', cursor: x.k ? 'pointer' : 'default', fontFamily: 'inherit', opacity: x.k || x.done ? 1 : .6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, fontWeight: 800, fontSize: 13 }}><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dsName(x.s)}</span><span style={{ fontSize: 11, color: '#2E7D32' }}>{x.done ? (x.g != null ? x.g + '%' : '✓') : x.k ? x.k + '/' + n : ''}</span></div>
            <div style={{ display: 'flex', gap: 3, marginTop: 6 }}>{ds.items.map((it, i) => { const v = x.res[i]; return <i key={i} style={{ flex: 1, height: 7, borderRadius: 4, background: v === 'ok' || v === 'okd' ? '#66BB6A' : v === 'rev' ? '#90CAF9' : v === 'bad' ? '#FFB74D' : '#E3E8F0' }}></i>; })}</div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-soft)', marginTop: 4 }}>{x.k ? '👁 ' : ''}{x.done ? 'Entregó · ' + (sent.indexOf(x) + 1) + '.º' : x.stuck ? '⚠ Trabado en el ' + (x.k + 1) + ' hace +3 min' : x.k ? 'Va en el ' + (x.k + 1) : 'No ha entrado'}</div>
          </button>))}
      </div>
      {mx > 0 && <div style={{ marginTop: 10, fontSize: 12.5, fontWeight: 700, color: '#555', background: '#F6F8FC', borderRadius: 10, padding: '8px 10px', lineHeight: 1.5 }}>📍 <b>Dónde se traban:</b> {hard + 1}. {ds.items[hard].q}{ds.items[hard].cue ? ' (' + ds.items[hard].cue + ')' : ''} · {mx} alumno{mx > 1 ? 's' : ''}.{ds.items[hard].key ? <> Respuesta: <i>{ds.items[hard].key}</i>.</> : null} Buen momento para explicarlo en la pizarra.</div>}
    </div>);
}
function DocSetStudentView({ a, ds, rows, who, order, onClose, onChanged }) {
  const X = DSX(), N = window.JUCUM_NOTIF; const by = dsRowsBy(rows); let roster = dsRosterFor(a, rows).filter(s => by[s.id]);
  if (order && order.length) roster = roster.slice().sort((p, q) => { const i = order.indexOf(p.id), j = order.indexOf(q.id); return (i < 0 ? 1e9 : i) - (j < 0 ? 1e9 : j); });
  const [sid, setSid] = dsUS(who); const [cmt, setCmt] = dsUS(''); const [busy, setBusy] = dsUS(false); const [cmEd, setCmEd] = dsUS({}); const [cmSv, setCmSv] = dsUS({}); const [cmBusy, setCmBusy] = dsUS('');
  const idx = roster.findIndex(s => s.id === sid), s = roster[idx]; if (!s || !ds || !ds.items) return null;
  const row = by[s.id], an = X.upgrade(ds, X.unpack(row.text) || { ans: [], res: [], tr: [] }).ans, res = an.res || [], live = ds.mode === 'class' && X.liveState(ds) === 'open';
  const g = X.score(ds, res), nr = X.nRev(res), ntr = (an.tr || []).filter(Boolean).length;
  const decide = async (i, ok) => { setBusy(true); await X.setItemResult(a, ds, s.id, row, i, ok ? 'ok' : 'bad'); if (N) N.pushNotif(s.id, { type: 'assignment', title: '✅ Tu profe revisó tu respuesta', body: `“${a.title}”, ejercicio ${i + 1}: ${ok ? 'está bien' : 'mira la respuesta correcta'}.`, link: 'tasks' }); setBusy(false); onChanged(); };
  /* 💬 DOCSETS-COMENTARIO-V1 (06-nov · pedido del teacher): una línea de comentario por ejercicio, debajo de la respuesta del alumno. Lo ve el alumno en su entrega + campanita. */
  const saveCm = async (i, txt) => { const k = s.id + ':' + i, t = String(txt || '').trim(); setCmBusy(k); const r = await X.setItemComment(a, ds, s.id, row, i, t); setCmBusy(''); if (!r) { alert('No se pudo guardar el comentario (sin conexión). Inténtalo de nuevo.'); return; } setCmSv(o => ({ ...o, [k]: t })); setCmEd(o => { const z = { ...o }; delete z[k]; return z; }); if (N && t) N.pushNotif(s.id, { type: 'assignment', title: '💬 Tu profe comentó tu respuesta', body: `“${a.title}”, ejercicio ${i + 1}: ${t}`, link: 'tasks' }); onChanged(); };
  const darBuena = async (i) => {
    const txt = (an.ans || [])[i]; if (!txt) return; setBusy(true);
    const upd = await X.patch(a, d => { d.items[i].also = (d.items[i].also || []).concat([txt]); });
    let c = 0; for (const r of rows || []) { const z = X.unpack(r.text); if (z && (z.res || [])[i] === 'bad' && X.norm((z.ans || [])[i]) === X.norm(txt)) { await X.setItemResult(a, ds, r.student_id, r, i, 'ok'); c++; if (N) N.pushNotif(r.student_id, { type: 'assignment', title: '✅ Tu profe aceptó tu respuesta', body: `“${a.title}”, ejercicio ${i + 1}.`, link: 'tasks' }); } }
    setBusy(false); alert(`✔ “${txt}” ahora es válida. Se aceptó para ${c} alumno${c === 1 ? '' : 's'}.`); onChanged(upd);
  };
  const FB = (v) => v === 'ok' ? ['#E8F5E9', '#1B5E20', '✔ Vio: ¡Correcto!'] : v === 'okd' ? ['#F1F8E9', '#33691E', '✔ Correcto · vale completo (aviso: mayúscula, tilde o signo final)'] : v === 'rev' ? ['#E3F2FD', '#0D47A1', '📝 Vio: “la revisa tu profe · no es un error”'] : v === 'bad' ? ['#FFF3E0', '#8A4B00', '✘ Vio: “Todavía no”'] : v === 'pen' ? ['#FFEBEE', '#B71C1C', '✘ Lo encontró, pero se le restó por tocar una palabra que estaba bien'] : ['#F2F0EA', '#666', live ? '⏳ Aún no lo responde' : '⬜ En blanco'];
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal settings-modal" style={{ maxWidth: 640, background: '#F0F7FF' }} onClick={e => e.stopPropagation()}>
        <div className="modal-head" style={{ background: '#fff', gap: 8 }}>
          <button className="att-btn" disabled={idx <= 0} onClick={() => setSid(roster[idx - 1].id)}>◀</button>
          <div className="modal-title" style={{ flex: 1, textAlign: 'center' }}>👁 {dsName(s)}{live && <span style={{ marginLeft: 6 }}>{dsChip('● en vivo', DS_PURL, DS_PUR)}</span>}{s._away && <span style={{ marginLeft: 6 }}>{dsChip('ya no está en este grupo', '#ECEAE3', '#6f6a5c')}</span>}</div>
          <button className="att-btn" disabled={idx >= roster.length - 1} onClick={() => setSid(roster[idx + 1].id)}>▶</button>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>{row.status === 'draft' ? dsChip(res.filter(Boolean).length + ' de ' + ds.items.length + ' respondidos', '#FFF3E0', '#E65100') : dsChip(g + '/100' + (nr ? ' provisional' : ''), '#E3F2FD', '#1565C0')}{nr > 0 && dsChip('🟨 ' + nr + ' por revisar', '#FFF8E1', '#8A5A00')}{dsChip(ds.mode === 'class' ? '🏫 En clase' : '🏠 Para casa', '#F2F0EA', '#555')}{ntr > 0 && dsChip('🌐 usó Traducir en ' + ntr, '#E3F2FD', '#0D47A1')}<span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-soft)' }}>{idx + 1} de {roster.length} · {a.title}</span></div>
          <div style={{ background: '#fff', borderRadius: 12, padding: '9px 12px', marginTop: 10, fontSize: 13.5, fontWeight: 800 }}>{ds.es || ds.en}<div style={{ fontSize: 12, fontWeight: 700, color: '#5A6A90', fontStyle: 'italic' }}>{ds.en}</div></div>
          {ds.items.map((it, i) => { const v = res[i], t = (an.ans || [])[i], f = FB(v); return (
            <div key={i} style={{ background: '#fff', borderRadius: 14, padding: '11px 12px', marginTop: 10, border: '2px solid ' + (v === 'bad' ? '#FFB74D' : v === 'rev' ? '#90CAF9' : v ? '#A5D6A7' : '#E3E8F0') }}>
              <div style={{ display: 'flex', gap: 8, fontSize: 11, fontWeight: 900, color: '#0D47A1', textTransform: 'uppercase', letterSpacing: '.05em' }}>Ejercicio {i + 1} de {ds.items.length}{(an.tr || [])[i] && <span style={{ marginLeft: 'auto', textTransform: 'none' }}>🌐 usó Traducir</span>}</div>
              <div style={{ fontSize: 15, fontWeight: 800, margin: '5px 0' }}>{it.q} {it.cue && dsChip(it.cue, '#EDE7F6', '#4527A0')}</div>
              {it.opts && <div style={{ fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 5 }}>Opciones: {it.opts.map((o, k2) => '(' + 'abcd'[k2] + ') ' + o).join(' · ')}</div>}
              {it.story && <div style={{ fontSize: 12, fontWeight: 700, color: '#AD1457', background: '#FFF5F8', borderRadius: 8, padding: '4px 8px', marginBottom: 5 }}>📖 De la historia: {it.story}</div>}
              <div style={{ border: '2px solid #BBDEFB', borderRadius: 11, padding: '8px 10px', fontSize: 14.5, fontWeight: 700, background: '#F9FBFF', color: t ? '#1f2a44' : '#9A9484', fontStyle: t ? 'normal' : 'italic' }}>{t || 'en blanco'}</div>
              <div style={{ marginTop: 8, borderRadius: 10, padding: '7px 10px', fontSize: 12.5, fontWeight: 800, background: f[0], color: f[1] }}>{f[2]}{v === 'bad' && (an.fb || [])[i] ? <> · 💡 {an.fb[i]}</> : null}{(v === 'bad' || (!v && !live)) && it.key ? <> · Respuesta: <u style={{ textDecoration: 'none', background: 'rgba(255,255,255,.7)', borderRadius: 6, padding: '1px 5px' }}>{it.key}</u></> : null}</div>
              {(v === 'rev' || v === 'bad') && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {v === 'bad' && dsKeyed(ds)
                  ? <button className="att-btn" disabled={busy} style={{ borderColor: '#81C784', color: '#2E7D32' }} onClick={() => darBuena(i)}>✔ Dar por buena (para todos)</button>
                  : <button className="att-btn" disabled={busy} style={{ borderColor: '#81C784', color: '#2E7D32' }} onClick={() => decide(i, true)}>✔ Está bien</button>}
                {v === 'rev' && <button className="att-btn" disabled={busy} style={{ borderColor: '#EF9A9A', color: '#C62828' }} onClick={() => decide(i, false)}>✘ Corregir</button>}
              </div>}
              {/* DOCSETS-COMENTARIO-BORRADOR-V1: también en borradores */ (() => { const k = s.id + ':' + i, sv = cmSv[k] != null ? cmSv[k] : String((an.cm || [])[i] || ''), val = cmEd[k] != null ? cmEd[k] : sv, dirty = val.trim() !== sv; return (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 8 }}>
                  <span style={{ fontSize: 14 }}>💬</span>
                  <input className="input-text" style={{ flex: 1, minWidth: 0, padding: '6px 9px', fontSize: 13 }} value={val} placeholder={'Comentario sobre esta respuesta (lo ve ' + dsFirst(s) + ')…'} onChange={e => { const v2 = e.target.value; setCmEd(o => ({ ...o, [k]: v2 })); }} onKeyDown={e => { if (e.key === 'Enter' && dirty && cmBusy !== k) saveCm(i, val); }} />
                  {dirty ? <button className="att-btn" disabled={cmBusy === k} onClick={() => saveCm(i, val)}>{cmBusy === k ? 'Guardando…' : 'Guardar'}</button> : sv ? <span style={{ fontSize: 11.5, fontWeight: 800, color: '#2E7D32', whiteSpace: 'nowrap' }}>✓ Guardado</span> : null}
                </div>); })()}
            </div>); })}
          <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
            <input className="input-text" style={{ flex: 1, minWidth: 200 }} value={cmt} onChange={e => setCmt(e.target.value)} placeholder={`Comentario para ${dsFirst(s)} (le llega a la campanita)…`} />
            <button className="btn-save" disabled={!cmt.trim()} onClick={() => { if (N) N.pushNotif(s.id, { type: 'assignment', title: '💬 Comentario de tu profe', body: `“${a.title}”: ${cmt.trim()}`, link: 'tasks' }); setCmt(''); alert('💬 Comentario enviado.'); }}>Enviar</button>
          </div>
        </div>
      </div>
    </div>);
}
function DocSetResults({ a: a0, compact }) {
  const X = DSX(); const [a, setA] = dsUS(a0); const ds = X.meta(a) || { items: [] };
  const [rows, refresh] = dsUseSubs(a.id, 0); const by = dsRowsBy(rows); const roster = dsRosterFor(a, rows);
  /* DOCSETS-FIX-V2: al abrir Resultados se guardan las correcciones que SUBEN la nota (respuestas que estaban bien y salieron ✘) */
  const [fixed, setFixed] = dsUS(0); const fixRef = dsUR({});
  dsUE(() => { if (!rows || rows._loc) return; let stop = false; (async () => { let c = 0; for (const r of rows) { const k = r.id + ':' + String(r.text || '').length + ':' + (r.status || ''); if (fixRef.current[k]) continue; fixRef.current[k] = 1; try { if (await X.persistUpgrade(a, ds, r, true)) c++; } catch (e) {} } if (!stop && c) { setFixed(f => f + c); refresh(); } })(); return () => { stop = true; }; }, [rows]);
  const closedHome = ds.mode === 'home' && a.dueAt && new Date(a.dueAt).getTime() < Date.now();
  const [view, setView] = dsUS(null); const [editDue, setEditDue] = dsUS(false); const [due, setDue] = dsUS(dsLocalInput(a.dueAt));
  const [flt, setFlt] = dsUS('all');
  /* 🔁 TAREA-REHACER-V1: casillas + «🔁 Dar otra oportunidad» + ventana 📈 Notas (todas las veces que la hizo) */
  const [sel, setSel] = dsUS({}); const [rdue, setRdue] = dsUS(() => { const d = new Date(Date.now() + 3 * 86400000); d.setHours(23, 59, 0, 0); return dsLocalInput(d.toISOString()); }); const [hist, setHist] = dsUS(null); const [rBusy, setRBusy] = dsUS(false);
  /* TAREAS-ENTREGAS-V1: arriba el resumen (cada recuadro filtra), abajo una línea tocable por alumno: por revisar → entregaron → en curso → faltan */
  const nIt = (ds.items || []).length, cls = ds.mode === 'class';
  const info = roster.map(s => { const r = by[s.id], z0 = r ? X.unpack(r.text) : null, z = z0 ? X.upgrade(ds, z0).ans : null, res = (z && z.res) || [], k = res.filter(Boolean).length, nr = X.nRev(res), done = !!(r && r.status !== 'draft');
    const rp = done ? X.redoPending(ds, s.id, z0) : null, ro = rp && (!rp.due || Date.parse(rp.due) >= Date.now()) ? rp : null;
    return { s, r, k, nr, done, g: done ? X.score(ds, res) : null, st: !r ? 'miss' : nr ? 'rev' : done ? 'done' : 'draft', at: r && r.submitted_at ? new Date(r.submitted_at).getTime() : 0, z: z0, hist: X.histOf(z0), rp, ro }; });
  const RANK = { rev: 0, done: 1, draft: 2, miss: 3 };
  const sorted = info.slice().sort((p, q) => RANK[p.st] - RANK[q.st] || (!!p.s._away - !!q.s._away) || (p.st === 'miss' ? dsName(p.s).localeCompare(dsName(q.s)) : p.at - q.at));
  const pend = info.reduce((n, x) => n + x.nr, 0), nDone = info.filter(x => x.done).length, nRevS = info.filter(x => x.nr).length, nMiss = info.length - nDone;
  const gs = info.filter(x => x.done && x.g != null).map(x => x.g), avg = gs.length ? Math.round(gs.reduce((p, q) => p + q, 0) / gs.length) : null;
  const shown = sorted.filter(x => flt === 'all' || (flt === 'done' && x.done) || (flt === 'rev' && x.nr) || (flt === 'miss' && !x.done));
  const order = sorted.filter(x => x.r).map(x => x.s.id);
  const showCk = !cls && nDone > 0, selIds = Object.keys(sel).filter(k => sel[k] && info.some(x => x.s.id === k && x.done && !x.ro));
  const doRedo = async () => { if (!selIds.length) return; const iso = rdue ? new Date(rdue).toISOString() : null; if (!iso || Date.parse(iso) < Date.now()) { alert('Elige una fecha límite que todavía no haya pasado.'); return; }
    setRBusy(true); const u = await X.giveRedo(a, selIds, iso); setRBusy(false); if (!u) { alert('No se pudo guardar. Revisa tu internet e inténtalo de nuevo.'); return; } setA(u); setSel({}); if (u._synced === false) alert('Se guardó en este equipo, pero todavía no en la nube (sin internet). Se sube sola al abrir Tareas con conexión.'); };
  const saveDue = async () => { const iso = new Date(due).toISOString(); const u = await X.patch(a, d => { d.dueAt = iso; }); if (u) { setA(u); X.notifyGroup(a, '⏰ Tu profe cambió el plazo', `“${a.title}” · ahora hasta ${dsFmt(iso)}.`, 'tasks'); } setEditDue(false); };
  const tile = (k, big, label, col) => { const on = flt === k; return (
    <button key={k} onClick={() => setFlt(on ? 'all' : k)} title={on ? 'Ver a todos' : 'Ver solo estos'} style={{ border: '1.5px solid ' + (on ? '#1F3A8A' : 'var(--border)'), background: on ? '#EEF2FC' : '#fff', borderRadius: 13, padding: '8px 11px', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', boxShadow: on ? '0 2px 8px rgba(31,58,138,.15)' : 'none' }}>
      <b style={{ display: 'block', fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 20, lineHeight: 1.15, color: col || 'inherit' }}>{big}</b>
      <span style={{ fontSize: 11.5, fontWeight: 800, color: on ? '#1F3A8A' : '#6f6f6f' }}>{label}</span></button>); };
  return (
    <div className={compact ? '' : 'scard'} style={compact ? { marginTop: 10 } : { marginTop: 14 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
        <div className="sec-title" style={{ flex: 1 }}>📊 Resultados · {a.title}</div>
        {cls ? dsChip('🏫 participación de clase', DS_PURL, DS_PUR) : dsChip('🏠 cuenta como tarea', '#FFF3E0', '#BF360C')}
        <button className="att-btn" onClick={refresh} title="Volver a leer las entregas">🔄</button>
      </div>
      {ds.mode === 'home' && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10, fontSize: 12.5, fontWeight: 800, color: '#555' }}>⏰ Entrega hasta {dsFmt(a.dueAt) || 'sin fecha'}
        {editDue ? <><input type="datetime-local" className="input-text" style={{ width: 'auto', padding: '5px 8px' }} value={due} onChange={e => setDue(e.target.value)} /><button className="btn-save" onClick={saveDue}>Guardar</button><button className="btn-cancel" onClick={() => setEditDue(false)}>Cancelar</button></> : <button className="att-btn" onClick={() => setEditDue(true)}>✏️ Cambiar entrega</button>}</div>}
      {rows === null ? <div className="settings-hint">Cargando entregas…</div> : <>
        {rows._loc && <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', background: '#FFF8E1', border: '1px solid #F0C66B', color: '#7A4E00', borderRadius: 12, padding: '8px 12px', marginBottom: 10, fontSize: 12.5, fontWeight: 800, lineHeight: 1.45 }}><span style={{ flex: 1, minWidth: 200 }}>⚠️ No pude leer las entregas de la nube. Te muestro lo guardado en este equipo (puede faltar alguna).</span><button className="att-btn" onClick={refresh}>🔄 Reintentar</button></div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(118px,1fr))', gap: 7, marginBottom: 10 }}>
          {tile('done', '✅ ' + nDone + '/' + info.length, cls ? 'Respondieron' : 'Entregaron')}
          {tile('rev', '🟨 ' + nRevS, 'Por revisar' + (pend ? ' · ' + pend + ' resp.' : ''), nRevS ? '#B26A00' : null)}
          {tile('miss', '⏳ ' + nMiss, cls ? 'No terminaron' : 'Faltan')}
          <div style={{ border: '1.5px solid var(--border)', borderRadius: 13, padding: '8px 11px', background: '#FAFAF6' }}><b style={{ display: 'block', fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 20, lineHeight: 1.15 }}>📈 {avg != null ? avg : '—'}</b><span style={{ fontSize: 11.5, fontWeight: 800, color: '#6f6f6f' }}>Promedio{gs.length ? ' de ' + gs.length : ''}</span></div>
        </div>
        {showCk && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', background: selIds.length ? DS_PURL : '#FAFAF6', border: '1.5px solid ' + (selIds.length ? '#CE93D8' : 'var(--border)'), borderRadius: 12, padding: '8px 12px', marginBottom: 10, fontSize: 12.5, fontWeight: 800, color: selIds.length ? '#4A1466' : '#6f6f6f', lineHeight: 1.45 }}>
          <span style={{ flex: '1 1 220px' }}>{selIds.length ? `🔁 ${selIds.length} marcado${selIds.length > 1 ? 's' : ''}: la rehará${selIds.length > 1 ? 'n' : ''} desde cero. Su nota de ahora sigue contando hasta que entregue${selIds.length > 1 ? 'n' : ''}.` : '🔁 ¿Quieres que alguien la vuelva a hacer? Marca ☐ a los alumnos que ya entregaron.'}</span>
          {selIds.length > 0 && <><label style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>⏰ hasta <input type="datetime-local" className="input-text" style={{ width: 'auto', padding: '5px 8px' }} value={rdue} onChange={e => setRdue(e.target.value)} /></label>
            <button className="btn-save" disabled={rBusy || !rdue} onClick={doRedo} style={{ background: DS_PUR, whiteSpace: 'nowrap' }}>{rBusy ? 'Guardando…' : '🔁 Dar otra oportunidad'}</button>
            <button className="btn-cancel" onClick={() => setSel({})}>Cancelar</button></>}
        </div>}
        <div style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          {fixed > 0 && <div style={{ background: '#E8F5E9', color: '#1B5E20', fontSize: 12.5, fontWeight: 800, padding: '8px 12px', borderBottom: '1px solid #C8E6C9', lineHeight: 1.45 }}>✨ Corregí {fixed} entrega{fixed > 1 ? 's' : ''}: había respuestas bien escritas que salieron ✘ (por ejemplo, unir sin repetir el sujeto: “Tomás sees a ship and a bridge.”). Su nota subió y les avisé por la campanita.</div>}
          {shown.length === 0 && <div className="settings-hint" style={{ padding: '14px 12px', margin: 0, background: '#fff' }}>{flt === 'rev' ? '🎉 Nada por revisar.' : flt === 'miss' ? '🎉 Todos entregaron.' : flt === 'done' ? 'Todavía nadie entrega.' : 'No hay alumnos en este grupo.'}</div>}
          {shown.map(x => { const { s, r, k, nr, done } = x;
            return (
              <div key={s.id} onClick={r ? () => setView(s.id) : undefined} title={r ? 'Ver su actividad' : ''} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '9px 12px', borderBottom: '1px solid #F0EDE4', flexWrap: 'wrap', background: x.st === 'rev' ? '#FFFCF2' : '#fff', cursor: r ? 'pointer' : 'default' }}>
                {showCk && (done && !x.ro ? <input type="checkbox" checked={!!sel[s.id]} onClick={e => e.stopPropagation()} onChange={e => { const v = e.target.checked; setSel(o => ({ ...o, [s.id]: v })); }} title="Darle otra oportunidad" style={{ width: 20, height: 20, accentColor: DS_PUR, flex: 'none', cursor: 'pointer', margin: 0 }} /> : <span style={{ width: 20, flex: 'none' }}></span>)}
                <span style={{ width: 34, height: 34, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 12.5, background: s._away ? '#ECEAE3' : '#E3E9F8', color: s._away ? '#6f6a5c' : '#1F3A8A' }}>{dsIni(s)}</span>
                <div style={{ flex: 1, minWidth: 150 }}>
                  <b style={{ display: 'block', fontSize: 13.8 }}>{dsName(s)}</b>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: x.rp ? DS_PUR : '#8a7f6a' }}>{!r ? (s.username ? '@' + s.username : '') : x.rp ? (x.ro ? '🔁 Rehaciendo' + (x.rp.due ? ' · hasta ' + dsFmt(x.rp.due) : '') : '🔁 Venció su otra oportunidad · sigue su nota') : done ? (cls ? 'Respondió' : 'Entregó') + (r.submitted_at ? ' · ' + dsFmt(r.submitted_at) : '') : 'Empezó · va en ' + k + ' de ' + nIt}{s._away ? ' · ya no está en este grupo' : ''}</span>
                </div>
                {!r ? dsChip(cls ? 'No participó' : 'Aún no entrega', '#FFF3E0', '#E65100') : <>
                  {k < nIt && (done || closedHome) && dsChip('no terminó · ' + k + ' de ' + nIt, '#FFF3E0', '#E65100')}
                  {nr > 0 && dsChip('🟨 ' + nr + ' por revisar', '#FFF8E1', '#8A5A00')}
                  {done && (x.hist.length || x.rp ? <button type="button" onClick={e => { e.stopPropagation(); setHist(s.id); }} title="Ver todas sus notas" style={{ border: '1.5px solid #90CAF9', background: '#E3F2FD', color: '#0D47A1', borderRadius: 20, padding: '3px 10px', fontWeight: 900, fontSize: 11.5, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', display: 'inline-flex', gap: 5, alignItems: 'center' }}>📈 {x.g}/100{nr ? ' provisional' : ''}<span style={{ background: DS_PUR, color: '#fff', borderRadius: 8, padding: '0 6px', fontSize: 10.5 }}>{x.hist.length + 1 + (x.ro ? 1 : 0)}×</span></button> : dsChip(x.g + '/100' + (nr ? ' provisional' : ''), '#E3F2FD', '#1565C0'))}
                  <button className="att-btn" onClick={e => { e.stopPropagation(); setView(s.id); }}>👁 Ver su actividad</button></>}
              </div>); })}
        </div></>}
      {view && dsSafe(<DocSetStudentView a={a} ds={ds} rows={rows} who={view} order={order} onClose={() => setView(null)} onChanged={(u) => { if (u) setA(u); refresh(); }} />, () => setView(null), true)}
      {hist && dsSafe(<DocSetRedoHistory a={a} ds={ds} x={info.find(y => y.s.id === hist)} onClose={() => setHist(null)} onView={() => { const id = hist; setHist(null); setView(id); }} onChanged={(u) => { if (u) setA(u); refresh(); }} />, () => setHist(null), true)}
    </div>);
}
/* 🔁 TAREA-REHACER-V1 · ventana 📈 Notas: cada vez que la hizo (fecha, nota, respuestas) + la oportunidad abierta (✕ Quitar) */
function DocSetRedoHistory({ a, ds, x, onClose, onView, onChanged }) {
  const X = DSX(); const [open, setOpen] = dsUS(-1); const [busy, setBusy] = dsUS(false);
  if (!x || !x.r || !ds || !ds.items) return null;
  const cur = X.snapOf(ds, x.z || {}, x.r); cur.g = x.g; const list = x.hist.concat([cur]);
  const quitar = async () => { if (!window.confirm('¿Quitarle la otra oportunidad a ' + dsFirst(x.s) + '? Se queda con su nota de ahora (' + x.g + ').')) return; setBusy(true); const u = await X.cancelRedo(a, x.s.id); setBusy(false); onChanged(u); onClose(); };
  const nb = { fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 14, color: '#0D1B5A', minWidth: 92 };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal settings-modal" style={{ maxWidth: 540 }} onClick={e => e.stopPropagation()}>
        <div className="modal-head"><div className="modal-title" style={{ flex: 1 }}>📈 Notas de {dsName(x.s)}</div><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-soft)', marginBottom: 10, lineHeight: 1.45 }}>{a.title} · cuenta la <b>última</b> nota. {dsFirst(x.s)} solo ve la última.</div>
          {list.map((h, i) => { const last = i === list.length - 1, on = open === i; return (
            <div key={i} style={{ border: '1.5px solid ' + (last ? '#90CAF9' : 'var(--border)'), background: last ? '#F5FAFF' : '#fff', borderRadius: 12, padding: '9px 12px', marginBottom: 8 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <b style={nb}>{i + 1}.ª vez{i === 0 && list.length > 1 ? ' (original)' : ''}</b>
                <span style={{ flex: 1, minWidth: 120, fontSize: 12, fontWeight: 700, color: '#6B7A93' }}>{h.at ? dsFmt(h.at) : ''}{last ? <> · <b style={{ color: '#0D47A1' }}>la que cuenta</b></> : null}</span>
                <b style={{ fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 20, color: last ? '#0D47A1' : '#6B7A93' }}>{h.g}</b>
                {last ? <button className="att-btn" onClick={onView}>👁 Ver y revisar</button> : <button className="att-btn" onClick={() => setOpen(on ? -1 : i)}>{on ? 'Ocultar' : '👁 Ver'}</button>}
              </div>
              {on && <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 8 }}>{ds.items.map((it, k) => { const v = (h.res || [])[k], t = (h.ans || [])[k]; return (
                <div key={k} style={{ fontSize: 12.5, fontWeight: 700, background: '#F6F8FC', borderRadius: 9, padding: '6px 9px', lineHeight: 1.45 }}><span style={{ color: '#6B7A93' }}>{k + 1}. </span>{v === 'bad' ? '❌' : !v ? '⬜' : v === 'rev' ? '📝' : '✅'} {t || <i style={{ color: '#9A9484' }}>en blanco</i>}{(h.cm || [])[k] ? <div style={{ color: '#4A148C' }}>💬 {h.cm[k]}</div> : null}</div>); })}</div>}
            </div>); })}
          {x.rp && <div style={{ border: '1.5px dashed #CE93D8', borderRadius: 12, padding: '9px 12px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', background: '#FCF6FD' }}>
            <b style={nb}>{list.length + 1}.ª vez</b>
            <span style={{ flex: 1, minWidth: 140, fontSize: 12, fontWeight: 700, color: DS_PUR }}>{x.ro ? '🔁 Abierta' + (x.rp.due ? ' hasta ' + dsFmt(x.rp.due) : '') + ' · aún no la entrega' : '🔁 Venció' + (x.rp.due ? ' el ' + dsFmt(x.rp.due) : '') + ' sin entregar'}</span>
            <button className="att-btn" disabled={busy} style={{ color: '#B23C00' }} onClick={quitar}>✕ Quitar oportunidad</button>
          </div>}
        </div></div></div>);
}

/* ═══════════ 3 · EN EL MODO CLASE (teacher) ═══════════ */
function DocSetClassPanel({ plan }) {
  const X = DSX(), T = window.JUCUM_TASKS; const [tick, setTick] = dsUS(0); const [now, setNow] = dsUS(Date.now());
  const [show, setShow] = dsUS({}); const [edit, setEdit] = dsUS(null); const [view, setView] = dsUS(null); const [busy, setBusy] = dsUS('');
  const closing = dsUR({});
  dsUE(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  dsUE(() => { if (!X || !T || !plan) return; T.getAssignments().forEach(a => { if (a.groupId !== plan.groupId || !X.isClass(a)) return; const d = X.meta(a); if (d.planDate === plan.date && X.liveState(d, now) === 'closed' && d.live && !d.live.closedAt && !closing.current[a.id]) closeNow(a); }); }, [now]);
  if (!X || !T || !plan) return null;
  const list = X.seq(plan.blocks || [], T.getAssignments().filter(a => a.groupId === plan.groupId && X.isClass(a) && X.meta(a).planDate === plan.date)).filter(o => o.t === 's').map(o => o.a);
  if (!list.length) return null;
  const refresh = () => setTick(t => t + 1);
  const openNow = async (a) => { setBusy(a.id); await dsOpenNow(a, plan); setBusy(''); refresh(); };
  const setEnd = async (a, end) => { await X.patch(a, d => { d.live = { ...(d.live || {}), endAt: end.toISOString(), closedAt: null }; }); refresh(); };
  const closeNow = async (a) => { if (closing.current[a.id]) return; closing.current[a.id] = 1; setBusy(a.id); const ds0 = X.meta(a);
    await X.patch(a, d => { d.live = { ...(d.live || {}), closedAt: new Date().toISOString() }; }); await X.closeDrafts(a, ds0); setBusy(''); setShow(s => ({ ...s, [a.id]: 'res' })); refresh(); };
  const saveTime = async (a, p) => { await X.patch(a, d => Object.assign(d, p)); setEdit(null); refresh(); };
  return (
    <div className="scard" style={{ marginBottom: 16, borderColor: '#CE93D8' }}>
      <div className="sec-head"><div className="sec-title">✍️ Actividades de tu documento para esta clase</div><span className="sec-meta">los alumnos solo las ven cuando tocas ▶ Abrir ahora</span></div>
      {list.map(a0 => { const a = T.getAssignments().find(x => x.id === a0.id) || a0; const ds = X.meta(a); const st = X.liveState(ds, now); const left = ds.live && ds.live.endAt ? new Date(ds.live.endAt).getTime() - now : 0;
        return (
          <div key={a.id} id={'ds-' + a.id} style={{ border: '1.5px solid ' + (st === 'open' ? '#BA68C8' : 'var(--border)'), borderRadius: 14, padding: '11px 13px', marginTop: 10, background: st === 'open' ? '#FCF7FD' : st === 'closed' ? '#F7FBF7' : '#fff' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 20 }}>✍️</span>
              <div style={{ flex: 1, minWidth: 180 }}><b style={{ fontSize: 14 }}>{a.title}</b><div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-soft)' }}>{ds.items.length} ejercicios · ⏱ {dsTimeLabel(ds)} · {(DS_KIND[ds.grade] || DS_KIND.manual).t}</div></div>
              {st === 'waiting' && <><button className="att-btn" onClick={() => setEdit(edit === a.id ? null : a.id)}>✏️ Tiempo</button><button className="btn-save" disabled={busy === a.id} onClick={() => openNow(a)}>▶ Abrir ahora</button></>}
              {st === 'open' && <>{dsChip('● En vivo', DS_PURL, DS_PUR)}<span style={{ fontFamily: "'Fredoka',sans-serif", fontSize: 20, fontWeight: 600, color: DS_PUR }}>{dsMMSS(left)}</span></>}
              {st === 'closed' && <>{dsChip('✓ Cerrada', '#E8F5E9', '#2E7D32')}<button className="att-btn" onClick={() => setShow(s => ({ ...s, [a.id]: s[a.id] === 'res' ? null : 'res' }))}>📊 Resultados</button></>}
            </div>
            {edit === a.id && st === 'waiting' && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 9, alignItems: 'center' }}>
              {DS_TIMES.map(t => <button key={t} style={dsBtn(ds.time === t, DS_CLS)} onClick={() => saveTime(a, { time: t })}>{t} min</button>)}
              <input type="number" min="1" max="180" className="input-text" style={{ width: 72, padding: '6px 8px' }} placeholder="min" onKeyDown={e => { if (e.key === 'Enter' && +e.target.value > 0) saveTime(a, { time: +e.target.value }); }} onBlur={e => +e.target.value > 0 && saveTime(a, { time: +e.target.value })} />
              <button style={dsBtn(ds.time === 'fin', DS_CLS)} onClick={() => saveTime(a, { time: 'fin' })}>Hasta el final de la clase</button>
              <input type="datetime-local" className="input-text" style={{ width: 'auto', padding: '6px 8px' }} title="Más allá de la clase: hasta…" onChange={e => e.target.value && saveTime(a, { time: 'mas', until: new Date(e.target.value).toISOString() })} /></div>}
            {st === 'open' && <>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#4A148C', marginTop: 8 }}>Se cierra a las {dsHM(ds.live.endAt)}{left > 86400000 ? ' · ' + dsFmt(ds.live.endAt) : ''}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                <button className="att-btn" onClick={() => setEnd(a, new Date(new Date(ds.live.endAt).getTime() + 5 * 60000))}>＋5 min</button>
                <button className="att-btn" onClick={() => setEnd(a, new Date(new Date(ds.live.endAt).getTime() + 10 * 60000))}>＋10 min</button>
                <button className="att-btn" onClick={() => setEnd(a, new Date(Math.max(dsPlanEnd(plan).getTime(), Date.now() + 60000)))}>Hasta el final de la clase</button>
                <input type="time" className="input-text" style={{ width: 'auto', padding: '5px 8px' }} title="Cerrar a esta hora" onChange={e => { const [h, m] = e.target.value.split(':').map(Number); const d = new Date(); d.setHours(h, m, 0, 0); if (d.getTime() > Date.now()) setEnd(a, d); }} />
                <button className="btn-save" style={{ background: 'linear-gradient(135deg,#E11930,#B71C1C)' }} disabled={busy === a.id} onClick={() => { if (confirm('¿Cerrar ya la actividad? Lo que no respondieron queda en blanco.')) closeNow(a); }}>🔒 Cerrar ya</button>
              </div>
              <DocSetBoard a={a} ds={ds} onView={sid => setView({ a, sid })} />
            </>}
            {st === 'closed' && show[a.id] === 'res' && dsSafe(<DocSetResults a={a} compact />)}
          </div>); })}
      {view && <DocSetViewLoader a={view.a} sid={view.sid} onClose={() => setView(null)} />}
    </div>);
}
function DocSetViewLoader({ a, sid, onClose }) { const [rows, refresh] = dsUseSubs(a.id, 8000); if (!rows) return null; return dsSafe(<DocSetStudentView a={a} ds={DSX().meta(a)} rows={rows} who={sid} onClose={onClose} onChanged={refresh} />, onClose, true); }

/* ═══════════ 4 · ALUMNO ═══════════ */
/* DOCSETS-FIX-V2 (23-oct): el borrador local va POR ALUMNO (antes era solo por tarea: en un equipo compartido el
 * segundo alumno veía y entregaba las respuestas del primero). Las claves viejas (sin alumno) se descartan. */
const DS_DRAFT_KEY = 'jucum_docset_draft_v1';
function dsDraftGet(aid, sid) { try { const o = JSON.parse(localStorage.getItem(DS_DRAFT_KEY) || '{}'); const v = o[aid + '|' + sid]; return v && v.sid === sid ? v : null; } catch (e) { return null; } }
function dsDraftSet(aid, sid, v) { try { const o = JSON.parse(localStorage.getItem(DS_DRAFT_KEY) || '{}'); const lim = Date.now() - 14 * 86400000; Object.keys(o).forEach(k => { if (!o[k] || (o[k]._t || 0) < lim || k.indexOf('|') < 0) delete o[k]; }); const key = aid + '|' + sid; if (v) o[key] = { ...v, sid, _t: Date.now() }; else delete o[key]; if (window.JUCUM_STORE) window.JUCUM_STORE.setJSON(DS_DRAFT_KEY, o); else localStorage.setItem(DS_DRAFT_KEY, JSON.stringify(o)); } catch (e) {} }
/* 🎧 TAREAS-ESCUCHA-V1 · 🤔 TAREAS-SIGNIFICA-V1 · 🧩 TAREAS-BLOQUES-V1 · 🔀 TAREAS-AZAR-V1 (16-nov-2026, aprobado en «Propuesta v2 - Tareas PreA1 M6»)
 * Escuchar (voz del navegador, como los materiales) · «¿Qué significa?» después de comprobar (no cambia la nota) · bloques para tocar ·
 * opciones, bloques y banco al azar por alumno (la nota se compara por TEXTO, nunca por posición; los bloques nunca quedan en el orden correcto). */
const dsRng = (seed) => { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
const dsNrm = (s) => String(s || '').toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
function dsMix(ds0, seed) {
  if (!ds0 || !ds0.items) return ds0; const rnd = dsRng(seed); const mix = (a) => { const o = a.slice(); for (let k = o.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } return o; };
  const ds = { ...ds0, items: ds0.items.map(it => ({ ...it })) }; if ((ds.bank || []).length) ds.bank = mix(ds.bank);
  ds.items.forEach(it => { if (it.opts && it.opts.length > 1) { it.opts = mix(it.opts); return; }
    const q = String(it.q || ''); if (q.indexOf(' / ') < 0) return; const m = q.match(/^(.*?→\s*)?(.+?)(\s*\([^)]*\))?$/); if (!m) return;
    const bl = m[2].split(' / '), good = [it.key].concat(it.also || []).map(dsNrm).filter(Boolean); let o = bl, t = 0;
    do { o = mix(bl); t++; } while (t < 25 && good.some(g => g.indexOf(dsNrm(o.join(' '))) === 0));
    it.q = (m[1] || '') + o.join(' / ') + (m[3] || ''); });
  return ds;
}
function DsListenCard({ text, small }) {
  /* 🎯 TAREAS-DESAFIO-V1: audio largo (3+ frases) = barra para ir a cualquier frase · ⏮ 🔁 ⏭ · 🐢 lento */
  const parts = React.useMemo(() => (String(text || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map(s => s.trim()).filter(Boolean), [text]);
  const N = parts.length, big = N > 2;
  const [cur, setCur] = dsUS(-1), [last, setLast] = dsUS(-1), [slow, setSlow] = dsUS(false), [n, setN] = dsUS(0);
  const tok = dsUR(0), slowR = dsUR(false); slowR.current = slow;
  const voice = () => { const S = window.speechSynthesis, vs = S && S.getVoices ? S.getVoices() : []; return vs.find(z => /en[-_]US/i.test(z.lang) && /female|samantha|google us|zira|jenny|aria/i.test(z.name)) || vs.find(z => /en[-_]US/i.test(z.lang)); };
  const stop = () => { tok.current++; try { window.speechSynthesis.cancel(); } catch (e) {} setCur(-1); };
  const play = (k, only, rate) => { const S = window.speechSynthesis; if (!S) { alert('Este equipo no puede leer en voz alta.'); return; }
    tok.current++; const t = tok.current; S.cancel(); setN(x => x + 1);
    const go = j => { if (t !== tok.current) return; if (j >= N || (only && j > k)) { setCur(-1); return; }
      setCur(j); setLast(j); const u = new SpeechSynthesisUtterance(parts[j]); u.lang = 'en-US'; u.rate = rate || (slowR.current ? .6 : .85); const v = voice(); if (v) u.voice = v;
      u.onend = () => setTimeout(() => go(j + 1), 280); u.onerror = () => { if (t === tok.current) setCur(-1); }; S.speak(u); };
    setTimeout(() => go(k), 60); };
  dsUE(() => () => { tok.current++; try { window.speechSynthesis.cancel(); } catch (e) {} }, [text]);
  const b = { border: '1.5px solid #80CBC4', background: '#fff', color: '#00695C', borderRadius: 22, padding: '8px 13px', fontWeight: 900, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', minHeight: 44 };
  const pos = cur >= 0 ? cur : Math.max(0, last);
  if (!big) return <div style={{ marginTop: small ? 4 : 8, marginBottom: small ? 6 : 0, background: '#E0F2F1', borderRadius: 13, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
    {!small && <b style={{ fontSize: 10.5, letterSpacing: '.06em', textTransform: 'uppercase', color: '#00695C', width: '100%' }}>🎧 Escucha</b>}
    <button type="button" onClick={() => cur >= 0 ? stop() : play(0, false, .85)} style={b}>{cur >= 0 ? '⏸ Parar' : '▶ Escuchar'}</button>
    <button type="button" onClick={() => play(0, false, .6)} style={b}>🐢 Más lento</button>
    {n > 0 && <span style={{ fontSize: 12, fontWeight: 800, color: '#00695C' }}>Escuchaste {n} {n === 1 ? 'vez' : 'veces'}</span>}
  </div>;
  return <div style={{ marginTop: small ? 4 : 8, marginBottom: small ? 6 : 0, background: '#E0F2F1', borderRadius: 13, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
    <b style={{ fontSize: 10.5, letterSpacing: '.06em', textTransform: 'uppercase', color: '#00695C' }}>🎧 Escucha</b>
    <div style={{ display: 'flex', gap: 4 }}>{parts.map((s, k) => <button key={k} type="button" title={'Frase ' + (k + 1)} onClick={() => play(k)} style={{ flex: 1, height: 22, minWidth: 0, borderRadius: 6, border: '1.5px solid ' + (k === cur ? '#00695C' : '#80CBC4'), background: k === cur ? '#00897B' : k <= last ? '#80CBC4' : '#fff', cursor: 'pointer', padding: 0 }}></button>)}</div>
    <div style={{ fontSize: 12, fontWeight: 800, color: '#00695C' }}>{cur >= 0 ? '🔊 Frase ' + (cur + 1) + ' de ' + N : 'Toca la barra para escuchar desde esa frase · ' + N + ' frases'}</div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => cur >= 0 ? stop() : play(last >= 0 && last < N - 1 ? last : 0)} style={b}>{cur >= 0 ? '⏸ Parar' : last >= 0 && last < N - 1 ? '▶ Seguir' : '▶ Escuchar'}</button>
      <button type="button" aria-label="Frase anterior" onClick={() => play(Math.max(0, pos - 1))} style={b}>⏮</button>
      <button type="button" aria-label="Repetir esta frase" onClick={() => play(pos, true)} style={b}>🔁</button>
      <button type="button" aria-label="Frase siguiente" onClick={() => play(Math.min(N - 1, pos + 1))} style={b}>⏭</button>
      <button type="button" onClick={() => setSlow(v => !v)} style={{ ...b, background: slow ? '#00897B' : '#fff', color: slow ? '#fff' : '#00695C' }}>🐢 {slow ? 'Lento: sí' : 'Lento'}</button>
    </div>
    <div style={{ fontSize: 11.5, fontWeight: 700, color: '#2E6B63' }}>⏮ anterior · 🔁 repetir la frase · ⏭ siguiente{n > 0 ? ' · escuchaste ' + n + (n === 1 ? ' vez' : ' veces') : ''}</div>
  </div>;
}

function DsMeaningCard({ opts, pick, onPick, seed }) {
  const order = React.useMemo(() => { const rnd = dsRng(seed || 1); const o = opts.map((t, k) => k); for (let k = o.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } return o; }, [opts.join('|'), seed]);
  const done = pick != null;
  return <div style={{ marginTop: 10, background: '#FFF8E1', border: '2px solid #FFE082', borderRadius: 13, padding: '11px 12px' }}>
    <div style={{ fontSize: 14.5, fontWeight: 900, color: '#7A4A00' }}>🤔 ¿Qué significa la oración?</div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 8 }}>{order.map(k => { const ok = k === 0, me = pick === k;
      const bd = done ? (ok ? '#66BB6A' : me ? '#FFB74D' : '#F0E3B5') : '#FFE082', bg = done ? (ok ? '#E8F5E9' : me ? '#FFF3E0' : '#fff') : '#fff';
      return <button key={k} type="button" disabled={done} onClick={() => onPick(k)} style={{ textAlign: 'left', border: '2px solid ' + bd, background: bg, borderRadius: 12, padding: '10px 12px', fontSize: 15, fontWeight: 800, minHeight: 46, cursor: done ? 'default' : 'pointer', fontFamily: 'inherit', color: '#1d2433' }}>{done && ok ? '✔ ' : done && me ? '✘ ' : ''}{opts[k]}</button>; })}</div>
    {done && <div style={{ marginTop: 8, fontSize: 13, fontWeight: 800, color: pick === 0 ? '#1B5E20' : '#8A4B00' }}>{pick === 0 ? '¡Exacto! Entendiste la oración.' : 'Casi. Mira la respuesta en verde y vuelve a leer la oración en inglés.'}</div>}
    {!done && <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 700, color: '#8A6A2A' }}>Responde para pasar al siguiente. No cambia tu nota.</div>}
  </div>;
}

function DsTapBlocks({ q, setTxt }) {
  const blocks = React.useMemo(() => String(q || '').split(/\s*\/\s*/).map(s => s.trim()).filter(Boolean), [q]);
  const [used, setUsed] = dsUS([]);
  const build = u => { let s = u.map(k => blocks[k]).join(' '); if (s) { s = s.charAt(0).toUpperCase() + s.slice(1); if (!/[.!?]$/.test(s)) s += '.'; } return s; };
  const upd = u => { setUsed(u); setTxt(build(u)); };
  const chip = (on) => ({ border: '2px solid ' + (on ? '#1E88E5' : '#BBDEFB'), background: on ? '#E3F2FD' : '#fff', color: '#0D47A1', borderRadius: 12, padding: '9px 13px', fontWeight: 900, fontSize: 15.5, cursor: 'pointer', fontFamily: 'inherit', minHeight: 44 });
  return <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div style={{ minHeight: 54, border: '2px dashed #90CAF9', borderRadius: 12, padding: 6, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', background: '#F9FBFF' }}>
      {used.length ? used.map((k, p) => <button key={p} type="button" onClick={() => upd(used.filter((_, z) => z !== p))} style={chip(true)}>{blocks[k]}</button>) : <span style={{ fontSize: 13, fontWeight: 700, color: '#7A8BA8', padding: '0 6px' }}>Toca los bloques en el orden que escuchaste</span>}
    </div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{blocks.map((b, k) => used.includes(k) ? <span key={k} style={{ ...chip(false), opacity: .25, cursor: 'default' }}>{b}</span> : <button key={k} type="button" onClick={() => upd(used.concat([k]))} style={chip(false)}>{b}</button>)}</div>
    {used.length > 0 && <button type="button" onClick={() => upd([])} style={{ alignSelf: 'flex-start', border: 'none', background: 'none', color: '#5A6A90', fontWeight: 800, fontSize: 12.5, cursor: 'pointer', fontFamily: 'inherit', padding: 4 }}>↺ Borrar y empezar</button>}
  </div>;
}
/* 🎯 TAREAS-DESAFIO-V1 (17-nov-2026) · «📘 Cómo se hace» (Guide:) · «🧠 ¿Por qué?» (Why: / Wrong:) · tocar los errores en historias (Tap: mistakes) */
function DsGuide({ ds, title, onGo }) {
  return <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
    <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.08em', textTransform: 'uppercase', color: '#1565C0' }}>📘 Cómo se hace</div>
    <div style={{ fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 20, lineHeight: 1.2 }}>{title}</div>
    <div style={{ fontSize: 14, fontWeight: 700, color: '#33415C', lineHeight: 1.5 }}>{ds.en || ds.es}</div>
    {(ds.guide || []).map((g, k) => <div key={k} style={{ background: '#fff', borderRadius: 14, padding: '11px 13px', boxShadow: 'var(--shadow-sm)', display: 'grid', gap: 4 }}>
      <b style={{ fontSize: 14.5, color: '#0D47A1' }}>{g.c}</b>{g.ex && <div style={{ fontSize: 14.5, fontWeight: 700, color: '#1d2433', lineHeight: 1.5 }}>{g.ex}</div>}</div>)}
    <button type="button" className="btn-save" onClick={onGo} style={{ width: '100%', minHeight: 50, marginTop: 6 }}>¡Entendido! Empezar ▶</button>
  </div>;
}
function DsWhy({ it, r, chosen }) {
  const bad = r === 'bad', w = bad && (it.wrong || []).find(x => dsNrm(x.o) === dsNrm(chosen));
  const lab = { display: 'block', fontSize: 11, letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 2 };
  return <div style={{ marginTop: 8, borderRadius: 12, padding: '10px 12px', background: '#FFFDF5', border: '1.5px solid #F3DFA2', fontSize: 13.5, fontWeight: 700, lineHeight: 1.5, color: '#4A3A12', display: 'grid', gap: 8 }}>
    {w && <div><b style={{ ...lab, color: '#C62828' }}>✘ Elegiste «{chosen}»</b>{w.t}</div>}
    {it.why && <div><b style={{ ...lab, color: bad ? '#2E7D32' : '#B54708' }}>{bad ? '✔ La correcta: «' + it.key + '»' : '🧠 ¿Por qué?'}</b>{it.why}</div>}
  </div>;
}
const dsHz = w => String(w || '').toLowerCase().replace(/[’´]/g, "'").replace(/[^a-z0-9']/g, '');
function DsHuntPlay({ ds, st, sync, saving, onSave, onFinish }) {
  const ST = React.useMemo(() => (ds.stories || []).map(S => ({ name: S.name, lines: (S.lines || []).map(L => ({ n: L.n, words: String(L.t || '').split(/\s+/).filter(Boolean) })) })), [ds]);
  const errs = React.useMemo(() => ST.map((S, k) => { const e = {}; ds.items.forEach((x, i) => { const h = x.hunt; if (!h || h.s !== k) return; const li = S.lines.findIndex(L => L.n === h.n); if (li < 0) return; const wi = S.lines[li].words.findIndex(w => dsHz(w) === dsHz(h.w)); if (wi >= 0) e[li + ':' + wi] = i; }); return e; }), [ST]);
  const h0 = st.hunt || {}; const [sel, setSel] = dsUS(() => ST.map((_, k) => (h0.sel || [])[k] || {})); const [ck, setCk] = dsUS(() => ST.map((_, k) => !!(h0.done || [])[k]));
  const [idx, setIdx] = dsUS(() => { const f = ST.findIndex((_, k) => !(h0.done || [])[k]); return f < 0 ? Math.max(0, ST.length - 1) : f; });
  const topRef = dsUR(null); const top = () => { try { const el = topRef.current; let p = el && el.parentElement; while (p && p.scrollHeight <= p.clientHeight) p = p.parentElement; if (p) p.scrollTop = 0; } catch (e) {} };
  const S = ST[idx] || { lines: [], name: '' }, e = errs[idx] || {}, d = ck[idx];
  const ks = Object.keys(sel[idx] || {}).filter(z => sel[idx][z]), hits = ks.filter(z => e[z] != null).length, badN = ks.length - hits;
  const myItems = ds.items.map((x, i) => i).filter(i => (ds.items[i].hunt || {}).s === idx);
  const tap = key => { if (d || sync) return; setSel(o => o.map((m, k) => k === idx ? { ...m, [key]: !m[key] } : m)); };
  const check = () => { const s2 = { ...st, ans: [...(st.ans || [])], res: [...(st.res || [])], fb: [...(st.fb || [])], nr: [...(st.nr || [])] };
    const found = {}; Object.keys(e).forEach(z => { if (sel[idx][z]) found[e[z]] = true; });
    let pen = badN; myItems.forEach(i => { const ok = !!found[i]; s2.ans[i] = ok ? ds.items[i].hunt.w : ''; s2.res[i] = ok ? (pen > 0 ? 'pen' : 'ok') : 'bad'; if (ok && pen > 0) pen--; s2.fb[i] = ''; s2.nr[i] = ''; });
    const nck = ck.map((v, k) => k === idx ? true : v); setCk(nck); s2.hunt = { sel, done: nck }; onSave(s2); };
  const chip = (key, w) => { const on = !!(sel[idx] || {})[key], err = e[key] != null; let bg = 'transparent', bd = 'transparent', col = '#1d2433', mark = '';
    if (!d && on) { bg = '#E3F2FD'; bd = '#1E88E5'; col = '#0D47A1'; }
    if (d && on && err) { bg = '#E8F5E9'; bd = '#43A047'; col = '#1B5E20'; mark = '✔'; }
    if (d && on && !err) { bg = '#FFEBEE'; bd = '#E53935'; col = '#B71C1C'; mark = '✘'; }
    if (d && !on && err) { bg = '#FFF8E1'; bd = '#FFB300'; col = '#8A5A00'; }
    return <button key={key} type="button" onClick={() => tap(key)} style={{ border: '2px ' + (d && !on && err ? 'dashed ' : 'solid ') + bd, background: bg, color: col, borderRadius: 8, padding: '1px 3px', margin: 0, fontWeight: 800, fontSize: 15.5, lineHeight: 1.3, cursor: d ? 'default' : 'pointer', fontFamily: 'inherit', minHeight: 30 }}>{mark ? mark + ' ' : ''}{w}</button>; };
  const lab = { fontSize: 11, fontWeight: 900, letterSpacing: '.06em', textTransform: 'uppercase' };
  const allDone = ck.every(Boolean), nE = myItems.length;
  return <div ref={topRef} style={{ display: 'grid', gap: 10, marginTop: 10 }}>
    {ST.length > 1 && <div style={{ display: 'flex', gap: 5 }}>{ST.map((_, k) => <i key={k} style={{ flex: 1, height: 8, borderRadius: 5, background: ck[k] ? '#66BB6A' : k === idx ? '#2196F3' : '#E3E8F0' }}></i>)}</div>}
    <div style={{ background: '#fff', borderRadius: 16, padding: '12px 12px', boxShadow: 'var(--shadow-sm)', border: '2px solid #BBDEFB' }}>
      <div style={{ ...lab, color: '#0D47A1', marginBottom: 6 }}>📖 {ST.length > 1 ? 'Historia ' + (idx + 1) + ' de ' + ST.length + (S.name ? ' · ' : '') : ''}{S.name}</div>
      {S.lines.map((L, li) => <div key={li} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 1px', padding: '3px 0', borderBottom: li < S.lines.length - 1 ? '1px solid #F0F2F7' : 'none' }}>
        <small style={{ fontSize: 11, fontWeight: 900, color: '#9AA6BF', marginRight: 2 }}>({L.n})</small>{L.words.map((w, wi) => chip(li + ':' + wi, w))}</div>)}
    </div>
    {!d && <div style={{ fontSize: 13, fontWeight: 800, color: '#33415C', textAlign: 'center' }}>Marcaste {ks.length} {ks.length === 1 ? 'palabra' : 'palabras'} · {ST.length > 1 ? 'esta historia tiene' : 'hay'} {nE} errores</div>}
    {!d && <button className="btn-save" style={{ width: '100%', minHeight: 50 }} disabled={!ks.length || sync} onClick={check}>{sync ? '⏳ Revisando tu avance…' : '✓ Comprobar'}</button>}
    {d && <div style={{ background: '#fff', borderRadius: 16, padding: '13px 14px', boxShadow: 'var(--shadow-sm)', display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}><b style={{ fontSize: 15 }}>Encontraste {hits} de {nE}</b>{badN ? <span style={{ fontSize: 13, fontWeight: 800, color: '#B71C1C' }}>· {badN} en rojo (restan)</span> : null}</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 11.5, fontWeight: 800 }}><span style={{ background: '#E8F5E9', color: '#1B5E20', borderRadius: 8, padding: '2px 7px' }}>✔ encontraste el error</span><span style={{ background: '#FFEBEE', color: '#B71C1C', borderRadius: 8, padding: '2px 7px' }}>✘ estaba bien</span><span style={{ background: '#FFF8E1', color: '#8A5A00', border: '1.5px dashed #FFB300', borderRadius: 8, padding: '1px 6px' }}>te faltó</span></div>
      <div style={{ ...lab, color: '#B54708', marginTop: 4 }}>🧠 Los {nE} errores</div>
      {myItems.map(i => { const x = ds.items[i], got = Object.keys(e).some(z => e[z] === i && sel[idx][z]);
        return <div key={i} style={{ borderRadius: 11, padding: '8px 10px', background: got ? '#F1F8E9' : '#FFFBF0', border: '1.5px solid ' + (got ? '#A5D6A7' : '#FFE082'), fontSize: 13.5, fontWeight: 700, lineHeight: 1.45 }}>
          <div style={{ fontWeight: 900, color: got ? '#1B5E20' : '#8A5A00' }}>{got ? '✔' : '○'} Oración ({x.hunt.n}): <s style={{ color: '#C62828' }}>{x.hunt.w}</s> → <span style={{ color: '#2E7D32' }}>{x.key}</span></div>
          {x.why && <div style={{ color: '#4A3A12' }}>{x.why}</div>}</div>; })}
      {badN > 0 && <div style={{ borderRadius: 11, padding: '8px 10px', background: '#FFEBEE', border: '1.5px solid #EF9A9A', fontSize: 13.5, fontWeight: 700, color: '#7F1D1D' }}><b>✘ Estas palabras estaban bien:</b> {ks.filter(z => e[z] == null).map(z => { const [li, wi] = z.split(':').map(Number); return '«' + S.lines[li].words[wi].replace(/[.,!?]$/, '') + '» (' + S.lines[li].n + ')'; }).join(' · ')}</div>}
      {allDone ? <button className="btn-save" style={{ width: '100%', minHeight: 48, marginTop: 4 }} disabled={saving} onClick={() => onFinish({ ...st, hunt: { sel, done: ck } })}>{saving ? 'Entregando…' : '📨 Entregar'}</button>
        : <button className="btn-save" style={{ width: '100%', minHeight: 48, marginTop: 4 }} onClick={() => { const nx = ck.findIndex((v, k) => !v && k > idx); setIdx(nx >= 0 ? nx : ck.findIndex(v => !v)); top(); }}>Siguiente historia ▶</button>}
    </div>}
  </div>;
}
function DocSetPlayer({ a: a0, student, onClose }) {
  const X = DSX(), T = window.JUCUM_TASKS; const [a, setA] = dsUS(a0); const [mixSeed] = dsUS(() => Math.floor(Math.random() * 1e9) + 1); const ds = dsMix(X.meta(a), mixSeed); const n = ds.items.length; /* 🔀 TAREAS-AZAR-V1 */
  const sub = T.getSubmission(a.id, student.id); const final0 = sub && X.unpack(sub.text);
  /* 🔁 TAREA-REHACER-V1: con otra oportunidad abierta empieza DESDE CERO; el borrador queda solo en este equipo (la nube
   * conserva la entrega anterior y su nota hasta que entregue) y al entregar se guarda la anterior en ans.hist. */
  const [redo] = dsUS(() => (final0 && X.redoOpen ? X.redoOpen(ds, student.id, final0) : null)); const baseRef = dsUR({ ans: final0, row: sub });
  const [st, setSt] = dsUS(() => { const dr = dsDraftGet(a.id, student.id); return X.upgrade(ds, redo ? (dr && dr.redoAt === redo.at ? dr : { ans: [], res: [], tr: [], fb: [], startedAt: new Date().toISOString(), redoAt: redo.at }) : final0 ? { ...final0, done: true } : (dr || { ans: [], res: [], tr: [], fb: [], startedAt: new Date().toISOString() })).ans; });
  dsUE(() => { if (!redo) return; let stop = false; X.fetchMine(a.id, student.id).then(row => { const z = !stop && row && X.unpack(row.text); if (!z) return; baseRef.current = { ans: z, row };
    if (z.at && Date.parse(z.at) >= Date.parse(redo.at)) { dsDraftSet(a.id, student.id, null); setSt({ ...X.upgrade(ds, z).ans, done: true }); } }); return () => { stop = true; }; }, []);
  const [i, setI] = dsUS(() => Math.min((st.res || []).filter(Boolean).length, n - 1)); const [txt, setTxt] = dsUS(''); const [showTr, setShowTr] = dsUS(false); const [mean, setMean] = dsUS({}); const [gd, setGd] = dsUS('auto');
  const [now, setNow] = dsUS(Date.now()); const [saving, setSaving] = dsUS(false); const [closedMsg, setClosedMsg] = dsUS(false); const taRef = dsUR(null); const [msgEs, setMsgEs] = dsUS(false);
  /* ☁️ DOCSETS-FIX-V2: antes de dejar responder se mira la nube. Si empezó en otro equipo, sigue donde iba (sin repetir
   * ejercicios = 1 intento de verdad); si ya la entregó, ve sus respuestas. Sin red (5 s) sigue con lo de este equipo. */
  const [sync, setSync] = dsUS(!final0);
  dsUE(() => { if (final0) return; let stop = false, tarde = false; const tmo = setTimeout(() => { tarde = true; setSync(false); }, 5000);
    X.fetchMine(a.id, student.id).then(row => { if (stop || tarde) return; clearTimeout(tmo); const z = row && X.unpack(row.text);
      const nL = (st.res || []).filter(Boolean).length, nC = z ? (z.res || []).filter(Boolean).length : 0;
      if (z && (row.status !== 'draft' || nC > nL)) { const u = X.upgrade(ds, row.status !== 'draft' ? { ...z, done: true } : z).ans; setSt(u); setI(Math.min((u.res || []).filter(Boolean).length, n - 1)); if (!u.done) dsDraftSet(a.id, student.id, u); }
      else if (row !== undefined && nL > nC) X.saveDraft(a.id, student.id, st);
      setSync(false); });
    return () => { stop = true; clearTimeout(tmo); }; }, []);
  dsUE(() => { if (!final0 || redo) return; let stop = false; X.fetchMine(a.id, student.id).then(row => { const z = !stop && row && X.unpack(row.text); if (z && z.cm) setSt(p => ({ ...p, cm: z.cm })); }); return () => { stop = true; }; }, []); /* DOCSETS-COMENTARIO-V1: trae los comentarios del teacher aunque la entrega ya esté en este equipo */
  const done = !!st.done; const cls = ds.mode === 'class'; const left = cls && ds.live && ds.live.endAt ? new Date(ds.live.endAt).getTime() - now : 0;
  dsUE(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  dsUE(() => { if (!cls || done) return; let stop = false; const poll = async () => { const L = await X.fetchGroupTasks(a.groupId); const r = L && L.find(x => x.id === a.id); if (!stop && r) setA(p => ({ ...p, description: r.description })); };
    const id = setInterval(poll, 10000); return () => { stop = true; clearInterval(id); }; }, [cls, done]);
  const finish = async (s2) => { setSaving(true); let z = X.upgrade(ds, { ...s2 }).ans;
    if (redo) { const b = baseRef.current || {}; z = { ...z, hist: X.histOf(b.ans).concat([X.snapOf(ds, b.ans, b.row)]) }; delete z.redoAt; }
    try { await X.finalize(a, ds, student.id, z); } catch (e) {}
    if (redo && window.JUCUM_NOTIF) { try { const pv = X.histOf(z).slice(-1)[0] || {}; window.JUCUM_NOTIF.pushNotif('teacher', { type: 'assignment', title: '🔁 Volvió a hacer una tarea', body: dsName(student) + ' rehizo “' + a.title + '”: ' + z.grade + '/100 (antes ' + pv.g + ').', link: 'tasks' }); } catch (e) {} }
    dsDraftSet(a.id, student.id, null); setSt({ ...z, done: true }); setSaving(false); };
  dsUE(() => { if (cls && !done && !sync && X.liveState(ds, now) === 'closed' && !closedMsg) { setClosedMsg(true); finish(st); } }, [now, a, sync]);
  const it = ds.items[i], r = (st.res || [])[i];
  const check = () => { if (sync) return; const g = X.grade(ds, i, txt); if (g.r === 'blank') return; const s2 = { ...st, ans: [...(st.ans || [])], res: [...(st.res || [])], tr: [...(st.tr || [])], fb: [...(st.fb || [])], nr: [...(st.nr || [])] };
    s2.ans[i] = txt; s2.res[i] = g.r; s2.tr[i] = !!showTr; s2.fb[i] = g.d || g.h || ''; s2.nr[i] = g.r === 'bad' && g.near ? g.near : ''; setSt(s2); dsDraftSet(a.id, student.id, s2); if (!redo) X.saveDraft(a.id, student.id, s2); };
  /* DOCSETS-APOSTROFO-V1 (03-nov) · botón ' para el alumno: en el teclado en español la tecla ´ queda a la mano y el corrector no la toma como apóstrofo. Inserta ' donde está el cursor. */
  const putApos = () => { const el = taRef.current, s0 = el && el.selectionStart != null ? el.selectionStart : txt.length, e0 = el && el.selectionEnd != null ? el.selectionEnd : txt.length; setTxt(txt.slice(0, s0) + "'" + txt.slice(e0)); setTimeout(() => { if (el) { el.focus(); try { el.setSelectionRange(s0 + 1, s0 + 1); } catch (e) {} } }, 0); };
  const next = () => { setTxt(''); if (i < n - 1) setI(i + 1); else finish(st); };
  const g = X.score(ds, st.res || []), nr = X.nRev(st.res);
  const head = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <button className="back-btn" style={{ margin: 0 }} onClick={onClose}>← Salir</button>
      <span style={{ marginLeft: 'auto' }}>{redo && !done ? dsChip('🔁 Otra oportunidad' + (redo.due ? ' · hasta ' + dsFmt(redo.due) : ''), DS_PURL, DS_PUR) : cls ? dsChip('🏫 En clase' + (!done && left > 0 ? ' · ' + dsMMSS(left) : ''), DS_PURL, DS_PUR) : dsChip('🏠 Tarea' + (a.dueAt ? ' · hasta ' + dsFmt(a.dueAt) : ''), '#FFF3E0', '#BF360C')}</span>
    </div>);
  const box = { position: 'fixed', inset: 0, zIndex: 1200, background: 'var(--bg-tint,#F0F7FF)', overflowY: 'auto' };
  const inner = { maxWidth: 620, margin: '0 auto', padding: '16px 14px 40px' };
  if (done) return (
    <div style={box}><div style={inner}>{head}
      <div style={{ background: '#fff', borderRadius: 18, padding: '18px 14px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ fontSize: 40 }}>{g >= 80 ? '🎉' : '💪'}</div>
        <div style={{ fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 22, color: '#2E7D32' }}>{closedMsg ? '🔒 Tu profe cerró la actividad' : '¡Entregada!'}</div>
        <div style={{ fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 30, color: '#1B5E20' }}>{(sub && typeof sub.grade === 'number' && sub.grade >= g ? sub.grade : g)}/100</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#555', lineHeight: 1.5 }}>{nr ? <span style={{ display: 'inline-block', background: '#E3F2FD', color: '#0D47A1', borderRadius: 9, padding: '4px 9px' }}>📝 Nota provisional · {nr} respuesta{nr > 1 ? 's' : ''} la revisa tu profe a mano (no es un error)</span> : '✔ Nota registrada al instante'}<br />{cls ? 'Cuenta como participación de clase.' : 'Cuenta como tarea cumplida.'}</div>
        <div style={{ textAlign: 'left', margin: '12px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>{ds.items.map((x, k) => { const v = (st.res || [])[k]; if (ds.kind === 'hunt') return (
          <div key={k} style={{ fontSize: 13, fontWeight: 700, background: '#F6F8FC', borderRadius: 9, padding: '7px 9px', lineHeight: 1.45 }}>{v === 'ok' ? '✅' : '❌'} {x.q} → <b style={{ color: '#2E7D32' }}>{x.key}</b>{v === 'pen' ? <div style={{ color: '#B71C1C' }}>Lo encontraste, pero se restó por una palabra en rojo</div> : v === 'bad' ? <div style={{ color: '#8A5A00' }}>No lo encontraste</div> : null}{(st.cm || [])[k] ? <div style={{ color: '#4A148C', background: '#F3E5F5', borderRadius: 7, padding: '5px 8px', marginTop: 4 }}>💬 Tu profe: {st.cm[k]}</div> : null}</div>); return (
          <div key={k} style={{ fontSize: 13, fontWeight: 700, background: '#F6F8FC', borderRadius: 9, padding: '7px 9px', lineHeight: 1.45 }}>{v === 'bad' ? '❌' : !v ? '⬜' : v === 'rev' ? '📝' : '✅'} {(st.ans || [])[k] || <i style={{ color: '#9A9484' }}>en blanco</i>}
            {(v === 'bad' || !v) && x.key ? <div style={{ color: '#2E7D32' }}>→ {(st.nr || [])[k] || x.key}</div> : null}{v === 'rev' ? <div style={{ color: '#0D47A1' }}>La revisa tu profe · no es un error</div> : null}{(st.cm || [])[k] ? <div style={{ color: '#4A148C', background: '#F3E5F5', borderRadius: 7, padding: '5px 8px', marginTop: 4 }}>💬 Tu profe: {st.cm[k]}</div> : null}</div>); })}</div>
        <button className="btn-save" style={{ width: '100%' }} onClick={onClose}>Volver</button>
      </div></div></div>);
  const showGd = (ds.guide || []).length > 0 && (gd === 'open' || (gd === 'auto' && !(st.res || []).some(Boolean)));
  if (showGd) return <div style={box}><div style={inner}>{head}<DsGuide ds={ds} title={a.title} onGo={() => setGd('closed')} /></div></div>;
  const gdBtn = (ds.guide || []).length > 0 && <button type="button" onClick={() => setGd('open')} style={{ marginTop: 6, border: '1.5px solid #BBDEFB', background: '#F3F8FF', color: '#0D47A1', borderRadius: 18, padding: '5px 11px', fontWeight: 900, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', minHeight: 34, whiteSpace: 'nowrap' }}>📘 Cómo se hace</button>;
  if (ds.kind === 'hunt') return (
    <div style={box}><div style={inner}>{head}
      <div style={{ fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 19, margin: '0 0 6px' }}>{a.title}</div>
      <div style={{ background: '#fff', borderRadius: 13, padding: '10px 12px', boxShadow: 'var(--shadow-sm)' }}><div style={{ fontSize: 14, fontWeight: 800 }}>{ds.en || ds.es}</div>{gdBtn}</div>
      <DsHuntPlay ds={ds} st={st} sync={sync} saving={saving} onSave={s2 => { setSt(s2); dsDraftSet(a.id, student.id, s2); if (!redo) X.saveDraft(a.id, student.id, s2); }} onFinish={s2 => finish(s2)} />
    </div></div>);
  return (
    <div style={box}><div style={inner}>{head}
      <div style={{ fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 19, margin: '0 0 6px' }}>{a.title}</div>
      <div style={{ background: '#fff', borderRadius: 13, padding: '10px 12px', boxShadow: 'var(--shadow-sm)' }}><div style={{ fontSize: 14, fontWeight: 800 }}>{ds.es || ds.en}</div>{ds.es && <div style={{ fontSize: 12, fontWeight: 700, color: '#5A6A90', fontStyle: 'italic' }}>{ds.en}</div>}{gdBtn}</div>
      {(ds.msg || []).length > 0 && <div style={{ marginTop: 8, background: '#fff', borderRadius: 13, padding: '10px 12px', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><b style={{ fontSize: 10.5, letterSpacing: '.06em', textTransform: 'uppercase', color: '#00695C' }}>✉️ Mensaje</b>{ds.msg.some(m => dsMsgSplit(m).es) && <button type="button" onClick={() => setMsgEs(v => !v)} style={{ marginLeft: 'auto', border: '1.5px solid ' + (msgEs ? '#80CBC4' : 'var(--border)'), background: msgEs ? '#E0F2F1' : '#fff', color: '#00695C', borderRadius: 20, padding: '5px 11px', fontWeight: 900, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', minHeight: 36 }}>🌐 {msgEs ? 'Ocultar español' : 'Ver en español'}</button>}</div>
        {ds.msg.map((m, k2) => { const p = dsMsgSplit(m); return <div key={k2} style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.5, marginTop: 4 }}>{p.en}{msgEs && p.es ? <div style={{ fontSize: 12.5, fontWeight: 700, color: '#5A6A90', fontStyle: 'italic' }}>{p.es}</div> : null}</div>; })}
      </div>}
      {(ds.listen || []).length > 0 && <DsListenCard text={ds.listen.join(' ')} />}
      {i === 0 && !r && ds.ex && ds.ex[0] && <div style={{ marginTop: 8, background: '#FFFDF4', border: '1px dashed #F0C66B', borderRadius: 12, padding: '9px 11px', fontSize: 12.5, fontWeight: 700, color: '#5A4A1A' }}><b style={{ fontSize: 10.5, letterSpacing: '.06em', textTransform: 'uppercase', color: '#8A5A00', display: 'block' }}>Ejemplo</b>{ds.ex[0]}<br />→ <i>{ds.ex[1]}</i></div>}
      {ds.grade === 'sent' && i === 0 && !r && <div style={{ marginTop: 8, background: '#E3F2FD', color: '#0D47A1', borderRadius: 12, padding: '9px 11px', fontSize: 12.8, fontWeight: 800, lineHeight: 1.5 }}>💡 Responde con una <b>oración completa</b> (quién + verbo + lo demás) con la información de la historia. Si lo dices con otras palabras, <b>la revisa tu profe</b>: “📝 la revisa tu profe” no es un error.</div>}
      {ds.grade !== 'exact' && ds.grade !== 'sent' && i === 0 && !r && <div style={{ marginTop: 8, background: '#E3F2FD', color: '#0D47A1', borderRadius: 12, padding: '9px 11px', fontSize: 12.8, fontWeight: 800, lineHeight: 1.5 }}>💡 Aquí <b>no hay una sola respuesta correcta</b>: usa tu propia idea. Algunas respuestas las revisa tu profe a mano. Si ves “📝 la revisa tu profe”, <b>no te equivocaste</b>.</div>}
      <div style={{ display: 'flex', gap: 5, margin: '12px 0 8px' }}>{ds.items.map((x, k) => { const v = (st.res || [])[k]; return <i key={k} style={{ flex: 1, height: 8, borderRadius: 5, background: v === 'ok' || v === 'okd' ? '#66BB6A' : v === 'rev' ? '#90CAF9' : v === 'bad' ? '#FFB74D' : k === i ? '#2196F3' : '#E3E8F0' }}></i>; })}</div>
      <div style={{ background: '#fff', borderRadius: 16, padding: '13px 14px', boxShadow: 'var(--shadow-sm)', border: '2px solid #BBDEFB' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 900, color: '#0D47A1', letterSpacing: '.05em', textTransform: 'uppercase' }}>Ejercicio {i + 1} de {n} · 1 intento
          {/* TAREAS-TRADUCIR-AQUI-V1: sin traducción no hay botón (ya no abre otra página) */ it.tr && <button onClick={() => setShowTr(v => !v)} style={{ marginLeft: 'auto', border: '1.5px solid ' + (showTr ? '#90CAF9' : 'var(--border)'), background: showTr ? '#E3F2FD' : '#fff', color: '#0D47A1', borderRadius: 20, padding: '6px 12px', fontWeight: 900, fontSize: 12, textTransform: 'none', letterSpacing: 0, cursor: 'pointer', fontFamily: 'inherit', minHeight: 36 }}>🌐 {showTr && it.tr ? 'Ocultar traducción' : 'Traducir'}</button>}</div>
        {ds.tap ? null : <div style={{ fontSize: 16.5, fontWeight: 800, lineHeight: 1.5, margin: '6px 0' }}>{it.q}</div>}{it.listen && <DsListenCard small key={'l' + i} text={it.listen} />}
        {it.look && <div style={{ display: 'inline-block', fontSize: 12.5, fontWeight: 800, color: '#8A5A00', background: '#FFF8E1', borderRadius: 9, padding: '5px 9px', marginBottom: 6 }}>🔎 Busca en: {it.look}</div>}
        {showTr && it.tr && <div style={{ fontSize: 13.5, fontWeight: 700, color: '#5A6A90', fontStyle: 'italic', background: '#F3F8FF', borderRadius: 9, padding: '6px 9px', marginBottom: 6 }}>🇪🇸 {it.tr}</div>}
        {it.cue && <span style={{ display: 'inline-flex', gap: 6, fontSize: 13, fontWeight: 900, borderRadius: 20, padding: '5px 12px', background: '#EDE7F6', color: '#4527A0' }}>{it.cue}{it.ces ? <small style={{ fontWeight: 700, color: '#6A5A9A' }}>= {it.ces}</small> : null}</span>}
        {ds.kind === 'word' && (ds.bank || []).length > 0 && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}><span style={{ fontSize: 11, fontWeight: 900, color: '#4527A0', textTransform: 'uppercase', letterSpacing: '.05em', whiteSpace: 'nowrap' }}>Banco de palabras</span>{ds.bank.map((w, k2) => <button key={k2} type="button" disabled={!!r || sync} onClick={() => setTxt(w)} style={{ border: '1.5px solid #D1C4E9', background: !r && txt === w ? '#EDE7F6' : '#fff', color: '#4527A0', borderRadius: 18, padding: '6px 12px', fontWeight: 800, fontSize: 13.5, cursor: r ? 'default' : 'pointer', fontFamily: 'inherit', minHeight: 40 }}>{w}</button>)}</div>}
        {ds.kind === 'mcq' && it.opts && <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 10 }}>{it.opts.map((o, k2) => { const picked = (r ? (st.ans || [])[i] : txt) === o; return <button key={k2} type="button" disabled={!!r || sync} onClick={() => setTxt(o)} style={{ textAlign: 'left', border: '2px solid ' + (picked ? '#1E88E5' : '#BBDEFB'), background: picked ? '#E3F2FD' : r ? '#F6F6F2' : '#F9FBFF', borderRadius: 12, padding: '10px 12px', fontSize: 15.5, fontWeight: 800, minHeight: 48, cursor: r ? 'default' : 'pointer', fontFamily: 'inherit', color: '#1d2433' }}><b style={{ color: '#1565C0', marginRight: 8 }}>{'abcd'[k2]})</b>{o}</button>; })}</div>}
        {ds.tap && !r && <DsTapBlocks key={'tb' + i} q={it.q} setTxt={setTxt} />}
        {ds.kind === 'mcq' && it.opts ? null : <textarea ref={taRef} value={r ? (st.ans || [])[i] : txt} readOnly={!!r || !!ds.tap} onChange={e => setTxt(e.target.value)} onKeyDown={e => { /* TAREAS-ENTER-V1: Enter = ✓ Comprobar */ if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!r && txt.trim() && !sync) check(); } }} placeholder={ds.kind === 'word' ? 'Escribe la palabra…' : 'Escribe tu oración en inglés…'} style={{ width: '100%', marginTop: 10, border: '2px solid #BBDEFB', borderRadius: 12, padding: '10px 11px', fontSize: 15.5, fontWeight: 700, minHeight: ds.kind === 'word' ? 46 : 64, resize: 'none', background: r ? '#F6F6F2' : '#F9FBFF', fontFamily: 'inherit', boxSizing: 'border-box' }} />}
        {!r && !(ds.kind === 'mcq' && it.opts) && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}><button type="button" onMouseDown={e => e.preventDefault()} onClick={putApos} disabled={sync} title="Apóstrofo: isn't · doesn't · it's" style={{ border: '1.5px solid #BBDEFB', background: '#fff', color: '#0D47A1', borderRadius: 20, padding: '6px 14px', fontWeight: 900, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', minHeight: 44, display: 'inline-flex', gap: 7, alignItems: 'center' }}><b style={{ fontSize: 24, lineHeight: 1, fontFamily: 'Arial, sans-serif' }}>'</b> Apóstrofo</button><span style={{ fontSize: 12, fontWeight: 700, color: '#5A6A90' }}>para isn't · doesn't · it's</span></div>}
        {r && <div style={{ marginTop: 10, borderRadius: 12, padding: '10px 12px', fontSize: 13, fontWeight: 800, lineHeight: 1.5, background: r === 'ok' ? '#E8F5E9' : r === 'okd' ? '#F1F8E9' : r === 'rev' ? '#E3F2FD' : '#FFF3E0', color: r === 'ok' ? '#1B5E20' : r === 'okd' ? '#33691E' : r === 'rev' ? '#0D47A1' : '#8A4B00' }}>
          {r === 'ok' ? '✔ ¡Correcto!' : r === 'okd' ? <>✔ Correcto · vale completo. Ojo: {(st.fb || [])[i] || 'mayúscula, tilde o signo final'}.</> : r === 'rev' ? <>📝 ¡Buena idea! Esta respuesta <b>la revisa tu profe a mano</b>. <b>No es un error.</b></> : <>✘ Todavía no.{(st.fb || [])[i] && !(it.why && ds.kind === 'mcq') ? ' 💡 ' + st.fb[i] : ''}{((st.nr || [])[i] || it.key) ? <><br />Respuesta: <u style={{ textDecoration: 'none', background: 'rgba(255,255,255,.7)', borderRadius: 6, padding: '1px 5px' }}>{(st.nr || [])[i] || it.key}</u></> : null}</>}</div>}
        {r && (it.why || (it.wrong || []).length) ? <DsWhy it={it} r={r} chosen={(st.ans || [])[i]} /> : null}
        {r && it.mean && <DsMeaningCard key={'m' + i} seed={mixSeed + i} opts={it.mean} pick={mean[i]} onPick={k => setMean(m => ({ ...m, [i]: k }))} />}
        <div style={{ marginTop: 10 }}>{r
          ? <button className="btn-save" style={{ width: '100%', minHeight: 48 }} disabled={saving || (it.mean && mean[i] == null)} onClick={next}>{i === n - 1 ? (saving ? 'Entregando…' : '📨 Entregar') : 'Siguiente ▶'}</button>
          : <button className="btn-save" style={{ width: '100%', minHeight: 48 }} disabled={!txt.trim() || sync} onClick={check}>{sync ? '⏳ Revisando tu avance…' : '✓ Comprobar'}</button>}</div>
      </div>
      <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700, color: 'var(--text-soft)', textAlign: 'center', lineHeight: 1.5 }}>1 intento por ejercicio. Olvidar una tilde, el punto o la mayúscula <b>no te baja la nota</b>: solo te avisamos.</div>
    </div></div>);
}
function DocSetLiveBanner({ student }) {
  const X = DSX(); const [list, setList] = dsUS([]); const [open, setOpen] = dsUS(null); const [now, setNow] = dsUS(Date.now());
  dsUE(() => { if (!X || !student) return; let stop = false;
    const go = async () => { if (document.visibilityState === 'hidden') return; const L = await X.fetchGroupTasks(student.group); if (stop || !L) return; setList(L.filter(a => X.isClass(a) && X.liveState(X.meta(a)) === 'open')); };
    go(); const id = setInterval(go, 12000); const t = setInterval(() => setNow(Date.now()), 1000); return () => { stop = true; clearInterval(id); clearInterval(t); }; }, [student && student.id]);
  if (!list.length && !open) return null;
  return (<>
    {list.map(a => { const ds = X.meta(a); const sub = window.JUCUM_TASKS.getSubmission(a.id, student.id); const dr = dsDraftGet(a.id, student.id); const done = !!(sub || (dr && dr.done)); const left = new Date(ds.live.endAt).getTime() - now;
      return (
        <div key={a.id} style={{ background: 'linear-gradient(135deg,#6A1B9A,#9C4DCC)', color: '#fff', borderRadius: 18, padding: '14px 16px', margin: '0 0 12px', boxShadow: 'var(--shadow-md,0 6px 18px rgba(0,0,0,.15))' }}>
          <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: '.08em', textTransform: 'uppercase', display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ width: 9, height: 9, borderRadius: '50%', background: '#FF5252', animation: 'cpPulse 1.3s infinite' }}></span>🏫 En clase ahora · en vivo</div>
          <div style={{ fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 19, margin: '4px 0 2px' }}>{a.title}</div>
          <div style={{ fontSize: 12.5, fontWeight: 700, opacity: .95, marginBottom: done ? 0 : 10 }}>{done ? '✓ Ya la entregaste. ¡Bien hecho!' : <>Quedan <b>{dsMMSS(left)}</b> · se cierra a las {dsHM(ds.live.endAt)}</>}</div>
          {!done && <button onClick={() => setOpen(a)} style={{ display: 'block', width: '100%', border: 'none', borderRadius: 12, padding: 12, fontWeight: 900, fontSize: 14.5, background: '#fff', color: DS_PUR, minHeight: 48, cursor: 'pointer', fontFamily: 'inherit' }}>{dr && (dr.res || []).length ? '✍️ Seguir' : '▶ Empezar'}</button>}
        </div>); })}
    <style>{`@keyframes cpPulse{0%,100%{opacity:1}50%{opacity:.25}}`}</style>
    {open && <DocSetPlayer a={open} student={student} onClose={() => setOpen(null)} />}
  </>);
}
function DocSetTaskCard({ a, student, onChange }) {
  const X = DSX(), T = window.JUCUM_TASKS; const ds = X.meta(a); const [open, setOpen] = dsUS(false);
  const sub = T.getSubmission(a.id, student.id); const z0 = sub && X.unpack(sub.text), up = z0 ? X.upgrade(ds, z0) : null, z = up ? up.ans : null;
  const ro = z0 && X.redoOpen ? X.redoOpen(ds, student.id, z0) : null; /* 🔁 TAREA-REHACER-V1 */ const dr0 = dsDraftGet(a.id, student.id); const dr = ro ? (dr0 && dr0.redoAt === ro.at ? dr0 : null) : (!sub && dr0); const k = ((dr && dr.res) || []).filter(Boolean).length;
  const shown = sub ? ((up && up.changed) || typeof sub.grade !== 'number' ? X.score(ds, (z && z.res) || []) : sub.grade) : null;
  const ex = !!ds.extra; /* ✨ TAREA-EXTRA-V1 */ const late = a.dueAt && new Date(a.dueAt).getTime() < Date.now() && !sub; const nr = z ? X.nRev(z.res) : 0;
  return (
    <div className="scard" style={{ borderColor: ro ? '#CE93D8' : sub ? '#C8E6C9' : late ? '#E6E2D8' : ex ? '#CE93D8' : '#FFB74D', borderWidth: 2 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
        {sub ? dsChip('✓ Entregada · ' + shown + '/100' + (nr ? ' provisional' : '') + (ex ? ' · no cuenta en tu promedio' : ''), '#E8F5E9', '#2E7D32') : late ? dsChip((ex ? '🔒 Cerró · ' : '⏰ Cerró · ') + dsFmt(a.dueAt), ex ? '#F2F0EA' : '#FFEBEE', ex ? '#6B6453' : '#C62828') : dsChip((ex ? '📅 Disponible hasta ' : '⏰ Entrega hasta ') + dsFmt(a.dueAt), ex ? '#F2F0EA' : '#FFF3E0', ex ? '#555' : '#E65100')}
        {ex && dsChip('✨ Extra · opcional', '#F3E5F5', '#7B1FA2')}
        {ro && dsChip('🔁 Otra oportunidad' + (ro.due ? ' · hasta ' + dsFmt(ro.due) : ''), DS_PURL, DS_PUR)}
        {dsChip('✍️ ' + ds.items.length + ' ejercicios' + (window.JTareas ? '' : ' · +' + (a.xp || 40) + ' XP'), '#F2F0EA', '#555')}
      </div>
      <div style={{ fontWeight: 900, fontSize: 15.5 }}>{a.title}</div>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-soft)', margin: '3px 0 10px' }}>{ds.es || ds.en}{k ? ` · vas ${k}/${ds.items.length}` : ''}{nr ? ' · 📝 tu profe revisa ' + nr + ' respuesta' + (nr > 1 ? 's' : '') : ''}</div>
      {late ? <div className="settings-hint">{ex ? 'Esta tarea extra ya cerró. Era opcional: no te baja nada.' : k ? `Esta tarea cerró antes de que la entregaras (respondiste ${k} de ${ds.items.length}); tu profe ve tus respuestas.` : 'Esta tarea ya cerró y no la entregaste.'}{ex ? '' : ' Si necesitas otra oportunidad, escríbele a tu profe.'}</div>
        : <>{ex && !sub && !ro && <div style={{ background: '#F8F0FB', border: '1.5px solid #E1BEE7', color: '#4A1466', borderRadius: 12, padding: '8px 11px', fontSize: 12.8, fontWeight: 800, lineHeight: 1.45, marginBottom: 8 }}>✨ Es un desafío extra: no es obligatorio y no cuenta en tu promedio. Si lo haces, ganas +{a.xp || 60} XP y ves tu nota.</div>}{ro && <div style={{ background: DS_PURL, border: '1.5px solid #CE93D8', color: '#4A1466', borderRadius: 12, padding: '8px 11px', fontSize: 12.8, fontWeight: 800, lineHeight: 1.45, marginBottom: 8 }}>🔁 Tu profe te dio otra oportunidad para mejorar tu nota. Hazla desde el inicio: se queda tu nueva nota.</div>}
          <button className="btn-save" style={{ width: '100%', minHeight: 46, ...(ro ? { background: DS_PUR } : {}) }} onClick={() => setOpen(true)}>{ro ? (k ? '✍️ Seguir' : '🔁 Volver a hacerla') : sub ? 'Ver mis respuestas' : k ? '✍️ Seguir' : '▶ Empezar'}</button></>}
      {open && <DocSetPlayer a={a} student={student} onClose={() => { setOpen(false); onChange && onChange(); }} />}
    </div>);
}

/* ═══════════ 5 · DENTRO DEL PLAN DEL DÍA (DOCSETS-FIX-V2 · pedido 22-oct) ═══════════
 * El set 🏫 entra a la lista de actividades de ese día: en el calendario se ubica con ▲▼ entre los bloques del plan
 * y en ▶ Modo clase aparece en ese lugar de la secuencia con “▶ Abrir ahora” (el tablero en vivo sigue arriba). */
const dsEndFor = (ds, plan) => ds.time === 'fin' ? dsPlanEnd(plan) : ds.time === 'mas' ? new Date(ds.until || Date.now() + 86400000) : new Date(Date.now() + (+ds.time || 10) * 60000);
async function dsOpenNow(a, plan) {
  const X = DSX(); const end = dsEndFor(X.meta(a), plan).toISOString();
  await X.patch(a, d => { d.live = { openedAt: new Date().toISOString(), endAt: end }; });
  X.notifyGroup(a, '🏫 Tu profe abrió una actividad en clase', `“${a.title}” · se cierra a las ${dsHM(end)}. Ábrela en tu Inicio.`, 'dashboard');
}
function DocSetDayCard({ groupId, date, plan, onChange }) {
  const X = DSX(); const [busy, setBusy] = dsUS(false); const [, setTick] = dsUS(0);
  if (!X || !X.classForDay) return null; const list = X.classForDay(groupId, date); if (!list.length) return null;
  const blocks = (plan && plan.blocks) || []; const s = X.seq(blocks, list);
  const mv = async (a, dir) => { setBusy(true); try { for (const c of X.reorder(blocks, list, a.id, dir)) await X.patch(c.a, d => { d.after = c.after; d.ord = c.ord; }); } catch (e) {} setBusy(false); setTick(t => t + 1); if (onChange) onChange(); };
  return (
    <div style={{ border: '1.5px solid #CE93D8', background: '#FCF7FD', borderRadius: 12, padding: '10px 12px', marginBottom: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
        <b style={{ fontSize: 13.5, color: DS_PUR, flex: 1, minWidth: 180 }}>✍️ {list.length === 1 ? '1 set' : list.length + ' sets'} de tu documento en esta clase</b>
        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#7B5A8C' }}>{blocks.length ? 'Ubícalos con ▲▼ dentro de tu plan · se abren en ▶ Modo clase' : 'Este día aún no tiene plan de clase · se abren en ▶ Modo clase'}</span>
      </div>
      {s.map((o, k) => o.t === 'b'
        ? <div key={'b' + o.b.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '3px 6px', fontSize: 12, fontWeight: 700, color: '#8a7f6a' }}><span style={{ width: 66, flex: 'none' }}></span><span>{o.b.emoji || '•'}</span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.b.title}</span><span>{o.b.mins ? o.b.mins + '′' : ''}</span></div>
        : (() => { const ds = X.meta(o.a) || { items: [] }; const st = X.liveState(ds); return (
          <div key={o.a.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px', margin: '3px 0', background: '#fff', border: '1px solid #E1BEE7', borderRadius: 9 }}>
            <span style={{ display: 'flex', gap: 3, flex: 'none' }}><button className="att-btn" style={{ padding: '3px 9px' }} disabled={busy || k === 0} onClick={() => mv(o.a, -1)} title="Subir">▲</button><button className="att-btn" style={{ padding: '3px 9px' }} disabled={busy || k === s.length - 1} onClick={() => mv(o.a, 1)} title="Bajar">▼</button></span>
            <span>✍️</span>
            <span style={{ flex: 1, minWidth: 0, fontWeight: 800, fontSize: 12.8 }}>{o.a.title}<span style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#7B5A8C' }}>{ds.items.length} ejercicios · ⏱ {dsTimeLabel(ds)}{st === 'open' ? ' · ● en vivo' : st === 'closed' ? ' · ✓ cerrada' : ''}</span></span>
          </div>); })())}
    </div>);
}
function DocSetSeqRow({ a: a0, plan }) {
  const X = DSX(), T = window.JUCUM_TASKS; const [now, setNow] = dsUS(Date.now()); const [busy, setBusy] = dsUS(false);
  dsUE(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const a = (T && T.getAssignments().find(x => x.id === a0.id)) || a0; const ds = X && X.meta(a); if (!ds) return null;
  const st = X.liveState(ds, now), left = ds.live && ds.live.endAt ? new Date(ds.live.endAt).getTime() - now : 0;
  const go = () => { const el = document.getElementById('ds-' + a.id); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' }); };
  return (
    <div style={{ border: '1.5px solid ' + (st === 'open' ? '#BA68C8' : '#E1BEE7'), borderRadius: 11, padding: '10px 12px', background: st === 'open' ? '#FCF7FD' : '#FDFBFE' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 15 }}>✍️</span>
        <span style={{ fontWeight: 800, fontSize: 14, flex: 1, minWidth: 160 }}>{a.title}<span style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#7B5A8C' }}>De tu documento · {ds.items.length} ejercicios · ⏱ {dsTimeLabel(ds)}</span></span>
        {st === 'waiting' && <button className="btn-save" disabled={busy} onClick={async () => { setBusy(true); try { await dsOpenNow(a, plan); } catch (e) {} setBusy(false); }}>{busy ? 'Abriendo…' : '▶ Abrir ahora'}</button>}
        {st === 'open' && <button className="att-btn" onClick={go} style={{ borderColor: '#BA68C8', color: DS_PUR }}>● En vivo · {dsMMSS(left)} · ver tablero ↑</button>}
        {st === 'closed' && <button className="att-btn" onClick={go}>✓ Cerrada · 📊 resultados ↑</button>}
      </div>
    </div>);
}

Object.assign(window, { DocSetRedoHistory, DocSetReview, DocSetBoard, DocSetStudentView, DocSetResults, DocSetClassPanel, DocSetPlayer, DocSetLiveBanner, DocSetTaskCard, DocSetDayCard, DocSetSeqRow });
