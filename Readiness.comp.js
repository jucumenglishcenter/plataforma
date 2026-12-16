/* Bloque I · Preparación para el examen · 4 CRITERIOS (jul-2026)
 * Tarjeta compartida por el alumno (su preparación) y el profesor (ficha del alumno).
 *   1) 📚 Prácticas realizadas — cuánto del material del módulo activo completó
 *   2) ⏱️ Práctica diaria      — constancia desde que se ABRIÓ el módulo
 *   3) 🎯 Nivel de acierto     — calidad (notas) de lo que ya practicó
 *   4) 📝 Tareas cumplidas     — 100% si no se dejaron tareas
 * El detalle por competencia (auditiva/lectora/gramática) queda a un clic.
 */

function CompBar({ icon, label, value, detail, weight }) {
  const has = typeof value === 'number';
  const v = has ? value : 0;
  const color = !has ? '#BDBDBD' : v >= 75 ? '#2EA84B' : v >= 50 ? '#F9A825' : '#E53935';
  return (
    <div style={{marginBottom:11}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'baseline', gap:8, fontSize:12.5, fontWeight:700, marginBottom:4, color:'var(--text)'}}>
        <span>{icon} {label}{weight ? <span style={{fontSize:10.5, fontWeight:800, color:'#9A9A9A'}}> · vale {Math.round(weight*100)}%</span> : null}</span>
        <span style={{color, fontWeight:800}}>{has ? v + '%' : '—'}</span>
      </div>
      <div style={{height:9, background:'#ECE9E0', borderRadius:6, overflow:'hidden'}}>
        <div style={{height:'100%', width:v + '%', background:color, borderRadius:6, transition:'width .5s'}}></div>
      </div>
      {detail && <div style={{fontSize:11, color:'var(--text-soft)', fontWeight:600, marginTop:3}}>{detail}</div>}
    </div>
  );
}

/* 🎓 APTO-SIEMPRE-V1 (16-dic-2026): la MISMA tarjeta va siempre en el Inicio del alumno (AptoHomeCard), con el módulo,
 * la fecha del examen o «aún sin fecha» (sub) y un botón a lo que más le sube (onGo). r = apto del examen del módulo
 * (infoForModule) cuando lo hay. APTO-UMBRAL-TEXTO-V1: los mensajes usan el mínimo real del nivel (70 % Pre-A1), no «75%» fijo. */
