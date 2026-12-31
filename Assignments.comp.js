/* Bloque G · Tareas — UI profesor + alumno
 * - TeacherAssignments : crea tareas, ve entregas, califica (opcional)
 * - StudentAssignments : ve sus tareas, adjunta y entrega (gana XP)
 * Reusa estilos existentes (scard, eval-*, att-*, modal, settings-*, mp-btn).
 */

const { useState: tUseState, useRef: tUseRef } = React;

/* 🛡 TAREAS-ENTREGAS-V1 (26-oct-2026): si una vista de entregas falla, el aviso sale AQUÍ — antes se caía la app entera y
 * se recargaba en el 📅 Calendario (o quedaba en blanco). Nombre del alumno SIEMPRE con tName (los reales traen fullName). */
class TaskSafe extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { try { console.error('Tareas · vista protegida:', err); } catch (e) {} }
  render() {
    if (!this.state.err) return this.props.children;
    const close = this.props.onClose;
    const box = (
      <div className="scard" style={{marginTop:14, background:'#FFF8E1', borderColor:'#F0C66B', maxWidth:560}} onClick={e => e.stopPropagation()}>
        <div style={{fontWeight:900, fontSize:15, color:'#7A4E00'}}>⚠️ No pude mostrar esta parte</div>
        <div style={{fontSize:13, color:'#5d4a1a', margin:'6px 0 12px', lineHeight:1.5}}>Las entregas de tus alumnos están a salvo. Vuelve a intentarlo; si se repite, avísale a soporte con el nombre de la tarea.</div>
        <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
          <button className="btn-save" onClick={() => this.setState({ err: null })}>🔄 Volver a intentar</button>
          {close && <button className="att-btn" onClick={() => { this.setState({ err: null }); close(); }}>← Volver</button>}
        </div>
      </div>);
    return this.props.modal ? <div className="modal-backdrop" onClick={close} style={{alignItems:'center', justifyContent:'center'}}>{box}</div> : box;
  }
}
const tName = (s) => String((s && (s.fullName || s.name || s.username)) || '').trim() || 'Alumno sin nombre';
const tIni = (s) => tName(s).split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
const T_NAV = 'tasks_view';   // tarea abierta en “Ver entregas”: sobrevive a una recarga (sessionStorage vía JUCUM_NAV)
const tNavGet = () => { try { return window.JUCUM_NAV ? window.JUCUM_NAV.load(T_NAV, null) : null; } catch (e) { return null; } };
const tNavSet = (id) => { try { if (window.JUCUM_NAV) window.JUCUM_NAV.save(T_NAV, id || null); } catch (e) {} };