function ReadinessCard({ student, forTeacher, r: rIn, sub, habil, onGo }) {
  const { getStudentReadiness, COMPETENCIES } = window.JUCUM_DATA;
  const r = rIn || getStudentReadiness(student);
  const apt = r.apt;
  const thr = r.threshold || 75;
  const [showComp, setShowComp] = React.useState(false);
  const pillars = r.pillars || [];
  // Detalle por competencia (Speaking es opcional en Pre-A1: no se exige)
  const comps = COMPETENCIES.filter(c => !(c.optionalLevels || []).includes(student.level));
  const showSpeakingNote = comps.some(c => c.key === 'speaking');
  const barColor = apt ? '#2EA84B' : r.overall >= 50 ? '#F9A825' : '#E53935';

  return (
    <div className="scard">
      <div className="sec-head">
        <div className="sec-title">🎓 {forTeacher ? 'Preparación para el examen' : '¿Listo para tu examen?'}</div>
        <span className="mm-chip" style={{background: apt || habil ? '#E8F5E9' : '#FFF8E1', color: apt || habil ? '#2E7D32' : '#E65100'}}>
          {apt ? '✓ Apto' : habil ? '✓ Habilitado' : r.blocker === 'coverage' ? 'Falta terminar' : `Falta ${Math.max(0, thr - r.overall)}%`}
        </span>
      </div>
      {sub && <div style={{fontSize:12, fontWeight:800, color:'#8a7f6a', margin:'-6px 0 10px'}}>{sub}</div>}

      {/* Cumplimiento general */}
      <div style={{display:'flex', alignItems:'center', gap:14, marginBottom:14}}>
        <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize:34, color:barColor, lineHeight:1}}>{r.overall}%</div>
        <div style={{flex:1}}>
          <div style={{height:12, background:'#ECE9E0', borderRadius:7, overflow:'hidden', position:'relative'}}>
            <div style={{height:'100%', width:r.overall + '%', background:barColor, borderRadius:7, transition:'width .6s'}}></div>
            <div style={{position:'absolute', top:-2, bottom:-2, left:(r.threshold || 75) + '%', width:2, background:'#1F3A8A'}} title={'Mínimo ' + (r.threshold || 75) + '%'}></div>
          </div>
          <div style={{fontSize:11, color:'var(--text-soft)', fontWeight:700, marginTop:4}}>{forTeacher ? 'Cumplimiento general' : 'Tu cumplimiento'} · mínimo {thr}% (línea azul)</div>
        </div>
      </div>

      {typeof r.daysInactive === 'number' && r.daysInactive >= 7 &&
        <div style={{fontSize:11.5, fontWeight:800, color:'#C62828', background:'#FFEBEE', border:'1px solid #FFCDD2', borderRadius:10, padding:'6px 10px', marginBottom:11}}>
          ⚠ {r.daysInactive} días sin practicar — {forTeacher ? 'la preparación baja mientras no retome.' : 'tu preparación baja mientras no retomes.'}
        </div>}

      {/* Los 4 criterios */}
      {pillars.map(p => <CompBar key={p.key} icon={p.icon} label={p.label} value={p.value} detail={p.detail} weight={p.weight} />)}
      {/* APTO-BONUS-REPASOS-V1 */}
      {r.reviewBonus && r.reviewBonus.cap > 0 && <div style={{fontSize:12, fontWeight:800, color:'#8A5100', background:'#FFF8E1', border:'1px solid #F0DDB0', borderRadius:10, padding:'6px 10px', marginBottom:11}}>⭐ Bonus por Repasos de la semana: +{r.reviewBonus.pts}% <span style={{fontWeight:600}}>· {r.reviewBonus.ok} de {r.reviewBonus.cap} resueltos (máx. +{r.reviewBonus.max}%)</span></div>}

      <button onClick={() => setShowComp(v => !v)} style={{marginTop:2, cursor:'pointer', border:'1.5px solid var(--border)', background:'#fff',
        borderRadius:20, padding:'7px 13px', fontFamily:'inherit', fontWeight:800, fontSize:11.5, color:'#666'}}>
        {showComp ? 'Ocultar detalle por competencia' : '🔎 Ver detalle por competencia'}
      </button>

      {showComp && (
        <div style={{marginTop:12, paddingTop:12, borderTop:'1px dashed var(--border)'}}>
          <div style={{fontSize:11, fontWeight:800, letterSpacing:'.06em', textTransform:'uppercase', color:'#A8A8A8', marginBottom:8}}>
            Cómo va por competencia (informativo)
          </div>
          {comps.map(c => <CompBar key={c.key} icon={c.icon} label={c.label} value={r.competencies[c.key]} />)}
          {showSpeakingNote &&
            <div style={{fontSize:11, color:'var(--text-soft)', margin:'-2px 0 6px', lineHeight:1.45}}>
              {forTeacher
                ? '🗣️ El Speaking no tiene material en la plataforma: se practica por tareas y su % sale de tu evaluación presencial (estrellas de Speaking).'
                : '🗣️ Tu Speaking se practica con las tareas; la nota la pone tu teacher en clase. ¡Tú sigue practicando! 💪'}
            </div>}
        </div>
      )}

      <div style={{marginTop:12, padding:'10px 12px', borderRadius:10, fontSize:12.5, lineHeight:1.5,
                   background: apt ? '#E8F5E9' : '#FFF8E1', border:'1px solid ' + (apt ? '#A5D6A7' : '#FFE082'),
                   color: apt ? '#1B5E20' : '#7A4E00'}}>
        {forTeacher
          ? (apt
              ? 'El alumno alcanza el mínimo. Aun así, tú tienes la última palabra para habilitar el examen.'
              : r.blocker === 'coverage'
                ? `Ya pasó el ${thr}% (${r.overall}%), pero le falta terminar el módulo: lleva ${r.coverage || 0}% de prácticas aprobadas y se pide ${r.needCoverage || 60}%. Puedes habilitarle el examen igual si lo decides.`
                : `Por debajo del ${thr}%. La plataforma lo marca como no apto, pero puedes habilitarle el examen igual si lo decides.`)
          : (apt
              ? '¡Vas listo! 🎉 Mantén tu constancia. Tu teacher habilitará tu examen cuando corresponda.'
              : habil
                ? '✅ Tu teacher te habilitó el examen. Igual sigue practicando: llegar apto es llegar preparado. 💪'
              : r.blocker === 'coverage'
                ? `¡Ya pasaste el ${thr}% (${r.overall}%)! 🎉 Ahora te falta terminar el módulo: llevas ${r.coverage || 0}% de tus prácticas aprobadas y se pide ${r.needCoverage || 60}%. Completa (o mejora) las que te faltan y tu examen se abre solo. 💪`
                : `Aún no llegas al ${thr}% para rendir tu examen. Sube completando las prácticas del módulo, practicando un poco CADA día y entregando tus tareas. 💪`)}
      </div>
      {!forTeacher && onGo && !apt && (() => { const g = aptoTopGain(r); return g ? (
        <button type="button" onClick={() => onGo(g.key)} style={{marginTop:12, width:'100%', border:'none', borderRadius:14, padding:'12px 16px', minHeight:48,
          background:'#1F3A8A', color:'#fff', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:16, cursor:'pointer'}}>👉 {g.txt}{g.gain ? ' · +' + g.gain + ' %' : ''}</button>) : null; })()}
    </div>
  );
}