/* ── helpers de fecha ── */
function taskDueLabel(dueAt) {
  if (!dueAt) return null;
  const d = new Date(dueAt);
  const diff = d - new Date();
  const fmt = d.toLocaleString('es-PE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  if (diff < 0) return { txt: `Cerró ${fmt}`, late: true };
  const days = Math.ceil(diff / 86400000);
  return { txt: `Cierra ${fmt}${days <= 3 ? ` · ${days}d` : ''}`, late: false, soon: days <= 1 };
}

/* ── instrucciones ESTRUCTURADAS · se guardan embebidas en description ──
 * Mantienen 100% de compatibilidad: description sigue llevando el texto legible
 * (fallback en nube y tareas antiguas) + un bloque JSON al final que la UI lee. */
function parseTaskMeta(a) {
  const desc = (a && a.description) || '';
  const m = desc.match(/<!--JUCUM_TASK:([\s\S]*?)-->/);
  let structured = null;
  if (m) { try { structured = JSON.parse(decodeURIComponent(m[1])); } catch (e) {} }
  const plain = desc.replace(/<!--JUCUM_TASK:[\s\S]*?-->/, '').trim();
  return { structured, plain };
}
function hasStructured(s) {
  return !!(s && (s.docset || (s.resource && (s.resource.url || s.resource.label)) || (s.focus && s.focus.length) || (s.steps && s.steps.length) || (s.materials && s.materials.length)));
}
function buildTaskDescription(plain, structured) {
  let d = (plain || '').trim();
  if (hasStructured(structured) || (structured && structured.reopen && Object.keys(structured.reopen).length)) d += (d ? '\n\n' : '') + '<!--JUCUM_TASK:' + encodeURIComponent(JSON.stringify(structured)) + '-->';
  return d;
}
const emptyStructured = () => ({ resource: { label: '', url: '' }, focus: [], steps: [], materials: [] });

/* ── conmutador de idioma ES / EN / Paralelo ── */
function TaskLangToggle({ lang, setLang }) {
  return (
    <div style={{display:'flex', alignItems:'center', gap:7, flexWrap:'wrap'}}>
      <span style={{fontSize:11.5, fontWeight:800, color:'#1F3A8A'}}>🌐 Idioma:</span>
      {[['es','Español'],['en','English'],['par','Paralelo']].map(([k, lbl]) => (
        <button key={k} onClick={() => setLang(k)} style={{border:'1.5px solid ' + (lang === k ? '#1F3A8A' : '#C9D6F0'), background: lang === k ? '#1F3A8A' : '#fff', color: lang === k ? '#fff' : '#3A4A66', fontFamily:'inherit', fontWeight:800, fontSize:11.5, padding:'5px 11px', borderRadius:16, cursor:'pointer'}}>{lbl}</button>
      ))}
    </div>
  );
}

/* ── cuerpo de instrucciones estructuradas (profesor y alumno) ── */
function TaskInstructions({ plain, structured, lang }) {
  const s = structured || {};
  const L = lang || 'par';
  return (
    <div style={{display:'flex', flexDirection:'column', gap:14}}>
      {plain && <div className="fpost-body" style={{whiteSpace:'pre-wrap'}}><span style={{whiteSpace:'pre-wrap'}}>{plain}</span></div>}
      {s.resource && (s.resource.url || s.resource.label) && (
        <div>
          <div className="eval-fb-lbl">🔗 Recurso principal</div>
          <a href={s.resource.url || '#'} target="_blank" rel="noreferrer" style={{display:'flex', alignItems:'center', gap:11, textDecoration:'none', border:'1.5px solid #C9D6F5', background:'#EEF2FC', borderRadius:11, padding:'11px 13px'}}>
            <span style={{fontSize:20}}>🌐</span>
            <span style={{flex:1, minWidth:0}}>
              <span style={{display:'block', fontWeight:800, fontSize:13.5, color:'#1F3A8A'}}>{s.resource.label || s.resource.url}</span>
              {s.resource.url && <span style={{display:'block', fontSize:11, color:'#7488b5', fontWeight:700, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{s.resource.url}</span>}
            </span>
            <span style={{color:'#3F5BB8', fontWeight:900}}>Abrir ▸</span>
          </a>
        </div>
      )}
      {s.focus && s.focus.length > 0 && (
        <div>
          <div className="eval-fb-lbl">🎯 Enfócate en</div>
          <div style={{display:'flex', flexDirection:'column', gap:8}}>
            {s.focus.map((f, i) => (
              <div key={i} style={{display:'flex', alignItems:'center', gap:8, flexWrap:'wrap'}}>
                <span style={{fontWeight:800, fontSize:13, color:'#2b2b2b', minWidth:130}}>{f.label}</span>
                <span style={{display:'flex', gap:5, flexWrap:'wrap'}}>
                  {(f.items || []).map((it, j) => <span key={j} style={{fontSize:11, fontWeight:800, color:'#5B3FA0', background:'#F4EEFB', border:'1px solid #D9CEEC', borderRadius:14, padding:'3px 10px'}}>{it}</span>)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      {s.steps && s.steps.length > 0 && (
        <div>
          <div className="eval-fb-lbl">📝 Qué hacer</div>
          <div style={{display:'flex', flexDirection:'column', gap:8}}>
            {s.steps.map((st, i) => (
              <div key={i} style={{display:'flex', gap:10, border:'1px solid var(--border)', borderRadius:11, padding:'10px 12px', background:'#fff'}}>
                <span style={{width:24, height:24, flexShrink:0, borderRadius:7, background:'#1F3A8A', color:'#fff', fontWeight:800, fontSize:12.5, display:'inline-flex', alignItems:'center', justifyContent:'center'}}>{i + 1}</span>
                <div style={{flex:1}}>
                  {L !== 'es' && st.en && <div style={{fontWeight:700, fontSize:13.5, color:'#2b2b2b', lineHeight:1.5}}>{st.en}</div>}
                  {L !== 'en' && st.es && <div style={{fontFamily:"'Atkinson Hyperlegible',sans-serif", fontStyle:'italic', fontSize: L === 'par' ? 12.5 : 13.5, color: L === 'par' ? '#8a7f6a' : '#444', lineHeight:1.5, marginTop: L === 'par' ? 3 : 0}}>{st.es}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {s.materials && s.materials.length > 0 && (
        <div>
          <div className="eval-fb-lbl">📎 Material de apoyo</div>
          <div style={{display:'flex', flexDirection:'column', gap:6}}>
            {s.materials.map((m, i) => (
              <div key={i} style={{display:'flex', alignItems:'center', gap:9, border:'1px solid var(--border)', borderRadius:10, padding:'8px 11px', background:'#FCFAF4'}}>
                <span style={{fontSize:16}}>📄</span>
                <span style={{flex:1, fontWeight:700, fontSize:12.5, color:'#444'}}>{typeof m === 'string' ? m : m.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── pasos genéricos de “cómo entregar” ── */
function HowToSubmit() {
  return (
    <ol style={{margin:0, paddingLeft:18, fontSize:13, lineHeight:1.65, color:'#444'}}>
      <li>Realiza el ejercicio en el recurso indicado (o según las instrucciones).</li>
      <li>Adjunta tu evidencia: <b>foto, PDF, captura</b> o <b>audio</b> (máx. 50&nbsp;MB por archivo). Puedes añadir un comentario.</li>
      <li>Pulsa <b>📨 Entregar tarea</b>: verás <b>“Entregado”</b> y, si es a tiempo, ganas <b>25 puntos</b>.</li>
      <li>Mientras no esté calificada puedes <b>reemplazar tu entrega</b>. Si cierra el plazo, ya no se puede enviar.</li>
    </ol>
  );
}

/* ── vista previa: cómo le llega la tarea al alumno ── */
function StudentTaskPreview({ assignment, onClose }) {
  const { structured, plain } = parseTaskMeta(assignment);
  const due = taskDueLabel(assignment.dueAt);
  const [lang, setLang] = tUseState('par');
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{maxWidth:620}} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title">👁️ Vista previa del alumno</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{background:'linear-gradient(135deg,#1F3A8A,#0D1B5A)', color:'#fff', borderRadius:14, padding:'15px 17px'}}>
            <div style={{fontSize:10.5, fontWeight:800, letterSpacing:'0.08em', textTransform:'uppercase', opacity:0.8}}>📝 Tarea</div>
            <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:18, lineHeight:1.2, margin:'3px 0 5px'}}>{assignment.title}</div>
            <div style={{display:'inline-flex', alignItems:'center', gap:6, fontSize:12, fontWeight:800, background:'rgba(255,255,255,0.16)', borderRadius:14, padding:'4px 11px'}}>⏰ {due ? due.txt : 'Sin fecha de cierre'}{assignment.gradable ? ' · calificable' : ' · sin nota'}</div>
          </div>
          {hasStructured(structured) && <div style={{margin:'2px 0'}}><TaskLangToggle lang={lang} setLang={setLang} /></div>}
          <TaskInstructions plain=<span style={{whiteSpace:'pre-wrap'}}>{plain}</span> structured={structured} lang={lang} />
          <div style={{borderTop:'1px dashed var(--border)', paddingTop:12}}>
            <div className="eval-fb-lbl">📥 Cómo entregar</div>
            <HowToSubmit />
          </div>
        </div>
        <div className="modal-actions"><button className="btn-cancel" onClick={onClose}>Cerrar vista previa</button></div>
      </div>
    </div>
  );
}

/* ── editor de instrucciones estructuradas (dentro del formulario) ── */
function StructuredEditor({ value, onChange }) {
  const e0 = emptyStructured(), v0 = value || {};
  const s = { ...e0, ...v0, resource: { ...e0.resource, ...(v0.resource || {}) }, steps: Array.isArray(v0.steps) ? v0.steps : e0.steps, focus: Array.isArray(v0.focus) ? v0.focus : e0.focus, materials: Array.isArray(v0.materials) ? v0.materials : e0.materials };   // TASK-EDIT-V1: tolera bloques incompletos
  const set = (patch) => onChange({ ...s, ...patch });
  /* TAREAS-MATERIAL-ESPACIOS-V1 (03-nov) · «Material de apoyo»: se muestra el texto tal cual se escribe (antes se recortaba en cada tecla y no dejaba poner espacios ni pasar de línea). Si la lista cambia desde fuera, manda la lista. */
  const [matTxt, setMatTxt] = tUseState(null);
  const matParse = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
  const matJoin = (s.materials || []).map(m => typeof m === 'string' ? m : m.name).join('\n');
  const matShown = matTxt != null && matParse(matTxt).join('\n') === matJoin ? matTxt : matJoin;
  /* TAREAS-FOCO-COMAS-V1 (03-nov) · «Foco» (subtemas separados por coma): mismo arreglo — se muestra lo escrito tal cual; antes se comía la coma y los espacios. */
  const [focTxt, setFocTxt] = tUseState({});
  const focParse = t => String(t || '').split(',').map(x => x.trim()).filter(Boolean);
  const focShown = (i, f) => { const j = (f.items || []).join(', '), raw = focTxt[i]; return raw != null && focParse(raw).join(', ') === j ? raw : j; };
  const setStep = (i, k, v) => set({ steps: s.steps.map((x, j) => j === i ? { ...x, [k]: v } : x) });
  const setFocus = (i, k, v) => set({ focus: s.focus.map((x, j) => j === i ? { ...x, [k]: (k === 'items' ? v.split(',').map(t => t.trim()).filter(Boolean) : v) } : x) });
  return (
    <div style={{display:'flex', flexDirection:'column', gap:14}}>
      <div>
        <div className="settings-label">🔗 Recurso principal</div>
        <input className="input-text" style={{width:'100%', marginBottom:7}} value={s.resource.label} onChange={e => set({ resource: { ...s.resource, label: e.target.value } })} placeholder="Nombre del recurso (ej: Ejercicios de gramática · ego4u.com)" />
        <input className="input-text" style={{width:'100%'}} value={s.resource.url} onChange={e => set({ resource: { ...s.resource, url: e.target.value } })} placeholder="https://…" />
      </div>
      <div>
        <div className="settings-label">🎯 Enfócate en</div>
        {s.focus.map((f, i) => (
          <div key={i} style={{display:'flex', gap:7, marginBottom:6, alignItems:'center'}}>
            <input className="input-text" style={{flex:'0 0 38%'}} value={f.label} onChange={e => setFocus(i, 'label', e.target.value)} placeholder="Tema (ej: Present Progressive)" />
            <input className="input-text" style={{flex:1}} value={focShown(i, f)} onChange={e => { const v = e.target.value; setFocTxt(m => ({ ...m, [i]: v })); setFocus(i, 'items', v); }} placeholder="positive, negative, questions" />
            <button type="button" onClick={() => set({ focus: s.focus.filter((_, j) => j !== i) })} style={{...sqBtn, color:'#C0392B'}}>×</button>
          </div>
        ))}
        <button type="button" onClick={() => set({ focus: [...s.focus, { label: '', items: [] }] })} style={dashBtn}>+ tema</button>
      </div>
      <div>
        <div className="settings-label">📝 Pasos (English / Español)</div>
        <div className="settings-hint">Se muestran numerados. En modo “Paralelo” el alumno ve el inglés con su traducción debajo.</div>
        {s.steps.map((st, i) => (
          <div key={i} style={{display:'flex', gap:7, marginBottom:7, alignItems:'flex-start'}}>
            <span style={{width:24, height:24, flexShrink:0, marginTop:4, borderRadius:7, background:'#1F3A8A', color:'#fff', fontWeight:800, fontSize:12, display:'inline-flex', alignItems:'center', justifyContent:'center'}}>{i + 1}</span>
            <div style={{flex:1, display:'flex', flexDirection:'column', gap:5}}>
              <input className="input-text" value={st.en} onChange={e => setStep(i, 'en', e.target.value)} placeholder="English…" />
              <input className="input-text" value={st.es} onChange={e => setStep(i, 'es', e.target.value)} placeholder="Español…" />
            </div>
            <button type="button" onClick={() => set({ steps: s.steps.filter((_, j) => j !== i) })} style={{...sqBtn, marginTop:4, color:'#C0392B'}}>×</button>
          </div>
        ))}
        <button type="button" onClick={() => set({ steps: [...s.steps, { en: '', es: '' }] })} style={dashBtn}>+ paso</button>
      </div>
      <div>
        <div className="settings-label">📎 Material de apoyo (un nombre por línea)</div>
        <textarea className="eval-textarea" rows={2} value={matShown} onChange={e => { setMatTxt(e.target.value); set({ materials: matParse(e.target.value) }); }} placeholder="Sentence Patterns – Comparison Chart.pdf" />
      </div>
    </div>
  );
}
const sqBtn = { width:30, height:30, flexShrink:0, border:'1px solid var(--border)', background:'#fff', borderRadius:7, cursor:'pointer', fontWeight:800, fontSize:14 };
const dashBtn = { border:'1.5px dashed #9FB0DA', background:'none', color:'#3F5BB8', borderRadius:9, padding:'7px 13px', fontWeight:800, fontSize:12.5, cursor:'pointer' };

/* ── chip de adjunto (audio/video/archivo) ── */
function TaskAttachmentChip({ att, onRemove }) {
  if (att.kind === 'link') {
    return (
      <div className="att-chip">
        <span className="att-ico">🔗</span>
        <div className="att-info">
          <div className="att-name">{att.linkType === 'ext' ? 'Enlace externo' : 'Material JUCUM'}</div>
          <div className="att-meta" style={{maxWidth:260, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{att.url}</div>
        </div>
        <a className="att-btn" href={att.url} target="_blank" rel="noreferrer">Abrir</a>
        {onRemove && <button className="att-remove" onClick={onRemove} title="Quitar">✕</button>}
      </div>
    );
  }
  const sizeMB = att.size ? (att.size / 1024 / 1024).toFixed(1) + 'MB' : '';
  const src = att.url || att.dataUrl;
  const ico = att.kind === 'audio' ? '🎙' : att.kind === 'video' ? '🎬' : '📄';
  return (
    <div className="att-chip">
      <span className="att-ico">{ico}</span>
      <div className="att-info">
        <div className="att-name">{att.name}</div>
        <div className="att-meta">{sizeMB}</div>
      </div>
      {att.kind === 'audio' && src && <audio controls src={src} style={{height:30}} />}
      {att.kind === 'video' && src && <video controls src={src} style={{height:78,maxWidth:140,borderRadius:6}} />}
      {att.kind === 'file' && src && <a className="att-btn" href={src} target="_blank" rel="noreferrer" download={att.name}>Abrir</a>}
      {onRemove && <button className="att-remove" onClick={onRemove} title="Quitar">✕</button>}
    </div>
  );
}

/* ── selector de archivos (subir + grabar audio) ── */
function TaskFilePicker({ attachments, setAttachments, allowRecord }) {
  const fileRef = tUseRef(null);
  const [recording, setRecording] = tUseState(null);
  const [err, setErr] = tUseState('');

  const onFile = async (e) => {
    setErr('');
    const f = e.target.files?.[0]; if (!f) return;
    const kind = f.type.startsWith('audio') ? 'audio' : f.type.startsWith('video') ? 'video' : 'file';
    try {
      const dataUrl = await window.JUCUM_EVAL.fileToDataUrl(f);
      setAttachments(a => [...a, { kind, dataUrl, name: f.name, size: f.size }]);
    } catch (er) { setErr(er.message); }
    e.target.value = '';
  };
  const startRec = async () => {
    setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = ev => ev.data.size > 0 && chunks.push(ev.data);
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => setAttachments(a => [...a, {
          kind: 'audio', dataUrl: reader.result,
          name: `Grabación ${new Date().toLocaleTimeString('es-PE',{hour:'2-digit',minute:'2-digit'})}.webm`,
          size: blob.size,
        }]);
        reader.readAsDataURL(blob);
        setRecording(null);
      };
      mr.start();
      setRecording({ mr });
    } catch (e2) { setErr('No se pudo acceder al micrófono: ' + e2.message); }
  };

  return (
    <div>
      {err && <div className="err" style={{marginBottom:8}}>⚠ {err}</div>}
      <div className="att-actions">
        <button type="button" className="att-btn" onClick={() => fileRef.current?.click()}>📁 Subir archivo</button>
        <input ref={fileRef} type="file" accept="audio/*,video/*,image/*,application/pdf" hidden onChange={onFile} />
        {allowRecord && (!recording
          ? <button type="button" className="att-btn rec" onClick={startRec}>🎙 Grabar audio</button>
          : <button type="button" className="att-btn rec-on" onClick={() => recording.mr.stop()}>⏹ Detener · grabando…</button>)}
      </div>
      <div className="att-hint" style={{marginTop:2}}>Audio, video, imagen o PDF. <b>Máx 50MB por archivo.</b></div>
      {attachments.length > 0 && (
        <div className="att-list" style={{marginTop:8}}>
          {attachments.map((a, i) => <TaskAttachmentChip key={i} att={a} onRemove={() => setAttachments(arr => arr.filter((_, j) => j !== i))} />)}
        </div>
      )}
    </div>
  );
}

/* ═══════ 📄 TAREA DESDE DOCUMENTO · TASK-IMPORT-V1 (09-oct-2026) ═══════
 * Igual que “Subir plan del teacher”: el teacher elige el grupo y sube su .pdf/.docx/.txt; la plataforma
 * lee título, fecha de entrega, pasos numerados, material del catálogo y enlaces, y abre el formulario de
 * siempre ya lleno para Guardar = publicar en el grupo. El texto va TAL CUAL (no se traduce ni resume). */
function tiParse(lines, groupId, fileName) {
  const D = window.JUCUM_DATA; const PI = window.JUCUM_PLANIMPORT;
  const meta = PI.groupMeta(groupId) || { days: [], start: '', next: [] };
  const g = (D.GROUPS || []).find(x => x.id === groupId) || {}; const mods = (D.MODULE_CATALOG[g.level] || []);
  const cmid = D.getClassModuleId ? D.getClassModuleId(groupId) : null; const mod = mods.find(m => m.id === cmid) || mods[0] || null;
  const today = new Date(Date.now() - 5 * 3600000).toISOString().slice(0, 10);
  const L = lines.map(l => String(l).trim()).filter(Boolean).filter(l => !/^jucum english center$/i.test(l));
  const notes = []; const used = new Set();
  /* Título */
  let ti = L.findIndex(l => /^(tarea|homework|assignment|task)\b/i.test(l));
  if (ti < 0) ti = L.findIndex(l => !/^(pre-?a1|a1|a2)\b/i.test(l) && l.length < 120);
  let title = ti >= 0 ? L[ti].replace(/^(tarea|homework|assignment|task)\s*[:·\-–]\s*/i, '').trim() : ''; if (ti >= 0) used.add(ti);
  if (!title && ti >= 0) title = L[ti]; if (!title) { title = String(fileName || 'Tarea').replace(/\.[a-z0-9]+$/i, ''); notes.push('el título'); }
  /* Fecha de entrega */
  let due = '', dueHow = '';
  const di = L.findIndex(l => /(entrega|fecha\s+l[ií]mite|plazo|due|deadline|para el|hasta el|entregar)/i.test(l));
  if (di >= 0) { const r = PI.jRange([L[di]], today); if (r) { due = r.to; dueHow = 'doc'; used.add(di); }
    const tm = L[di].match(/(\d{1,2})(?::(\d{2}))?\s*(a\.?\s?m\.?|p\.?\s?m\.?)/i) || L[di].match(/\b(\d{1,2}):(\d{2})\b/);
    if (due && tm) { let h = +tm[1]; const mi = tm[2] || '00'; const ap = (tm[3] || '').toLowerCase().replace(/[^ap]/g, ''); if (ap === 'p' && h < 12) h += 12; if (ap === 'a' && h === 12) h = 0; due += 'T' + String(h).padStart(2, '0') + ':' + mi; } }
  if (!due) { const nx = (meta.next || []).find(d => d > today) || meta.next[0]; if (nx) { due = nx; dueHow = 'next'; } notes.push('la fecha de entrega'); }
  if (due && due.length === 10) due += 'T' + (dueHow === 'next' && meta.start ? meta.start : '23:59');
  /* Pasos numerados o con viñeta · TAREA-TEXTO-ORDEN-V1: solo se sacan a «Pasos» si van SEGUIDOS; si hay títulos o texto entre ellos
   * (Part 1 … Part 2 …) todo queda en las indicaciones en el orden del documento. */
  const steps = []; const cand = []; L.forEach((l, i) => { const m = l.match(/^(?:\d+[.)]|[-•·*])\s+(.+)$/); if (m && !used.has(i)) cand.push([i, m[1]]); });
  const seguidos = cand.length > 0 && cand.every(([i], k) => k === 0 || L.slice(cand[k - 1][0] + 1, i).every((x, j) => used.has(cand[k - 1][0] + 1 + j)));
  if (seguidos) cand.forEach(([i, t]) => { steps.push({ es: t, en: '' }); used.add(i); });
  /* Enlaces y material del catálogo */
  const urls = []; L.forEach(l => (l.match(/https?:\/\/[^\s)]+/g) || []).forEach(u => urls.push(u)));
  /* El material NOMBRADO gana a lo que solo sale de un verbo (“graba tu audio” ≠ listening si dice “Story 2”) */
  const KW = { story: /\b(story|stories|historia|di[aá]logo|dialog)/i, quizlet: /quizlet|vocabulario/i, grammar: /\b(P[123]|fill|identif|transform|gram[aá]tica|pr[aá]ctica\s*[123])\b/i, summary: /resumen|summary/i, reading: /\b(reading|lectura)\b/i, listening: /\b(listening|comprensi[oó]n auditiva)\b/i };
  const found = []; if (mod && PI.matchJ) L.forEach((l, li) => PI.matchJ(mod, l, null).forEach(x => { const kw = KW[x.a.type] && KW[x.a.type].test(l); const sc = (kw ? 3 : 0) + (li === ti ? 1 : 0); const k = found.find(f => f.a.id === x.a.id && f.quizKey === x.quizKey); if (k) { k.sc = Math.max(k.sc, sc); k.kw = k.kw || kw; } else found.push({ ...x, sc, kw, li }); }));
  found.sort((a, b) => b.sc - a.sc || a.li - b.li);
  if (found.some(f => f.kw)) { for (let i = found.length - 1; i >= 0; i--) if (!found[i].kw) found.splice(i, 1); }
  const attachments = []; let gradable = /calific|nota|puntaje|graded|score/i.test(L.join(' '));
  if (found.length) { const f = found[0]; const a = f.a; let url = a.url || '';
    if (a.type === 'quizlet') { const q = { vocabulario: a.quizVocabulario, vocabulario2: a.quizVocabulario2, traducir: a.quizTraducir, ordenar: a.quizOrdenar }; url = q[f.quizKey] || a.quizVocabulario || a.quizTraducir || a.quizOrdenar || url; }
    if (url) { attachments.push({ kind: 'link', url, linkType: a.type === 'quizlet' ? 'ext' : 'jucum', name: a.name }); if (f.kw && ['grammar', 'reading', 'listening'].includes(a.type)) gradable = true; } }
  else if (urls.length) attachments.push({ kind: 'link', url: urls[0], linkType: /jucumenglishcenter\.github\.io/i.test(urls[0]) ? 'jucum' : 'ext', name: urls[0] });
  if (!attachments.length) notes.push('el enlace de la actividad');
  const plain = L.filter((l, i) => !used.has(i)).join('\n');
  const structured = { resource: { label: found.length ? found[0].a.name : '', url: attachments[0] ? attachments[0].url : '' }, focus: [], steps, materials: found.slice(1).map(f => f.a.name) };
  return { title, description: buildTaskDescription(plain, structured), dueAt: due ? new Date(due).toISOString() : null, groupId, targetStudentIds: [], gradable, attachments, _file: fileName, _notes: notes };
}
function TaskImportModal({ onClose, onParsed, onDocSets }) {
  const { GROUPS } = window.JUCUM_DATA;
  const [gid, setGid] = tUseState(() => { let v = ''; try { v = localStorage.getItem('jucum_planner_group_v1') || ''; } catch (e) {} const op = jucumOpenGroups(); return (op.find(g => g.id === v) || op[0] || {}).id || ''; });   // GRUPOS-CERRADOS-FUERA-V1
  const [busy, setBusy] = tUseState(false); const [err, setErr] = tUseState('');
  const fileRef = tUseRef(null);
  const read = async (f) => {
    if (!f) return; if (!gid) { setErr('Elige primero el grupo.'); return; }
    setBusy(true); setErr('');
    try { const PI = window.JUCUM_PLANIMPORT; const r = await PI.readFile(f, { task: true }); const lines = PI.jLines(r); if (!lines.length) throw new Error('El documento no trae texto.');
      /* DOCSETS-V1: si trae bloques “Step N: … • Practice X of Y”, se convierte en sets interactivos */
      const DSd = window.JUCUM_DOCSETS && onDocSets ? window.JUCUM_DOCSETS.detect(lines) : null;
      if (DSd && DSd.sets.length) { setBusy(false); onDocSets({ doc: DSd, groupId: gid, fileName: f.name }); return; }
      onParsed({ ...tiParse(PI.taskText ? PI.taskText(r) : lines, gid, f.name), _raw: (r.tlines || lines).join('\n').replace(/\n{3,}/g, '\n\n').trim() }); }   // TAREA-TEXTO-ORDEN-V1 · TAREA-REVISAR-V1
    catch (e) { setErr(e && e.message ? e.message : 'No pude leer el documento.'); }
    setBusy(false);
  };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal settings-modal" style={{maxWidth:560}} onClick={e => e.stopPropagation()}>
        <div className="modal-head"><div className="modal-title">📄 Subir tarea desde un documento</div><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          {err && <div className="err" style={{marginBottom:12}}>⚠ {err}</div>}
          <div className="settings-block"><div className="settings-label">1 · ¿Para qué grupo?</div>
            {window.GroupPicker ? <GroupPicker value={gid} onChange={e => setGid(e.target.value)} /> : <select className="input-text" style={{width:'100%'}} value={gid} onChange={e => setGid(e.target.value)}>{jucumOpenGroups(gid).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select>}
          </div>
          <div className="settings-block"><div className="settings-label">2 · Tu documento (.pdf · .docx · .txt)</div>
            <div onClick={() => !busy && fileRef.current && fileRef.current.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); read(e.dataTransfer.files[0]); }} style={{border:'2px dashed #9FB0DA', borderRadius:14, padding:'22px 14px', textAlign:'center', cursor:'pointer', background:'#F7F9FE', fontWeight:800, color:'#3F5BB8', fontSize:14}}>{busy ? 'Leyendo…' : '📎 Toca o arrastra el archivo aquí'}</div>
            <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" style={{display:'none'}} onChange={e => { read(e.target.files[0]); e.target.value = ''; }} />
          </div>
          <div className="settings-hint" style={{lineHeight:1.55}}>Si tu hoja trae bloques <b>“Step 1: … • Practice 1 of 2”</b>, la convierto en <b>sets interactivos</b> y eliges cuál va 🏫 en clase y cuál 🏠 para casa. Si no, leo el <b>título</b>, la <b>fecha de entrega</b> (“Entrega: viernes 10 oct, 8 pm”), los <b>pasos</b> numerados y el <b>material</b> de la plataforma que nombres (Story 2, P1, Quizlet Traducir…) o un enlace. Si no dice fecha, propongo la próxima clase del grupo. Luego revisas y pulsas Guardar.</div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════ PROFESOR ═══════════════════════ */
function Wrap0({ embedded, children }) { return embedded ? <div>{children}</div> : <main>{children}</main>; }
/* 📋 Tareas ordenadas por grupo · TASKS-BY-GROUP-V1 (23-oct-2026) — aprobado en “Espejo - Tareas por grupo.html”.
 * Primero se elige el grupo (GroupPicker, compartido con el Planificador), luego sus tareas con 4 filtros
 * (por revisar · en curso · para clase · cerradas), los sets de un mismo documento juntos, un botón principal
 * por fila + menú ⋯, y selección múltiple para duplicar · pasar a otro grupo · cambiar fecha · eliminar. */
/* 🔢 PASOS-ORDEN-V1 (09-nov-2026, pedido de la usuaria): orden de los pasos de un documento = ds.seq (el teacher lo cambia con ▲▼
 * en 📋 Tareas) y, si no lo tocó, el Step del documento. Sin candado: el alumno los ve numerados y con el siguiente resaltado. */
function tbgSeqSort(list, dsOf) { const k = a => { const d = dsOf(a) || {}; return d.seq != null ? d.seq : 1e6; }; return list.slice().sort((p, q) => (k(p) - k(q)) || String((dsOf(p) || {}).step).localeCompare(String((dsOf(q) || {}).step), undefined, { numeric: true })); }
function stSeqOrder(list, student, T) {
  const X = window.JUCUM_DOCSETS; const dsOf = a => (X && X.isDocset(a)) ? X.meta(a) : null;
  const docOf = a => { const d = dsOf(a); return d && d.mode !== 'class' ? (d.docTitle || d.file || '') : ''; };
  const groups = {}; list.forEach(a => { const k = docOf(a); if (k) (groups[k] = groups[k] || []).push(a); });
  const out = [], seen = {};
  list.forEach(a => { const k = docOf(a); if (!k || groups[k].length < 2) { out.push({ a, sq: null }); return; } if (seen[k]) return; seen[k] = 1;
    let nx = false; tbgSeqSort(groups[k], dsOf).forEach((x, i, arr) => { const done = !!T.getSubmission(x.id, student.id); const next = !done && !nx; if (next) nx = true; out.push({ a: x, sq: { k: i + 1, n: arr.length, done, next } }); }); });
  return out;
}
function tbgInfo(a, T, STUDENTS) {
  const X = window.JUCUM_DOCSETS, ds = X && X.isDocset(a) ? X.meta(a) : null;
  const subs = T.submissionsFor(a.id), ids = Object.keys(subs);
  let rev = 0;
  ids.forEach(k => { const sb = subs[k]; if (ds) { const z = X.unpack(sb && sb.text); rev += z ? X.nRev(z.res) : 0; } else if (a.gradable && sb && sb.status !== 'graded') rev += 1; });
  const now = Date.now(); let st;
  if (ds && ds.mode === 'class') st = X.liveState(ds) === 'closed' ? 'closed' : 'cls';
  else st = (a.dueAt && new Date(a.dueAt).getTime() < now) ? 'closed' : 'open';
  return { ds, nSub: ids.length, recips: T.recipientsOf(a, STUDENTS).length, rev, st, doc: ds ? (ds.docTitle || ds.file || '') : '' };
}
/* TASK-EDIT-V1 (27-oct-2026): el menú ⋯ se pinta con position:fixed junto al botón. Dentro del paquete de un
 * documento (contenedor con overflow:hidden) quedaba RECORTADO e invisible → “ya no puedo editar mis tareas”. */
function TaskMoreMenu({ items }) {
  const [open, setOpen] = tUseState(false); const ref = tUseRef(null); const btn = tUseRef(null); const [pos, setPos] = tUseState(null);
  const place = () => { const b = btn.current; if (!b) return; const r = b.getBoundingClientRect(), n = items.filter(Boolean).length, h = n * 36 + 14, W = 240;
    const up = r.bottom + 4 + h > window.innerHeight && r.top - 4 - h > 0;
    setPos({ left: Math.max(8, Math.min(window.innerWidth - W - 8, r.right - W)), top: up ? r.top - 4 - h : r.bottom + 4 }); };
  React.useEffect(() => { if (!open) return; place(); const off = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; const shut = () => setOpen(false);
    document.addEventListener('mousedown', off); window.addEventListener('scroll', shut, true); window.addEventListener('resize', shut);
    return () => { document.removeEventListener('mousedown', off); window.removeEventListener('scroll', shut, true); window.removeEventListener('resize', shut); }; }, [open]);
  return (
    <div ref={ref} style={{position:'relative', flex:'none'}} onClick={e => e.stopPropagation()}>
      <button ref={btn} className="att-btn" title="Más opciones (editar, fecha, duplicar…)" style={{width:38, padding:'6px 0', fontSize:16, lineHeight:1}} onClick={() => setOpen(o => !o)}>⋯</button>
      {open && pos && <div style={{position:'fixed', left:pos.left, top:pos.top, width:240, background:'#fff', border:'1px solid #E2DED3', borderRadius:12, boxShadow:'0 12px 30px rgba(0,0,0,.16)', padding:6, zIndex:3000}}>
        {items.filter(Boolean).map((it, i) => <button key={i} onClick={() => { setOpen(false); it.on(); }} style={{display:'block', width:'100%', textAlign:'left', border:'none', background:'none', padding:'8px 10px', borderRadius:8, fontWeight:800, fontSize:13, cursor:'pointer', fontFamily:'inherit', color: it.danger ? '#C62828' : '#333', whiteSpace:'nowrap'}} onMouseEnter={e => e.currentTarget.style.background = '#F3F1EA'} onMouseLeave={e => e.currentTarget.style.background = 'none'}>{it.t}</button>)}
      </div>}
    </div>);
}
function TaskDateModal({ tasks, onClose, onDone }) {
  const X = window.JUCUM_DOCSETS;
  const toLocal = (d) => { const p = n => String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  const isCls = a => !!(X && X.isClass(a));
  const home = tasks.filter(a => !isCls(a)), cls = tasks.filter(isCls);
  const base = home[0] && home[0].dueAt ? new Date(home[0].dueAt) : new Date(Date.now() + 86400000);
  const [due, setDue] = tUseState(toLocal(base)); const [busy, setBusy] = tUseState(false); const [err, setErr] = tUseState('');
  const shift = (days) => { const d = new Date(Math.max(Date.now(), base.getTime())); d.setDate(d.getDate() + days); setDue(toLocal(d)); };
  const run = async () => {
    if (!due) return; setBusy(true); setErr(''); const iso = new Date(due).toISOString(); let fail = 0;
    for (const a of home) {
      try { if (X && X.isDocset(a)) { const u = await X.patch(a, d => { d.dueAt = iso; }); if (u && u._synced === false) fail++; X.notifyGroup(a, '⏰ Tu profe cambió el plazo', `“${a.title}” · ahora hasta ${new Date(iso).toLocaleString('es-PE', { weekday:'short', day:'numeric', month:'short', hour:'numeric', minute:'2-digit' })}.`, 'tasks'); }
        else { const r = await window.JUCUM_TASKS.updateAssignment(a.id, { dueAt: iso }); if (r && r.synced === false) fail++; } } catch (e) { fail++; }
    }
    setBusy(false); if (fail) { setErr(fail + ' no se pudo(ieron) subir: se reintenta solo al abrir Tareas.'); return; } onDone();
  };
  return (
    <div className="modal-backdrop" onClick={busy ? undefined : onClose}>
      <div className="modal settings-modal" style={{maxWidth:520}} onClick={e => e.stopPropagation()}>
        <div className="modal-head"><div className="modal-title">⏰ Cambiar fecha de entrega</div><button className="modal-close" onClick={onClose} disabled={busy}>✕</button></div>
        <div className="modal-body">
          <div style={{fontSize:13, fontWeight:700, color:'#555', marginBottom:12, lineHeight:1.5}}>{home.length} tarea{home.length === 1 ? '' : 's'}: {home.slice(0, 3).map(a => a.title).join(' · ')}{home.length > 3 ? ' …' : ''}</div>
          {cls.length > 0 && <div className="settings-hint" style={{marginBottom:10}}>🏫 {cls.length} de clase no cambian aquí: su tiempo se maneja en ▶ Modo clase (＋min, hasta una hora, cerrar ya).</div>}
          {home.length > 0 ? <>
            <div style={{display:'flex', gap:6, flexWrap:'wrap', marginBottom:10}}>
              <button className="preset" onClick={() => shift(1)}>＋1 día</button><button className="preset" onClick={() => shift(2)}>＋2 días</button><button className="preset" onClick={() => shift(7)}>＋1 semana</button>
            </div>
            <input type="datetime-local" className="input-text" value={due} onChange={e => setDue(e.target.value)} />
            <div className="settings-hint" style={{marginTop:8}}>Si ya había cerrado, se vuelve a abrir. Los alumnos reciben el aviso en la campanita.</div>
          </> : null}
          {err && <div className="err" style={{marginTop:10}}>⚠ {err}</div>}
          <div className="modal-actions"><button className="btn-cancel" onClick={onClose} disabled={busy}>Cancelar</button>{home.length > 0 && <button className="btn-save" disabled={busy || !due} onClick={run}>{busy ? 'Guardando…' : '✓ Guardar fecha'}</button>}</div>
        </div>
      </div>
    </div>);
}
function TeacherAssignments({ onBack, embedded, groupId: gidProp, onGroupChange, openId, sharedPicker }) {   // PLAN-GRUPO-V1: sharedPicker = el grupo se elige arriba en el Planificador
  const { STUDENTS, GROUPS, LEVELS } = window.JUCUM_DATA;
  const T = window.JUCUM_TASKS;
  const [creating, setCreating] = tUseState(false);
  const [editing, setEditing] = tUseState(null);
  const [importing, setImporting] = tUseState(false);
  const [prefill, setPrefill] = tUseState(null);
  const [dupping, setDupping] = tUseState(null);   // ⧉ TASK-DUP-V1: tarea a duplicar
  const [docSets, setDocSets] = tUseState(null);   // ✍️ DOCSETS-V1: sets leídos del documento
  /* TAREAS-ENTREGAS-V1: se abre directo la tarea pedida (desde el calendario) o la que estaba abierta antes de recargar */
  const wantRef = tUseRef(openId || tNavGet());
  const [viewing, setViewingRaw] = tUseState(() => { const w = wantRef.current; return w ? (T.getAssignments().find(x => x.id === w) || null) : null; }); // assignment
  const setViewing = (a) => { wantRef.current = a ? a.id : null; tNavSet(wantRef.current); setViewingRaw(a); };
  React.useEffect(() => { if (wantRef.current) tNavSet(wantRef.current); return () => tNavSet(null); }, []);
  const [tick, setTick] = tUseState(0);
  const [retrying, setRetrying] = tUseState(false);
  const refresh = () => setTick(t => t + 1);
  /* TASKS-BY-GROUP-V1 */
  const [gidOwn, setGidOwn] = tUseState(() => { let v = ''; try { v = localStorage.getItem('jucum_planner_group_v1') || ''; } catch (e) {} return (jucumOpenGroups().find(g => g.id === v) || {}).id || ''; });   // GRUPOS-CERRADOS-FUERA-V1
  const gid = (gidProp !== undefined && GROUPS.some(g => g.id === gidProp)) ? gidProp : gidOwn;
  const setGid = (id) => { setGidOwn(id); setSel([]); setFilt(null); if (onGroupChange) onGroupChange(id); else { try { if (window.JUCUM_STORE) window.JUCUM_STORE.set('jucum_planner_group_v1', id); else localStorage.setItem('jucum_planner_group_v1', id); } catch (e) {} } };
  const [filt, setFilt] = tUseState(null);
  const [sel, setSel] = tUseState([]);
  const [fold, setFold] = tUseState({});
  const [bulkDup, setBulkDup] = tUseState(null);   // { tasks, move }
  const [dating, setDating] = tUseState(null);
  React.useEffect(() => {
    if (window.JUCUM_SYNC && window.JUCUM_SYNC.refreshTasks) {
      window.JUCUM_SYNC.refreshTasks().then(() => {
        refresh();
        const w = wantRef.current; if (w) { const f = T.getAssignments().find(x => x.id === w); if (f) setViewingRaw(v => v || f); }
      }).catch(() => {});
    }
  }, []);

  const assignments = T.getAssignments();
  // Tareas que quedaron guardadas solo en este equipo (su subida no se confirmó)
  const pend = assignments.filter(a => a && a.pendingSync);
  const reintentar = async () => {
    setRetrying(true);
    try { if (T.retryPending) await T.retryPending(); } catch (e) {}
    setRetrying(false); refresh();
  };

  const closeView = () => { setViewing(null); refresh(); };
  if (viewing && window.JUCUM_DOCSETS && window.JUCUM_DOCSETS.isDocset(viewing) && window.DocSetResults) return (
    <Wrap0 embedded={embedded}>
      <div style={{display:'flex', alignItems:'center', gap:8, flexWrap:'wrap'}}>
        <button className="back-btn" onClick={closeView}>← Tareas</button><span style={{flex:1}}></span>
        <button className="btn-settings" onClick={() => setEditing(viewing)}>✏️ Editar tarea</button>
      </div>
      <TaskSafe key={viewing.id + ':' + viewing.title + ':' + (viewing.description || '').length + ':' + (viewing.dueAt || '')} onClose={closeView}><DocSetResults a={viewing} /></TaskSafe>
      {editing && <AssignmentForm initial={editing} onClose={() => setEditing(null)} onSaved={() => { const id = editing.id; setEditing(null); const f = T.getAssignments().find(x => x.id === id); if (f) setViewingRaw(f); refresh(); }} />}
    </Wrap0>);
  if (viewing) return <TaskSafe key={viewing.id} onClose={closeView}><TeacherSubmissions assignment={viewing} embedded={embedded} onBack={closeView} /></TaskSafe>;

  const Wrap = embedded ? 'div' : 'main';
  return (
    <Wrap>
      {!embedded && <button className="back-btn" onClick={onBack}>← Volver al panel</button>}
      {embedded ? (
        <div className="scard" style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, marginBottom:14}}>
          <div className="settings-hint" style={{margin:0}}>Asigna <b>tareas</b> a un grupo o a alumnos puntuales. Ellos entregan adjuntando archivos y ganan XP. Calificar es opcional.</div>
          <div style={{display:'flex', gap:8, flexWrap:'wrap', flexShrink:0}}>
            {window.JUCUM_PLANIMPORT && <button onClick={() => setImporting(true)} style={{border:'none', cursor:'pointer', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:14, color:'#fff', background:'linear-gradient(135deg,#3F5BB8,#0D1B5A)', borderRadius:12, padding:'10px 18px', boxShadow:'0 4px 12px rgba(13,27,90,.25)', whiteSpace:'nowrap'}}>📄 Subir tarea (documento)</button>}
            <button onClick={() => setCreating(true)} style={{border:'none', cursor:'pointer', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:14, color:'#fff', background:'linear-gradient(135deg,#7B5FC4,#5A3FA0)', borderRadius:12, padding:'10px 18px', boxShadow:'0 4px 12px rgba(108,79,176,.3)', whiteSpace:'nowrap'}}>＋ Nueva tarea</button>
          </div>
        </div>
      ) : (
        <div className="welcome teacher">
          <div className="welcome-text">
            <div className="eyebrow">📝 Tareas</div>
            <h1>Asignaciones</h1>
            <p>Asigna tareas a un grupo o a alumnos puntuales. Ellos entregan adjuntando archivos y ganan XP. Calificar es opcional.</p>
          </div>
          <button className="btn-settings" onClick={() => setCreating(true)}>+ Nueva tarea</button>
        </div>
      )}

      {pend.length > 0 && (
        <div className="scard" style={{marginTop:14, background:'#FFF8E1', borderColor:'#F0C66B', display:'flex', alignItems:'center', gap:12, flexWrap:'wrap'}}>
          <div style={{flex:1, minWidth:230, fontSize:13.5, fontWeight:700, color:'#7A4E00', lineHeight:1.55}}>
            ⏳ {pend.length === 1 ? 'Hay 1 tarea guardada' : `Hay ${pend.length} tareas guardadas`} solo en este equipo: <b>tus alumnos todavía no {pend.length === 1 ? 'la ven' : 'las ven'}</b>. Revisa tu internet y súbe{pend.length === 1 ? 'la' : 'las'} — también se reintenta solo cada vez que abres Tareas.
          </div>
          <button className="att-btn" disabled={retrying} onClick={reintentar} style={{borderColor:'#F0C66B', color:'#7A4E00', fontWeight:800, flexShrink:0}}>{retrying ? 'Subiendo…' : '🔄 Reintentar subida'}</button>
        </div>
      )}

      {(() => {
        const GP = window.GroupPicker;
        const group = GROUPS.find(g => g.id === gid);
        const lvOf = g => (LEVELS[g.level] || { color:'#B0AC9E', dark:'#5b5648', code:'?' });
        const infoAll = {}; assignments.forEach(a => { infoAll[a.id] = tbgInfo(a, T, STUDENTS); });
        const revByG = {}; assignments.forEach(a => { if (infoAll[a.id].rev) revByG[a.groupId] = (revByG[a.groupId] || 0) + infoAll[a.id].rev; });
        const pickerEl = GP ? <GP value={gid} onChange={e => setGid(e.target.value)} placeholder="— Elige el grupo —" /> :
          <select className="input-text" value={gid} onChange={e => setGid(e.target.value)}><option value="">— Elige el grupo —</option>{jucumOpenGroups(gid).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select>;
        if (!group) {
          const pend = GROUPS.filter(g => revByG[g.id] && !g.finishedAt);
          return (<>
            <div className="scard" style={{marginTop:16, textAlign:'center', padding:'28px 18px'}}>
              <div style={{fontSize:38}}>📋</div>
              <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:21, margin:'6px 0 4px'}}>¿De qué grupo quieres ver las tareas?</div>
              <div className="settings-hint" style={{marginBottom:14}}>Elige el grupo y verás solo sus tareas, ordenadas. Se recuerda para la próxima vez.</div>
              <div style={{display:'flex', justifyContent:'center'}}><div style={{width:'min(440px,100%)', textAlign:'left'}}>{pickerEl}</div></div>
            </div>
            {pend.length > 0 && <>
              <div style={{display:'flex', alignItems:'center', gap:8, margin:'18px 0 8px', fontSize:11.5, fontWeight:900, letterSpacing:'.07em', textTransform:'uppercase', color:'#8A5A00', whiteSpace:'nowrap'}}>🟨 Tienen algo por revisar<i style={{flex:1, height:1, background:'#E2DED3'}}></i></div>
              <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(250px,1fr))', gap:8}}>
                {pend.map(g => <button key={g.id} onClick={() => setGid(g.id)} style={{display:'flex', alignItems:'center', gap:10, border:'1px solid var(--border)', borderLeft:'5px solid ' + lvOf(g).color, background:'#fff', borderRadius:12, padding:'9px 12px', cursor:'pointer', fontFamily:'inherit', textAlign:'left'}}>
                  <span style={{flex:1, minWidth:0}}><b style={{fontSize:13.5, display:'block'}}>{g.name}</b><small style={{color:'#8a7f6a', fontWeight:700}}>{g.schedule || ''}</small></span>
                  <span style={{fontSize:10.5, fontWeight:900, borderRadius:10, padding:'1px 7px', background:'#FFE7A8', color:'#7A4E00', whiteSpace:'nowrap'}}>🟨 {revByG[g.id]}</span></button>)}
              </div></>}
          </>);
        }
        const mine = assignments.filter(a => a.groupId === gid);
        const F = { rev: mine.filter(a => infoAll[a.id].rev), curso: mine.filter(a => infoAll[a.id].st !== 'closed'), cls: mine.filter(a => infoAll[a.id].st === 'cls'), cerr: mine.filter(a => infoAll[a.id].st === 'closed') };
        const nRevAll = mine.reduce((n, a) => n + infoAll[a.id].rev, 0);
        const f = filt || (F.rev.length ? 'rev' : 'curso');
        const LAB = { rev: ['🟨', 'Por revisar', F.rev.length], curso: ['🟢', 'En curso', F.curso.length], cls: ['🏫', 'Para clase', F.cls.length], cerr: ['✓', 'Cerradas', F.cerr.length] };
        const shown = F[f];
        const isSel = id => sel.includes(id);
        const tgl = id => setSel(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
        const selTasks = assignments.filter(a => sel.includes(a.id));
        const delMany = (list) => { if (!confirm(list.length > 1 ? `¿Eliminar ${list.length} tareas y sus entregas?` : '¿Eliminar esta tarea y sus entregas?')) return; list.forEach(a => T.deleteAssignment(a.id)); setSel([]); refresh(); };
        const ck = (a) => <input type="checkbox" checked={isSel(a.id)} onChange={() => tgl(a.id)} onClick={e => e.stopPropagation()} style={{width:19, height:19, accentColor:'#1F3A8A', flex:'none', cursor:'pointer'}} />;
        const kindChip = (a, i) => i.ds ? (i.ds.mode === 'class' ? <span className="mm-chip" style={{background:'#F3E5F5', color:'#6A1B9A', whiteSpace:'nowrap'}}>🏫 En clase · {i.ds.planDate}{window.JUCUM_DOCSETS.liveState(i.ds) === 'open' ? ' · ● en vivo' : ''}</span> : <span className="mm-chip" style={{background:'#FFF3E0', color:'#BF360C', whiteSpace:'nowrap'}}>🏠 Para casa</span>) : null;
        const metaEl = (a, i) => { const due = taskDueLabel(a.dueAt); const targeted = (a.targetStudentIds || []).length > 0; return (
          <div className="mm-meta">
            {targeted ? `${i.recips} alumno${i.recips === 1 ? '' : 's'} puntual${i.recips === 1 ? '' : 'es'} · ` : ''}
            {i.st === 'cls' && i.nSub === 0 ? <span>⏳ te espera en ▶ Modo clase</span> : <><b>{i.nSub}/{i.recips}</b> entregada{i.nSub === 1 ? '' : 's'}</>}
            {due && i.ds?.mode !== 'class' && <span style={{color: due.late ? '#8a7f6a' : '#E65100', fontWeight:800}}> · ⏰ {due.txt}</span>}
            {i.rev > 0 && <> · <span className="mm-chip" style={{background:'#FFF8E1', color:'#8A5A00', whiteSpace:'nowrap'}}>🟨 {i.rev} por revisar</span></>}
          </div>); };
        const mainBtn = (a, i) => i.rev ? <button className="btn-save" style={{padding:'8px 14px', fontSize:12.5, whiteSpace:'nowrap'}} onClick={() => setViewing(a)}>Revisar {i.rev} →</button>
          : <button className="att-btn" style={{whiteSpace:'nowrap'}} onClick={() => setViewing(a)}>{i.st === 'cls' ? '📊 Ver avance' : 'Ver entregas →'}</button>;
        const menuEl = (a, i) => <TaskMoreMenu items={[
          { t: '✏️ Editar', on: () => setEditing(a) },
          i.ds?.mode !== 'class' && { t: '⏰ Cambiar fecha de entrega', on: () => setDating([a]) },
          { t: '⧉ Duplicar (este u otros grupos)', on: () => setDupping(a) },
          { t: '➜ Pasar a otro grupo', on: () => setBulkDup({ tasks: [a], move: true }) },
          { t: '🗑 Eliminar', danger: true, on: () => delMany([a]) }]} />;
        const card = (a) => { const i = infoAll[a.id]; return (
          <div key={a.id} className="scard mm-card" style={{cursor:'pointer', flexWrap:'wrap'}} onClick={() => setViewing(a)}>
            {ck(a)}
            <div className="mm-emoji" style={{fontSize:26}}>{i.ds ? (i.ds.mode === 'class' ? '🏫' : '✍️') : '📝'}</div>
            <div className="mm-info" style={{minWidth:200}}>
              <div className="mm-name">{a.title} {kindChip(a, i)} {a.gradable && !i.ds && <span className="mm-chip" style={{background:'#E3E9F8', color:'#1F3A8A'}}>calificable</span>} {a.pendingSync && <span className="mm-chip" style={{background:'#FFF8E1', color:'#7A4E00'}}>⏳ sin subir</span>}</div>
              {metaEl(a, i)}
            </div>
            <div className="mm-actions" style={{alignItems:'center'}} onClick={e => e.stopPropagation()}>{mainBtn(a, i)}{menuEl(a, i)}</div>
          </div>); };
        const pack = (doc, list) => { const k = gid + '|' + doc, op = !fold[k], all = list.every(a => isSel(a.id)), rv = list.reduce((n, a) => n + infoAll[a.id].rev, 0), nc = list.filter(a => infoAll[a.id].ds.mode === 'class').length;
          const sorted = tbgSeqSort(list, x => infoAll[x.id].ds);   // PASOS-ORDEN-V1
          const full = tbgSeqSort(mine.filter(x => infoAll[x.id].doc === doc), x => infoAll[x.id].ds);
          const moveStep = async (a, dir) => { const i0 = full.findIndex(x => x.id === a.id), j0 = i0 + dir; if (i0 < 0 || j0 < 0 || j0 >= full.length) return;
            const arr = full.slice(); const t0 = arr[i0]; arr[i0] = arr[j0]; arr[j0] = t0; const X = window.JUCUM_DOCSETS;
            for (let n = 0; n < arr.length; n++) { if ((infoAll[arr[n].id].ds || {}).seq !== n) { try { await X.patch(arr[n], ds => { ds.seq = n; }); } catch (e) {} } }
            refresh(); };
          return (
            <div key={k} className="scard" style={{padding:0, overflow:'hidden'}}>
              <div onClick={() => setFold(o => ({ ...o, [k]: op }))} style={{display:'flex', alignItems:'center', gap:12, padding:'12px 14px', background:'#F6F8FD', cursor:'pointer', flexWrap:'wrap'}}>
                <input type="checkbox" checked={all} onClick={e => e.stopPropagation()} onChange={() => setSel(p => all ? p.filter(x => !list.some(a => a.id === x)) : [...new Set([...p, ...list.map(a => a.id)])])} style={{width:19, height:19, accentColor:'#1F3A8A', cursor:'pointer'}} />
                <span style={{fontSize:26}}>📄</span>
                <div style={{flex:1, minWidth:200}}>
                  <div className="mm-name">{doc} <span style={{color:'#8a7f6a', fontWeight:700, fontSize:12.5}}>· documento · {list.length} set{list.length === 1 ? '' : 's'}</span></div>
                  <div style={{display:'flex', gap:6, flexWrap:'wrap', marginTop:3}}>
                    {nc > 0 && <span className="mm-chip" style={{background:'#F3E5F5', color:'#6A1B9A', whiteSpace:'nowrap'}}>🏫 {nc} en clase</span>}
                    {list.length - nc > 0 && <span className="mm-chip" style={{background:'#FFF3E0', color:'#BF360C', whiteSpace:'nowrap'}}>🏠 {list.length - nc} para casa</span>}
                    {rv > 0 && <span className="mm-chip" style={{background:'#FFF8E1', color:'#8A5A00', whiteSpace:'nowrap'}}>🟨 {rv} por revisar</span>}
                  </div>
                </div>
                <button className="att-btn" style={{borderColor:'#9FB0DA', color:'#3F5BB8', whiteSpace:'nowrap'}} onClick={e => { e.stopPropagation(); setBulkDup({ tasks: sorted, move: false }); }}>⧉ Duplicar documento</button>
                <span style={{fontWeight:900, color:'#1F3A8A', fontSize:14}}>{op ? '▾' : '▸'}</span>
              </div>
              {op && sorted.map(a => { const i = infoAll[a.id], pos = full.findIndex(x => x.id === a.id); return (
                <div key={a.id} onClick={() => setViewing(a)} style={{display:'flex', alignItems:'center', gap:12, padding:'10px 14px 10px 18px', borderTop:'1px solid #EEF0F6', flexWrap:'wrap', cursor:'pointer', background:'#fff'}}>
                  {ck(a)}{full.length > 1 && <span title="Orden en que los alumnos deben hacerlos" style={{fontSize:11.5, fontWeight:900, color:'#3F5BB8', background:'#EEF2FC', borderRadius:8, padding:'2px 7px', whiteSpace:'nowrap'}}>Paso {pos + 1}</span>}<span style={{fontSize:19}}>{i.ds.mode === 'class' ? '🏫' : '🏠'}</span>
                  <div style={{flex:1, minWidth:200}}>
                    <div style={{fontWeight:800, fontSize:13.8}}>{a.title} {a.pendingSync && <span className="mm-chip" style={{background:'#FFF8E1', color:'#7A4E00'}}>⏳ sin subir</span>}</div>
                    {metaEl(a, i)}
                  </div>
                  <div className="mm-actions" style={{alignItems:'center'}} onClick={e => e.stopPropagation()}>{full.length > 1 && <span style={{display:'inline-flex', gap:3}}><button type="button" className="att-btn" title="Subir: que lo hagan antes" disabled={pos <= 0} onClick={() => moveStep(a, -1)} style={{padding:'4px 9px', opacity: pos <= 0 ? .35 : 1}}>▲</button><button type="button" className="att-btn" title="Bajar: que lo hagan después" disabled={pos >= full.length - 1} onClick={() => moveStep(a, 1)} style={{padding:'4px 9px', opacity: pos >= full.length - 1 ? .35 : 1}}>▼</button></span>}{mainBtn(a, i)}{menuEl(a, i)}</div>
                </div>); })}
            </div>); };
        const out = [], seen = {};
        shown.forEach(a => { const d = infoAll[a.id].doc; if (d) { if (seen[d]) return; seen[d] = 1; out.push(pack(d, shown.filter(x => infoAll[x.id].doc === d))); } else out.push(card(a)); });
        const allSel = shown.length > 0 && shown.every(a => isSel(a.id));
        const L = lvOf(group);
        return (<>
          <div className="scard" style={{marginTop:16, display:'flex', gap:14, alignItems:'center', flexWrap:'wrap', borderLeft:'6px solid ' + L.color}}>
            {!sharedPicker && <div style={{flex:'1 1 260px', maxWidth:480, minWidth:0}}>{pickerEl}</div>}
            <div className="settings-hint" style={{margin:0}}>{mine.length} tarea{mine.length === 1 ? '' : 's'} en este grupo</div>
            {/* 📦 TAREAS-CORREGIR-V1: ⬇/⬆ SOLO dentro de cada tarea (decisión de la usuaria 28-oct: «para que no haya confusiones y tengamos mayor control») */}
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:8, margin:'12px 0 4px'}}>
            {Object.keys(LAB).map(k => { const on = f === k; return (
              <button key={k} onClick={() => { setFilt(k); setSel([]); }} style={{border:'1.5px solid ' + (on ? '#1F3A8A' : 'var(--border)'), background: on ? '#EEF2FC' : '#fff', borderRadius:14, padding:'10px 12px', cursor:'pointer', textAlign:'left', fontFamily:'inherit', boxShadow: on ? '0 2px 8px rgba(31,58,138,.15)' : 'none'}}>
                <b style={{display:'block', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:23, lineHeight:1.1, color: k === 'rev' && LAB.rev[2] ? '#B26A00' : 'inherit'}}>{LAB[k][0]} {LAB[k][2]}</b>
                <span style={{fontSize:12, fontWeight:800, color: on ? '#1F3A8A' : '#6f6f6f'}}>{LAB[k][1]}{k === 'rev' && nRevAll ? ` · ${nRevAll} respuesta${nRevAll === 1 ? '' : 's'}` : ''}</span>
              </button>); })}
          </div>
          {sel.length > 0 && (
            <div style={{position:'sticky', top:10, zIndex:40, display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', background:'#1F3A8A', color:'#fff', borderRadius:14, padding:'10px 14px', margin:'10px 0', fontWeight:800, fontSize:13.5, boxShadow:'0 8px 20px rgba(13,27,90,.3)'}}>
              ☑ {sel.length} seleccionada{sel.length === 1 ? '' : 's'}<span style={{flex:1}}></span>
              <button className="att-btn" style={{background:'#fff', color:'#1F3A8A', whiteSpace:'nowrap'}} onClick={() => setBulkDup({ tasks: selTasks, move: false })}>⧉ Duplicar</button>
              <button className="att-btn" style={{background:'#fff', color:'#1F3A8A', whiteSpace:'nowrap'}} onClick={() => setBulkDup({ tasks: selTasks, move: true })}>➜ Pasar a otro grupo</button>
              <button className="att-btn" style={{background:'#fff', color:'#1F3A8A', whiteSpace:'nowrap'}} onClick={() => setDating(selTasks)}>⏰ Cambiar fecha</button>
              <button className="att-btn" style={{background:'#fff', color:'#C62828'}} onClick={() => delMany(selTasks)}>🗑</button>
              <button className="att-btn" style={{background:'#fff', color:'#555'}} onClick={() => setSel([])}>✕</button>
            </div>)}
          <div style={{display:'flex', alignItems:'center', gap:8, margin:'18px 0 8px', fontSize:11.5, fontWeight:900, letterSpacing:'.07em', textTransform:'uppercase', color:'#6f6f6f'}}>
            {LAB[f][0]} {LAB[f][1]}<i style={{flex:1, height:1, background:'#E2DED3'}}></i>
            {shown.length > 0 && <label style={{textTransform:'none', letterSpacing:0, fontSize:12, display:'flex', gap:6, alignItems:'center', cursor:'pointer'}}><input type="checkbox" checked={allSel} onChange={() => setSel(allSel ? [] : shown.map(a => a.id))} style={{width:17, height:17, accentColor:'#1F3A8A'}} /> Marcar todas</label>}
          </div>
          {shown.length ? <div className="mm-list">{out}</div> : (
            <div className="scard"><div className="empty-state"><div className="icon">{f === 'rev' ? '🎉' : '📝'}</div>{f === 'rev' ? 'Nada por revisar en este grupo.' : f === 'cerr' ? 'Aún no hay tareas cerradas.' : f === 'cls' ? 'No hay actividades para clase. Súbelas desde 📄 Subir tarea (documento).' : 'No hay tareas en curso. Sube un documento o crea una tarea.'}</div></div>)}
        </>);
      })()}

      {creating && <AssignmentForm prefill={gid ? { groupId: gid } : null} onClose={() => setCreating(false)} onSaved={() => { setCreating(false); refresh(); }} />}
      {importing && <TaskImportModal onClose={() => setImporting(false)} onParsed={pf => { setImporting(false); setPrefill(pf); }} onDocSets={d => { setImporting(false); setDocSets(d); }} />}
      {docSets && window.DocSetReview && <DocSetReview doc={docSets.doc} groupId={docSets.groupId} fileName={docSets.fileName} onClose={() => setDocSets(null)} onDone={() => { setDocSets(null); refresh(); }} />}
      {prefill && <AssignmentForm prefill={prefill} onClose={() => setPrefill(null)} onSaved={() => { setPrefill(null); refresh(); }} />}
      {editing && <AssignmentForm initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
      {dupping && <DuplicateTaskModal task={dupping} onClose={() => setDupping(null)} onDone={(r) => { setDupping(null); refresh(); if (r && r.groups && r.groups.length === 1 && r.groups[0] !== gid) setGid(r.groups[0]); }} onEditCopy={pf => { setDupping(null); setPrefill(pf); }} />}
      {bulkDup && <DuplicateTaskModal task={bulkDup.tasks[0]} tasks={bulkDup.tasks} move={bulkDup.move} onClose={() => setBulkDup(null)} onDone={(r) => { setBulkDup(null); setSel([]); refresh(); /* DUP-DESTINO-V1: con un solo grupo destino, Tareas pasa a ese grupo y se ve la copia */ if (r && r.groups && r.groups.length === 1 && r.groups[0] !== gid) setGid(r.groups[0]); }} onEditCopy={pf => { setBulkDup(null); setPrefill(pf); }} />}
      {dating && <TaskDateModal tasks={dating} onClose={() => setDating(null)} onDone={() => { setDating(null); setSel([]); refresh(); }} />}
    </Wrap>
  );
}

/* ═══ ⧉ Duplicar / migrar una tarea · TASK-DUP-V1 (20-oct-2026) ═══
 * Copia la tarea (título, instrucciones, link, material ya subido, calificable)
 * a UNO o VARIOS grupos a la vez, incluido el mismo grupo para reprogramarla.
 * Cada copia es una tarea NUEVA (id propio, sin entregas) y avisa a sus alumnos.
 * Alumnos puntuales solo se conservan en el mismo grupo; en otro grupo va a todos. */
function taskCopyData(a, groupId, dueIso) {
  const same = groupId === a.groupId;
  return {
    groupId,
    targetStudentIds: same ? [...(a.targetStudentIds || [])] : [],
    title: a.title || '',
    description: (window.JUCUM_DOCSETS && window.JUCUM_DOCSETS.isDocset(a)) ? window.JUCUM_DOCSETS.describe({ ...window.JUCUM_DOCSETS.meta(a), live: {}, ...(window.JUCUM_DOCSETS.meta(a).mode === 'home' ? { dueAt: dueIso || null } : {}) }) : (a.description || ''),
    dueAt: dueIso || null,
    gradable: !!a.gradable,
    xp: typeof a.xp === 'number' ? a.xp : 40,
    attachments: (a.attachments || []).filter(x => x && !x.pending).map(x => ({ ...x })),
  };
}
function DuplicateTaskModal({ task, tasks, move, onClose, onDone, onEditCopy }) {
  const many = (tasks && tasks.length) ? tasks : [task];   // TASKS-BY-GROUP-V1: varias a la vez · move = pasar a otro grupo
  const { GROUPS, LEVELS } = window.JUCUM_DATA;
  const toLocalInput = (iso) => { if (!iso) return ''; const d = new Date(iso); const p = n => String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  const srcGroup = GROUPS.find(g => g.id === task.groupId);
  const list = (typeof gpSort === 'function' ? gpSort(GROUPS) : GROUPS.slice()).filter(g => !g.finishedAt || g.id === task.groupId);
  const [picked, setPicked] = tUseState([]);
  const [q, setQ] = tUseState('');
  const [due, setDue] = tUseState(() => (task.dueAt && new Date(task.dueAt) > new Date()) ? toLocalInput(task.dueAt) : '');
  const [busy, setBusy] = tUseState(false);
  const [result, setResult] = tUseState(null);   // { ok:[nombres], fail:[nombres] }
  const toggle = (id) => setPicked(p => move ? [id] : p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const shown = list.filter(g => !q || norm(g.name + ' ' + (g.schedule || '') + ' ' + (LEVELS[g.level]?.name || g.level)).includes(norm(q)));
  const targeted = (task.targetStudentIds || []).length > 0;
  const dueIso = due ? new Date(due).toISOString() : null;
  const gName = id => (GROUPS.find(g => g.id === id) || {}).name || 'grupo';
  const sameLevel = srcGroup ? list.filter(g => g.level === srcGroup.level && !g.finishedAt).map(g => g.id) : [];

  const run = async () => {
    if (!picked.length) return;
    setBusy(true);
    const ok = [], fail = [];
    for (const gid of picked) {
      for (const t of many) {
        try {
          const nSub = Object.keys(window.JUCUM_TASKS.submissionsFor(t.id) || {}).length;
          if (move && !nSub && gid !== t.groupId) {   // sin entregas → se MUEVE (misma tarea)
            const data = { groupId: gid, targetStudentIds: [] }; if (dueIso) data.dueAt = dueIso;
            if (window.JUCUM_DOCSETS && window.JUCUM_DOCSETS.isDocset(t)) data.description = taskCopyData(t, gid, dueIso || t.dueAt).description;
            const r = await window.JUCUM_TASKS.updateAssignment(t.id, data);
            (r && r.synced === false ? fail : ok).push(gName(gid));
          } else {
            const r = await window.JUCUM_TASKS.createAssignment(taskCopyData(t, gid, dueIso || (many.length > 1 ? t.dueAt && new Date(t.dueAt) > new Date() ? t.dueAt : null : null)));
            (r && r.synced === false ? fail : ok).push(gName(gid));
          }
        } catch (e) { fail.push(gName(gid)); }
      }
    }
    setBusy(false);
    if (!fail.length) { onDone({ groups: picked.slice(), due: dueIso || (many.length === 1 ? null : (many[0].dueAt && new Date(many[0].dueAt) > new Date() ? many[0].dueAt : null)) }); return; }   // DUP-DESTINO-V1: el calendario salta a la copia
    setResult({ ok, fail });
  };
  const editFirst = () => {
    const gid = picked[0];
    onEditCopy({ ...taskCopyData(task, gid, dueIso), _dup: true, _srcGroup: srcGroup ? srcGroup.name : '' });
  };

  return (
    <div className="modal-backdrop" onClick={busy ? undefined : onClose}>
      <div className="modal settings-modal" style={{maxWidth:560}} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title">{move ? '➜ Pasar a otro grupo' : many.length > 1 ? `⧉ Duplicar ${many.length} tareas` : '⧉ Duplicar tarea'}</div>
          <button className="modal-close" onClick={onClose} disabled={busy}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{background:'#EEF2FC', border:'1px solid #C9D4F0', borderRadius:10, padding:'10px 13px', marginBottom:14}}>
            <div style={{fontWeight:800, fontSize:14, color:'#1F3A8A'}}>📝 {many.length > 1 ? many.slice(0, 3).map(t => t.title).join(' · ') + (many.length > 3 ? ' …' : '') : task.title}</div>
            <div style={{fontSize:12.5, fontWeight:700, color:'#5A6A90', marginTop:3}}>Original en {srcGroup ? `${LEVELS[srcGroup.level]?.emoji || ''} ${srcGroup.name}` : 'grupo'}{targeted ? ` · ${(task.targetStudentIds || []).length} alumno(s) puntual(es)` : ''}</div>
          </div>

          {result ? (
            <div style={{background:'#FFF8E1', border:'1.5px solid #F0C66B', borderRadius:12, padding:'12px 15px', fontSize:13, color:'#7A4E00', fontWeight:700, lineHeight:1.6}}>
              {result.ok.length > 0 && <div>✅ Publicada en: {result.ok.join(' · ')}</div>}
              <div>⏳ Guardada solo en este equipo (sin internet): <b>{result.fail.join(' · ')}</b>. Esos alumnos aún no la ven; se reintenta sola al abrir Tareas o con “🔄 Reintentar subida”.</div>
            </div>
          ) : (
            <>
              <div className="settings-block">
                <div style={{display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:8}}>
                  <div className="settings-label" style={{margin:0, flex:1}}>{move ? '¿A qué grupo?' : '¿En qué grupo(s)?'}</div>
                  {!move && sameLevel.length > 1 && <button type="button" className="preset" onClick={() => setPicked(sameLevel)}>Todos los de {LEVELS[srcGroup.level]?.name || 'este nivel'}</button>}
                  {picked.length > 0 && <button type="button" className="preset" onClick={() => setPicked([])}>Quitar todos</button>}
                </div>
                {list.length > 6 && <input className="input-text" style={{width:'100%', marginBottom:8}} value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar grupo, día u horario…" />}
                <div style={{display:'grid', gap:6, maxHeight:260, overflowY:'auto'}}>
                  {shown.filter(g => !move || g.id !== task.groupId).map(g => (
                    <label key={g.id} className="check-row" style={picked.includes(g.id) ? {background:'#EEF2FC', borderRadius:8} : null}>
                      <input type={move ? 'radio' : 'checkbox'} name="dupdest" checked={picked.includes(g.id)} onChange={() => toggle(g.id)} />
                      <span>{LEVELS[g.level]?.emoji} <b>{g.name}</b>{g.id === task.groupId && <span style={{color:'#3F5BB8', fontWeight:800}}> · este mismo grupo (reprogramar)</span>}{g.finishedAt && <span style={{color:'var(--text-soft)'}}> · finalizado</span>}</span>
                    </label>
                  ))}
                  {shown.length === 0 && <div className="settings-hint">Ningún grupo coincide.</div>}
                </div>
                {targeted && picked.some(id => id !== task.groupId) && <div className="settings-hint" style={{marginTop:8}}>En otros grupos la copia va a <b>todo el grupo</b> (los alumnos puntuales solo existen en el original).</div>}
              </div>

              <div className="settings-block">
                <div className="settings-label">Nueva fecha y hora de cierre (opcional)</div>
                <div style={{display:'flex', gap:8, alignItems:'center', flexWrap:'wrap'}}>
                  <input type="datetime-local" className="input-text" value={due} onChange={e => setDue(e.target.value)} />
                  {due && <button type="button" className="preset" onClick={() => setDue('')}>Sin fecha</button>}
                </div>
                <div className="settings-hint">Se aplica a todas las copias. Si cada grupo cierra distinto, duplica en uno y usa “Revisar antes”, o edita cada copia después.</div>
                {!due && !move && <div className="settings-hint" style={{color:'#B26A00', fontWeight:800}}>⚠ Sin fecha de cierre, la copia no aparece en el calendario (solo en 📋 Tareas).</div>}
              </div>

              {move && <div style={{background:'#EEF2FC', borderRadius:10, padding:'9px 12px', marginBottom:10, fontSize:12.5, fontWeight:700, color:'#1F3A8A', lineHeight:1.5}}>➜ Se <b>mueve</b> si nadie la ha entregado. Si ya tiene entregas, se crea una copia en el otro grupo y la original se queda aquí con sus notas.</div>}
              {many.some(t => window.JUCUM_DOCSETS && window.JUCUM_DOCSETS.isClass(t)) && <div className="settings-hint" style={{marginBottom:8}}>🏫 Las de clase quedan para el mismo día del plan; cámbialo luego en ✏️ Editar o súbelas otra vez si ese grupo tiene clase otro día.</div>}
              {!move && <div className="settings-hint" style={{marginBottom:12}}>Cada copia es una tarea <b>nueva</b>: sin entregas, con el mismo título, instrucciones, link y material. Sus alumnos reciben el aviso en la campanita.</div>}
            </>
          )}

          <div className="modal-actions" style={{flexWrap:'wrap'}}>
            {result ? (
              <button className="btn-save" onClick={onDone}>Entendido</button>
            ) : (
              <>
                <button className="btn-cancel" onClick={onClose} disabled={busy}>Cancelar</button>
                {picked.length === 1 && many.length === 1 && !move && <button className="btn-cancel" onClick={editFirst} disabled={busy} style={{borderColor:'#9FB0DA', color:'#3F5BB8'}}>✏️ Revisar antes de publicar</button>}
                <button className="btn-save" disabled={busy || !picked.length} onClick={run}>{busy ? (move ? 'Pasando…' : 'Duplicando…') : move ? '➜ Pasar' : picked.length > 1 ? `⧉ Duplicar en ${picked.length} grupos` : '⧉ Duplicar'}</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* 🧐 TAREA-REVISAR-V1 (28-nov-2026, pedido de la usuaria): al subir una tarea desde un documento, antes de publicar se ve lado a lado
 * el texto tal como venía y cómo lo verá el alumno (cambia al instante al corregir «Instrucciones»). «🧹 Ordenar el texto» une renglones partidos. */
function TaskImportCheck({ raw, desc, setDesc, title, structured }) {
  const [open, setOpen] = tUseState(true);
  const PI = window.JUCUM_PLANIMPORT;
  const odd = String(desc || '').split('\n').filter(l => { const t = l.trim(); return t && (t.length <= 3 || /^[_.\-–—·…\s]+$/.test(t)); }).length;
  const box = { border: '1px solid var(--border)', borderRadius: 11, padding: '10px 12px', maxHeight: 300, overflow: 'auto', fontSize: 13, lineHeight: 1.5 };
  return (
    <div className="settings-block">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div className="settings-label" style={{ margin: 0, flex: 1 }}>🧐 Revisa antes de publicar</div>
        <button type="button" className={`preset ${open ? 'on' : ''}`} onClick={() => setOpen(v => !v)}>{open ? 'Ocultar' : 'Mostrar'}</button>
      </div>
      {open && <>
        <div className="settings-hint">A la izquierda, tu documento como venía. A la derecha, lo que verá el alumno. Si algo quedó cortado o mezclado, corrígelo arriba en <b>Instrucciones</b>: la derecha cambia al instante.</div>
        {odd > 0 && <div style={{ background: '#FFF4E5', border: '1px solid #F2D3A2', color: '#7A4A00', borderRadius: 10, padding: '7px 11px', fontSize: 12.5, fontWeight: 700, marginTop: 8 }}>⚠ {odd} renglón{odd === 1 ? '' : 'es'} muy corto{odd === 1 ? '' : 's'} o solo con rayas en las instrucciones: revisa si sobra{odd === 1 ? '' : 'n'}.</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10, marginTop: 10 }}>
          <div style={{ minWidth: 0 }}><div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--text-soft)', marginBottom: 5 }}>📄 Tu documento</div><div style={{ ...box, background: '#FAF8F3', whiteSpace: 'pre-wrap', color: '#4A4A4A' }}>{raw}</div></div>
          <div style={{ minWidth: 0 }}><div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--text-soft)', marginBottom: 5 }}>👁️ Así lo verá el alumno</div><div style={{ ...box, background: '#fff' }}>
            <div style={{ fontWeight: 800, fontSize: 14.5, marginBottom: 8 }}>{title || 'Tarea'}</div>
            <TaskInstructions plain={desc ? <span style={{ whiteSpace: 'pre-wrap' }}>{desc}</span> : null} structured={structured} lang="par" />
          </div></div>
        </div>
        {PI && PI.tidyText && <button type="button" className="att-btn" style={{ marginTop: 10 }} onClick={() => setDesc(PI.tidyText(desc))}>🧹 Ordenar el texto (une renglones partidos)</button>}
      </>}
    </div>
  );
}
/* ── formulario de nueva tarea ── */
function AssignmentForm({ onClose, onSaved, initial, prefill }) {
  const { GROUPS, STUDENTS, LEVELS } = window.JUCUM_DATA;
  const P0 = initial || prefill || null;
  const initLink = (P0 && (P0.attachments || []).find(x => x.kind === 'link')) || null;
  const toLocalInput = (iso) => { if (!iso) return ''; const d = new Date(iso); const p = n => String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  const initMeta = parseTaskMeta(P0 || {});
  const [title, setTitle] = tUseState(P0?.title || '');
  const [desc, setDesc] = tUseState(initMeta.plain);
  /* TASK-EDIT-V1: una tarea del documento trae SOLO {docset} en el bloque oculto. El editor estructurado no es para
   * ella (se caía leyendo pasos/foco que no existen) → se oculta y, al guardar, el bloque docset se conserva SIEMPRE. */
  const docsetKeep = initMeta.structured && initMeta.structured.docset ? initMeta.structured.docset : null;
  const [structured, setStructured] = tUseState(() => { const s0 = initMeta.structured || {}; const { docset, ...rest } = s0; return { ...emptyStructured(), ...rest }; });
  const [showStruct, setShowStruct] = tUseState(() => { const s0 = initMeta.structured || {}; const { docset, ...rest } = s0; return hasStructured(rest); });
  const [preview, setPreview] = tUseState(false);
  const [due, setDue] = tUseState(toLocalInput(P0?.dueAt));
  const [groupId, setGroupId] = tUseState(P0?.groupId || jucumFirstOpenId() || '');   // GRUPOS-CERRADOS-FUERA-V1
  const [mode, setMode] = tUseState((P0?.targetStudentIds || []).length > 0 ? 'students' : 'group');
  const [picked, setPicked] = tUseState(P0?.targetStudentIds || []);
  const [gradable, setGradable] = tUseState(!!P0?.gradable);
  const [attachments, setAttachments] = tUseState((P0?.attachments || []).filter(x => x.kind !== 'link'));
  const [linkUrl, setLinkUrl] = tUseState(initLink?.url || '');
  const [linkType, setLinkType] = tUseState(initLink?.linkType || 'jucum');
  const [err, setErr] = tUseState('');
  const [warn, setWarn] = tUseState('');
  const [retry, setRetry] = tUseState(false);
  const reintentar = async () => {
    setRetry(true);
    let quedan = 1;
    try { quedan = window.JUCUM_TASKS.retryPending ? await window.JUCUM_TASKS.retryPending() : 1; } catch (e) {}
    setRetry(false);
    if (!quedan) { setWarn(''); onSaved(); }
  };

  const groupStudents = STUDENTS.filter(s => s.group === groupId);
  const togglePick = (id) => setPicked(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  const save = async () => {
    if (!title.trim()) { setErr('Ponle un título a la tarea.'); return; }
    if (mode === 'students' && picked.length === 0) { setErr('Elige al menos un alumno.'); return; }
    const finalAtt = [...attachments];
    if (linkUrl.trim()) finalAtt.unshift({ kind: 'link', url: linkUrl.trim(), linkType, name: linkUrl.trim() });
    const data = {
      groupId,
      targetStudentIds: mode === 'students' ? picked : [],
      title: title.trim(),
      description: buildTaskDescription(desc, (x => (initial && initMeta.structured && initMeta.structured.reopen) ? Object.assign({}, x || {}, { reopen: initMeta.structured.reopen }) : x)(docsetKeep ? { docset: docsetKeep } : (showStruct ? structured : null))),   // TAREA-REABRIR-V1: editar no borra las reaperturas
      dueAt: due ? new Date(due).toISOString() : null,
      gradable,
      attachments: finalAtt,
    };
    setErr('');
    let r;
    try {
      r = initial ? await window.JUCUM_TASKS.updateAssignment(initial.id, data)
                  : await window.JUCUM_TASKS.createAssignment(data);
    } catch (e) { setErr('No se pudo guardar: ' + (e && e.message ? e.message : 'inténtalo de nuevo')); return; }
    // La nube no confirmó → NO cerramos en silencio: los alumnos no la verían.
    if (r && r.synced === false) { setWarn(r.error || 'la nube no respondió'); return; }
    onSaved();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal settings-modal" style={{maxWidth:640}} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title">{initial ? '✏️ Editar tarea' : prefill && prefill._dup ? '⧉ Copia de la tarea' : prefill ? '📄 Tarea leída del documento' : '📝 Nueva tarea'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {err && <div className="err" style={{marginBottom:12}}>⚠ {err}</div>}
          {prefill && prefill._dup && <div style={{background:'#EEF2FC', border:'1px solid #C9D4F0', borderRadius:10, padding:'9px 12px', fontSize:12.8, fontWeight:700, color:'#1F3A8A', lineHeight:1.5, marginBottom:12}}>⧉ Copia de una tarea{prefill._srcGroup ? <> de <b>{prefill._srcGroup}</b></> : ''}. Cambia lo que necesites (grupo, fecha, instrucciones) y pulsa <b>Asignar tarea</b>: se crea como tarea nueva, la original no se toca.</div>}
          {prefill && !prefill._dup && <div style={{background:'#EEF2FC', border:'1px solid #C9D4F0', borderRadius:10, padding:'9px 12px', fontSize:12.8, fontWeight:700, color:'#1F3A8A', lineHeight:1.5, marginBottom:12}}>📄 Leí <b>{prefill._file}</b>. Tu texto quedó tal cual. Revisa lo que marqué en {(prefill._notes || []).length ? <b>{prefill._notes.join(' · ')}</b> : 'los campos'} y pulsa <b>Guardar</b>: la tarea se publica en el grupo.</div>}

          <div className="settings-block">
            <div className="settings-label">Título</div>
            <input className="input-text" style={{width:'100%'}} value={title} onChange={e => setTitle(e.target.value)} placeholder="Ej: Lee la Story 1 en voz alta y envía tu audio" />
          </div>
          <div className="settings-block">
            <div className="settings-label">Instrucciones (opcional)</div>
            <textarea className="eval-textarea" rows={5} value={desc} onChange={e => setDesc(e.target.value)} placeholder="Una introducción breve o el contexto de la tarea…" />
          </div>
          {prefill && !prefill._dup && prefill._raw && <TaskImportCheck raw={prefill._raw} desc={desc} setDesc={setDesc} title={title} structured={showStruct ? structured : null} />}

          {docsetKeep ? (
          <div className="settings-block"><div className="settings-hint" style={{margin:0}}>✍️ Los ejercicios de esta tarea vienen del documento <b>{docsetKeep.docTitle || docsetKeep.file || ''}</b> y se conservan tal cual. Aquí cambias título, instrucciones, fecha y a quién va.</div></div>
          ) : (
          <div className="settings-block">
            <div style={{display:'flex', alignItems:'center', gap:10, flexWrap:'wrap'}}>
              <div className="settings-label" style={{margin:0, flex:1}}>📋 Instrucciones estructuradas <span style={{fontSize:11, fontWeight:700, color:'var(--text-soft)'}}>(como las prácticas)</span></div>
              <button type="button" className={`preset ${showStruct ? 'on' : ''}`} onClick={() => setShowStruct(v => !v)}>{showStruct ? '✓ Activadas' : '+ Activar'}</button>
            </div>
            <div className="settings-hint">Recurso, foco, pasos numerados (EN/ES) y material — ordenado y fácil de leer para el alumno.</div>
            {showStruct && (
              <div style={{marginTop:12, borderTop:'1px dashed var(--border)', paddingTop:14}}>
                <StructuredEditor value={structured} onChange={setStructured} />
                <button type="button" onClick={() => setPreview(true)} style={{marginTop:14, border:'none', cursor:'pointer', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:13.5, color:'#fff', background:'linear-gradient(135deg,#3F5BB8,#0D1B5A)', borderRadius:11, padding:'9px 16px'}}>👁️ Vista previa · cómo lo verá el alumno</button>
              </div>
            )}
          </div>
          )}

          <div className="settings-block">
            <div className="settings-label">Grupo</div>
            <select className="input-text" style={{width:'100%'}} value={groupId} onChange={e => { setGroupId(e.target.value); setPicked([]); }}>
              {jucumOpenGroups(groupId).map(g => <option key={g.id} value={g.id}>{LEVELS[g.level]?.emoji} {g.name}</option>)}
            </select>
          </div>

          <div className="settings-block">
            <div className="settings-label">¿A quién?</div>
            <div className="preset-row">
              <button className={`preset ${mode==='group'?'on':''}`} onClick={() => setMode('group')}>👥 Todo el grupo</button>
              <button className={`preset ${mode==='students'?'on':''}`} onClick={() => setMode('students')}>🎯 Alumnos puntuales</button>
            </div>
            {mode === 'students' && (
              <div style={{marginTop:10, display:'grid', gap:6, maxHeight:220, overflowY:'auto'}}>
                {groupStudents.map(s => (
                  <label key={s.id} className="check-row">
                    <input type="checkbox" checked={picked.includes(s.id)} onChange={() => togglePick(s.id)} />
                    <span>{s.fullName} <span style={{color:'var(--text-soft)'}}>@{s.username}</span></span>
                  </label>
                ))}
                {groupStudents.length === 0 && <div className="settings-hint">Ese grupo no tiene alumnos.</div>}
              </div>
            )}
          </div>

          <div className="settings-block">
            <div className="settings-label">Fecha y hora de cierre (opcional)</div>
            <input type="datetime-local" className="input-text" value={due} onChange={e => setDue(e.target.value)} />
          </div>

          <div className="settings-block">
            <label className="check-row">
              <input type="checkbox" checked={gradable} onChange={e => setGradable(e.target.checked)} />
              <span>Voy a calificar esta tarea (si lo dejas sin marcar, el alumno solo verá “Entregado”).</span>
            </label>
          </div>

          <div className="settings-block">
            <div className="settings-label">🔗 Link de actividad (opcional)</div>
            <input className="input-text" style={{width:'100%'}} value={linkUrl} onChange={e => setLinkUrl(e.target.value)} placeholder="https://… material JUCUM o web externa" />
            <div className="preset-row" style={{marginTop:8}}>
              <button className={`preset ${linkType==='jucum'?'on':''}`} onClick={() => setLinkType('jucum')}>🟢 Material JUCUM · nota automática</button>
              <button className={`preset ${linkType==='ext'?'on':''}`} onClick={() => setLinkType('ext')}>🟠 Enlace externo · entrega con captura</button>
            </div>
            <div className="settings-hint">El alumno lo abre dentro de la plataforma. Si es material JUCUM, la nota se registra sola; si es externo, el alumno entrega una captura de su resultado.</div>
          </div>

          <div className="settings-block">
            <div className="settings-label">Material para el alumno (opcional)</div>
            <TaskFilePicker attachments={attachments} setAttachments={setAttachments} allowRecord={false} />
          </div>

          {warn && (
            <div style={{background:'#FFF8E1', border:'1.5px solid #F0C66B', borderRadius:12, padding:'12px 15px', fontSize:13, color:'#7A4E00', fontWeight:700, lineHeight:1.6, marginBottom:12}}>
              ⏳ La tarea quedó guardada en este equipo, pero <b>no llegó a la nube</b> ({warn}): tus alumnos aún no la ven.<br />Revisa tu internet y toca “Reintentar subida”. Si cierras, la plataforma lo reintenta sola cada vez que abras Tareas.
            </div>
          )}
          <div className="modal-actions">
            {warn ? (
              <>
                <button className="btn-cancel" onClick={onSaved}>Cerrar</button>
                <button className="btn-save" disabled={retry} onClick={reintentar}>{retry ? 'Subiendo…' : '🔄 Reintentar subida'}</button>
              </>
            ) : (
              <>
                <button className="btn-cancel" onClick={onClose}>Cancelar</button>
                <button className="btn-save" onClick={save}>{initial ? '💾 Guardar cambios' : '📨 Asignar tarea'}</button>
              </>
            )}
          </div>
        </div>
      </div>
      {preview && <StudentTaskPreview assignment={{ title: title || 'Tarea', dueAt: due ? new Date(due).toISOString() : null, gradable, description: buildTaskDescription(desc, docsetKeep ? { docset: docsetKeep } : structured) }} onClose={() => setPreview(false)} />}
    </div>
  );
}

/* ── entregas de una tarea (profesor) ── */
function TeacherSubmissions({ assignment, onBack, embedded }) {
  const { STUDENTS, LEVELS } = window.JUCUM_DATA;
  const T = window.JUCUM_TASKS;
  const [tick, setTick] = tUseState(0);
  const [grading, setGrading] = tUseState(null); // student
  const [editing, setEditing] = tUseState(false);
  const [dupping, setDupping] = tUseState(false);
  const [dupEdit, setDupEdit] = tUseState(null);
  const [preview, setPreview] = tUseState(false);
  const [lang, setLang] = tUseState('par');
  const [flt, setFlt] = tUseState('all');
  /* ✅🔓 TAREA-MARCAR-V1 + TAREA-REABRIR-V1 (09-nov-2026): modo «Marcar alumnos» = casillas por alumno + barra de acciones */
  const [sel, setSel] = tUseState(null);            // null = apagado · Set de ids = marcando
  const [busy, setBusy] = tUseState('');
  const [reOpen, setReOpen] = tUseState(false);
  const [reDate, setReDate] = tUseState(() => { const d = new Date(Date.now() + 2 * 86400000); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T23:59'; });
  const a = T.getAssignments().find(x => x.id === assignment.id) || assignment;
  const recips = T.recipientsOf(a, STUDENTS);
  const subs = T.submissionsFor(a.id);
  const due = taskDueLabel(a.dueAt);
  const { structured, plain } = parseTaskMeta(a);
  /* TAREAS-ENTREGAS-V1: quien entregó y ya no está entre los destinatarios (cambió de grupo, pausa) también se ve */
  const extra = Object.keys(subs).filter(id => subs[id] && !recips.some(s => s.id === id)).map(id => { const s = STUDENTS.find(x => x.id === id); return s ? { ...s, _away: true } : { id, fullName: 'Alumno sin cuenta activa', _away: true }; });
  const stOf = (sub) => !sub ? 'miss' : sub.status === 'graded' ? 'graded' : 'sent';
  const RANK = a.gradable ? { sent: 0, graded: 1, miss: 2 } : { sent: 0, graded: 0, miss: 2 };
  const people = recips.concat(extra).map(s => ({ s, sub: subs[s.id], st: stOf(subs[s.id]) }))
    .sort((p, q) => RANK[p.st] - RANK[q.st] || (!!p.s._away - !!q.s._away) || tName(p.s).localeCompare(tName(q.s)));
  const nDone = people.filter(x => x.sub).length, nToGrade = a.gradable ? people.filter(x => x.st === 'sent').length : 0, nMiss = people.length - nDone;
  const gs = people.filter(x => x.sub && typeof x.sub.grade === 'number').map(x => x.sub.grade), avg = gs.length ? Math.round(gs.reduce((p, q) => p + q, 0) / gs.length) : null;
  const shown = people.filter(x => flt === 'all' || (flt === 'done' && x.sub) || (flt === 'grade' && x.st === 'sent') || (flt === 'miss' && !x.sub));
  const fmt = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('es-PE', { weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }); };
  const dueOf = (sid) => (T.dueFor ? T.dueFor(a, sid) : a.dueAt);
  const late = (sub, sid) => { const d = dueOf(sid); return !!(d && sub && sub.submittedAt && new Date(sub.submittedAt).getTime() > new Date(d).getTime()); };
  const reo = T.reopenOf ? T.reopenOf(a) : {};
  const toggle = (id) => setSel(prev => { const n = new Set(prev || []); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const selIds = sel ? people.filter(x => sel.has(x.s.id) && !x.s._away).map(x => x.s.id) : [];
  const run = async (kind) => {
    if (!selIds.length) return;
    if (kind === 'not') {
      const withSub = selIds.filter(id => subs[id]);
      if (!withSub.length) { alert('Ninguno de los marcados tiene una entrega que quitar.'); return; }
      if (!confirm('¿Marcar como NO entregada para ' + withSub.length + ' alumno' + (withSub.length === 1 ? '' : 's') + '? Su entrega (y su nota, si tenía) deja de contar. Si luego entregan de nuevo, cuenta la nueva.')) return;
    }
    setBusy(kind); let fail = 0, n = 0;
    try {
      if (kind === 'reopen') {
        const iso = new Date(reDate).toISOString();
        if (isNaN(Date.parse(iso)) || Date.parse(iso) < Date.now()) { alert('Elige una fecha y hora que todavía no haya pasado.'); setBusy(''); return; }
        const r = await T.reopenFor(a.id, selIds, iso); n = selIds.length; if (!r.ok) fail = n;
      } else {
        for (const id of selIds) {
          if (kind === 'yes' && subs[id]) continue;
          if (kind === 'not' && !subs[id]) continue;
          n++;
          const r = kind === 'yes' ? await T.markDelivered(a.id, id) : await T.markNotDelivered(a.id, id);
          if (!r || !r.ok) fail++;
        }
      }
    } catch (e) { fail = Math.max(fail, 1); }
    setBusy(''); setReOpen(false); setTick(t => t + 1);
    if (fail) alert((kind === 'reopen' ? 'Quedó guardado en este equipo, pero la nube no confirmó' : fail + ' de ' + n + ' no se pudieron guardar en la nube') + '. Revisa tu internet y vuelve a intentarlo.');
    else setSel(null);
  };
  const tile = (k, big, label, col) => { const on = flt === k; return (
    <button key={k} onClick={() => setFlt(on ? 'all' : k)} title={on ? 'Ver a todos' : 'Ver solo estos'} style={{border:'1.5px solid ' + (on ? '#1F3A8A' : 'var(--border)'), background: on ? '#EEF2FC' : '#fff', borderRadius:13, padding:'9px 12px', cursor:'pointer', textAlign:'left', fontFamily:'inherit', boxShadow: on ? '0 2px 8px rgba(31,58,138,.15)' : 'none'}}>
      <b style={{display:'block', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:21, lineHeight:1.15, color: col || 'inherit'}}>{big}</b>
      <span style={{fontSize:12, fontWeight:800, color: on ? '#1F3A8A' : '#6f6f6f'}}>{label}</span></button>); };
  const W = embedded ? 'div' : 'main';

  return (
    <W>
      <button className="back-btn" onClick={onBack}>← Volver a tareas</button>
      <div className="welcome teacher">
        <div className="welcome-text">
          <div className="eyebrow">📝 Entregas</div>
          <h1>{a.title}</h1>
          <p>{nDone}/{people.length} entregadas{due && ` · ⏰ ${due.txt}`}{a.gradable ? ' · calificable' : ' · sin nota'}</p>
        </div>
        <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
          <button className="btn-settings" onClick={() => setDupping(true)}>⧉ Duplicar</button>
          <button className="btn-settings" onClick={() => setEditing(true)}>✏️ Editar tarea</button>
        </div>
      </div>

      {(plain || hasStructured(structured)) && (
        <div className="scard" style={{marginTop:18}}>
          <div style={{display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', marginBottom:12}}>
            <div className="sec-title" style={{flex:1}}>📋 Instrucciones</div>
            {hasStructured(structured) && <TaskLangToggle lang={lang} setLang={setLang} />}
          </div>
          <TaskInstructions plain=<span style={{whiteSpace:'pre-wrap'}}>{plain}</span> structured={structured} lang={lang} />
          <div style={{display:'flex', gap:9, flexWrap:'wrap', marginTop:14, borderTop:'1px dashed var(--border)', paddingTop:13}}>
            <button onClick={() => setPreview(true)} style={{border:'none', cursor:'pointer', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:13, color:'#fff', background:'linear-gradient(135deg,#3F5BB8,#0D1B5A)', borderRadius:11, padding:'9px 15px'}}>👁️ Vista previa · cómo lo verá el alumno</button>
            <button className="att-btn" onClick={() => setEditing(true)}>✏️ Editar instrucciones</button>
          </div>
        </div>
      )}

      <div className="scard" style={{marginTop:14}}>
        <div className="sec-head"><div className="sec-title">Alumnos</div><span className="sec-meta">toca a un alumno para ver su entrega</span></div>
        {/* 📦 TAREAS-CORREGIR-V1: también dentro de cada tarea (solo sus entregas por calificar) */}
        {window.CorrectionsBar && assignment.gradable && (() => { const g = (window.JUCUM_DATA.GROUPS || []).find(x => x.id === assignment.groupId); return g ? <div style={{margin:'2px 0 12px'}}><CorrectionsBar group={g} taskId={assignment.id} /></div> : null; })()}
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:8, margin:'4px 0 12px'}}>
          {tile('done', '✅ ' + nDone + '/' + people.length, 'Entregaron')}
          {a.gradable && tile('grade', '🟨 ' + nToGrade, 'Por calificar', nToGrade ? '#B26A00' : null)}
          {tile('miss', '⏳ ' + nMiss, 'Faltan')}
          {a.gradable && <div style={{border:'1.5px solid var(--border)', borderRadius:13, padding:'9px 12px', background:'#FAFAF6'}}><b style={{display:'block', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:21, lineHeight:1.15}}>📈 {avg != null ? avg : '—'}</b><span style={{fontSize:12, fontWeight:800, color:'#6f6f6f'}}>Promedio{gs.length ? ` de ${gs.length}` : ''}</span></div>}
        </div>
        {!sel ? (
          <div style={{display:'flex', alignItems:'center', gap:9, flexWrap:'wrap', margin:'0 0 10px'}}>
            <button type="button" className="att-btn" onClick={() => setSel(new Set())} style={{fontWeight:800}}>☑ Marcar alumnos</button>
            <span style={{fontSize:12, fontWeight:700, color:'#6f6f6f'}}>para marcar quién entregó o no, o reabrirles la tarea</span>
          </div>
        ) : (
          <div style={{position:'sticky', top:8, zIndex:5, background:'#EEF2FC', border:'1.5px solid #1F3A8A', borderRadius:13, padding:'10px 12px', margin:'0 0 10px', display:'flex', flexDirection:'column', gap:8, boxShadow:'0 4px 14px rgba(31,58,138,.15)'}}>
            <div style={{display:'flex', alignItems:'center', gap:8, flexWrap:'wrap'}}>
              <b style={{fontSize:13.5, color:'#1F3A8A'}}>{selIds.length} marcado{selIds.length === 1 ? '' : 's'}</b>
              <span style={{fontSize:12, fontWeight:700, color:'#555'}}>Marcar rápido:</span>
              <button type="button" className="att-btn" onClick={() => setSel(new Set(people.filter(x => !x.sub && !x.s._away).map(x => x.s.id)))}>⏳ Los que faltan</button>
              <button type="button" className="att-btn" onClick={() => setSel(new Set(people.filter(x => !x.s._away).map(x => x.s.id)))}>Todos</button>
              <button type="button" className="att-btn" onClick={() => setSel(new Set())}>Ninguno</button>
              <button type="button" className="att-btn" style={{marginLeft:'auto'}} onClick={() => { setSel(null); setReOpen(false); }}>✕ Salir</button>
            </div>
            <div style={{display:'flex', alignItems:'center', gap:8, flexWrap:'wrap'}}>
              <button type="button" disabled={!selIds.length || !!busy} onClick={() => run('yes')} style={{border:'none', borderRadius:20, padding:'9px 14px', minHeight:40, fontFamily:'inherit', fontWeight:800, fontSize:13, cursor:'pointer', color:'#fff', background:'#2E7D32', opacity: selIds.length ? 1 : .5}}>{busy === 'yes' ? 'Guardando…' : '✅ Sí entregó'}</button>
              <button type="button" disabled={!selIds.length || !!busy} onClick={() => run('not')} style={{border:'none', borderRadius:20, padding:'9px 14px', minHeight:40, fontFamily:'inherit', fontWeight:800, fontSize:13, cursor:'pointer', color:'#fff', background:'#C62828', opacity: selIds.length ? 1 : .5}}>{busy === 'not' ? 'Guardando…' : '↩ No entregó'}</button>
              <button type="button" disabled={!selIds.length || !!busy} onClick={() => setReOpen(v => !v)} style={{border:'none', borderRadius:20, padding:'9px 14px', minHeight:40, fontFamily:'inherit', fontWeight:800, fontSize:13, cursor:'pointer', color:'#fff', background:'#1F3A8A', opacity: selIds.length ? 1 : .5}}>🔓 Reabrir para {selIds.length || 'los marcados'}</button>
            </div>
            {reOpen && selIds.length > 0 && (
              <div style={{display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', background:'#fff', borderRadius:10, padding:'8px 10px'}}>
                <span style={{fontSize:12.5, fontWeight:800}}>Podrán entregar hasta:</span>
                <input type="datetime-local" className="input-text" style={{width:'auto', padding:'5px 8px'}} value={reDate} onChange={e => setReDate(e.target.value)} />
                <button type="button" className="btn-save" disabled={!!busy} onClick={() => run('reopen')}>{busy === 'reopen' ? 'Reabriendo…' : 'Reabrir y avisarles'}</button>
                <span style={{fontSize:11.5, fontWeight:700, color:'#6f6f6f', flexBasis:'100%'}}>Solo para los marcados: los demás siguen con la fecha de siempre. Les llega un aviso a la campanita.</span>
              </div>
            )}
          </div>
        )}
        {shown.length === 0 && <div className="empty-state" style={{padding:'16px 0'}}>{flt === 'grade' ? '🎉 Nada por calificar.' : flt === 'miss' ? '🎉 Todos entregaron.' : flt === 'done' ? 'Todavía nadie entrega.' : 'Esta tarea no tiene alumnos asignados.'}</div>}
        <div className="sm-list">
          {shown.map(({ s, sub, st }) => {
            const level = LEVELS[s.level] || { color:'#B0AC9E', dark:'#5b5648' };
            const status = st === 'miss' ? {t:'Pendiente', c:'#C62828', bg:'#FFEBEE'}
              : st === 'graded' ? {t:`Calificado${typeof sub.grade==='number'?` · ${sub.grade}/100`:''}`, c:'#1565C0', bg:'#E3F2FD'}
              : a.gradable ? {t:'Por calificar', c:'#8A5A00', bg:'#FFF8E1'} : {t:'Entregado', c:'#2E7D32', bg:'#E8F5E9'};
            return (
              <div key={s.id} className="sm-row" onClick={sel ? (s._away ? undefined : () => toggle(s.id)) : (sub ? () => setGrading(s) : undefined)} style={{flexWrap:'wrap', cursor: sel ? (s._away ? 'default' : 'pointer') : sub ? 'pointer' : 'default', background: sel && sel.has(s.id) ? '#EEF2FC' : st === 'sent' && a.gradable ? '#FFFCF2' : undefined}}>
                {sel && <input type="checkbox" checked={sel.has(s.id)} disabled={!!s._away} onChange={() => toggle(s.id)} onClick={e => e.stopPropagation()} aria-label={'Marcar a ' + tName(s)} style={{width:22, height:22, flexShrink:0, accentColor:'#1F3A8A', cursor:'pointer'}} />}
                <div className="st-ava" style={{background: s._away ? '#CFC9B8' : `linear-gradient(135deg,${level.color}80,${level.dark})`}}>{tIni(s)}</div>
                <div className="sm-info">
                  <div className="sm-name">{tName(s)}</div>
                  <div className="sm-meta">{s.username ? '@' + s.username : ''}{sub && sub.submittedAt ? `${s.username ? ' · ' : ''}entregó ${fmt(sub.submittedAt)}` : ''}{late(sub, s.id) ? ' · después del plazo' : ''}{T.isTeacherMark && T.isTeacherMark(sub) ? ' · marcada por ti' : ''}{s._away ? ' · ya no está en este grupo' : ''}</div>
                </div>
                {reo[s.id] && Date.parse(reo[s.id]) > Date.now() && <span className="mm-chip" style={{background:'#E3E9F8', color:'#1F3A8A', whiteSpace:'nowrap'}}>🔓 hasta {fmt(reo[s.id])}</span>}
                <span className="mm-chip" style={{background:status.bg, color:status.c}}>{status.t}</span>
                {sub && !sel && <button className="att-btn" onClick={e => { e.stopPropagation(); setGrading(s); }}>{a.gradable ? (st === 'graded' ? '✏️ Cambiar nota' : '📊 Calificar') : '👁 Ver entrega'}</button>}
                {sub && (sub.attachments?.length > 0 || sub.text) && (
                  <div className="att-list" style={{flexBasis:'100%', marginTop:8}} onClick={e => e.stopPropagation()}>
                    {(sub.attachments || []).map((x, i) => <TaskAttachmentChip key={i} att={x} />)}
                    {sub.text && <div className="fpost-body sm" style={{marginTop:4}}>“{sub.text}”</div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {grading && <GradeModal assignment={a} student={grading} sub={subs[grading.id]} onClose={() => { setGrading(null); setTick(t=>t+1); }} />}
      {editing && <AssignmentForm initial={a} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); setTick(t=>t+1); }} />}
      {preview && <StudentTaskPreview assignment={a} onClose={() => setPreview(false)} />}
      {dupping && <DuplicateTaskModal task={a} onClose={() => setDupping(false)} onDone={() => setDupping(false)} onEditCopy={pf => { setDupping(false); setDupEdit(pf); }} />}
      {dupEdit && <AssignmentForm prefill={dupEdit} onClose={() => setDupEdit(null)} onSaved={() => setDupEdit(null)} />}
    </W>
  );
}

function GradeModal({ assignment, student, sub, onClose }) {
  const [grade, setGrade] = tUseState(typeof sub?.grade === 'number' ? sub.grade : 80);
  const [withGrade, setWithGrade] = tUseState(assignment.gradable);
  const [feedback, setFeedback] = tUseState(sub?.feedback || '');
  const save = () => {
    window.JUCUM_TASKS.gradeSubmission(assignment.id, student.id, withGrade ? grade : null, feedback.trim());
    onClose();
  };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal settings-modal" style={{maxWidth:520}} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title">📊 {assignment.gradable ? 'Calificar' : 'Retroalimentar'} · {tName(student)}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {sub?.attachments?.length > 0 && (
            <div className="att-list" style={{marginBottom:12}}>
              {sub.attachments.map((a, i) => <TaskAttachmentChip key={i} att={a} />)}
            </div>
          )}
          {sub?.text && <div className="fpost-body" style={{marginBottom:12}}>“{sub.text}”</div>}

          <div className="settings-block">
            <label className="check-row"><input type="checkbox" checked={withGrade} onChange={e => setWithGrade(e.target.checked)} /><span>Ponerle nota (si no, solo retroalimentación)</span></label>
          </div>
          {withGrade && (
            <div className="settings-block">
              <div className="settings-label">Nota (sobre 100)</div>
              <div className="row-flex">
                <input type="range" min="0" max="100" value={grade} onChange={e => setGrade(parseInt(e.target.value))} className="slider-input" />
                <div className="target-val">{grade}<span>/100</span></div>
              </div>
            </div>
          )}
          <div className="settings-block">
            <div className="settings-label">Retroalimentación</div>
            <textarea className="eval-textarea" rows={4} value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="Comentarios para el alumno…" />
          </div>
          <div className="modal-actions">
            <button className="btn-cancel" onClick={onClose}>Cancelar</button>
            <button className="btn-save" onClick={save}>💾 Enviar al alumno</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════ ALUMNO ═══════════════════════ */
/* 📋 MIS-TAREAS-ORDEN-V1 (07-dic-2026, aprobado por la usuaria en «Propuesta · Mis tareas ordenadas (alumno)»):
 * la lista del alumno ya no es una pila de tarjetas grandes. Orden:
 *  1. «👉 Lo que sigue» = la RUTA activa (documento con pasos, PASOS-ORDEN-V1: orden = ds.seq / Step), con su barra de
 *     avance, el paso que toca abierto (subpasos = Practice k of n) y los pasos siguientes en una línea. Sin rutas → la
 *     tarea que vence primero. La ruta activa = la primera que asignó el profe y aún tiene pasos por hacer.
 *  2. «🚨 Por vencer» = lo que vence HOY (rojo) o MAÑANA (naranja) y no es lo siguiente de la ruta.
 *  3. «📅 Esta semana» (próximos 7 días) y «🗓️ Más adelante», en filas cortas; las rutas, en una tarjeta con su barra.
 *  4. ✨ Extra (TAREA-EXTRA-V1: opcional, nunca «pendiente» ni «no entregada»).
 * Pestañas: Por entregar · Entregadas · No entregadas (cerraron sin entrega). Lo entregado SALE de la vista principal.
 * Al tocar una fila se abre la tarjeta de siempre (StudentTaskCard / DocSetTaskCard) ahí mismo; las de documento abren
 * directo el reproductor (DocSetPlayer). TAREA-REHACER-V1: con otra oportunidad abierta, vuelve a «Por entregar». */
const MT_DAY = () => window.JUCUM_DAY;
function mtWhen(iso, withTime) {
  if (!iso) return '';
  const d = new Date(iso); if (isNaN(d)) return '';
  const o = { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'America/Lima' };
  if (withTime) { o.hour = 'numeric'; o.minute = '2-digit'; }
  try { return d.toLocaleString('es-PE', o); } catch (e) { return d.toLocaleString('es-PE'); }
}
function mtHour(iso) {
  if (!iso) return '';
  try { return new Date(iso).toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Lima' }); } catch (e) { return ''; }
}
/* 0 = vence hoy · 1 = mañana · 2 = próximos 7 días · 3 = más adelante o sin fecha */
function mtUrg(iso) {
  const J = MT_DAY(); if (!iso || !J) return 3;
  const d = J.of(iso), t = J.today();
  if (d <= t) return 0;
  if (d === J.add(t, 1)) return 1;
  if (d <= J.add(t, 7)) return 2;
  return 3;
}
function mtDocName(ds) { return String((ds && (ds.docTitle || ds.file)) || 'Documento de tu profe').replace(/\.(pdf|docx?|txt)$/i, ''); }

/* Arma todo lo que se pinta: estado de cada tarea, rutas con pasos y subpasos, secciones. */
function mtModel(list, student, T) {
  const X = window.JUCUM_DOCSETS, now = Date.now();
  const dsOf = a => (X && X.isDocset(a)) ? X.meta(a) : null;
  const items = list.map((a, i) => {
    const ds = dsOf(a), ex = !!(X && X.isExtra && X.isExtra(a));
    const sub = T.getSubmission(a.id, student.id);
    let ro = null; try { ro = (ds && sub && X.redoOpen) ? X.redoOpen(ds, student.id, X.unpack(sub.text)) : null; } catch (e) { ro = null; }   // 🔁 TAREA-REHACER-V1
    const due = (ro && ro.due) || (T.dueFor ? T.dueFor(a, student.id) : a.dueAt) || null;   // TAREA-REABRIR-V1
    const closed = !!(due && Date.parse(due) < now);
    const reopened = !!(T.reopenOf && T.reopenOf(a)[student.id] && !closed);
    const state = (sub && !ro) ? 'done' : (!closed ? 'pend' : (ex ? 'gone' : 'miss'));
    let prog = 0; try { if (ds && state === 'pend' && typeof dsDraftGet === 'function') { const dr = dsDraftGet(a.id, student.id); prog = ((dr && dr.res) || []).filter(Boolean).length; } } catch (e) {}
    return { a, i, ds, ex, sub, ro, due, closed, reopened, state, u: mtUrg(due), prog, n: ds && ds.items ? ds.items.length : 0 };
  });
  const byId = {}; items.forEach(x => { byId[x.a.id] = x; });

  /* Rutas = documentos 🏠 (no extra) con 2 o más pasos asignados a este alumno */
  const groups = {};
  items.forEach(x => { if (!x.ds || x.ex || x.ds.mode === 'class') return; const k = mtDocName(x.ds); (groups[k] = groups[k] || []).push(x); });
  const routes = [];
  Object.keys(groups).forEach(k => {
    if (groups[k].length < 2) return;
    const units = tbgSeqSort(groups[k].map(x => x.a), dsOf).map(a => byId[a.id]);   // 🔢 PASOS-ORDEN-V1
    const steps = [], stepOf = {};
    units.forEach(x => {
      const pm = String(x.ds.part || '').match(/(\d+)\s*(?:of|de)\s*(\d+)/i);
      const key = pm ? 's:' + x.ds.step : 'u:' + x.a.id;
      if (!stepOf[key]) { stepOf[key] = { key, n: steps.length + 1, title: x.ds.title || x.a.title, units: [] }; steps.push(stepOf[key]); }
      x.p = pm ? +pm[1] : 1; x.pn = pm ? +pm[2] : 1; x.stepN = stepOf[key].n; x.stepTitle = stepOf[key].title;
      stepOf[key].units.push(x);
    });
    const cur = units.find(x => x.state === 'pend') || null;
    units.forEach(x => { x.route = k; x.nSteps = steps.length; });
    const first = Math.min.apply(null, units.map(x => Date.parse(x.a.date || x.a.createdAt || '') || (1e15 + x.i)));
    routes.push({ key: k, title: k, units, steps, cur, first, done: units.filter(x => x.state === 'done').length });
  });
  routes.sort((p, q) => p.first - q.first);
  const inRoute = {}; routes.forEach(r => r.units.forEach(x => { inRoute[x.a.id] = r; }));

  const pend = items.filter(x => x.state === 'pend' && !x.ex);
  const live = routes.filter(r => r.cur);
  const next = live[0] || null;
  const sortU = (p, q) => (p.u - q.u) || ((Date.parse(p.due || '') || 9e15) - (Date.parse(q.due || '') || 9e15));
  const loose = pend.filter(x => !inRoute[x.a.id]).sort(sortU);
  const heroTask = next ? null : (loose[0] || null);

  const urgent = [], later = [[], []];
  loose.forEach(x => { if (x === heroTask) return; if (x.u <= 1) urgent.push({ t: 'task', x }); else later[x.u - 2].push({ t: 'task', x }); });
  live.forEach(r => { if (r === next) return; if (r.cur.u <= 1) urgent.push({ t: 'task', x: r.cur }); else later[r.cur.u - 2].push({ t: 'route', r }); });
  urgent.sort((p, q) => sortU(p.x, q.x));

  const extras = items.filter(x => x.ex && x.state === 'pend');
  const done = items.filter(x => x.state === 'done').sort((p, q) => (Date.parse(q.sub.submittedAt || '') || 0) - (Date.parse(p.sub.submittedAt || '') || 0));
  const miss = items.filter(x => x.state === 'miss').sort((p, q) => (Date.parse(q.due || '') || 0) - (Date.parse(p.due || '') || 0));
  return { pend, next, heroTask, urgent, later, extras, done, miss, nUrg: pend.filter(x => x.u <= 1).length };
}
function mtName(x) {
  if (x.route) return x.route + ' · Paso ' + x.stepN + (x.pn > 1 ? ' · Práctica ' + x.p + ' de ' + x.pn : '');
  return x.a.title || 'Tarea';
}
function mtIcon(x) {
  if (x.ds) return '✍️';
  const l = (x.a.attachments || []).find(t => t.kind === 'link');
  const t = String(x.a.title || '').toLowerCase();
  if (/quizlet|vocab/.test(t)) return '🃏';
  if (/listen|audio|graba/.test(t)) return '🎧';
  if (/read|story|lectura/.test(t)) return '📖';
  return l ? '🔗' : '📝';
}
function mtMeta(x) {
  if (x.ds) return (x.n ? x.n + ' ejercicios' : 'Ejercicios') + (x.prog ? ' · vas ' + x.prog + '/' + x.n : '') + (x.ro ? ' · 🔁 otra oportunidad' : '');
  const l = (x.a.attachments || []).find(t => t.kind === 'link');
  if (l) return l.linkType === 'ext' ? 'Enlace externo · entrega una captura' : 'Material JUCUM · tu nota se registra sola';
  return x.a.gradable ? 'Con nota' : 'Entrega tu trabajo';
}
const MT_RED = '#C62828', MT_ORA = '#E65100';
function mtDue(x, small) {
  if (x.u === 0) return <span style={{ flex: 'none', alignSelf: 'flex-start', fontSize: small ? 11.5 : 12.5, fontWeight: 900, color: '#fff', background: MT_RED, borderRadius: 10, padding: '3px 9px' }}>⚠️ Vence HOY · {mtHour(x.due)}</span>;
  if (x.u === 1) return <span style={{ flex: 'none', alignSelf: 'flex-start', fontSize: small ? 11.5 : 12.5, fontWeight: 900, color: '#fff', background: MT_ORA, borderRadius: 10, padding: '3px 9px' }}>⚠️ Vence MAÑANA · {mtHour(x.due)}</span>;
  return <span style={{ flex: 'none', fontSize: small ? 11.5 : 12.5, fontWeight: 800, color: '#5F6B7A' }}>{x.due ? '⏰ ' + mtWhen(x.due, true) : 'Sin fecha'}</span>;
}
const mtPlay = { flex: 'none', minWidth: 46, minHeight: 46, border: 'none', borderRadius: 23, background: 'linear-gradient(135deg,#E11930,#B71C1C)', color: '#fff', fontWeight: 900, fontSize: 15, cursor: 'pointer' };
const mtSec = { fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 17 };

function MtSegs({ units, cur, onBlue }) {
  return <div style={{ display: 'flex', gap: 3 }}>{units.map(x => <div key={x.a.id} title={mtName(x)} style={{ flex: 1, height: 8, borderRadius: 4, background: x.state === 'done' ? (onBlue ? '#fff' : 'var(--lp)') : x === cur ? '#FFB74D' : x.state === 'miss' ? (onBlue ? 'rgba(255,205,210,.75)' : '#EF9A9A') : (onBlue ? 'rgba(255,255,255,.3)' : '#DDE6F0') }}></div>)}</div>;
}

function StudentAssignments({ user, onBack }) {
  const { STUDENTS } = window.JUCUM_DATA;
  const T = window.JUCUM_TASKS;
  const student = STUDENTS.find(s => s.id === user.studentId) || STUDENTS[0];
  const [tick, setTick] = tUseState(0);
  const [tab, setTab] = tUseState('pend');
  const [openId, setOpenId] = tUseState(null);     // tarjeta completa abierta (en la lista)
  const [playId, setPlayId] = tUseState(null);     // tarea de documento abierta en el reproductor
  const [toast, setToast] = tUseState('');
  const prevPend = tUseRef(null);
  React.useEffect(() => {
    if (window.JUCUM_SYNC && window.JUCUM_SYNC.refreshTasks) {
      window.JUCUM_SYNC.refreshTasks().then(() => setTick(t => t + 1)).catch(() => {});
    }
  }, []);
  const list = T.assignmentsForStudent(student);
  const M = mtModel(list, student, T);   /* ✨ TAREA-EXTRA-V1: la extra no es «pendiente» (va aparte) */
  /* aviso «✓ Entregaste…» cuando algo pasa de pendiente a entregado */
  React.useEffect(() => {
    const ids = {}; M.pend.concat(M.extras).forEach(x => { ids[x.a.id] = 1; });
    if (prevPend.current) { const hit = M.done.find(x => prevPend.current[x.a.id]); if (hit) { setToast(mtName(hit)); setOpenId(null); } }
    prevPend.current = ids;
  }, [tick, list.length]);
  const refresh = () => setTick(t => t + 1);
  const byId = {}; list.forEach(a => { byId[a.id] = a; });

  const fullCard = (a) => (window.JUCUM_DOCSETS && window.JUCUM_DOCSETS.isDocset(a) && window.DocSetTaskCard)
    ? <DocSetTaskCard a={a} student={student} onChange={refresh} />
    : <StudentTaskCard a={a} student={student} onChange={refresh} />;
  const go = (x) => { setToast(''); if (x.ds && x.state === 'pend' && window.DocSetPlayer) setPlayId(x.a.id); else setOpenId(openId === x.a.id ? null : x.a.id); };
  const opened = (x, body) => openId === x.a.id
    ? <div key={x.a.id}>{fullCard(x.a)}<button type="button" className="att-btn" style={{ marginTop: 6 }} onClick={() => setOpenId(null)}>▲ Cerrar</button></div>
    : body;

  const row = (x, opt) => opened(x,
    <div key={x.a.id} style={{ display: 'flex', gap: 11, alignItems: 'center', padding: 12, background: '#fff', border: '1.5px solid ' + (x.u === 0 ? '#EF9A9A' : x.u === 1 ? '#FFCC80' : 'var(--border)'), borderRadius: 14, boxShadow: '0 1px 2px rgba(0,0,0,.06)' }}>
      {opt && opt.badge
        ? <div style={{ width: 62, flex: 'none', textAlign: 'center', borderRadius: 11, padding: '6px 2px', background: x.u === 0 ? MT_RED : MT_ORA, color: '#fff', fontSize: 13, fontWeight: 900, lineHeight: 1.2 }}>{x.u === 0 ? 'HOY' : 'MAÑANA'}<span style={{ display: 'block', fontSize: 11, fontWeight: 800 }}>{mtHour(x.due)}</span></div>
        : <div style={{ width: 42, height: 42, flex: 'none', borderRadius: 11, background: 'var(--ll)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{mtIcon(x)}</div>}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {x.reopened && <span style={{ alignSelf: 'flex-start', fontSize: 11, fontWeight: 900, color: '#6A1B9A', background: '#F3E5F5', borderRadius: 10, padding: '2px 8px' }}>🔓 Tu profe te la abrió de nuevo</span>}
        <div style={{ fontSize: 14.5, fontWeight: 800, lineHeight: 1.3 }}>{opt && opt.badge ? mtIcon(x) + ' ' : ''}{mtName(x)}</div>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-soft)', lineHeight: 1.35 }}>{mtMeta(x)}</div>
        {!(opt && opt.badge) && mtDue(x)}
      </div>
      <button type="button" onClick={() => go(x)} aria-label={'Abrir ' + mtName(x)} style={mtPlay}>▶</button>
    </div>);

  /* tarjeta grande de la ruta activa */
  const nextCard = (r) => {
    const cur = r.cur;
    return (
      <div style={{ background: '#fff', border: '2px solid var(--lp)', borderRadius: 16, overflow: 'hidden', boxShadow: '0 6px 18px var(--lglow, rgba(33,150,243,.25))' }}>
        <div style={{ background: 'var(--lg)', color: '#fff', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.1em' }}>RUTA · {r.steps.length} PASOS</span>
            <span style={{ fontSize: 12, fontWeight: 900, background: 'rgba(255,255,255,.22)', borderRadius: 10, padding: '2px 8px' }}>{r.done}/{r.units.length} ✓</span>
          </div>
          <div style={{ fontFamily: "'Fredoka',sans-serif", fontWeight: 600, fontSize: 19, lineHeight: 1.25 }}>{r.title}</div>
          <MtSegs units={r.units} cur={cur} onBlue={true} />
        </div>
        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {r.steps.map(st => {
            const left = st.units.filter(x => x.state === 'pend');
            if (!left.length) return null;
            if (st.units.indexOf(cur) >= 0) return (
              <div key={st.key} style={{ display: 'flex', flexDirection: 'column', gap: 9, paddingBottom: 6 }}>
                <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--ld)' }}>Paso {st.n} · {st.title}</div>
                {st.units.length > 1 && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{st.units.map(x => {
                  const soon = x !== cur && x.state === 'pend' && x.u <= 1;
                  const sty = x.state === 'done' ? { background: '#fff', color: '#2E7D32', border: '1px solid #A5D6A7' } : x === cur ? { background: 'var(--ld)', color: '#fff', border: '1px solid var(--ld)' } : x.state === 'miss' ? { background: '#FFEBEE', color: MT_RED, border: '1px solid #EF9A9A' } : soon ? { background: '#FFF3E0', color: '#B23C00', border: '1px solid #FFB74D' } : { background: '#fff', color: '#6B6B6B', border: '1px solid #CFD8DC' };
                  return <span key={x.a.id} style={{ fontSize: 12, fontWeight: 900, borderRadius: 10, padding: '4px 10px', ...sty }}>{x.state === 'done' ? '✓ ' : x === cur ? '▶ ' : x.state === 'miss' ? '✗ ' : ''}Práctica {x.p}{soon ? ' · ' + (x.u === 0 ? 'hoy' : 'mañana') : ''}</span>;
                })}</div>}
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-soft)' }}>{mtMeta(cur)}</div>
                {mtDue(cur)}
                <button type="button" className="btn-save" onClick={() => go(cur)} style={{ minHeight: 48, fontSize: 15, borderRadius: 24 }}>▶ {cur.prog ? 'Seguir' : 'Empezar'}{cur.pn > 1 ? ' práctica ' + cur.p + ' de ' + cur.pn : ' paso ' + st.n}</button>
              </div>);
            const x0 = left[0];
            return (
              <div key={st.key} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '7px 2px', borderTop: '1px solid #EEF1F5', color: '#5F5F5F' }}>
                <div style={{ width: 24, height: 24, flex: 'none', borderRadius: 12, border: '1.5px solid #BDBDBD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11.5, fontWeight: 900 }}>{st.n}</div>
                <div style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 800, lineHeight: 1.3 }}>{st.title}<span style={{ display: 'block', fontSize: 11.5, fontWeight: 700 }}>{st.n > cur.stepN ? 'Después del paso ' + cur.stepN : 'Te quedó pendiente'}</span></div>
                {mtDue(x0, true)}
              </div>);
          })}
        </div>
      </div>);
  };
  const routeCard = (r) => (
    <div key={r.key} style={{ background: '#fff', border: '1px solid var(--lm)', borderTop: '3.5px solid var(--lp)', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <div style={{ width: 42, height: 42, flex: 'none', borderRadius: 11, background: 'var(--ll)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>✍️</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.1em', color: 'var(--ld)' }}>RUTA · {r.steps.length} PASOS</div>
          <div style={{ fontSize: 15, fontWeight: 900, lineHeight: 1.3 }}>{r.title}</div>
        </div>
        <span style={{ flex: 'none', fontSize: 12, fontWeight: 900, color: 'var(--ld)', background: 'var(--ll)', borderRadius: 10, padding: '3px 8px' }}>{r.done}/{r.units.length} ✓</span>
      </div>
      <MtSegs units={r.units} cur={r.cur} />
      <div style={{ fontSize: 12.5, fontWeight: 800 }}>Empieza por: Paso {r.cur.stepN} · {r.cur.stepTitle}{r.cur.pn > 1 ? ' · Práctica ' + r.cur.p : ''}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ flex: 1 }}>{mtDue(r.cur)}</div>
        <button type="button" className="btn-save" onClick={() => go(r.cur)} style={{ minHeight: 44, borderRadius: 22 }}>▶ Empezar</button>
      </div>
    </div>);

  const doneRow = (x, missed) => opened(x,
    <button type="button" key={x.a.id} onClick={() => setOpenId(x.a.id)} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', background: '#fff', border: '1px solid var(--border)', borderRadius: 12, textAlign: 'left', width: '100%', cursor: 'pointer', fontFamily: 'inherit' }}>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 13.5, fontWeight: 800, lineHeight: 1.3, color: 'var(--text)' }}>{x.ex ? '✨ ' : ''}{mtName(x)}</span>
        <span style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--text-soft)' }}>{missed ? 'Cerró el ' + mtWhen(x.due, true) + ' sin entrega' : 'Entregada el ' + mtWhen(x.sub.submittedAt, false) + (T.isTeacherMark && T.isTeacherMark(x.sub) ? ' · la marcó tu profe' : '')}</span>
      </span>
      {missed
        ? <span style={{ flex: 'none', fontSize: 11, fontWeight: 900, color: '#fff', background: MT_RED, borderRadius: 10, padding: '3px 8px' }}>✗ No entregada</span>
        : (typeof x.sub.grade === 'number'
          ? <span style={{ flex: 'none', fontSize: 11, fontWeight: 900, color: 'var(--ld)', background: 'var(--ll)', borderRadius: 10, padding: '3px 8px' }}>{x.sub.grade}/100</span>
          : <span style={{ flex: 'none', fontSize: 11, fontWeight: 900, color: '#2E7D32', background: '#E8F5E9', borderRadius: 10, padding: '3px 8px' }}>{x.sub.pendingSync ? '⏳ sin enviar' : 'Tu profe la revisa'}</span>)}
    </button>);

  const tabBtn = (k, label, n, red) => {
    const on = tab === k;
    return <button type="button" onClick={() => { setTab(k); setOpenId(null); if (k !== 'pend') setToast(''); }} style={{ minHeight: 52, border: 'none', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontSize: 12.5, lineHeight: 1.2, fontWeight: on ? 900 : 800, background: on ? (red ? MT_RED : 'var(--lp)') : 'transparent', color: on ? '#fff' : (red ? '#B71C1C' : 'var(--ld)') }}>{label}<span style={{ display: 'block', fontSize: 15 }}>{n}</span></button>;
  };
  const nPend = M.pend.length;
  const hasPendView = M.next || M.heroTask;
  const playA = playId && byId[playId];
  /* IFAZ-P2-V1: misma lógica, diseño nuevo */
  if (window.JTareas && window.JUCUM_UI && window.JUCUM_UI.on(student.group)) return <JTareas student={student} M={M} tab={tab} setTab={k => { setTab(k); setOpenId(null); if (k !== 'pend') setToast(''); }} go={go} openId={openId} cerrar={() => setOpenId(null)} fullCard={fullCard} toast={toast}
    player={playA && <DocSetPlayer a={playA} student={student} onClose={() => { setPlayId(null); refresh(); }} />} />;

  return (
    <main>
      <button className="back-btn back-panel" onClick={onBack}>← Volver al panel</button>
      <div className="welcome">
        <div className="welcome-text">
          <div className="eyebrow">📝 Tareas</div>
          <h1>Mis tareas</h1>
          <p>{nPend ? nPend + ' por entregar' : 'Estás al día 🎉'} · entregar a tiempo suma <b>puntos</b>.</p>
          {M.nUrg > 0 && <div style={{ display: 'inline-block', marginTop: 6, background: MT_RED, color: '#fff', borderRadius: 20, padding: '5px 12px', fontSize: 12.5, fontWeight: 900 }}>⚠️ {M.nUrg} {M.nUrg === 1 ? 'vence' : 'vencen'} hoy o mañana</div>}
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: '16px auto 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 5, background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 5 }}>
          {tabBtn('pend', 'Por entregar', nPend)}
          {tabBtn('done', 'Entregadas', M.done.length)}
          {tabBtn('miss', 'No entregadas', M.miss.length, true)}
        </div>

        {toast && <div style={{ background: '#E8F5E9', border: '1.5px solid #A5D6A7', color: '#1B5E20', borderRadius: 12, padding: '10px 12px', fontSize: 13, fontWeight: 800, lineHeight: 1.45 }}>✓ Entregaste «{toast}». Ya no aparece aquí: la encuentras en Entregadas.</div>}

        {tab === 'pend' && <>
          {M.next && <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 2px', gap: 8 }}><span style={{ ...mtSec, fontSize: 18, color: 'var(--ld)' }}>👉 Lo que sigue</span><span style={{ fontSize: 12, fontWeight: 800, color: '#5F6B7A' }}>en el orden de tu ruta</span></div>
            {nextCard(M.next)}
          </div>}
          {M.heroTask && <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ ...mtSec, fontSize: 18, color: 'var(--ld)', padding: '0 2px' }}>👉 Lo que sigue</span>
            {row(M.heroTask)}
          </div>}
          {!hasPendView && <div className="scard" style={{ borderTop: '3.5px solid var(--lp)', textAlign: 'center' }}><div style={{ fontSize: 34 }}>🎉</div><div style={{ ...mtSec, fontSize: 19 }}>¡Estás al día!</div><div style={{ fontSize: 13.5, color: 'var(--text-soft)', fontWeight: 700, marginTop: 4 }}>No tienes tareas por entregar.{M.extras.length ? ' Si quieres más, mira el desafío extra.' : ''}</div></div>}

          {M.urgent.length > 0 && <div style={{ background: '#FFF1F0', border: '2px solid #EF9A9A', borderRadius: 16, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div><div style={{ ...mtSec, fontSize: 18, color: '#B71C1C' }}>🚨 Por vencer</div><div style={{ fontSize: 12.5, fontWeight: 800, color: '#8E2A2A' }}>Vencen hoy o mañana. Hazlas aunque no sean lo siguiente de tu ruta.</div></div>
            {M.urgent.map(o => row(o.x, { badge: true }))}
          </div>}

          {[['📅 Esta semana', 'var(--ld)'], ['🗓️ Más adelante', '#5F6B7A']].map(([lab, col], k) => M.later[k].length > 0 && <div key={lab} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 2px' }}><span style={{ ...mtSec, color: col }}>{lab}</span><span style={{ fontSize: 12, fontWeight: 800, color: '#6B6B6B' }}>{M.later[k].length}</span></div>
            {M.later[k].map(o => o.t === 'route' ? routeCard(o.r) : row(o.x))}
          </div>)}

          {M.extras.length > 0 && <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ ...mtSec, color: '#7B1FA2', padding: '0 2px' }}>✨ Extra · si quieres más</span>
            {M.extras.map(x => opened(x, <div key={x.a.id} style={{ display: 'flex', gap: 11, alignItems: 'center', padding: 12, background: '#FCF7FD', border: '1.5px dashed #CE93D8', borderRadius: 14 }}>
              <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 800 }}>{mtName(x)}</div><div style={{ fontSize: 12, fontWeight: 700, color: '#6B4A7A', lineHeight: 1.4 }}>Opcional · no cuenta en tu promedio{x.due ? ' · hasta el ' + mtWhen(x.due, false) : ''}</div></div>
              <button type="button" onClick={() => go(x)} aria-label={'Abrir ' + mtName(x)} style={{ ...mtPlay, background: '#fff', border: '1.5px solid #BA68C8', color: '#7B1FA2' }}>▶</button>
            </div>))}
          </div>}

          {(M.done.length > 0 || M.miss.length > 0) && <div style={{ display: 'flex', flexDirection: 'column', gap: 2, borderTop: '1px dashed var(--border)', paddingTop: 10 }}>
            {M.done.length > 0 && <button type="button" onClick={() => { setTab('done'); setToast(''); }} style={{ textAlign: 'left', background: 'none', border: 'none', padding: '6px 2px', fontSize: 13, fontWeight: 800, color: '#2E7D32', cursor: 'pointer', fontFamily: 'inherit' }}>✓ Ya entregaste {M.done.length} · verlas ›</button>}
            {M.miss.length > 0 && <button type="button" onClick={() => { setTab('miss'); setToast(''); }} style={{ textAlign: 'left', background: 'none', border: 'none', padding: '6px 2px', fontSize: 13, fontWeight: 800, color: '#B71C1C', cursor: 'pointer', fontFamily: 'inherit' }}>✗ No entregaste {M.miss.length} · verlas ›</button>}
          </div>}
        </>}

        {tab === 'done' && <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {M.done.length === 0
            ? <div className="scard"><div className="empty-state"><div className="icon">📭</div>Todavía no entregaste tareas.</div></div>
            : <><div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-soft)', padding: '0 2px 4px' }}>Lo más reciente arriba. Toca una para ver tus respuestas y el comentario de tu profe.</div>{M.done.map(x => doneRow(x, false))}</>}
        </div>}

        {tab === 'miss' && <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {M.miss.length === 0
            ? <div className="scard"><div className="empty-state"><div className="icon">🌟</div>¡Muy bien! No se te pasó ninguna tarea.</div></div>
            : <><div style={{ background: '#FFF1F0', border: '1.5px solid #EF9A9A', borderRadius: 12, padding: '10px 12px', fontSize: 13, fontWeight: 800, color: '#8E2A2A', lineHeight: 1.45 }}>Estas tareas se cerraron y no las entregaste. Cuentan como no entregadas en tu avance. Si necesitas otra oportunidad, escríbele a tu profe.</div>{M.miss.map(x => doneRow(x, true))}</>}
        </div>}
      </div>

      {playA && <DocSetPlayer a={playA} student={student} onClose={() => { setPlayId(null); refresh(); }} />}
    </main>
  );
}

/* ── Panel: abre el link de la actividad DENTRO de la plataforma ── */
function TaskActivityPanel({ a, link, student, onSubmitGrade, onCaptureAttach, onClose }) {
  const isJucum = link.linkType !== 'ext';
  const base = link.url || '';
  const sep = base.includes('?') ? '&' : '?';
  const src = isJucum
    ? `${base}${sep}jucum_uid=${encodeURIComponent(student.id)}&jucum_mod=tarea&jucum_act=${encodeURIComponent(a.id)}&jucum_group=${encodeURIComponent(student.group||'')}&jucum_name=${encodeURIComponent(a.title||'')}&jucum_kind=task`
    : base;
  const [captured, setCaptured] = tUseState(false);
  const [busy, setBusy] = tUseState(false);

  React.useEffect(() => {
    if (!isJucum) return;
    const onMsg = (e) => {
      const d = e.data;
      if (d && d.source === 'jucum-connect' && d.type === 'done' && String(d.act) === String(a.id)) {
        onSubmitGrade(typeof d.score === 'number' ? d.score : null);
        onClose();
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [a.id, isJucum]);

  const capture = async () => {
    setBusy(true);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const video = document.createElement('video');
      video.srcObject = stream; await video.play();
      await new Promise(r => setTimeout(r, 350));
      const c = document.createElement('canvas');
      c.width = video.videoWidth || 1280; c.height = video.videoHeight || 720;
      c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL('image/png');
      stream.getTracks().forEach(t => t.stop());
      onCaptureAttach({ kind: 'file', dataUrl, name: `Captura ${new Date().toLocaleTimeString('es-PE',{hour:'2-digit',minute:'2-digit'})}.png` });
      setCaptured(true);
    } catch (e) { alert('No se pudo capturar la pantalla. Permite “Compartir” o sube tu captura manualmente.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{maxWidth:900, width:'96vw', padding:0, overflow:'hidden'}} onClick={e => e.stopPropagation()}>
        <div style={{display:'flex',alignItems:'center',gap:10,padding:'10px 14px',background:'#142447',color:'#fff'}}>
          <span>🔗</span>
          <span style={{flex:1,fontSize:12,fontFamily:'monospace',opacity:.85,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{link.url}</span>
          <a href={src} target="_blank" rel="noopener" style={{color:'#fff',fontSize:12,fontWeight:800,marginRight:4}}>↗ Pestaña</a>
          <button onClick={onClose} style={{border:'none',background:'rgba(255,255,255,.18)',color:'#fff',borderRadius:7,padding:'5px 11px',fontWeight:800,cursor:'pointer'}}>✕ Cerrar</button>
        </div>
        <iframe src={src} title="Actividad" style={{width:'100%',height:'60vh',border:0,background:'#fff',display:'block'}} referrerPolicy="no-referrer"></iframe>
        <div style={{padding:'11px 14px',background:'#FAF8F3',display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
          {isJucum ? (
            <>
              <span style={{flex:1,fontSize:12.5,color:'#555',fontWeight:700}}>🟢 Material JUCUM: al terminar, tu nota se registra sola. (Si no se cierra solo, pulsa “Terminé”.)</span>
              <button className="btn-save" onClick={() => { onSubmitGrade(null); onClose(); }}>✓ Terminé</button>
            </>
          ) : (
            <>
              <span style={{flex:1,fontSize:12.5,color:'#555',fontWeight:700}}>📋 Muestra dónde está tu nota y captura la pantalla — se adjunta a tu entrega.</span>
              <button className="btn-settings" onClick={capture} disabled={busy}>{busy ? 'Capturando…' : (captured ? '📸 Capturar otra' : '📸 Capturar y adjuntar')}</button>
              <button className="btn-save" onClick={onClose}>Cerrar y entregar</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StudentTaskCard({ a, student, onChange }) {
  const T = window.JUCUM_TASKS;
  const sub = T.getSubmission(a.id, student.id);
  const due = taskDueLabel(T.dueFor ? T.dueFor(a, student.id) : a.dueAt);   // TAREA-REABRIR-V1: su fecha (si se la reabrieron)
  const reopened = !!(T.reopenOf && T.reopenOf(a)[student.id] && due && !due.late);
  const closed = !!(due && due.late);
  const [open, setOpen] = tUseState(!sub);
  const [text, setText] = tUseState(sub?.text || '');
  const [attachments, setAttachments] = tUseState(sub?.attachments || []);
  const [saving, setSaving] = tUseState(false);
  const [activity, setActivity] = tUseState(false);
  const [lang, setLang] = tUseState('par');
  const { structured, plain } = parseTaskMeta(a);
  const linkAtt = (a.attachments || []).find(x => x.kind === 'link');
  const fileAtts = (a.attachments || []).filter(x => x.kind !== 'link');

  const onActivityDone = async (score) => {
    if (closed) { onChange(); return; }
    // OJO: hay que ESPERAR la entrega antes de calificar. Sin el await, la nota
    // automática del material se perdía (la entrega todavía no existía).
    try { await window.JUCUM_TASKS.submitAssignment(a.id, student.id, { text: typeof score === 'number' ? `Actividad completada (${score}%).` : 'Actividad completada.', attachments: [] }); } catch (e) {}
    if (typeof score === 'number') window.JUCUM_TASKS.gradeSubmission(a.id, student.id, Math.round(score), 'Nota registrada automáticamente por el material.');
    if (window.JUCUM_NOTIF) window.JUCUM_NOTIF.pushNotif(student.id, { type:'achievement', title:'✅ Actividad completada', body:`Terminaste "${a.title}".` });
    onChange();
  };
  const onCaptureAttach = (att) => { setAttachments(arr => [...arr, att]); setOpen(true); };

  const submit = async () => {
    if (closed) { alert(`La entrega cerró (${due.txt}). Ya no puedes enviar esta tarea.`); return; }
    if (attachments.length === 0 && !text.trim()) { alert('Adjunta un archivo o escribe algo antes de entregar.'); return; }
    setSaving(true);
    try { await Promise.resolve(window.JUCUM_TASKS.submitAssignment(a.id, student.id, { text: text.trim(), attachments })); }
    catch (e) { alert('No se pudo entregar: ' + (e && e.message ? e.message : 'inténtalo de nuevo')); setSaving(false); return; }
    finally { setSaving(false); }
    if (window.JUCUM_NOTIF) window.JUCUM_NOTIF.pushNotif(student.id, { type:'achievement', title:'✅ Tarea entregada', body:`Entregaste "${a.title}". ¡Buen trabajo!` });
    onChange();
  };

  const statusPill = sub
    ? (sub.status === 'graded'
        ? { t: `Calificado${typeof sub.grade==='number'?` · ${sub.grade}/100`:''}`, c:'#1565C0', bg:'#E3F2FD' }
        : { t: 'Entregado', c:'#2E7D32', bg:'#E8F5E9' })
    : { t: due?.late ? 'Cerrada' : 'Pendiente', c: due?.late ? '#C62828' : '#E65100', bg: due?.late ? '#FFEBEE' : '#FFF8E1' };

  return (
    <div className="scard">
      <div className="sec-head" style={{cursor:'pointer'}} onClick={() => setOpen(o => !o)}>
        <div className="sec-title" style={{fontSize:15}}>📝 {a.title}</div>
        <div style={{display:'flex', alignItems:'center', gap:6, flexWrap:'wrap'}}>
          {sub && sub.pendingSync && <span className="mm-chip" style={{background:'#FFF8E1', color:'#7A4E00'}}>⏳ sin enviar</span>}
          <span className="mm-chip" style={{background:statusPill.bg, color:statusPill.c}}>{statusPill.t}</span>
        </div>
      </div>
      {due && <div className="mm-meta" style={{marginTop:-6, marginBottom:8, color: due.late ? '#C62828' : '#E65100', fontWeight:800}}>{reopened ? '🔓 Tu teacher te la abrió de nuevo · ' : ''}⏰ {due.txt}</div>}
      {(plain || hasStructured(structured)) && (
        <div style={{marginBottom:10}}>
          {hasStructured(structured) && <div style={{marginBottom:10}}><TaskLangToggle lang={lang} setLang={setLang} /></div>}
          <TaskInstructions plain=<span style={{whiteSpace:'pre-wrap'}}>{plain}</span> structured={structured} lang={lang} />
        </div>
      )}
      {fileAtts.length > 0 && (
        <div className="att-list" style={{marginBottom:10}}>
          {fileAtts.map((x, i) => <TaskAttachmentChip key={i} att={x} />)}
        </div>
      )}
      {linkAtt && (!sub || sub.status !== 'graded') && (
        <div style={{display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', margin:'4px 0 10px'}}>
          <button className="btn-save" onClick={() => setActivity(true)}>▶ Abrir actividad aquí</button>
          <span className="mm-meta" style={{margin:0}}>{linkAtt.linkType === 'ext' ? '🟠 Enlace externo · entrega una captura' : '🟢 Material JUCUM · nota automática'}</span>
        </div>
      )}
      {activity && linkAtt && <TaskActivityPanel a={a} link={linkAtt} student={student} onSubmitGrade={onActivityDone} onCaptureAttach={onCaptureAttach} onClose={() => setActivity(false)} />}

      {sub && sub.status === 'graded' && sub.feedback && (
        <div className="eval-feedback"><div className="eval-fb-lbl">📝 Retroalimentación del teacher</div><div className="eval-fb-text" style={{whiteSpace:'pre-wrap'}}>{sub.feedback}</div></div>
      )}

      {open && (
        <div style={{marginTop:10, paddingTop:10, borderTop:'1px dashed var(--border)'}}>
          {closed ? (
            <>
              <div style={{background:'#FFEBEE', border:'1px solid #EF9A9A', borderRadius:10, padding:'10px 13px', fontSize:13, color:'#C62828', fontWeight:800}}>
                ⏰ La entrega cerró ({due.txt}). Ya no puedes enviar, pero puedes ver la tarea{sub ? ' y tu entrega' : ''}.
              </div>
              {sub && sub.text && <div className="fpost-body" style={{marginTop:8}}>{sub.text}</div>}
              {sub && (sub.attachments||[]).length > 0 && <div className="att-list" style={{marginTop:8}}>{(sub.attachments||[]).map((x,i) => <TaskAttachmentChip key={i} att={x} />)}</div>}
            </>
          ) : (
            <>
              <div className="eval-fb-lbl">{sub ? 'Tu entrega (puedes reemplazarla mientras no esté calificada)' : 'Tu entrega'}</div>
              <textarea className="eval-textarea" rows={2} value={text} onChange={e => setText(e.target.value)} placeholder="Comentario (opcional)…" style={{marginBottom:8}} />
              {(!sub || sub.status !== 'graded') ? (
                <>
                  <TaskFilePicker attachments={attachments} setAttachments={setAttachments} allowRecord={true} />
                  <div style={{display:'flex', justifyContent:'flex-end', marginTop:10}}>
                    <button className="btn-save" onClick={submit} disabled={saving}>{saving ? 'Enviando…' : (sub ? '🔄 Reemplazar entrega' : '📨 Entregar tarea')}</button>
                  </div>
                </>
              ) : (
                <div className="att-list">{(sub.attachments||[]).map((x,i) => <TaskAttachmentChip key={i} att={x} />)}</div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { TaskSafe, TeacherAssignments, StudentAssignments, TaskAttachmentChip, TaskFilePicker, AssignmentForm, DuplicateTaskModal, TeacherSubmissions, GradeModal, StudentTaskCard, TaskActivityPanel });