/* ── 🎓 APTO-SIEMPRE-V1 · datos compartidos por la tarjeta del Inicio y la banda de arriba ── */
const APTO_TXT = { practices: 'Termina tus prácticas del módulo', daily: 'Practica un poco cada día', quality: 'Repite las que quedaron bajas', tasks: 'Entrega tus tareas' };
function aptoTopGain(r) {
  if (!r) return null;
  if (r.blocker === 'coverage') return { key: 'practices', txt: APTO_TXT.practices, gain: 0 };
  const l = (r.pillars || []).map(x => ({ key: x.key, txt: APTO_TXT[x.key], gain: Math.round((100 - (x.value || 0)) * (x.weight || 0)) })).filter(x => x.txt && x.gain > 0).sort((a, b) => b.gain - a.gain);
  return l[0] || null;
}
function aptoData(student) {
  const D = window.JUCUM_DATA, F = window.JUCUM_EXAMFLOW;
  const mods = D.MODULE_CATALOG[student.level] || [];
  const mid = (D.examScopeModuleId && D.examScopeModuleId(student)) || (D.getFocusModuleId && D.getFocusModuleId(student));
  const mod = mods.find(m => m.id === mid) || null;
  let info = null;
  try { if (mod && F && F.infoForModule) info = F.infoForModule(student, mod); } catch (e) { info = null; }
  let r = info && info.r;
  if (!r) { try { r = D.getStudentReadiness(student); } catch (e) { r = null; } }
  if (!r) return null;
  const habil = !!(info && info.canTake && !r.apt);
  const outline = D.getLevelOutline ? D.getLevelOutline(student.level) : mods;
  const n = mod ? outline.findIndex(o => o.name === mod.name) + 1 : 0;
  const ann = (info && info.ann) || (mod && F && F.getAnn ? F.getAnn(student.group, mod.id) : null);
  const hoy = window.JUCUM_DAY ? window.JUCUM_DAY.today() : '';
  const fin = ann && ann.date ? ((F && F.annFin ? F.annFin(ann) : (ann.dateTo || ann.date)) || ann.date) : null;
  const fecha = fin && fin >= hoy ? (F && F.fmtFecha ? F.fmtFecha(ann.date) : ann.date) : null;
  const sub = mod ? (mod.emoji || '📦') + ' ' + (n ? 'M' + n + ' · ' : '') + mod.name + ' · examen: ' + (info && info.phase === 'done' ? 'ya rendido' : fecha || 'aún sin fecha') : null;
  const thr = r.threshold || 75, ov = r.overall || 0;
  const blk = !r.apt && !habil && r.blocker === 'coverage';
  const color = r.apt || habil ? '#2EA84B' : blk ? '#F57C00' : ov >= 50 ? '#F9A825' : '#E53935';
  return { r, habil, sub, label: n ? 'M' + n : '', fecha, thr, ov, blk, color };
}
const APTO_GO = { practices: 'practica', daily: 'practica', quality: 'practica', tasks: 'tasks' };

/* Tarjeta «¿Listo para tu examen?» — SIEMPRE en el Inicio del alumno, haya o no examen programado */
function AptoHomeCard({ student, k, onGo }) {
  const d = React.useMemo(() => { try { return aptoData(student); } catch (e) { return null; } }, [student.id, student.group, student.level, k]);
  if (!d) return null;
  return <div style={{marginTop:4}}><ReadinessCard student={student} r={d.r} sub={d.sub} habil={d.habil} onGo={key => onGo && onGo(APTO_GO[key] || 'practica')} /></div>;
}

/* Banda de color arriba de TODAS las secciones del alumno: su % y si es apto; al tocarla se despliega el detalle */
function AptoBand({ student, k, onGo }) {
  const d = React.useMemo(() => { try { return aptoData(student); } catch (e) { return null; } }, [student.id, student.group, student.level, k]);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => { setOpen(false); }, [k]);   // al cambiar de sección la banda vuelve a plegarse
  if (!d) return null;
  const { r, habil, ov, thr, blk, color } = d;
  const t = r.apt ? '✓ APTO · ' + ov + ' %' + (d.fecha ? ' · ' + d.fecha : '')
    : habil ? ov + ' % · ✓ habilitado por tu teacher'
    : blk ? ov + ' % · falta terminar el módulo'
    : ov + ' % · NO APTO · te falta ' + Math.max(0, thr - ov) + ' %';
  const g = r.apt ? null : aptoTopGain(r);
  const col = v => v >= 75 ? '#2EA84B' : v >= 50 ? '#F9A825' : '#E53935';
  return (
    <div style={{margin:'0 0 4px'}}>
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
        style={{display:'flex', alignItems:'center', gap:9, width:'100%', border:'none', textAlign:'left', cursor:'pointer', background:color, color:'#fff',
          padding:'9px 16px', fontFamily:'inherit', fontSize:13.5, fontWeight:900}}>
        <span style={{whiteSpace:'nowrap'}}>🎓 Mi apto{d.label ? ' · ' + d.label : ''}</span>
        <b style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:16, minWidth:0}}>{t}</b>
        <span style={{marginLeft:'auto', background:'rgba(255,255,255,.22)', borderRadius:9, padding:'3px 8px', fontSize:12, whiteSpace:'nowrap'}}>{open ? 'cerrar ✕' : 'ver ›'}</span>
      </button>
      {open && <div style={{background:'#fff', borderBottom:'1px solid var(--border)', padding:'12px 16px', display:'flex', flexDirection:'column', gap:6}}>
        {(r.pillars || []).map(x => <div key={x.key}>
          <div style={{display:'flex', justifyContent:'space-between', fontSize:12.5, fontWeight:800}}><span>{x.icon} {x.label}</span><span style={{color:col(x.value || 0)}}>{x.value}%</span></div>
          <div style={{position:'relative', height:8, borderRadius:5, background:'#ECE9E0', marginTop:3}}><div style={{position:'absolute', left:0, top:0, bottom:0, borderRadius:5, width:Math.min(100, x.value || 0) + '%', background:col(x.value || 0)}}></div></div>
        </div>)}
        {g && <button type="button" onClick={() => { setOpen(false); onGo && onGo(APTO_GO[g.key] || 'practica'); }} style={{marginTop:6, border:'none', borderRadius:12, padding:'10px 14px', minHeight:44,
          background:'#1F3A8A', color:'#fff', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:15, cursor:'pointer'}}>👉 {g.txt}{g.gain ? ' · +' + g.gain + ' %' : ''}</button>}
      </div>}
    </div>);
}

Object.assign(window, { ReadinessCard, CompBar, AptoHomeCard, AptoBand, aptoData, aptoTopGain });
