/* Student dashboard — Bloque A · with active module + daily target + activity checklist */

/* ════════ Recordatorio suave de vocabulario (2–3x al día · ≤5 min) ════════
 * Krashen/decisión del teacher: el vocabulario se asienta con repasos cortos y
 * frecuentes. NO es obligatorio ni bloquea nada — un empujón amable, descartable
 * por hoy, con acceso directo al Quizlet del módulo activo. */
/* Hora de PERÚ (UTC−5) para los cortes de día y las horas de las alertas.
 * El navegador/UTC adelantaba el día ~7 PM Perú y disparaba falsas alertas de
 * "racha en peligro" / "días sin practicar". Todo lo que gatille avisos usa esto. */
const PERU_MS = 5 * 3600000;
const peruDayKey = () => new Date(Date.now() - PERU_MS).toISOString().slice(0, 10);
const peruHour = () => new Date(Date.now() - PERU_MS).getUTCHours();

function VocabReminder({ student, settings, onGo }) {
  const D = window.JUCUM_DATA;
  const today = peruDayKey();
  const dismissKey = `jucum_vocab_dismiss_${student.id}_${today}`;
  const [hidden, setHidden] = React.useState(() => { try { return localStorage.getItem(dismissKey) === '1'; } catch { return false; } });
  if (hidden) return null;
  // módulo activo → su actividad de vocabulario (quizlet)
  const mods = D.MODULE_CATALOG[student.level] || [];
  const activeIds = D.getStudentModuleIds ? D.getStudentModuleIds(student) : ((settings && (settings.activeModuleIds || (settings.activeModuleId ? [settings.activeModuleId] : []))) || []);   // MOD-ACCESO-V1
  const mod = mods.find(m => activeIds.includes(m.id)) || ((D.isCyclicLevel && D.isCyclicLevel(student.level)) ? null : mods[0]);
  const vocab = mod && (mod.activities || []).find(a => a.type === 'quizlet');
  if (!mod || !vocab) return null;
  const dismiss = () => { try { localStorage.setItem(dismissKey, '1'); } catch {} setHidden(true); };
  return (
    <div className="scard" style={{marginTop:18, padding:0, overflow:'hidden', borderColor:'#CDB8E6'}}>
      <div style={{display:'flex', alignItems:'center', gap:12, padding:'13px 15px', background:'#F4EEFB'}}>
        <span style={{fontSize:22, flexShrink:0}}>🗂️</span>
        <div style={{flex:1, minWidth:0}}>
          <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:14.5, color:'#4A2E73'}}>Vocabulario del día</div>
          <div style={{fontSize:12, color:'#6b6453', fontWeight:700, marginTop:1, lineHeight:1.4}}>Repásalo <b>2–3 veces al día</b>, 5 minutos cada vez. Corto y frecuente = se queda. 🧠</div>
        </div>
        <button type="button" onClick={() => onGo(vocab, mod)} style={{flexShrink:0, border:'none', cursor:'pointer', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:13, color:'#fff', background:'linear-gradient(135deg,#8B5FBF,#6C4FB0)', borderRadius:12, padding:'9px 15px', whiteSpace:'nowrap'}}>Repasar · 5 min →</button>
        <button type="button" onClick={dismiss} title="Ocultar por hoy" aria-label="Ocultar por hoy" style={{flexShrink:0, border:'none', background:'none', cursor:'pointer', color:'#9C8FB5', fontSize:18, lineHeight:1, padding:'4px 2px'}}>×</button>
      </div>
    </div>
  );
}

/* ════════ ¿Cómo llego al Top? · explicador con Neuro (estilo juego) ════════
 * Responde la confusión de "hay varios tableros": en voz de la mascota explica
 * cómo ganar XP, cómo subir en el Top del grupo y cómo entrar a la Liga semanal. */
function HowToTopModal({ student, onClose }) {
  const D = window.JUCUM_DATA;
  const thr = D.passThreshold ? D.passThreshold(student.level, student.group) : 75;
  const step = (ico, title, body) => (
    <div style={{display:'flex', gap:11, alignItems:'flex-start', background:'#fff', border:'1px solid #ECE6F5', borderRadius:13, padding:'11px 13px'}}>
      <span style={{fontSize:22, lineHeight:1}}>{ico}</span>
      <div style={{flex:1}}>
        <div style={{fontWeight:800, fontSize:13.5, color:'#3B2A5A'}}>{title}</div>
        <div style={{fontSize:12.5, color:'#6B5B85', fontWeight:600, lineHeight:1.5}}>{body}</div>
      </div>
    </div>
  );
  return (
    <div onClick={onClose} style={{position:'fixed', inset:0, background:'rgba(24,16,40,.6)', zIndex:100000, display:'flex', alignItems:'center', justifyContent:'center', padding:16}}>
      <div onClick={(e)=>e.stopPropagation()} style={{background:'linear-gradient(180deg,#F7F3FF,#fff)', borderRadius:22, maxWidth:460, width:'100%', maxHeight:'88vh', overflowY:'auto', boxShadow:'0 24px 60px rgba(0,0,0,.4)'}}>
        <div style={{background:'linear-gradient(135deg,#6C4BD8,#8B5CF6)', padding:'20px 22px 18px', color:'#fff', position:'relative'}}>
          <button onClick={onClose} style={{position:'absolute', top:12, right:14, background:'rgba(255,255,255,.2)', border:'none', color:'#fff', width:30, height:30, borderRadius:'50%', cursor:'pointer', fontSize:15, fontWeight:800}}>✕</button>
          <div style={{display:'flex', gap:12, alignItems:'center'}}>
            <div style={{fontSize:44, lineHeight:1}}>🧠</div>
            <div>
              <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:20}}>¡Sube al Top conmigo!</div>
              <div style={{fontSize:12.5, fontWeight:700, opacity:.9}}>Soy Neuro y te cuento cómo ganar más puntos 🚀</div>
            </div>
          </div>
        </div>
        <div style={{padding:'16px 18px 20px', display:'flex', flexDirection:'column', gap:10}}>
          <div style={{fontSize:12.5, color:'#6B5B85', fontWeight:700, background:'#F1EBFF', borderRadius:11, padding:'9px 12px', lineHeight:1.5}}>
            Tus <b>XP</b> (puntos) están arriba, en <b>«Tus puntos»</b>, y suben solitos cada vez que practicas. ✨
          </div>
          <div style={{fontSize:11, fontWeight:800, letterSpacing:'.06em', textTransform:'uppercase', color:'#8B5CF6', marginTop:2}}>Cómo ganar XP</div>
          {step('📚','Haz tus prácticas', 'Cada actividad nueva te da XP. Las historias suman por el tiempo que las lees.')}
          {step('✅','Aprueba (no corras)', 'Con menos del '+thr+'% solo ganas puntos de participación. Apruébala y te llevas TODOS tus XP.')}
          {step('🔁','Vuelve cada semana', '¡NUEVO! Cada semana puedes volver a practicar tus materiales y ganar XP extra (una vez por material por semana).')}
          {step('🔥','Mantén tu racha', 'Cada día que llegas a tu meta suma a tu racha y te da XP (+10, +20 y hasta +30 por día). El domingo es libre y tienes 1 escudo 🛡 por semana.')}
          <div style={{fontSize:11, fontWeight:800, letterSpacing:'.06em', textTransform:'uppercase', color:'#8B5CF6', marginTop:6}}>Los dos tableros</div>
          {step('🏅','Top del grupo', 'Se ordena por tu constancia y dominio (cuánto practicas y apruebas). Practica seguido y aprueba para subir.')}
          {step('🏆','Liga semanal', 'El Top 3 de XP de la semana se corona cada lunes. ¡El campeón #1 elige el fondo de todo el grupo!')}
          <button onClick={onClose} style={{marginTop:8, border:'none', cursor:'pointer', background:'linear-gradient(135deg,#6C4BD8,#8B5CF6)', color:'#fff', fontWeight:800, fontSize:14.5, borderRadius:14, padding:'13px', fontFamily:"'Fredoka',sans-serif"}}>¡Vamos a por ello! 💪</button>
        </div>
      </div>
    </div>
  );
}
function HowToTopButton({ student, variant }) {
  const [open, setOpen] = React.useState(false);
  const isStrip = variant === 'strip';
  return (
    <>
      <button type="button" onClick={()=>setOpen(true)}
        style={isStrip
          ? {border:'none', cursor:'pointer', background:'rgba(255,255,255,.22)', color:'#fff', fontWeight:800, fontSize:12.5, borderRadius:20, padding:'7px 13px', whiteSpace:'nowrap'}
          : {border:'1.5px solid #C9B6F5', cursor:'pointer', background:'linear-gradient(120deg,#F3EEFF,#fff)', color:'#6C4BD8', fontWeight:800, fontSize:12.5, borderRadius:11, padding:'10px 12px', width:'100%', marginTop:10, display:'flex', alignItems:'center', justifyContent:'center', gap:7}}>
        {isStrip ? '❓ ¿Cómo gano más?' : '🏆 ¿Cómo llego al Top?'}
      </button>
      {open && <HowToTopModal student={student} onClose={()=>setOpen(false)} />}
    </>
  );
}
/* Franja de puntos SIEMPRE visible: el alumno ve sus XP al instante (antes solo
 * estaban escondidos en "Mi perfil") + aviso de semana nueva para volver a practicar. */
function PointsStrip({ student, xp, xpInfo }) {
  const D = window.JUCUM_DATA;
  const [, force] = React.useReducer(x=>x+1,0);
  const newWeek = D.isNewWeekFor ? D.isNewWeekFor(student.id) : false;
  const dismiss = () => { if (D.markWeekSeen) D.markWeekSeen(student.id); force(); };
  return (
    <div style={{marginTop:18}}>
      {newWeek && (
        <div style={{display:'flex', gap:11, alignItems:'center', background:'linear-gradient(120deg,#FFF4D6,#FFFaf0)', border:'1.5px solid #F3C969', borderRadius:14, padding:'12px 15px', marginBottom:12}}>
          <span style={{fontSize:24}}>🎉</span>
          <div style={{flex:1}}>
            <div style={{fontWeight:800, fontSize:14, color:'#9c5d00'}}>¡Nueva semana!</div>
            <div style={{fontSize:12.5, color:'#B26A00', fontWeight:600, lineHeight:1.45}}>Vuelve a practicar tus materiales y gana <b>XP extra</b> — una vez por material esta semana. Tus materiales siguen igual, ¡solo suma puntos! 🌱</div>
          </div>
          <button onClick={dismiss} style={{border:'none', background:'#F3C969', color:'#6b3f00', fontWeight:800, borderRadius:20, padding:'6px 12px', cursor:'pointer', fontSize:12, whiteSpace:'nowrap'}}>¡Entendido!</button>
        </div>
      )}
      <div style={{display:'flex', alignItems:'center', gap:14, background:`linear-gradient(135deg,${xpInfo.tier.color},${xpInfo.tier.color}d0)`, borderRadius:16, padding:'14px 18px', color:'#fff', boxShadow:'0 8px 22px '+xpInfo.tier.color+'44'}}>
        <div style={{fontSize:30, lineHeight:1}}>{xpInfo.tier.emoji}</div>
        <div style={{flex:1, minWidth:0}}>
          <div style={{fontSize:11, fontWeight:800, letterSpacing:'.08em', textTransform:'uppercase', opacity:.9}}>Tus puntos · se actualizan al practicar</div>
          <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:26, lineHeight:1.1}}>{(xp||0).toLocaleString()} <span style={{fontSize:15, opacity:.85}}>XP</span></div>
          <div style={{fontSize:11.5, fontWeight:700, opacity:.92}}>Nivel {xpInfo.level} · {xpInfo.tier.name} · {xpInfo.currentXP}/{xpInfo.nextNeeded} para el {xpInfo.level+1}</div>
        </div>
        <HowToTopButton student={student} variant="strip" />
      </div>
    </div>
  );
}

/* 🎓 Cuenta regresiva del examen anunciado (con Neuro): días restantes en HORA DE
 * PERÚ, preparación actual y consejos personalizados. Solo aparece si el profesor
 * anunció un examen con fecha (≥ hoy) para el grupo del alumno. */
function ExamCountdownCard({ student, onGo }) {
  const D = window.JUCUM_DATA;
  const X = window.JUCUM_EXAMS;
  if (!X || !X.getAnnouncement) return null;
  const mods = D.MODULE_CATALOG[student.level] || [];
  const F1 = window.JUCUM_EXAMFLOW;
  const solos = (F1 && F1.standaloneExams ? F1.standaloneExams(student.level) : [])
    .map(e => ({ id: 'exam:' + e.id, name: e.title, emoji: '🎓', activities: [] }));
  const today = peruDayKey();
  let best = null;
  mods.concat(solos).forEach(m => {
    const F0 = window.JUCUM_EXAMFLOW;
    const a = (F0 && F0.getAnn && F0.getAnn(student.group, m.id)) || X.getAnnouncement(student.group, m.id);
    if (a && a.date && a.date >= today && (!best || a.date < best.date)) best = { ...a, mod: m };
  });
  if (!best) return null;
  const days = Math.round((Date.parse(best.date + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 86400000);
  if (days > 30) return null;
  /* 🎯 INICIO-APTO-V1 (09-nov-2026): el mismo apto que Mi práctica = el del módulo de ESTE examen (infoForModule) */
  let exInfo = null;
  try { exInfo = F1 && F1.infoForModule ? F1.infoForModule(student, best.mod) : null; } catch (e) {}
  const r = (exInfo && exInfo.r) || D.getStudentReadiness(student);
  const habil = !!(exInfo && exInfo.canTake && !r.apt);
  const m = D.getStudentMastery(student);
  const fecha = new Date(best.date + 'T12:00:00Z').toLocaleDateString('es-PE', { weekday:'long', day:'numeric', month:'long' });

  // Consejos personalizados: lo pendiente > la competencia más débil > la constancia
  const tips = [];
  const pend = r.total != null ? Math.max(0, (r.total || 0) - (r.done || 0)) : Math.max(0, (m.total || 0) - (m.done || 0));
  if (pend > 0) tips.push(<span>Completa tus <b>{pend} actividad{pend===1?'':'es'} pendiente{pend===1?'':'s'}</b> del módulo — es lo que más sube tu preparación.</span>);
  const compsW = (D.COMPETENCIES || []).map(c => ({ c, v: r.competencies?.[c.key] })).filter(x => typeof x.v === 'number').sort((a,b) => a.v - b.v);
  if (compsW.length && compsW[0].v < 75) tips.push(<span>Refuerza <b>{compsW[0].c.icon} {compsW[0].c.label}</b> (vas en {compsW[0].v}%): repite esas prácticas hasta pasar el 75%.</span>);
  if ((m.active7 || 0) < 5) tips.push(<span>Practica un poco <b>cada día</b> ({m.active7 || 0}/7 esta semana): tu preparación refleja tu <b>repetición constante</b>, no una sola sesión larga.</span>);
  if (!tips.length) tips.push(<span>¡Vas muy bien! Mantén tu ritmo diario hasta el examen para llegar en tu mejor momento.</span>);

  const color = (r.apt || habil) ? '#2EA84B' : r.overall >= 50 ? '#F9A825' : '#E53935';
  return (
    <div className="scard" style={{marginTop:18, padding:0, overflow:'hidden', borderColor:'#F4C7C3'}}>
      <div style={{display:'flex', alignItems:'center', gap:14, padding:'14px 16px', background:'linear-gradient(135deg,#8C1D18,#B3261E)', color:'#fff'}}>
        <div style={{fontSize:34, flexShrink:0}}>🧠</div>
        <div style={{flex:1, minWidth:0}}>
          <div style={{fontSize:11, fontWeight:800, letterSpacing:'.07em', textTransform:'uppercase', opacity:.85}}>🎓 Tu examen se acerca</div>
          <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:16}}>{best.mod.name}</div>
          <div style={{fontSize:12.5, fontWeight:700, opacity:.9}}>{fecha}{best.from && window.JUCUM_EXAMFLOW ? ' · ' + window.JUCUM_EXAMFLOW.fmtHora(best.from) : ''}</div>
        </div>
        <div style={{textAlign:'center', background:'rgba(255,255,255,.14)', borderRadius:14, padding:'8px 14px', flexShrink:0}}>
          <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:30, lineHeight:1}}>{days === 0 ? 'HOY' : days}</div>
          <div style={{fontSize:10.5, fontWeight:800, letterSpacing:'.05em', textTransform:'uppercase'}}>{days === 0 ? '¡éxito!' : days === 1 ? 'día' : 'días'}</div>
        </div>
      </div>
      <div style={{padding:'13px 16px'}}>
        <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:8}}>
          <div style={{flex:1, height:10, background:'#EEE9E2', borderRadius:6, overflow:'hidden'}}><div style={{width:Math.min(100, r.overall)+'%', height:'100%', background:color, borderRadius:6}}></div></div>
          <b style={{color, fontSize:13}}>{r.overall}%</b>
          <span className="mm-chip" style={{background: (r.apt || habil) ? '#E8F5E9' : '#FFF8E1', color: (r.apt || habil) ? '#2E7D32' : '#E65100'}}>{habil ? '✅ Habilitada por tu teacher' : r.apt ? '✓ Apto' : r.blocker === 'coverage' ? '📚 Te falta terminar el módulo' : `Falta ${Math.max(0, (r.threshold || 75) - r.overall)}%`}</span>
        </div>
        <div style={{fontSize:12.5, lineHeight:1.6, color:'#4A4A44', fontWeight:600}}>
          <b>🧠 Neuro te aconseja</b> — tu preparación no es la nota de un día: refleja tu <b>proceso de repetición</b> a lo largo del módulo.
          <ul style={{margin:'6px 0 0', paddingLeft:18}}>
            {tips.slice(0,3).map((t,i) => <li key={i} style={{marginBottom:3}}>{t}</li>)}
          </ul>
        </div>
        <button type="button" onClick={onGo} style={{marginTop:10, width:'100%', border:'none', borderRadius:22, padding:'10px', background:'#1F3A8A', color:'#fff', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:13.5, cursor:'pointer'}}>Ver mi preparación completa 🎓</button>
      </div>
    </div>
  );
}

/* 🔥 25-sep-2026 · Las alarmas de racha/meta se evaluaban al MONTAR el panel, antes de
 * que llegaran de la nube los minutos de hoy (__JEC_DAILY, ~2.5 s) y los días reales
 * (__JEC_DAYS, ~3 s). Quien ya había practicado hoy en OTRO equipo (casa → clase de
 * las 9 PM) recibía “🔥 Tu racha está en peligro” con sonido. Ahora esperan a la nube:
 * 'ready' = datos listos · 'timeout' = no llegaron (no se avisa: mejor callar que mentir). */
function useCloudDaysReady() {
  const ok = () => !window.JUCUM_SB || !!(window.__JEC_DAILY && window.__JEC_DAYS);
  const [st, setSt] = React.useState(() => ok() ? 'ready' : 'wait');
  React.useEffect(() => {
    if (st !== 'wait') return;
    let n = 0;
    const iv = setInterval(() => {
      n++;
      if (ok()) {
        try { if (window.JUCUM_SYNC && window.JUCUM_SYNC.computeStats) window.JUCUM_SYNC.computeStats(); } catch (e) {}
        clearInterval(iv); setSt('ready');
      } else if (n >= 20) { clearInterval(iv); setSt('timeout'); }
    }, 750);
    return () => clearInterval(iv);
  }, [st]);
  return st;
}

/* 🧭 26-sep-2026 · Navegación del alumno = opción C elegida por la usuaria
 * (`Propuesta - Barra superior alumno.html`): barra LATERAL con Aprender + Comunidad
 * (se oculta/muestra con ☰ en web y en celular) y todo “Mi cuenta” (avance, boletín,
 * perfil, pagos, cerrar sesión) en el botón con el NOMBRE del alumno. Antes eran 11
 * elementos en la barra superior y en el celular “Salir” quedaba perdido (caso Arturo). */
const ST_NAV_KEY = 'jucum_st_nav_v1';
function useIsNarrow(q) {
  const mq = () => (window.matchMedia ? window.matchMedia(q).matches : false);
  const [v, setV] = React.useState(mq);
  React.useEffect(() => {
    if (!window.matchMedia) return;
    const m = window.matchMedia(q); const on = () => setV(m.matches);
    if (m.addEventListener) m.addEventListener('change', on); else m.addListener(on);
    return () => { if (m.removeEventListener) m.removeEventListener('change', on); else m.removeListener(on); };
  }, [q]);
  return v;
}
function StudentUserMenu({ student, level, group, view, setView, onLogout, payAlert }) {
  const [open, setOpen] = React.useState(false);
  const [confirm, setConfirm] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const out = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', out); document.addEventListener('touchstart', out);
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('touchstart', out); };
  }, [open]);
  const go = (v) => { setOpen(false); setView(v); };
  const first = student.fullName.split(' ')[0];
  const items = [
    { k:'avance', e:'📈', t:'Mi avance', on: view==='avance'||view==='report'||view==='diagnosis' },
    window.StudentBoletin ? { k:'boletin', e:'📔', t:'Boletín', on: view==='boletin' } : null,
    { k:'profile', e:'👤', t:'Mi perfil', on: view==='profile' },
    { k:'payments', e:'💳', t:'Pagos', on: view==='payments', alert: payAlert },
  ].filter(Boolean);
  return (
    <div className="st-um" ref={ref}>
      <button type="button" className={`user-pill st-um-btn ${open ? 'on' : ''}`} onClick={() => setOpen(o => !o)} aria-haspopup="menu" aria-expanded={open} title="Mi cuenta">
        <div className="ava" style={{background:`linear-gradient(135deg,${level.color}80,${level.dark})`}}>
          {student.fullName.split(' ').map(n=>n[0]).slice(0,2).join('')}
        </div>
        <span className="st-um-name">{first}</span>
        <span className="st-um-caret">▾</span>
        {payAlert && <span className="nav-dot st-um-dot">!</span>}
      </button>
      {open && (
        <div className="st-um-pop" role="menu">
          <div className="st-um-who"><b>{student.fullName}</b>{level.code} · {group.name}</div>
          <div className="st-um-grp">Mi cuenta</div>
          {items.map(it => (
            <button key={it.k} type="button" role="menuitem" className={`st-um-it ${it.on ? 'on' : ''}`} onClick={() => go(it.k)} style={it.alert ? {color:'#C62828'} : undefined}>
              <span className="st-ico">{it.e}</span>{it.t}{it.alert && <span className="nav-dot" style={{marginLeft:'auto'}}>!</span>}
            </button>
          ))}
          <div className="st-um-sep"></div>
          <button type="button" role="menuitem" className="st-um-it st-um-out" onClick={() => { setOpen(false); setConfirm(true); }}><span className="st-ico">⎋</span>Cerrar sesión</button>
        </div>
      )}
      {confirm && (
        <div className="st-confirm" onClick={() => setConfirm(false)}>
          <div className="st-confirm-box" onClick={(e) => e.stopPropagation()}>
            <h3>¿Cerrar sesión?</h3>
            <p>Tu avance ya está guardado.</p>
            <div className="st-confirm-btns">
              <button type="button" className="st-bt" onClick={() => setConfirm(false)}>Quedarme</button>
              <button type="button" className="st-bt red" onClick={() => { setConfirm(false); onLogout(); }}>Salir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StudentDashboard({ user, onLogout }) {
  const { STUDENTS, GROUPS, LEVELS, MODULE_CATALOG, ACHIEVEMENT_DEFS, getGroupSettings, getStudentProgress, getStudentXP, getStudentLevel, MEDAL_RARITY, RARITY_STYLE, earnedMedals, entryPassed } = window.JUCUM_DATA;
  // Jamás mostrar a OTRO alumno si el suyo no está en la lista (antes caía en STUDENTS[0]).
  const student = STUDENTS.find(s => s.id === user.studentId) || null;
  const group = student ? GROUPS.find(g => g.id === student.group) : null;
  const level = student ? LEVELS[student.level] : null;
  // Blindaje: si el alumno no tiene grupo/nivel válido, mensaje amable (no pantalla en blanco).
  if (!student || !group || !level) {
    return <StudentNoGroup onLogout={onLogout} student={student} />;
  }
  const settings = getGroupSettings(student.group);
  const progress = getStudentProgress(student.id);
  const allModules = MODULE_CATALOG[student.level] || [];
  const activeIds = window.JUCUM_DATA.getStudentModuleIds ? window.JUCUM_DATA.getStudentModuleIds(student)   // MOD-ACCESO-V1
    : ((settings.activeModuleIds && settings.activeModuleIds.length) ? settings.activeModuleIds : (settings.activeModuleId ? [settings.activeModuleId] : []));
  const activeModules = allModules.filter(m => activeIds.includes(m.id));
  const activeModule = activeModules[0] || allModules[0];
  const [view, setViewRaw] = React.useState(() => { /* IR-PRACTICA-V1: los materiales vuelven con ?ir=practica */
    try { const u = new URL(location.href); if (u.searchParams.get('ir') === 'examen') { u.searchParams.delete('ir'); history.replaceState(null, '', u.pathname + u.search + u.hash); return 'exam'; } if (u.searchParams.get('ir') === 'bosque') { u.searchParams.delete('ir'); history.replaceState(null, '', u.pathname + u.search + u.hash); return 'bosque'; } if (u.searchParams.get('ir') === 'practica') { u.searchParams.delete('ir'); history.replaceState(null, '', u.pathname + u.search + u.hash); try { sessionStorage.setItem('jucum_nh_tab_v1', 'ex'); } catch (e) {} return 'practica'; } } catch (e) {}
    return (window.JUCUM_NAV ? window.JUCUM_NAV.load('student', 'dashboard') : 'dashboard'); });
  React.useEffect(() => { if (window.JUCUM_NAV) window.JUCUM_NAV.save('student', view); }, [view]);
  /* 📋 TAREA-MATERIAL-V1: una fila de tarea en la práctica pide ir a 📝 Tareas */
  React.useEffect(() => { const go = (e) => { const v = e && e.detail && e.detail.view; if (v) { setViewRaw(v); try { window.scrollTo(0, 0); } catch (x) {} } }; window.addEventListener('jucum-go', go); return () => window.removeEventListener('jucum-go', go); }, []);
  /* IFAZ-V1 (23-dic-2026): interfaz nueva para todos los alumnos (24-dic). Si faltara un archivo, sigue la de siempre */
  const J2 = !!(window.JUCUM_UI && window.JInicio && window.JUCUM_UI.on(student.group));
  const [jVen, setJVen] = React.useState('');
  const narrow = useIsNarrow(J2 ? '(max-width: 860px)' : '(max-width: 820px)');
  // Web: el menú lateral se recuerda abierto/cerrado (clave chiquita). Celular: siempre empieza cerrado.
  const [sideDesk, setSideDesk] = React.useState(() => { try { return localStorage.getItem(ST_NAV_KEY) !== '0'; } catch (e) { return true; } });
  const [sideMob, setSideMob] = React.useState(false);
  const sideOpen = narrow ? sideMob : sideDesk;
  const toggleSide = () => {
    if (narrow) { setSideMob(o => !o); return; }
    setSideDesk(o => { const v = !o; try { if (window.JUCUM_STORE) window.JUCUM_STORE.set(ST_NAV_KEY, v ? '1' : '0'); else localStorage.setItem(ST_NAV_KEY, v ? '1' : '0'); } catch (e) {} return v; });
  };
  const setView = (v) => { setViewRaw(v); setSideMob(false); try { window.scrollTo(0, 0); } catch (e) {} };
  const [showOnb, setShowOnb] = React.useState(() => {
    if (J2) return false;   // IFAZ-V1: el recorrido nuevo llega en la parte 6
    if (localStorage.getItem(`jucum_onboarded_${user.studentId}`)) return false;
    // Perfil con uso real → no volver a mostrar la bienvenida (y dejarlo marcado)
    try {
      const s = (window.JUCUM_DATA.STUDENTS || []).find(x => x.id === user.studentId);
      const prog = window.JUCUM_DATA.getStudentProgress(user.studentId) || {};
      const used = (s && ((s.streak || 0) > 0 || (s.totalMinutes || 0) > 15 || (s.completedModules || 0) > 0)) || Object.keys(prog.completed || {}).length > 0 || (prog.todayMinutes || 0) > 0;
      if (used) { localStorage.setItem(`jucum_onboarded_${user.studentId}`, '1'); return false; }
    } catch (e) {}
    return true;
  });
  const [surveyDue, setSurveyDue] = React.useState(false);
  // 🏅 Insignias ganadas aún no celebradas en este equipo (A1/A2) — se muestran una tras otra
  const [badgeCeleb, setBadgeCeleb] = React.useState(() => { try { return !!(window.JUCUM_BADGES && window.JUCUM_BADGES.enabledFor(student) && window.JUCUM_BADGES.pending(student).length); } catch (e) { return false; } });
  React.useEffect(() => {
    try { if (window.JUCUM_SURVEY) { let later = ''; try { later = (JSON.parse(localStorage.getItem('jucum_survey_later_v1') || '{}') || {})[student.id] || ''; } catch (e) {} setSurveyDue(later !== (window.JUCUM_DAY ? window.JUCUM_DAY.today() : '-') && window.JUCUM_SURVEY.isSurveyDue(student)); } } catch {}
  }, [student && student.id]);
  const [alertKind, setAlertKind] = React.useState(null);
  const cloudReady = useCloudDaysReady();
  // Cartel flotante: tarea que vence en ≤3 días (una vez al día, hasta vencer o entregar)
  const [taskDue, setTaskDue] = React.useState(null);
  React.useEffect(() => {
    try {
      const T = window.JUCUM_TASKS; if (!T) return;
      const today = peruDayKey();
      const soon = (T.assignmentsForStudent(student) || []).filter(a => {
        if (!a.dueAt) return false;
        if (T.getSubmission(a.id, student.id)) return false;          // ya entregada
        if (window.JUCUM_DOCSETS && window.JUCUM_DOCSETS.isExtra && window.JUCUM_DOCSETS.isExtra(a)) return false;   // ✨ TAREA-EXTRA-V1: sin cartel de «vence pronto»
        const diff = new Date(a.dueAt) - new Date();
        if (diff <= 0) return false;                                  // ya venció
        return Math.ceil(diff / 86400000) <= 3;                       // 3 días o menos
      }).sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
      if (!soon.length) return;
      const a = soon[0];
      const key = `jucum_taskcartel_${student.id}_${a.id}_${today}`; // 1 vez al día por tarea
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
      setTaskDue(a);
    } catch {}
  }, [student.id]);
  // PASO 3 · explicación al bajar (solo en una caída real corregible)
  const [dropExp, setDropExp] = React.useState(null);
  React.useEffect(() => {
    try {
      const D = window.JUCUM_DATA;
      const e = D.getDropExplanation(student);
      if (e && !J2) setDropExp(e); else D.ackDropExplanation(student);   // IFAZ-V1: la interfaz nueva ya no muestra «posición»
    } catch {}
  }, [student.id]);
  const [fTick, setFTick] = React.useState(0);
  React.useEffect(() => {
    const onStorage = (e) => { if (e.key && (e.key.startsWith('jucum_forum') || e.key.startsWith('jucum_likes') || e.key.startsWith('jucum_mutes'))) setFTick(t => t + 1); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  // 🔇 Moderación · ventana la PRIMERA vez que el alumno entra con una
  // restricción del foro activa (una vez por restricción, por equipo).
  const [muteModal, setMuteModal] = React.useState(null);
  React.useEffect(() => {
    try {
      const F = window.JUCUM_FORUM;
      const info = F && F.getMuteInfo ? F.getMuteInfo(student.id) : null;
      if (!info) return;
      const mark = student.id + ':' + info.until;
      if (localStorage.getItem('jucum_mute_seen_v1') === mark) return;
      localStorage.setItem('jucum_mute_seen_v1', mark);
      setMuteModal(info);
    } catch (e) {}
  }, [student.id, fTick]);
  // Avance en vivo: al volver a la pestaña (o cada 20 s) releemos SOLO el avance
  // de la nube — así lo que el alumno acaba de practicar en otra pestaña aparece
  // como completado y sus puntos suben sin recargar toda la plataforma.
  const [, setPTick] = React.useState(0);
  React.useEffect(() => {
    if (!window.JUCUM_SYNC || !window.JUCUM_SYNC.refreshProgress) return;
    let alive = true;
    const refresh = () => window.JUCUM_SYNC.refreshProgress().then(ok => { if (ok && alive) setPTick(t => t + 1); }).catch(() => {});
    refresh();
    const onVis = () => { if (document.visibilityState === 'visible') refresh(); };
    const onPageShow = () => refresh(); // volver con "atrás" (bfcache) desde un material en la misma pestaña
    const iv = setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 20000);
    const onStreak = () => { if (alive) setPTick(t => t + 1); };   // RACHA-REAL-V1: llegaron los días/minutos de la nube → repintar ya
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('jucum-streak-change', onStreak);
    document.addEventListener('visibilitychange', onVis);
    return () => { alive = false; clearInterval(iv); window.removeEventListener('focus', refresh); window.removeEventListener('pageshow', onPageShow); window.removeEventListener('jucum-streak-change', onStreak); document.removeEventListener('visibilitychange', onVis); };
  }, []);
  const forumUnread = window.JUCUM_FORUM ? window.JUCUM_FORUM.forumUnreadCount(student.id, student.group) : 0;
  const msgUnread = window.JUCUM_MSG ? window.JUCUM_MSG.unreadForStudent(student.id) : 0;
  const openForum = () => {
    if (window.JUCUM_FORUM) window.JUCUM_FORUM.markForumSeen(student.id, student.group);
    setFTick(t => t + 1);
    setView('forum');
  };
  const P = window.JUCUM_PAY;
  // 🚦 Control de pagos: se lee de la NUBE al entrar y cada 5 min (sin nube = todo normal)
  const [, setGateTick] = React.useState(0);
  React.useEffect(() => {
    if (!P || !P.gateLoad) return;
    let alive = true;
    const go = () => P.gateLoad().then(() => { if (alive) setGateTick(t => t + 1); }).catch(() => {});
    go();
    const iv = setInterval(() => { if (document.visibilityState === 'visible') go(); }, 5 * 60000);
    return () => { alive = false; clearInterval(iv); };
  }, [student.id]);
  const acct = P ? P.getAccountStatus(student) : { state:'al_dia', blocked:false, daysLeft:null, payDay:5 };
  const payNoticeKey = `jucum_paynotice_${student.id}`;
  const [payNoticeSeen, setPayNoticeSeen] = React.useState(() => { try { return localStorage.getItem(payNoticeKey) || ''; } catch { return ''; } });
  const payNoticeToday = new Date(Date.now() - 5 * 3600000).toISOString().slice(0, 10);
  const showPayNotice = acct.state === 'aviso' && payNoticeSeen !== payNoticeToday;
  const closePayNotice = () => { try { localStorage.setItem(payNoticeKey, payNoticeToday); } catch {} setPayNoticeSeen(payNoticeToday); };
  const [modNuevo, setModNuevo] = React.useState(false); const [pjNuevo, setPjNuevo] = React.useState(false);   // MODULO-NUEVO-V1
  const [celebrate, setCelebrate] = React.useState(() => P ? P.pendingConfirmCelebration(student.id) : null);
  const closeCelebrate = () => { if (celebrate && P) P.markCelebrationSeen(celebrate.id); setCelebrate(null); };

  // 🎉 Aviso de SEMANA NUEVA (una vez por semana). NO cambia el estado ni el
  // bloqueo de ningún material: solo avisa que pueden volver a practicar y ganar XP.
  React.useEffect(() => {
    const D = window.JUCUM_DATA;
    if (!window.JUCUM_NOTIF || !D || !D.isNewWeekFor) return;
    if (!D.isNewWeekFor(student.id)) return;
    const p = new Date(Date.now() - 5 * 3600000);              // lunes (hora Perú)
    const wd = (p.getUTCDay() + 6) % 7; p.setUTCDate(p.getUTCDate() - wd);
    const wk = p.toISOString().slice(0, 10); /* día-ok */
    const seenKey = `jucum_weeknotif_${student.id}`;
    let last = null; try { last = localStorage.getItem(seenKey); } catch {}
    if (last === wk) return;
    try { localStorage.setItem(seenKey, wk); } catch {}
    window.JUCUM_NOTIF.pushNotif(student.id, {
      type: 'streak', link: 'practica',
      title: '🎉 ¡Nueva semana! Gana XP extra',
      body: 'Vuelve a practicar tus materiales: cada uno te da XP de nuevo (una vez por material esta semana). Tus materiales siguen igual.',
    });
  }, [student.id]);

  // Gamification stats
  const xp = getStudentXP(student);
  const xpInfo = getStudentLevel(xp);

  React.useEffect(() => {
    document.body.setAttribute('data-level', student.level);
    try { if (window.JUCUM_ATT) window.JUCUM_ATT.maybeGrantWeeklyReward(student); } catch {}
  }, [student.level]);

  // Practice reminder — fires once per day if behind on daily target
  React.useEffect(() => {
    if (!window.JUCUM_NOTIF) return;
    if (cloudReady !== 'ready') return;   // sin los minutos de hoy de la nube, no se avisa
    const todayKey = `jucum_reminded_${student.id}_${peruDayKey()}`;
    if (localStorage.getItem(todayKey)) return;
    const todayMin = progress.todayMinutes || 0;
    const targetMin = settings.dailyTargetMin || 15;
    if (todayMin < targetMin) {
      const missing = targetMin - todayMin;
      window.JUCUM_NOTIF.pushNotif(student.id, {
        type: 'daily-reminder',
        link: 'practica',
        title: '🎯 Tu meta diaria te espera',
        body: todayMin === 0
          ? `Aún no has practicado hoy. Necesitas ${targetMin} min para cumplir tu meta.`
          : `Llevas ${todayMin} min — te faltan ${missing} min para tu meta de hoy.`,
      });
      localStorage.setItem(todayKey, '1');
    }
    // 🔥 RACHA-AMABLE-V1: aviso a las 19:00 si el día AÚN NO cuenta (no llega a la meta) y no es domingo libre
    const si = student.streakInfo;
    const atRisk = si ? (si.streak > 0 && !si.todayCounts && !si.isSunday) : (!window.JUCUM_STREAK && student.streak > 0 && todayMin === 0);
    if (atRisk && peruHour() >= 19) {
      const streakKey = `jucum_streak_warn_${student.id}_${peruDayKey()}`;
      if (!localStorage.getItem(streakKey)) {
        window.JUCUM_NOTIF.pushNotif(student.id, {
          type: 'streak',
          link: 'practica',
          title: '🔥 Tu racha está en peligro',
          body: si
            ? `Llevas ${si.streak} día${si.streak === 1 ? '' : 's'}. Te faltan ${Math.ceil(si.left)} min de tu meta (${si.goal} min) para que hoy cuente. ${si.shieldLeft ? 'Si hoy no llegas, tu escudo 🛡 de la semana cubre el día.' : 'Ya usaste tu escudo 🛡 esta semana: hoy sí cuenta.'} Tienes hasta las 11:59 pm.`
            : `Lleva ${student.streak} día${student.streak === 1 ? '' : 's'} seguidos. Practica antes de medianoche para no perderla.`,
        });
        localStorage.setItem(streakKey, '1');
      }
    }
  }, [student.id, progress.todayMinutes, settings.dailyTargetMin, cloudReady]);

  // 🔥 Bono de racha al cumplir la meta diaria + 📉 aviso honesto de XP por inactividad
  React.useEffect(() => {
    if (!window.JUCUM_NOTIF) return;
    /* XP-EXPLICA-V1 (23-oct): espera los días REALES de la nube. Antes corría al montar, con la
     * racha calculada sin __JEC_DAYS (caso Valentino: “Racha de 3 días · +90 XP” con racha real 6). */
    if (cloudReady !== 'ready') return;
    const D = window.JUCUM_DATA;
    const today = peruDayKey();
    const tMin = progress.todayMinutes || 0;
    const goal = settings.dailyTargetMin || 15;
    const si = student.streakInfo, STK = window.JUCUM_STREAK;
    if (si ? si.todayCounts : tMin >= goal) {
      const k = `jucum_goalbonus_${student.id}_${today}`;
      if (!localStorage.getItem(k)) {
        const streakNow = Math.max(1, (student.streak || 0));
        /* RACHA-AMABLE-V1: XP por día cumplido (+10/+20/+30) que se queda aunque la racha se corte */
        const gained = si && STK ? STK.perDay(streakNow) : Math.min(streakNow, 14) * 30;
        const tomorrow = si && STK ? STK.perDay(streakNow + 1) : Math.min(streakNow + 1, 14) * 30;
        window.JUCUM_NOTIF.pushNotif(student.id, {
          type: 'streak', link: 'practica',
          title: `🔥 ¡Meta cumplida! Racha de ${streakNow} día${streakNow === 1 ? '' : 's'}`,
          body: si
            ? `Hoy cuenta para tu racha: +${gained} XP que ya son tuyos (no se pierden). ${tomorrow > gained ? 'Vuelve mañana y gana +' + tomorrow + ' XP' : 'Vuelve mañana: sigues ganando +' + tomorrow + ' XP por día'} — mientras más larga tu racha, más XP.`
            : tomorrow > gained
            ? `Tu racha te da +${gained} XP. Vuelve mañana y sube a +${tomorrow} XP — mientras más larga tu racha, más XP. ¿Quieres más hoy? Los refuerzos ✨ también suman.`
            : `Tu racha te da +${gained} XP (¡tope alcanzado!). No la sueltes — y los refuerzos ✨ siguen sumando XP extra.`,
        });
        localStorage.setItem(k, '1');
      }
    }
    const d = D.getRealInactiveDays ? D.getRealInactiveDays(student) : 0;
    if (d >= 2 && D.getInactivityXPLoss) {
      const k2 = `jucum_xploss_${student.id}_${today}`;
      if (!localStorage.getItem(k2)) {
        const loss = D.getInactivityXPLoss(d), next = D.getInactivityXPLoss(d + 1);
        window.JUCUM_NOTIF.pushNotif(student.id, {
          type: 'daily-reminder', link: 'practica',
          title: `📉 Estás perdiendo ${loss} XP por no practicar`,
          body: `Llevas ${d} días sin practicar. Mañana la pérdida sube a ${next} XP. Practica hoy: recuperas tu XP y tu racha vuelve a sumar 💪`,
        });
        localStorage.setItem(k2, '1');
      }
    }
  }, [student.id, progress.todayMinutes, settings.dailyTargetMin, cloudReady]);

  // ⏳ Nota en espera: trae las anclas vivas para avisar al tocar un material
  React.useEffect(() => {
    const l = () => { if (window.JUCUM_GATE) window.JUCUM_GATE.load(student.id); };
    l();
    window.addEventListener('focus', l);
    return () => window.removeEventListener('focus', l);
  }, [student.id]);

  /* 🎁 PREA1-PLAN7-V1 · aviso (una vez por módulo) de los temas que el alumno desbloqueó como premio */
  React.useEffect(() => {
    if (cloudReady !== 'ready' || !['pre-a1', 'a1', 'a2'].includes(student.level) /* A12-PLAN-V1 */ || !window.prea1Desbloqueados || !window.JUCUM_NOTIF) return;
    try {
      const prog = getStudentProgress(student.id);
      const ya = new Set((window.JUCUM_NOTIF.getNotifs(student.id) || []).map(n => n.title));
      const k0 = 'jucum_plan7_aviso_' + student.id;
      let vistos = []; try { vistos = JSON.parse(localStorage.getItem(k0) || '[]'); } catch (e) {}
      let cambio = false;
      (MODULE_CATALOG[student.level] || []).forEach(m => {   /* A12-PLAN-V1: cada nivel con sus módulos */
        const set = window.prea1Desbloqueados(student, m, prog.completed);
        if (!set.size) return;
        const title = `🎁 Tema desbloqueado en ${m.emoji || ''} ${m.name}`.replace(/\s+/g, ' ');
        if (ya.has(title) || vistos.includes(m.id)) return;
        const temas = [...new Set((m.activities || []).filter(a => set.has(a.id)).map(a => String(a.group || '').replace(/^(T\d+|★)\s*·?\s*/, '')))];
        window.JUCUM_NOTIF.pushNotif(student.id, { type: 'achievement', link: 'practica', title,
          body: `¡Logro! Por terminar este módulo ganaste ${temas.length === 1 ? 'un tema nuevo' : temas.length + ' temas nuevos'}: ${temas.join(' · ')}. Está${temas.length === 1 ? '' : 'n'} dentro del módulo, en Mi práctica. No ${temas.length === 1 ? 'es pendiente' : 'son pendientes'}: hazl${temas.length === 1 ? 'o' : 'os'} cuando quieras y suma XP.` });
        vistos.push(m.id); cambio = true;
      });
      if (cambio) localStorage.setItem(k0, JSON.stringify(vistos));
    } catch (e) {}
  }, [student.id, cloudReady]);

  // Alarma visual + sonora (1 vez al día): inactividad o racha en peligro
  React.useEffect(() => {
    if (cloudReady !== 'ready') return;   // espera racha/días/minutos reales de la nube
    const today = peruDayKey();
    const key = `jucum_alert_${student.id}_${today}`;
    if (localStorage.getItem(key)) return;
    let kind = null;
    if (student.lastActiveDays >= 3) kind = 'inactive';
    else if ((student.streakInfo ? (student.streakInfo.streak > 0 && !student.streakInfo.todayCounts && !student.streakInfo.isSunday) : (student.streak >= 1 && (progress.todayMinutes || 0) === 0)) && peruHour() >= 19) kind = 'streak'; // RACHA-AMABLE-V1
    if (!kind) return;
    setAlertKind(kind);
    localStorage.setItem(key, '1');
    if (window.JUCUM_SOUND) window.JUCUM_SOUND.alert();
  }, [student.id, cloudReady]);

  const activities = modCountActs(activeModule, progress.completed, student); /* PREEXAMEN-NO-CUENTA-V1 · PREA1-PLAN7-V1 */
  const doneCount = activities.filter(a => entryPassed(progress.completed[`${activeModule?.id}:${a.id}`], student.level, student.group)).length;
  const pctModule = activities.length ? Math.round((doneCount/activities.length)*100) : 0;

  const todayMin = progress.todayMinutes || 0;
  const targetMin = settings.dailyTargetMin || 15;

  let deadlineLabel = null;
  if (settings.deadline) {
    const d = new Date(settings.deadline + 'T23:59:59');
    const diff = Math.ceil((d - new Date()) / 86400000);
    deadlineLabel = diff < 0 ? `⏰ Vencido hace ${-diff}d` : diff === 0 ? '⏰ Vence hoy' : `⏰ Vence en ${diff}d`;
  }

  const bell = <NotifBell userId={student.id} live mini={J2} onNotifClick={(n) => { if (n.link === 'forum') setView('forum'); else if (n.link === 'tasks') setView('tasks'); else if (n.link === 'exam') setView('exam'); else if (n.link === 'messages') setView('mensajes'); else if (n.link === 'bosque') setView('bosque'); else if (n.link === 'practica' || n.type === 'daily-reminder' || n.type === 'streak' || n.type === 'achievement') setView('practica'); }} />;
  return (
    <>
      {showOnb && <Onboarding studentId={user.studentId} onClose={() => setShowOnb(false)} />}
      {/* VENTANAS-UNA-A-LA-VEZ-V1 (30-oct): la encuesta va AL FINAL de la fila (antes salía junto a las demás ventanas) */}
      {!showOnb && celebrate && <PayCelebration payment={celebrate} onClose={closeCelebrate} />}
      {!showOnb && !celebrate && alertKind && <StudentAlertModal kind={alertKind} student={student} onClose={() => setAlertKind(null)} />}
      {!showOnb && !celebrate && !alertKind && dropExp && <DropExplainModal exp={dropExp} student={student} onClose={() => { try { window.JUCUM_DATA.ackDropExplanation(student); } catch {} setDropExp(null); }} onGo={() => { setDropExp(null); setView('dashboard'); }} />}
      {!showOnb && !celebrate && !alertKind && !dropExp && taskDue && <TaskDueCartel assignment={taskDue} onGo={() => { setTaskDue(null); setView('tasks'); }} onClose={() => setTaskDue(null)} />}
      {!showOnb && !celebrate && !alertKind && !dropExp && !taskDue && muteModal && <ForumMuteModal info={muteModal} onClose={() => setMuteModal(null)} />}
      {!showOnb && !celebrate && !alertKind && !dropExp && !taskDue && !muteModal && badgeCeleb && window.BadgeCelebration && <BadgeCelebration student={student} onDone={() => setBadgeCeleb(false)} />}
      {!showOnb && !celebrate && !alertKind && !dropExp && !taskDue && !muteModal && !badgeCeleb && !showPayNotice && !modNuevo && !pjNuevo && surveyDue && <SurveyModal student={student} onDone={() => setSurveyDue(false)} />}
      {/* MODULO-NUEVO-V1: «El planeta se enciende» al abrirse un módulo */}
      {J2 && window.JModuloNuevo && !acct.blocked && <JModuloNuevo key={student.id} student={student} ids={activeIds.join(',')} listoNube={cloudReady === 'ready'} onCambio={setModNuevo}
        libre={(view === 'dashboard' || view === 'practica') && !jVen && !showOnb && !celebrate && !alertKind && !dropExp && !taskDue && !muteModal && !badgeCeleb && !showPayNotice && !pjNuevo} />}
      {/* PERSONAJES-V1: «¡Personaje nuevo!» va al final de la fila de ventanas */}
      {J2 && window.PjVigila && !acct.blocked && <PjVigila key={'pj' + student.id} student={student} listoNube={cloudReady === 'ready'} onCambio={setPjNuevo}
        libre={['dashboard','practica','profile'].includes(view) && !jVen && !showOnb && !celebrate && !alertKind && !dropExp && !taskDue && !muteModal && !badgeCeleb && !showPayNotice && !modNuevo} />}
      {showPayNotice && window.PayNoticeModal && <PayNoticeModal status={acct} student={student} onClose={closePayNotice} onGo={() => { closePayNotice(); setView('payments'); }} />}
      {J2 && window.JLlegada && <JLlegada />}
      {J2 && window.AuditorBarra && window.JUCUM_AUD.sesion() && <AuditorBarra student={student} onExamenes={() => setView('exam')} />}
      {J2 && jVen === 'cuenta' && <JCuenta student={student} group={group} level={level} alerta={!!(acct.blocked || acct.state==='por_vencer' || acct.state==='aviso')} onClose={() => setJVen('')} onView={v => { setJVen(''); setView(v); }} onLogout={onLogout} />}
      {J2 && jVen === 'podio' && <JCampeones student={student} onClose={() => setJVen('')} />}
      {J2 && <JCabecera student={student} level={level} view={view} tick={todayMin + ':' + doneCount} abierto={sideOpen} onMenu={toggleSide} onCuenta={() => setJVen('cuenta')} onGo={setView} aviso={msgUnread + forumUnread} alerta={!!(acct.blocked || acct.state==='por_vencer' || acct.state==='aviso')} bell={bell} />}
      {!J2 && <header className="app-header st-hdr">
        <button type="button" className={`st-burger ${sideOpen ? 'on' : ''}`} data-tut="nav" onClick={toggleSide} aria-label={sideOpen ? 'Ocultar menú' : 'Mostrar menú'} title={sideOpen ? 'Ocultar menú' : 'Mostrar menú'}>
          <span className="st-burger-ico">{sideOpen && !narrow ? '«' : '☰'}</span>
          {!sideOpen && (msgUnread > 0 || forumUnread > 0) && <span className="nav-dot st-burger-dot">{Math.min(9, msgUnread + forumUnread)}</span>}
        </button>
        <div className="app-logo" onClick={() => setView('dashboard')} style={{cursor:'pointer'}} title="Ir a mi panel">
          <img src={window.JUCUM_LOGO || 'logo-jucum.png'} alt="JUCUM EC" />
          <div className="pgtitle">Mi panel de aprendizaje</div>
        </div>
        <div className="app-right st-hdr-right">
          <span data-tut="bell" style={{display:'inline-flex'}}>{bell}</span>
          <StudentUserMenu student={student} level={level} group={group} view={view} setView={setView} onLogout={onLogout} payAlert={!!(acct.blocked || acct.state==='por_vencer' || acct.state==='aviso')} />
        </div>
      </header>}

      <div className={J2 ? 'j2mid' : `st-shell ${sideOpen ? 'side-open' : 'side-closed'} ${narrow ? 'is-narrow' : ''}`}>
      {J2 && (narrow ? sideMob : sideDesk) && (() => {
        const menu = <JMenu student={student} view={view} onView={v => { if (v === 'forum') { openForum(); setSideMob(false); } else setView(v); }} n={{ tareas: jTareas(student).urg, bosque: jBosque(student), mensajes: msgUnread, foro: forumUnread }} onPodio={() => { setSideMob(false); setJVen('podio'); }} />;
        return narrow ? <div className="j2 cu j2caj" data-l={student.level} onClick={e => { if (e.target === e.currentTarget) setSideMob(false); }}>{menu}</div> : <div className="j2 cu pc j2lat" data-l={student.level}>{menu}</div>;
      })()}
      {!J2 && narrow && sideOpen && <div className="st-shade" onClick={() => setSideMob(false)}></div>}
      {!J2 && <aside className="st-side" aria-hidden={!sideOpen}>
        <button type="button" className={`st-it ${view==='dashboard'?'on':''}`} onClick={() => setView('dashboard')}><span className="st-ico">🏠</span>Inicio</button>
        <div className="st-grp">Aprender</div>
        <button type="button" className={`st-it ${view==='practica'?'on':''}`} onClick={() => setView('practica')}><span className="st-ico">📚</span>Mi práctica</button>
        {/* 🌳 BOSQUE-V1 · Mi bosque (solo A1/A2) con globito 💧 si hay algo listo para regar */}
        {window.MiBosque && window.JUCUM_BOSQUE && window.JUCUM_BOSQUE.aplica(student) && <button type="button" className={`st-it ${view==='bosque'?'on':''}`} onClick={() => setView('bosque')}><span className="st-ico">🌳</span>Mi bosque{(() => { try { const n = window.JUCUM_BOSQUE.siguientes(window.JUCUM_BOSQUE.modelo(student)).filter(o => o.tipo === 'regar' || o.tipo === 'agua').length; return n ? <span className="nav-dot" style={{background:'#2F7FBF'}}>💧{n}</span> : null; } catch (e) { return null; } })()}</button>}
        <button type="button" className={`st-it ${view==='tasks'?'on':''}`} onClick={() => setView('tasks')}><span className="st-ico">📝</span>Tareas</button>
        {/* 📅 SEGUIMIENTO-V1 (28-oct): lo que me dejaron y si lo cumplí (calendario del mes) */}
        {window.StudentSeguimiento && <button type="button" className={`st-it ${view==='seguimiento'?'on':''}`} onClick={() => setView('seguimiento')}><span className="st-ico">📅</span>Mi seguimiento</button>}
        <button type="button" className={`st-it ${view==='exam'?'on':''}`} onClick={() => setView('exam')}><span className="st-ico">🎓</span>Examen</button>
        <div className="st-grp">Comunidad</div>
        <button type="button" className={`st-it ${view==='mensajes'?'on':''}`} onClick={() => setView('mensajes')}><span className="st-ico jwave">👨‍🏫</span>Hablemos{msgUnread > 0 && <span className="nav-dot">{msgUnread > 9 ? '9+' : msgUnread}</span>}</button>
        <button type="button" className={`st-it ${view==='forum'?'on':''}`} onClick={() => { openForum(); setSideMob(false); }}><span className="st-ico">💬</span>Foro{forumUnread > 0 && <span className="nav-dot">{forumUnread > 9 ? '9+' : forumUnread}</span>}</button>
        <div className="st-side-foot">Tu perfil, avance, boletín, pagos y <b>cerrar sesión</b> están en el botón con tu nombre ↗</div>
      </aside>}
      <div className={J2 ? 'j2col' : 'st-main'}>

      {!J2 && window.StudentTutorial && <StudentTutorial student={student} onGoHome={() => setView('dashboard')} />}

      {(acct.state === 'por_vencer' || acct.state === 'aviso') && view !== 'payments' && <PayReminderBar status={acct} onGo={() => setView('payments')} />}

      {/* 🎓 APTO-SIEMPRE-V1 (16-dic): banda «Mi apto» arriba de TODAS las secciones, haya o no examen programado */}
      {!J2 && window.AptoBand && !acct.blocked && <AptoBand student={student} k={view} onGo={v => setView(v)} />}

      {J2 && !acct.blocked && view !== 'bosque' && <JPresenta student={student} view={view} />}
      {acct.blocked && !['payments','profile','avance','report','diagnosis','boletin'].includes(view) ? (
        <PayBlockGate status={acct} student={student} setView={setView} onGo={() => setView('payments')} />
      ) : view === 'payments' ? (
        <StudentPayments user={user} onBack={() => setView('dashboard')} />
      ) : view === 'profile' || (J2 && view === 'boletin') ? (
        <StudentProfile user={user} onBack={() => setView('dashboard')} />
      ) : view === 'tasks' ? (
        <StudentAssignments user={user} onBack={() => setView('dashboard')} />
      ) : view === 'seguimiento' && window.StudentSeguimiento ? (
        <StudentSeguimiento student={student} onBack={() => setView('dashboard')} />
      ) : view === 'exam' ? (
        /* 🪐 MIS-PLANETAS-V1 (30-oct) · PLANETAS-TODOS-V1 (16-dic): la sección Examen = «Mis planetas» (todos los módulos del nivel) */
        window.MisPlanetas ? <>{window.AuditorExamenes && window.JUCUM_AUD.sesion() && <AuditorExamenes student={student} />}<MisPlanetas student={student} onBack={() => setView('dashboard')} onPractice={() => setView('practica')} onTasks={() => setView('tasks')} /></>
          : <StudentExams user={user} onBack={() => setView('dashboard')} />
      ) : (view === 'avance' || view === 'report' || view === 'diagnosis') ? (
        <>{window.JExtras && <main style={{paddingBottom:0}}><JExtras student={student} /></main>}<StudentAvance user={user} student={student} onBack={() => setView('dashboard')} /></>
      ) : view === 'boletin' && window.StudentBoletin && !J2 ? (
        <StudentBoletin user={user} student={student} onBack={() => setView('dashboard')} />
      ) : view === 'forum' ? (
        <>
          <button className="back-btn back-panel" onClick={() => setView('dashboard')} style={{padding:'10px 28px 0'}}>← Volver al panel</button>
          <Forum user={user} groupOverride={student.group} />
        </>
      ) : view === 'mensajes' ? (
        window.StudentMessages
          ? <StudentMessages student={student} onBack={() => setView('dashboard')} />
          : <main><div className="empty-state"><div className="icon">✉️</div>El módulo de mensajes aún no está instalado.<br/>Faltan <b>messages.js</b> y <b>messages-ui.comp.js</b> en el servidor.</div></main>
      ) : view === 'practica' ? (
        <StudentPractice student={student} settings={settings} onBack={() => setView('dashboard')} />
      ) : view === 'bosque' && window.MiBosque ? (
        <MiBosque student={student} onBack={() => setView('dashboard')} />
      ) : J2 ? (
        <JInicio student={student} activeModule={activeModule} todayMin={todayMin} meta={targetMin} tick={todayMin + ':' + doneCount} onView={setView}>
          {window.StudentAnnCard && <StudentAnnCard student={student} onOpen={openForum} />}
          {window.StudentPollCard && <StudentPollCard student={student} onOpen={openForum} />}
          {window.StudentReplyCard && <StudentReplyCard student={student} onOpen={() => setView('mensajes')} />}
          {window.SegAlarmCard && <SegAlarmCard student={student} onGo={() => setView('practica')} />}
          {window.DocSetLiveBanner && <DocSetLiveBanner student={student} />}
          <ForumMuteBanner student={student} />
          {window.NeuroBoxHomeCard && <NeuroBoxHomeCard student={student} onGo={() => setView('practica')} />}
        </JInicio>
      ) : (
      <main>
        {/* 💬 CHAT-MEJORAS-V1: «¡Tu teacher te respondió!» arriba de Inicio hasta que abre el chat */}
        {/* 📢 FORO-AVISOS-V1: aviso del teacher hasta «✓ Entendido» */}
        {window.StudentAnnCard && <StudentAnnCard student={student} onOpen={openForum} />}
        {/* 📊 FORO-ENCUESTAS-V1: encuesta del teacher hasta que vote */}
        {window.StudentPollCard && <StudentPollCard student={student} onOpen={openForum} />}
        {window.StudentReplyCard && <StudentReplyCard student={student} onOpen={() => setView('mensajes')} />}
        {/* 🚨 SEGUIMIENTO-V1 · 2B: alerta roja fija desde las 7 pm de la víspera del cierre hasta que termine el set */}
        {window.SegAlarmCard && <SegAlarmCard student={student} onGo={() => setView('practica')} />}
        {/* ⏳ RACHA-TIEMPO-V1 → 🏠 INICIO-VISUAL-V1 (09-nov): «Tu día» = minutos que faltan para la racha + reloj del día + saludo + los últimos 7 días */}
        {/* 🎓 APTO-SIEMPRE-V1 (16-dic): «¿Listo para tu examen?» SIEMPRE en Inicio (mismo formato que la ficha del teacher) */}
        {window.AptoHomeCard && <AptoHomeCard student={student} k={view} onGo={v => setView(v)} />}
        <IvDayCard student={student} level={level} group={group} todayMin={todayMin} target={targetMin} onGo={() => setView('practica')} />
        {/* 🌳 BOSQUE-V1 · «Tu planta está lista para regar» / «necesita ser regada» (solo si hay algo que hacer) */}
        {window.BosqueHomeCard && <BosqueHomeCard student={student} onGo={() => setView('bosque')} />}

        {/* — 🏫 Actividad de clase abierta por el profe (DOCSETS-V1) — */}
        {window.DocSetLiveBanner && <DocSetLiveBanner student={student} />}

        {/* — 🔇 Aviso de restricción del foro (mientras dure) — */}
        <ForumMuteBanner student={student} />

        {/* — «Para hoy»: examen anunciado (INICIO-APTO-V1) · vocabulario del día · aviso de semana nueva — */}
        <IvTodayTiles student={student} settings={settings} onGo={() => setView('practica')} onVocab={(vocab, mod) => {
          const href = vocab && vocab.url ? linkFor(vocab, mod, student.id) : null;
          if (href) openMat(href); else setView('practica');
        }} />
        {/* 🧠 NEURO-FIX-V1: errores de Neuro que esperan o ya volvieron (solo Pre-A1 con Neuro) */}
        {window.NeuroBoxHomeCard && <NeuroBoxHomeCard student={student} onGo={() => setView('practica')} />}

        {/* — Neuro con su mensaje + Tus puntos (SIEMPRE visibles) — */}
        <div className="iv-two">
          <div data-tut="neuro" style={{display:'flex', minWidth:0}}><IvNeuroCard student={student} /></div>
          <IvPointsCard xp={xp} xpInfo={xpInfo} onProfile={() => setView('profile')} />
        </div>

        {/* — Esta semana en tu grupo: Campeones (podio grande) + Top 5 completo — */}
        <div className="iv-sec">
          <div className="iv-h">Esta semana en tu grupo</div>
          <div className="iv-two eq">
            <div className="iv-champ"><WeekChampionsCard student={student} /></div>
            <IvGroupTop student={student} />
          </div>
        </div>

        {/* ── Motivación: no pierdas tu avance ── */}
        <AchievementWarning student={student} />

        <IvShortcuts student={student} />
      </main>
      )}
      </div>
      </div>
    </>
  );
}

/* 🏠 INICIO-VISUAL-V1 (09-nov-2026 · aprobado por la usuaria en «Propuesta - Inicio del alumno v3 - rediseno visual»):
 * el Inicio muestra la MISMA información, pero de un vistazo: anillos, puntitos, números grandes y barras.
 * En Inicio reemplaza a: StreakNowCard + saludo + DayCard → «Tu día» (IvDayCard) · ExamCountdownCard + VocabReminder +
 * aviso «Nueva semana» → «Para hoy» (IvTodayTiles) · MascotCard → IvNeuroCard · PointsStrip → IvPointsCard ·
 * GroupTopSimple → IvGroupTop · «Empieza a practicar» → el botón de «Tu día». Los componentes viejos siguen en el archivo
 * (con sus marcadores) pero ya no se dibujan en Inicio. Reglas, datos y XP NO cambian: se usan las mismas funciones. */
const IVIS_CSS = `
.iv-card{background:#fff;border-radius:20px;border:1px solid #ECE7DC;box-shadow:0 1px 2px rgba(40,30,10,.05),0 6px 18px rgba(40,30,10,.07);padding:16px;min-width:0}
.iv-lab{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:900;letter-spacing:.07em;text-transform:uppercase;color:#8a7f6a}
.iv-lab i{font-style:normal;width:26px;height:26px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0}
.iv-sec{display:flex;flex-direction:column;gap:9px;margin-top:18px}
.iv-h{font-family:'Fredoka',sans-serif;font-weight:600;font-size:17px;color:var(--text,#2A2A2A);padding:2px 2px 0}
.iv-day{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"ring head cta" "ring week cta" "ring meta cta";column-gap:20px;row-gap:10px;align-items:center}
.iv-day .iv-ring{grid-area:ring}.iv-day .iv-head{grid-area:head;min-width:0}.iv-day .iv-week{grid-area:week}.iv-day .iv-meta{grid-area:meta}.iv-day .iv-cta{grid-area:cta}
.iv-day.slim{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"head cta" "week cta" "meta cta";padding:13px 16px}
.iv-ring{width:118px;height:118px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.iv-ring .in{width:92px;height:92px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.iv-ring .fl{font-size:18px}
.iv-ring b{font-family:'Fredoka',sans-serif;font-weight:700;font-size:34px;color:var(--ivc,#FF7A1A)}
.iv-ring small{font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:.04em;color:#6B6B6B;margin-top:2px}
.iv-hi{font-family:'Fredoka',sans-serif;font-weight:600;font-size:15px;color:#6b6453;display:flex;gap:2px 10px;flex-wrap:wrap;align-items:baseline;min-width:0}
.iv-hi span{font-family:'Nunito',sans-serif;font-size:12px;font-weight:800;color:#9a917e;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.iv-msg{font-family:'Fredoka',sans-serif;font-weight:600;font-size:22px;line-height:1.2;margin-top:3px;color:#2A2A2A}
.iv-msg b{color:var(--ivc,#FF7A1A)}
.iv-day.slim .iv-msg{font-size:18px}
.iv-sub{display:block;font-size:12.5px;font-weight:800;color:#8a6a60;margin-top:4px}
.iv-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;max-width:420px}
.iv-dy{display:flex;flex-direction:column;align-items:center;gap:3px}
.iv-dy>span{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:900;background:#F3F0E8;color:#C9BFAE}
.iv-dy.on>span{background:#FF8A3D;color:#fff}
.iv-dy.shield>span{background:#E3EEFB}
.iv-dy.broke>span{color:#B5AA98}
.iv-dy.free>span{background:#EEF6EE;color:#5C9A66;font-family:'Fredoka',sans-serif}
.iv-dy.pending>span{background:#fff;border:2.5px dashed var(--ivc,#FF7A1A)}
.iv-dy small{font-size:10.5px;font-weight:900;color:#9a917e}
.iv-dy.td small{color:var(--ivc,#FF7A1A)}
.iv-shd{width:14px;height:16px;background:#3B7DD8;border-radius:3px 3px 8px 8px;display:block}
.iv-meta{display:flex;gap:6px;flex-wrap:wrap}
.iv-meta span{font-size:12px;font-weight:700;color:#5d564a;background:#F6F3EC;border-radius:10px;padding:4px 9px;white-space:nowrap}
.iv-meta b{font-weight:900;color:#2A2A2A}
.iv-cta{display:flex;flex-direction:column;align-items:stretch;gap:8px;min-width:190px}
.iv-go{border:none;border-radius:16px;padding:14px 18px;min-height:52px;background:#1F3A8A;color:#fff;font-family:'Fredoka',sans-serif;font-weight:600;font-size:17px;box-shadow:0 6px 14px rgba(31,58,138,.28);white-space:nowrap;cursor:pointer}
.iv-go.sec{background:#fff;color:#1F3A8A;border:2px solid #1F3A8A;box-shadow:none;font-size:15px;padding:10px 14px;min-height:44px}
.iv-clock{text-align:center;font-size:12px;font-weight:900;color:#6b6453;background:#F6F3EC;border-radius:10px;padding:6px 9px;white-space:nowrap}
.iv-clock.urg{background:#FDECEA;color:#B71C1C}
.iv-today{display:grid;grid-template-columns:minmax(0,1.3fr) repeat(2,minmax(0,1fr));gap:12px}
.iv-today.n2{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)}.iv-today.n1{grid-template-columns:minmax(0,1fr)}
.iv-tile{display:flex;flex-direction:column;gap:6px;text-align:left;background:#fff;border-radius:20px;border:1px solid #ECE7DC;box-shadow:0 1px 2px rgba(40,30,10,.05),0 6px 18px rgba(40,30,10,.07);padding:14px 16px;min-width:0}
.iv-tile>small{font-size:12px;font-weight:700;color:#6B6B6B;line-height:1.35}
.iv-big{font-family:'Fredoka',sans-serif;font-weight:600;font-size:30px;line-height:1.05;color:#2A2A2A}
.iv-big small{font-size:15px;color:#8a7f6a;font-weight:600}
.iv-exr{display:flex;align-items:center;gap:10px}
.iv-exr>div{display:flex;flex-direction:column;min-width:0;gap:1px}
.iv-exr b.st{font-weight:900;font-size:14px}
.iv-exr small{font-size:11.5px;color:#6B6B6B;font-weight:700;line-height:1.35}
.iv-mr{width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.iv-mr b{width:42px;height:42px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-family:'Fredoka',sans-serif;font-weight:600;font-size:15px}
.iv-mr b small{font-size:9px}
.iv-lk{margin-top:auto;font-size:12.5px;font-weight:900;color:#1F3A8A;background:none;border:none;padding:0;text-align:left;cursor:pointer;font-family:inherit}
.iv-tf{display:flex;align-items:center;gap:8px;margin-top:auto}
.iv-btn{border:none;border-radius:12px;padding:9px 14px;font-weight:900;font-size:13px;cursor:pointer;font-family:inherit}
.iv-btn.pur{background:#6C4FB0;color:#fff}.iv-btn.soft{background:#F3F0E8;color:#5d564a}
.iv-x{border:none;background:none;color:#B5AC9A;font-size:15px;cursor:pointer;padding:4px}
.iv-two{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:14px;align-items:stretch;margin-top:18px}
.iv-sec .iv-two{margin-top:0}
.iv-two.eq{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.iv-neu{flex:1;display:flex;flex-direction:column;gap:12px;border-color:#F6D4E4;background:linear-gradient(180deg,#FFF6FA,#fff 55%)}
.iv-nrow{display:flex;gap:16px;align-items:center}
.nv-scene.iv-nsc{width:132px;height:132px;flex-shrink:0}
.iv-bub{position:relative;flex:1;min-width:0;background:#fff;border:1.5px solid #F4D3E3;border-radius:18px;padding:12px 14px}
.iv-bub::before{content:'';position:absolute;left:-9px;top:34px;width:16px;height:16px;background:#fff;border-left:1.5px solid #F4D3E3;border-bottom:1.5px solid #F4D3E3;transform:rotate(45deg)}
.iv-bub .who{font-family:'Fredoka',sans-serif;font-weight:600;font-size:11.5px;color:#E1357F;margin-bottom:3px}
.iv-bub .msg{font-size:14.5px;font-weight:700;line-height:1.5;color:#2A2A2A}
.iv-bub .msg b{color:#E1357F}
.iv-step{margin-top:8px;font-size:12.5px;font-weight:800;color:#0E5A2A;background:#E7F6EC;border-radius:10px;padding:7px 10px}
.iv-stg{display:flex;align-items:center;gap:10px;margin-top:2px}
.iv-sc{font-size:12.5px;font-weight:900;border-radius:12px;padding:5px 10px;background:#F3F0E8;color:#8a7f6a;white-space:nowrap}
.iv-sb{flex:1;position:relative;height:12px;background:#F6E4EC;border-radius:8px}
.iv-sb>span{display:block;height:100%;border-radius:8px}
.iv-sb small{position:absolute;right:0;top:15px;font-size:11px;font-weight:900;color:#E1357F;white-space:nowrap}
.iv-en{font-size:12px;font-weight:800;color:#8a6a78;margin-top:8px}
.iv-pts{display:flex;flex-direction:column;gap:12px}
.iv-lvl{display:flex;align-items:center;gap:14px}
.iv-badge{width:96px;height:96px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.iv-badge>div{width:76px;height:76px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.iv-badge small{font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:.05em}
.iv-badge b{font-family:'Fredoka',sans-serif;font-weight:700;font-size:32px}
.iv-lv{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.iv-xp{font-family:'Fredoka',sans-serif;font-weight:600;font-size:28px;line-height:1.05;white-space:nowrap;color:#2A2A2A}
.iv-xp small{font-size:14px;color:#8a7f6a}
.iv-tier{font-size:13px;font-weight:900}
.iv-lv>small{font-size:12px;font-weight:700;color:#6B6B6B}
.iv-pts .iv-lk{margin-top:auto}
.iv-champ{display:flex;min-width:0}
.iv-champ>.scard{flex:1;display:flex;flex-direction:column;margin:0}
.iv-champ>.scard>div:first-child{flex:1;display:flex;flex-direction:column;justify-content:space-between}
.iv-top{display:flex;flex-direction:column;gap:9px}
.iv-tr{display:flex;align-items:center;gap:10px}
.iv-ps{width:24px;height:24px;border-radius:50%;background:#EFEBE2;color:#8a7f6a;font-weight:900;font-size:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.iv-tr.g .iv-ps{background:#F4B400;color:#fff}
.iv-av{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#5B8DEF,#2E5BC4);color:#fff;font-family:'Fredoka',sans-serif;font-weight:600;font-size:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.iv-tr.me .iv-av{box-shadow:0 0 0 2px #fff,0 0 0 4px #1F3A8A}
.iv-tb{flex:1;min-width:0}
.iv-tb .nm{font-size:13px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#2A3550}
.iv-tb .cr{font-size:10px;font-weight:900;color:#B07D00}
.iv-tbar{height:9px;background:#F1EEE6;border-radius:6px;overflow:hidden;margin-top:4px}
.iv-tbar span{display:block;height:100%;background:#9DB2E8;border-radius:6px}
.iv-tr.g .iv-tbar span{background:linear-gradient(90deg,#FFD75E,#F4B400)}
.iv-tr>b{font-family:'Fredoka',sans-serif;font-weight:600;font-size:16px;white-space:nowrap;color:#2A2A2A}
.iv-tr>b small{font-size:11px;color:#8a7f6a}
.iv-tn{font-size:12px;font-weight:800;color:#8a7f6a;text-align:center;margin-top:auto;padding-top:4px}
.iv-empty{background:#F6F8FD;border-radius:10px;padding:14px;font-size:12.5px;font-weight:700;text-align:center;line-height:1.5;color:#6B6B6B}
.iv-short{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:18px}
.iv-short>button{border:1px solid #E5DFD2;background:#fff;border-radius:14px;padding:9px 14px;font-size:12.5px;font-weight:800;color:#4d473c;cursor:pointer;font-family:inherit;white-space:nowrap}
.iv-expl{margin-top:10px}
@media (max-width:900px){.iv-day{grid-template-columns:auto minmax(0,1fr);grid-template-areas:"ring head" "ring week" "meta meta" "cta cta"}.iv-day.slim{grid-template-columns:minmax(0,1fr);grid-template-areas:"head" "week" "meta" "cta"}.iv-cta{flex-direction:row;align-items:center;min-width:0}.iv-go{flex:1}.iv-two,.iv-two.eq{grid-template-columns:minmax(0,1fr)}}
@media (max-width:600px){.iv-day{grid-template-areas:"ring head" "week week" "meta meta" "cta cta";column-gap:12px;padding:14px}.iv-ring{width:88px;height:88px}.iv-ring .in{width:68px;height:68px}.iv-ring b{font-size:26px}.iv-ring .fl{font-size:14px}.iv-msg{font-size:18px}.iv-week{gap:4px;max-width:none}.iv-dy>span{width:30px;height:30px;font-size:13px}.iv-cta{flex-direction:column;align-items:stretch}.iv-today,.iv-today.n2,.iv-today.n3{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.iv-today.n1,.iv-today.hasx.n2{grid-template-columns:minmax(0,1fr)}.iv-today .ex{grid-column:1/-1}.iv-tile{padding:12px 13px;border-radius:16px}.iv-big{font-size:24px}.iv-nrow{flex-direction:column;align-items:stretch}.iv-nrow .iv-nsc{align-self:center}.iv-bub::before{left:50%;top:-9px;margin-left:-8px;transform:rotate(135deg)}.iv-tb .cl{display:none}}
`;
(function injectIvisCSS() { if (typeof document === 'undefined' || document.getElementById('ivis-css')) return; const st = document.createElement('style'); st.id = 'ivis-css'; st.textContent = IVIS_CSS; document.head.appendChild(st); })();
const IVIS_DOW = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];

/* Los últimos 7 días con la MISMA regla de la racha (streakInfo.days: on · shield · free · broke · pending · off), marcas dibujadas */
function IvWeek({ si }) {
  const days = (si && si.days ? si.days : []).slice(-7);
  if (si && si.today && (!days.length || days[days.length - 1].d !== si.today)) days.push({ d: si.today, st: si.isSunday ? 'free' : 'pending', dow: new Date(si.today + 'T12:00:00Z').getUTCDay() });
  const cells = Array.from({ length: Math.max(0, 7 - days.length) }).map(() => null).concat(days.slice(-7));
  return (
    <div className="iv-week">
      {cells.map((x, i) => {
        const st = x ? x.st : 'off';
        const mk = st === 'on' ? '✓' : st === 'broke' ? '✕' : st === 'free' ? 'z' : '';
        return <div key={i} className={'iv-dy ' + st + (i === cells.length - 1 ? ' td' : '')}><span>{st === 'shield' ? <i className="iv-shd"></i> : mk}</span><small>{i === cells.length - 1 ? 'Hoy' : x ? IVIS_DOW[x.dow] : ''}</small></div>;
      })}
    </div>
  );
}

/* «Tu día» (RACHA-TIEMPO-V1 + saludo + Tu constancia): mismos datos y misma lógica que StreakNowCard (los 8 s en verde al cumplir).
 * Sin racha que cuidar (cumplida, domingo libre o sin datos de la nube) queda como franja chica con el saludo. */
function IvDayCard({ student, level, group, todayMin, target, onGo }) {
  const D = window.JUCUM_DATA;
  const [, setTk] = React.useState(0);
  const [doneAt, setDoneAt] = React.useState(null);
  const pendSeen = React.useRef(false);
  const si = student && student.streakInfo;
  const goal = (si && si.goal) || target || 15;
  const done = Math.max(todayMin || 0, (si && si.todayMin) || 0);
  const met = !!si && (!!si.todayCounts || done >= goal);
  React.useEffect(() => { const iv = setInterval(() => setTk(t => t + 1), 30000); return () => clearInterval(iv); }, []);
  React.useEffect(() => {
    if (!si) return;
    if (!met) { pendSeen.current = true; return; }
    if (pendSeen.current && !doneAt) { setDoneAt(Date.now()); const to = setTimeout(() => setTk(t => t + 1), 8200); return () => clearTimeout(to); }
  }, [met, !!si]);
  const stLoad = student.streak == null && !!window.JUCUM_STREAK;   // RACHA-REAL-V1: nunca un 0 falso
  const n = si ? (si.streak || 0) : (student.streak || 0);
  const dTxt = (k) => k + ' ' + (k === 1 ? 'día' : 'días');
  const best = D && D.getBestStreak ? D.getBestStreak(student) : 0;
  const p = new Date(Date.now() - 5 * 3600e3);
  const secLeft = Math.max(0, 86400 - (p.getUTCHours() * 3600 + p.getUTCMinutes() * 60 + p.getUTCSeconds()));
  const hL = Math.floor(secLeft / 3600), mL = Math.floor((secLeft % 3600) / 60);
  const left = Math.max(1, Math.ceil(goal - done));
  const pct = Math.min(100, Math.round(done / Math.max(1, goal) * 100));
  const late = p.getUTCHours() >= 19, urgent = secLeft < 3600;
  const celebrate = met && !!doneAt && Date.now() - doneAt < 8000;
  const ring = !!si && ((!met && !si.isSunday) || celebrate);
  const hot = !met && (late || urgent);
  const c = met ? '#2EA84B' : hot ? '#E11930' : '#FF7A1A';
  const look = met ? ['#EFF8F1', '#CBE8D2'] : hot ? ['#FFF1EF', '#F5C9C2'] : ['#FFF6EC', '#F6DDBF'];
  const cardStyle = { '--ivc': c, background: 'linear-gradient(180deg,' + look[0] + ',#fff 75%)', borderColor: look[1] };
  const first = (student.fullName || '').split(' ')[0];
  const head = (msg, sub) => (
    <div className="iv-head">
      <div className="iv-hi">{'¡Hola, ' + first + '! 👋'} <span>{level.emoji} {group.name}</span></div>
      <div className="iv-msg">{msg}</div>
      {sub && <small className="iv-sub">{sub}</small>}
    </div>
  );
  const meta = (
    <div className="iv-meta">
      {best > 0 && !stLoad && <span>🏆 Récord <b>{dTxt(best)}</b></span>}
      {si && <span>🛡 Escudo <b>{si.shieldLeft ? 'disponible' : 'usado'}</b></span>}
      {si && <span>🎯 Meta <b>{goal} min</b> al día</span>}
    </div>
  );
  if (!ring) {
    const msg = !si ? (stLoad ? 'Cargando tu racha… 🔥' : n > 0 ? <>Racha de <b>{dTxt(n)}</b> 🔥 ¡No la rompas hoy!</> : 'Hoy es buen día para retomar la práctica 🌱')
      : met ? <>✅ Hoy ya cuenta · racha de <b>{dTxt(n)}</b> 🔥</>
      : <>😴 Hoy es domingo libre{n > 0 ? <> · tu racha de <b>{dTxt(n)}</b> está a salvo</> : ''}</>;
    return (
      <div className="iv-card iv-day slim" data-tut="meta" style={cardStyle}>
        {head(msg)}
        {si && <IvWeek si={si} />}
        {meta}
        <div className="iv-cta"><button type="button" data-tut="practica" className={'iv-go' + (met ? ' sec' : '')} onClick={onGo}>{met ? '▶ Seguir practicando' : '▶ Empieza a practicar'}</button></div>
      </div>
    );
  }
  const msg = celebrate ? <>¡Listo! Hoy ya cuenta para tu racha 🔥</>
    : n > 0 && late && !si.shieldLeft ? <>¡Tu racha de <b>{dTxt(n)}</b> se apaga hoy! Te faltan <b>{left} min</b></>
    : n > 0 ? <>{urgent ? <>¡Quedan <b>{mL} min</b>! </> : ''}Te faltan <b>{left} min</b> para tu racha de <b>{dTxt(n)}</b></>
    : <>{urgent ? <>¡Quedan <b>{mL} min</b>! </> : ''}Empieza tu racha hoy: te faltan <b>{left} min</b></>;
  const sub = !celebrate && hot && n > 0 && si.shieldLeft ? 'Si hoy no llegas, tu escudo 🛡 de la semana cubre el día.' : null;
  return (
    <div className={'iv-card iv-day' + (urgent && !met ? ' stk-now urgent' : '')} data-tut="meta" style={cardStyle}>
      <div className="iv-ring" style={{ background: 'conic-gradient(' + c + ' ' + ((celebrate ? 100 : pct) * 3.6) + 'deg, #F1ECE2 0)' }}>
        <div className="in"><span className="fl">{celebrate ? '✅' : '🔥'}</span><b>{celebrate ? goal : left}</b><small>{celebrate ? 'de ' + goal + ' min' : 'min faltan'}</small></div>
      </div>
      {head(msg, sub)}
      <IvWeek si={si} />
      {meta}
      <div className="iv-cta">
        {celebrate ? <button type="button" data-tut="practica" className="iv-go sec" onClick={onGo}>▶ Seguir practicando</button>
          : <><button type="button" data-tut="practica" className="iv-go" onClick={onGo}>▶ Practicar {left} min</button>
            <span className={'iv-clock' + (hot ? ' urg' : '')}>⏳ El día termina en {hL > 0 ? hL + ' h ' : ''}{mL} min</span></>}
      </div>
    </div>
  );
}

/* Examen anunciado: MISMO cálculo que ExamCountdownCard (fecha en hora Perú, ≤ 30 días, apto del módulo de ESTE examen) */
function ivExamInfo(student) {
  const D = window.JUCUM_DATA, X = window.JUCUM_EXAMS, F1 = window.JUCUM_EXAMFLOW;
  if (!X || !X.getAnnouncement) return null;
  const mods = D.MODULE_CATALOG[student.level] || [];
  const solos = (F1 && F1.standaloneExams ? F1.standaloneExams(student.level) : []).map(e => ({ id: 'exam:' + e.id, name: e.title, emoji: '🎓', activities: [] }));
  const today = peruDayKey();
  let best = null;
  mods.concat(solos).forEach(m => {
    const a = (F1 && F1.getAnn && F1.getAnn(student.group, m.id)) || X.getAnnouncement(student.group, m.id);
    if (a && a.date && a.date >= today && (!best || a.date < best.date)) best = { ...a, mod: m };
  });
  if (!best) return null;
  const days = Math.round((Date.parse(best.date + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 86400000);
  if (days > 30) return null;
  /* 🎯 INICIO-APTO-V1: el mismo apto que Mi práctica = el del módulo de ESTE examen (infoForModule) */
  let exInfo = null;
  try { exInfo = F1 && F1.infoForModule ? F1.infoForModule(student, best.mod) : null; } catch (e) {}
  const r = (exInfo && exInfo.r) || D.getStudentReadiness(student);
  const habil = !!(exInfo && exInfo.canTake && !r.apt);
  const m = D.getStudentMastery(student);
  const fecha = new Date(best.date + 'T12:00:00Z').toLocaleDateString('es-PE', { weekday:'long', day:'numeric', month:'long' });
  const hora = best.from && F1 && F1.fmtHora ? F1.fmtHora(best.from) : '';
  const pend = r.total != null ? Math.max(0, (r.total || 0) - (r.done || 0)) : Math.max(0, (m.total || 0) - (m.done || 0));
  const compsW = (D.COMPETENCIES || []).map(c => ({ c, v: r.competencies?.[c.key] })).filter(x => typeof x.v === 'number').sort((a, b) => a.v - b.v);
  const tip = pend > 0 ? <>Completa tus <b>{pend} actividad{pend === 1 ? '' : 'es'} pendiente{pend === 1 ? '' : 's'}</b> del módulo.</>
    : (compsW.length && compsW[0].v < 75) ? <>Refuerza <b>{compsW[0].c.icon} {compsW[0].c.label}</b> (vas en {compsW[0].v}%).</>
    : (m.active7 || 0) < 5 ? <>Practica un poco <b>cada día</b> ({m.active7 || 0}/7 esta semana).</>
    : <>¡Vas muy bien! Mantén tu ritmo diario.</>;
  const color = (r.apt || habil) ? '#2EA84B' : r.overall >= 50 ? '#F9A825' : '#E53935';
  const status = habil ? '✅ Habilitada por tu teacher' : r.apt ? '✓ Apto' : r.blocker === 'coverage' ? '📚 Te falta terminar el módulo' : 'Falta ' + Math.max(0, (r.threshold || 75) - r.overall) + '%';
  return { best, days, fecha, hora, r, color, status, tip };
}

/* «Para hoy»: examen · vocabulario del día (misma lógica y misma clave de «ocultar por hoy» que VocabReminder) · semana nueva */
function IvTodayTiles({ student, settings, onGo, onVocab }) {
  const D = window.JUCUM_DATA;
  const [, force] = React.useReducer(x => x + 1, 0);
  const today = peruDayKey();
  const vKey = `jucum_vocab_dismiss_${student.id}_${today}`;
  const [vHidden, setVHidden] = React.useState(() => { try { return localStorage.getItem(vKey) === '1'; } catch { return false; } });
  const ex = ivExamInfo(student);
  const mods = D.MODULE_CATALOG[student.level] || [];
  const activeIds = D.getStudentModuleIds ? D.getStudentModuleIds(student) : ((settings && (settings.activeModuleIds || (settings.activeModuleId ? [settings.activeModuleId] : []))) || []);   // MOD-ACCESO-V1
  const mod = mods.find(m => activeIds.includes(m.id)) || ((D.isCyclicLevel && D.isCyclicLevel(student.level)) ? null : mods[0]);
  const vocab = mod && (mod.activities || []).find(a => a.type === 'quizlet');
  const showVocab = !vHidden && !!(mod && vocab);
  const newWeek = D.isNewWeekFor ? D.isNewWeekFor(student.id) : false;
  const tiles = [];
  if (ex) tiles.push(
    <div key="ex" className="iv-tile ex">
      <span className="iv-lab"><i style={{background:'#FDECEA'}}>🎓</i>Tu examen</span>
      <div className="iv-big">{ex.days === 0 ? 'HOY' : ex.days === 1 ? 'Mañana' : ex.days + ' días'}{ex.days <= 1 && ex.hora ? <small> {ex.hora}</small> : null}</div>
      {ex.days > 1 && <small>{ex.fecha}{ex.hora ? ' · ' + ex.hora : ''}</small>}
      <div className="iv-exr">
        <span className="iv-mr" style={{background:'conic-gradient(' + ex.color + ' ' + (Math.min(100, ex.r.overall) * 3.6) + 'deg, #EEE9E0 0)'}}><b style={{color:ex.color}}>{ex.r.overall}<small>%</small></b></span>
        <div><b className="st" style={{color:ex.color}}>{ex.status}</b><small>{ex.best.mod.name}</small><small>🧠 {ex.tip}</small></div>
      </div>
      <button type="button" className="iv-lk" onClick={onGo}>Ver mi preparación ›</button>
    </div>);
  if (showVocab) tiles.push(
    <div key="vo" className="iv-tile">
      <span className="iv-lab"><i style={{background:'#F1EAFB'}}>🗂️</i>Vocabulario del día</span>
      <div className="iv-big">5 <small>min</small></div>
      <small>Repásalo 2–3 veces al día. Corto y frecuente = se queda.</small>
      <div className="iv-tf"><button type="button" className="iv-btn pur" onClick={() => onVocab(vocab, mod)}>Repasar</button>
        <button type="button" className="iv-x" title="Ocultar por hoy" aria-label="Ocultar por hoy" onClick={() => { try { localStorage.setItem(vKey, '1'); } catch {} setVHidden(true); }}>✕</button></div>
    </div>);
  if (newWeek) tiles.push(
    <div key="nw" className="iv-tile">
      <span className="iv-lab"><i style={{background:'#FFF2D1'}}>🎉</i>Nueva semana</span>
      <div className="iv-big">XP <small>extra</small></div>
      <small>Vuelve a practicar tus materiales: cada uno da XP otra vez, una vez esta semana.</small>
      <div className="iv-tf"><button type="button" className="iv-btn soft" onClick={() => { if (D.markWeekSeen) D.markWeekSeen(student.id); force(); }}>¡Entendido!</button></div>
    </div>);
  if (!tiles.length) return null;
  return (
    <div className="iv-sec">
      <div className="iv-h">Para hoy</div>
      <div className={'iv-today n' + tiles.length + (ex ? ' hasx' : '')}>{tiles}</div>
    </div>
  );
}

/* Neuro con su mensaje grande (mismo estado y mismo diálogo que MascotCard; sin la lista «¿Cómo ayudo a Neuro?», que repetía la racha) */
function IvNeuroCard({ student }) {
  const M = window.JUCUM_MASCOT;
  if (!M || typeof neuroSceneHTML !== 'function') return <MascotCard student={student} />;
  const s = M.getMascotState(student);
  const dlg = React.useMemo(() => M.getNeuroDialogue(student, s), [student.id, s.stage, s.w, s.todayMin]);
  const [showLetter, setShowLetter] = React.useState(false);
  const ST = M.STAGES || [], b = s.bounds || [];
  const lo = s.stage > 0 ? (b[s.stage - 1] || 0) : 0, hi = s.stage < 6 ? (b[s.stage] || 100) : 100;
  const inSt = s.stage >= 6 ? 100 : Math.max(4, Math.min(100, Math.round((s.w - lo) / Math.max(1, hi - lo) * 100)));
  const cur = ST[s.stage] ? ST[s.stage].label : s.label;
  const nxt = s.next && s.next.nextLabel ? s.next.nextLabel : (ST[s.stage + 1] ? ST[s.stage + 1].label : null);
  const gap = s.next && s.next.peak ? '¡en la cima!' : s.next && s.next.pts ? 'faltan ' + s.next.pts + ' pts' : '';
  return (
    <div className="iv-card iv-neu">
      <span className="iv-lab"><i style={{background:'#FFE3EF'}}>🧠</i>Neuro, tu mascota de estudio</span>
      <div className="iv-nrow">
        <div className={'nv-scene iv-nsc' + (s.stage === 0 ? ' clickable' : '')} onClick={s.stage === 0 ? () => setShowLetter(true) : undefined} dangerouslySetInnerHTML={{__html: neuroSceneHTML(s.stage, s.mood, s.color)}} />
        <div className="iv-bub">
          <div className="who">{dlg.who}</div>
          <div className="msg" dangerouslySetInnerHTML={{__html: dlg.msg}} />
          {dlg.step && <div className="iv-step">👉 {dlg.step}</div>}
        </div>
      </div>
      <div className="iv-stg">
        <span className="iv-sc" style={{background:s.color, color:'#fff'}}>{cur}</span>
        <div className="iv-sb"><span style={{width:inSt + '%', background:s.color}}></span>{gap && <small>{gap}</small>}</div>
        {nxt && s.stage < 6 && <span className="iv-sc">{nxt}</span>}
      </div>
      <div className="iv-en">⚡ Energía de Neuro: <b>{s.w}%</b></div>
      {showLetter && typeof NeuroLetter === 'function' && <NeuroLetter onClose={() => setShowLetter(false)} />}
    </div>
  );
}

/* Tus puntos: insignia del nivel que se llena hacia el siguiente (mismos números que PointsStrip) */
function IvPointsCard({ xp, xpInfo, onProfile }) {
  const col = xpInfo.tier.color, pct = Math.min(100, Math.round((xpInfo.currentXP || 0) / Math.max(1, xpInfo.nextNeeded || 1) * 100));
  return (
    <div className="iv-card iv-pts">
      <span className="iv-lab"><i style={{background:xpInfo.tier.bg}}>{xpInfo.tier.emoji}</i>Tus puntos</span>
      <div className="iv-lvl">
        <div className="iv-badge" style={{background:'conic-gradient(' + col + ' ' + (pct * 3.6) + 'deg, #F1ECE2 0)'}}><div style={{background:xpInfo.tier.bg}}><small style={{color:col}}>nivel</small><b style={{color:col}}>{xpInfo.level}</b></div></div>
        <div className="iv-lv">
          <div className="iv-xp">{(xp || 0).toLocaleString()} <small>XP</small></div>
          <div className="iv-tier" style={{color:col}}>{xpInfo.tier.name}</div>
          <small>{xpInfo.currentXP} / {xpInfo.nextNeeded} XP para el nivel {xpInfo.level + 1}</small>
        </div>
      </div>
      <button type="button" className="iv-lk" onClick={onProfile}>🏅 Medallas y liga semanal ›</button>
    </div>
  );
}

/* Top 5 del grupo con barras (mismo ranking y misma regla que GroupTopSimple) */
function IvGroupTop({ student }) {
  const { getWeeklyRanking } = window.JUCUM_DATA;
  const ranking = getWeeklyRanking(student.group) || [];
  const me = ranking.find(r => r.student.id === student.id);
  const ranked = me && me.xp > 0;
  const top = ranking.slice(0, 5), mx = Math.max(1, ...top.map(r => r.xp || 0));
  const nm = (r) => r.student.id === student.id ? 'Tú' : r.student.fullName.split(' ')[0] + ' ' + ((r.student.fullName.split(' ')[1] || '')[0] || '') + '.';
  return (
    <div className="iv-card iv-top">
      <span className="iv-lab"><i style={{background:'#FFF4D6'}}>🏅</i>Top del grupo · esta semana</span>
      {!ranked ? <div className="iv-empty">🏁 Aún no estás en el ranking. Completa tu primera práctica para <b>entrar y competir</b>.</div> : <>
        {top.map((r, i) => (
          <div key={r.student.id} className={'iv-tr' + (i < 3 ? ' g' : '') + (r.student.id === student.id ? ' me' : '')}>
            <span className="iv-ps">{i + 1}</span><span className="iv-av">{lgIni(r.student)}</span>
            <div className="iv-tb"><div className="nm">{nm(r)}{i < 3 && <span className="cr"> 👑<span className="cl"> próx. campeón</span></span>}</div><div className="iv-tbar"><span style={{width:Math.max(6, Math.round((r.xp || 0) / mx * 100)) + '%'}}></span></div></div>
            <b>{(r.xp || 0).toLocaleString()}<small> XP</small></b>
          </div>
        ))}
        <div className="iv-tn">✨ Los 3 primeros serán los próximos campeones si siguen así</div>
      </>}
    </div>
  );
}

/* Ayudas juntas en una línea: «¿Cómo gano XP y subo al Top?» (la ventana de siempre) y «¿Cómo funciona mi avance?» */
function IvShortcuts({ student }) {
  const [how, setHow] = React.useState(false);
  const [exp, setExp] = React.useState(false);
  return (
    <div>
      <div className="iv-short">
        <button type="button" onClick={() => setHow(true)}>❓ ¿Cómo gano XP y subo al Top?</button>
        <button type="button" onClick={() => setExp(e => !e)}>❔ ¿Cómo funciona mi avance?</button>
      </div>
      {exp && <div className="iv-expl"><ExplainerBody /></div>}
      {how && <HowToTopModal student={student} onClose={() => setHow(false)} />}
    </div>
  );
}

function DailyRing({ done, target, levelColor, dark }) {
  const pct = Math.min(100, Math.round((done/target)*100));
  const deg = (pct/100) * 360;
  const ringStyle = { background: `conic-gradient(${levelColor} 0deg, ${levelColor} ${deg}deg, #EEE ${deg}deg 360deg)` };
  return (
    <div className="ring-wrap">
      <div className="ring-outer" style={ringStyle}>
        <div className="ring-inner">
          <div className="ring-num">{done}<span>min</span></div>
          <div className="ring-meta">de {target}</div>
          <div className="ring-pct" style={{color:dark}}>{pct}%</div>
        </div>
      </div>
    </div>
  );
}

function ModuleProgress({ mod, progress, pct, doneCount, studentId, freeUnlock, unlockMode, unlockedActivities }) {
  /* 🎁 PREA1-PLAN7-V1: temas que el plan nuevo agregó a un módulo que el alumno ya cerró = premio desbloqueado */
  const stuPM = window.JUCUM_DATA.STUDENTS.find(s => s.id === studentId);
  const regalo = (window.prea1Desbloqueados && stuPM) ? window.prea1Desbloqueados(stuPM, mod, progress.completed) : new Set();
  const temasRegalo = [...new Set((mod.activities || []).filter(a => regalo.has(a.id)).map(a => a.group))];
  const temasRegaloHechos = temasRegalo.filter(g => (mod.activities || []).filter(a => a.group === g).every(a => { const e = progress.completed[`${mod.id}:${a.id}`]; return e && (a.type === 'summary' || window.JUCUM_DATA.entryPassed(e, stuPM.level, stuPM.group)); }));
  const nTotal = modCountActs(mod, progress.completed, stuPM).length;
  return (
    <>
      <div className="cur-module">
        <div className="cm-ico">{mod.emoji}</div>
        <div className="cm-body">
          <div className="cm-name">{mod.name}</div>
          <div className="cm-sub">{doneCount} de {nTotal /* PREEXAMEN-NO-CUENTA-V1 · PREA1-PLAN7-V1 */} actividades · {pct}%</div>
          <div className="cm-progress">
            <div className="cm-bar"><div className="cm-fill" style={{width:pct+'%'}}></div></div>
            <div className="cm-pct">{pct}%</div>
          </div>
        </div>
      </div>
      {temasRegalo.length > 0 && (
        <div className="regalo-banner">
          <div className="rg-ico">{temasRegaloHechos.length === temasRegalo.length ? '🏆' : '🎁'}</div>
          <div className="rg-body">
            <b>{temasRegaloHechos.length === temasRegalo.length
              ? (temasRegalo.length === 1 ? '¡Completaste tu tema desbloqueado!' : '¡Completaste tus temas desbloqueados!')
              : (temasRegalo.length === 1 ? '¡Desbloqueaste un tema nuevo!' : `¡Desbloqueaste ${temasRegalo.length} temas nuevos!`)}</b>
            <p>Ya terminaste este módulo. Por avanzar, ganaste {temasRegalo.length === 1 ? 'un tema que se sumó' : 'temas que se sumaron'} al curso: {temasRegalo.map(g => String(g).replace(/^(T\d+|★)\s*·?\s*/, '')).join(' · ')}. Te {temasRegalo.length === 1 ? 'ayudará' : 'ayudarán'} con lo que viene. No {temasRegalo.length === 1 ? 'es pendiente' : 'son pendientes'}: {temasRegalo.length === 1 ? 'tómalo' : 'tómalos'} cuando quieras y suma XP.</p>
          </div>
        </div>
      )}
      {/* 🎓 El examen vive EN el módulo: aviso con cuenta regresiva, Apto/candado y nota */}
      {window.ModuleExamBanner && <ModuleExamBanner mod={mod} studentId={studentId} />}
      <div className="activity-list">
        <div className="al-head">
          <span>Actividades del módulo</span>
          <span className="al-meta">{doneCount}/{nTotal}</span>
        </div>
        <div className="al-items">
          {(() => {
            // status per activity: sequential unlock always applies; 'free' opens all,
            // 'custom' additionally opens the teacher-enabled checklist
            const enabledSet = new Set(unlockedActivities || []);
            const D = window.JUCUM_DATA;
            const stu = D.STUDENTS.find(s => s.id === studentId);
            const lvl = stu ? stu.level : 'pre-a1';
            const grp = stu ? stu.group : null;
            // 🧭 Pre-examen: solo se muestra si la profesora lo abrió para el grupo (o si ya lo hizo)
            const FX = window.JUCUM_EXAMFLOW;
            const visActs = mod.activities.filter(a => {
              if (!FX || !FX.isPreexamActivity || !FX.isPreexamActivity(a)) return true;
              return false; /* SIN-PREEXAMEN-V1: el pre-examen ya no se muestra */
            });
            const items = visActs.map((a, i) => {
              const done = progress.completed[`${mod.id}:${a.id}`];
              // Resúmenes/Quizlet = baja exigencia: hechos cuentan como ✓ (no se exige umbral)
              const lowStakes = a.type === 'summary' || a.type === 'quizlet';
              const passed = done ? (D.entryPassed(done, lvl, grp) || lowStakes) : false;
              const prevDone = i === 0 || progress.completed[`${mod.id}:${visActs[i-1].id}`];
              const teacherOpen = freeUnlock || unlockMode === 'free' ||
                (unlockMode === 'custom' && enabledSet.has(`${mod.id}:${a.id}`));
              const alwaysOpen = a.open === true; // marcado en el catálogo ("open": true)
              // 🔒 CANDADO-NOTA-V1: la anterior debe estar APROBADA (no solo hecha)
              const lk = stu ? D.getActivityLock(stu, mod, a, progress) : { locked: false };
              const locked = !done && lk.locked && (lk.sum && lk.prev === lk.sum ? !freeUnlock : (!teacherOpen && !alwaysOpen));
              // PASO 5 · ★ estructura latente: aprobó la previa pero el Transform madura con reposo
              /* 🌳 BOSQUE-V1 (16-dic-2026): el candado de 7 días se quitó; el Transform se abre normal y su árbol
               * florece con el riego en 🌳 Mi bosque (bosque.js). */
              const lg = { latent: false, ready: true };
              const latentLocked = false;
              const B = window.JUCUM_BOSQUE;
              const bosque = (done && stu && B && B.pendiente(stu, mod, a, progress.completed)) ? B.estadoTema(stu, mod, B.temaDeAct(mod, a), progress.completed, (window.__JEC_DAYACT || {})[stu.id]) : null;
              // PASO 2 · hecho pero bajo el umbral → "a mejorar" (redo), no cuenta como ✓
              const status = done ? (passed ? 'done' : 'redo') : latentLocked ? 'latent' : locked ? 'locked' : 'open';
              return { a, i, done, passed, status, latent: latentLocked ? lg : null, lockMsg: locked ? lk.msg : null, bosque };
            });
            // group consecutive items that share a.group into expandable topics
            const segments = [];
            items.forEach(it => {
              const g = it.a.group || null;
              const last = segments[segments.length - 1];
              if (last && last.group === g) last.items.push(it);
              else segments.push({ group: g, items: [it] });
            });
            let topicNum = 0;
            return segments.map((seg, si) => {
              if (!seg.group) return seg.items.map(it => (window.JUCUM_EXAMFLOW && window.JUCUM_EXAMFLOW.isPreexamActivity(it.a))
                ? <PreexamChecklistRow key={it.a.id} it={it} mod={mod} studentId={studentId} />
                : <ChecklistRow key={it.a.id} it={it} mod={mod} studentId={studentId} />);
              if (seg.items.every(it => regalo.has(it.a.id))) return <TopicGroup key={'g'+si} num={0} regalo name={seg.group} items={seg.items} mod={mod} studentId={studentId} />;   // PREA1-PLAN7-V1
              topicNum++;
              return <TopicGroup key={'g'+si} num={topicNum} name={seg.group} items={seg.items} mod={mod} studentId={studentId} />;
            });
          })()}
          {/* 🎓 Fila del examen del módulo (candado → hoy → nota) */}
          {window.ExamChecklistRow && <ExamChecklistRow mod={mod} studentId={studentId} />}
        </div>
      </div>
    </>
  );
}

/* Juegos de Quizlet de una actividad quizlet, leídos del catálogo.
 * Links opcionales: quizVocabulario · quizVocabulario2 · quizTraducir · quizOrdenar.
 * Solo se muestran los que tengan link. Si hay 2 vocabularios → 4 opciones. */
function quizletGames(a) {
  const defs = [
    { key:'vocabulario',  ico:'📚', label:'Vocabulario',           sub:'Tarjetas · aprende las palabras', url:a.quizVocabulario },
    { key:'vocabulario2', ico:'📒', label:'Vocabulario · Parte 2', sub:'Tarjetas · segunda mitad',        url:a.quizVocabulario2 },
    { key:'traducir',     ico:'🔁', label:'Traducir',              sub:'EN ↔ ES · empareja',              url:a.quizTraducir },
    { key:'ordenar',      ico:'🔢', label:'Ordenar',               sub:'Arma la oración',                 url:a.quizOrdenar },
  ];
  // Compatibilidad: si solo existe a.url (un único link), trátalo como Vocabulario.
  if (!defs.some(g => g.url) && a.url) defs[0].url = a.url;
  const games = defs.filter(g => g.url);
  // Con 2 vocabularios, renombra el primero a "Parte 1".
  if (games.some(g => g.key === 'vocabulario2')) {
    const g1 = games.find(g => g.key === 'vocabulario');
    if (g1) { g1.label = 'Vocabulario · Parte 1'; g1.sub = 'Tarjetas · primera mitad'; }
  }
  return games;
}

/* Bloque Quizlet del alumno · se toca y abre un panel con los juegos disponibles.
 * Abrir cualquier juego cuenta como participación ✓ (baja exigencia, no califica). */
function QuizletRow({ it, mod, studentId }) {
  const { a, i, done, status } = it;
  const [open, setOpen] = React.useState(false);
  const games = quizletGames(a);

  if (status === 'locked') {
    return (
      <div className="al-item locked" style={{cursor:'default'}}>
        <span className="al-num">🔒</span>
        <span className="al-ico">🃏</span>
        <span className="al-name">{a.name}</span>
      </div>
    );
  }
  if (games.length === 0) {
    return (
      <div className="al-item open" style={{opacity:.65, cursor:'default'}} title="Aún no se han cargado los links de Quizlet. Pronto los activaremos.">
        <span className="al-num">{i+1}</span>
        <span className="al-ico">🃏</span>
        <span className="al-name">{a.name}</span>
        <span className="al-score" style={{background:'#EEEAE0', color:'#8A7F6A'}}>📚 En preparación</span>
      </div>
    );
  }
  const openGame = (g) => {
    try { window.JUCUM_DATA.markActivityComplete(studentId, mod.id, a.id, null, 0, { quizlet: g.key }); } catch (e) {}
    window.open(g.url, '_blank', 'noopener');
    setOpen(false);
  };
  return (
    <>
      <div className={`al-item ${status==='done'?'done':'open'}`} onClick={() => setOpen(o => !o)} style={{cursor:'pointer'}}>
        <span className="al-num">{status==='done' ? '✓' : '🃏'}</span>
        <span className="al-ico">🃏</span>
        <span className="al-name">{a.name}<span style={{display:'block', fontSize:10.5, color:'var(--ld)', fontWeight:800, marginTop:1}}>Toca para elegir el juego</span></span>
        <span className="al-score" style={{background:'var(--ll)', color:'var(--lbt)', border:'1.5px solid var(--lm)'}}>{games.length} juego{games.length>1?'s':''}</span>
        <span className="al-arr">{open ? '▾' : '→'}</span>
      </div>
      {open && (
        <div style={{background:'#fff', border:'1.5px solid var(--lm)', borderRadius:14, boxShadow:'var(--shadow-sm)', overflow:'hidden', margin:'2px 0 4px'}}>
          <div style={{background:'var(--lg)', color:'#fff', padding:'10px 14px', display:'flex', alignItems:'center', gap:9}}>
            <span style={{fontSize:18}}>🃏</span>
            <div><div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:14}}>Quizlet · elige el juego</div><div style={{fontSize:11, opacity:.92, fontWeight:700}}>{a.name.replace(/^Quizlet\s*·?\s*/i,'') || 'Vocabulario'}</div></div>
          </div>
          <div style={{padding:11, display:'flex', flexDirection:'column', gap:8}}>
            {games.map(g => (
              <button key={g.key} type="button" onClick={() => openGame(g)}
                style={{display:'flex', alignItems:'center', gap:12, textAlign:'left', cursor:'pointer', border:'1.5px solid var(--lm)', background:'var(--ll)', borderRadius:10, padding:'11px 13px', font:'inherit', width:'100%'}}>
                <span style={{fontSize:21}}>{g.ico}</span>
                <span style={{flex:1, fontWeight:800, fontSize:13.5, color:'var(--ld)'}}>{g.label}<span style={{display:'block', fontSize:11, color:'var(--text-soft)', fontWeight:700, marginTop:1}}>{g.sub}</span></span>
                <span style={{color:'var(--lp)', fontWeight:900, fontSize:15}}>▸</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function ChecklistRow({ it, mod, studentId }) {
  const { a, i, done, passed, status } = it;
  // Quizlet: en vez de un link directo, abre un panel con sus juegos.
  if (a.type === 'quizlet') return <QuizletRow it={it} mod={mod} studentId={studentId} />;
  const href = status !== 'locked' ? linkFor(a, mod, studentId) : null;
  // Abierto pero sin material configurado todavía → "en preparación" (no es clic).
  if (status !== 'locked' && !done && !href) {
    return (
      <div className="al-item open" style={{opacity:.65, cursor:'default'}} title="Este material aún no está disponible. Pronto lo activaremos.">
        <span className="al-num">{i+1}</span>
        <span className="al-ico">{typeIcon(a.type)}</span>
        <span className="al-name">{a.name}</span>
        <span className="al-score" style={{background:'#EEEAE0', color:'#8A7F6A'}}>📚 En preparación</span>
      </div>
    );
  }
  // PASO 2 · "a mejorar" — hecho bajo el umbral: no marca ✓, invita a repetir.
  if (status === 'redo') {
    const pct = typeof done.score === 'number' ? Math.max(0, Math.min(100, Math.round(done.score))) : null;
    return (
      <a href={href || undefined} className="al-item open"
         style={{background:'#FFF7E8', borderColor:'#F0C66B'}}
         title="Tu nota quedó bajo el umbral de aprobación. Repítela para aprobar y ganar tus puntos.">
        <span className="al-num" style={{background:'#F9A825', color:'#fff', borderColor:'#c98a00'}}>!</span>
        <span className="al-ico">{typeIcon(a.type)}</span>
        <span className="al-name">{a.name}</span>
        <PhaseTags a={a} />
        {pct != null && <span className="al-score" style={{background:'#FDEBEA', color:'#C0392B'}}>{pct}%</span>}
        <span style={{fontSize:11, fontWeight:800, color:'#fff', background:'#F9A825', padding:'3px 10px', borderRadius:13, whiteSpace:'nowrap'}}>🔁 Repetir</span>
      </a>
    );
  }
  // PASO 5 · ★ estructura latente — aprobó la previa, pero esta práctica madura con reposo
  if (status === 'latent') {
    const li = it.latent || {};
    return (
      <div className="al-item" style={{cursor:'default', background:'#F1FBF4', borderColor:'#BFE6CB'}}
           title={`Estructura que se asienta mejor con reposo. Se activará ${li.availableOn ? 'el ' + li.availableOn : 'pronto'}.`}>
        <span className="al-num" style={{background:'#E3F4E8', color:'#2E7D32', borderColor:'#A5D6A7'}}>🌱</span>
        <span className="al-ico">{typeIcon(a.type)}</span>
        <span className="al-name">{a.name}</span>
        <PhaseTags a={a} />
        <span className="al-score" style={{background:'#E3F4E8', color:'#2E7D32', whiteSpace:'nowrap'}}>🌱 {li.daysLeft != null ? `en ${li.daysLeft} día${li.daysLeft===1?'':'s'}` : 'madurando'}</span>
      </div>
    );
  }
  return (
    <a href={status!=='locked' ? (href || undefined) : undefined}
       className={`al-item ${status}`} title={it.lockMsg || undefined}>
      <span className="al-num">{status==='done' ? '✓' : status==='locked' ? '🔒' : i+1}</span>
      <span className="al-ico">{typeIcon(a.type)}</span>
      <span className="al-name">{a.name}{status==='locked' && it.lockMsg ? <span style={{display:'block', fontSize:11.5, fontWeight:700, color:'#8A7F6A', marginTop:1}}>🔒 {it.lockMsg}</span> : null}</span>
      <PhaseTags a={a} />
      {done && <span className="al-score">{done.score}{typeof done.score === 'number' && done.score <= 10 ? '' : '%'}</span>}
      {it.bosque && <span className="al-score" title="Tu planta está en Mi bosque: riégala 3 días para que florezca y cuente en tu avance" style={{background: it.bosque.listo ? '#DCEEFF' : '#FFF6D6', color: it.bosque.listo ? '#1E4E74' : '#7A5200', whiteSpace:'nowrap'}}>{it.bosque.listo ? '💧 Riégala en Mi bosque' : '⏳ Riego mañana'}</span>}
      {status==='open' && <span className="al-arr">→</span>}
    </a>
  );
}

/* 🌳 BOSQUE-V1 · «1 d 16 h» / «5 h 20 min» */
function bosqueFalta(ms) { const s = Math.max(0, Math.round((ms || 0) / 1000)); const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`; }

/* Tema numerado expandible — replica el patrón "Práctica de Gramática → Temas del módulo" */
function TopicGroup({ num, name, items, mod, studentId, regalo }) {
  const doneCount = items.filter(it => it.passed).length;
  const allDone = doneCount === items.length;
  const anyOpen = items.some(it => it.status === 'open' || it.status === 'redo');
  const [open, setOpen] = React.useState(false); // solo aparece el tema; el alumno hace clic para ver sus actividades
  /* 🎁 PREA1-PLAN7-V1: tema desbloqueado como premio (no es pendiente) */
  const nombre = regalo ? String(name || '').replace(/^T\d+\s*·\s*/, '') : name;
  return (
    <div className={`tg ${allDone ? 'tg-done' : ''} ${regalo ? 'tg-regalo' : ''}`}>
      <button type="button" className="tg-head" onClick={() => setOpen(!open)}>
        <span className={`tg-num ${allDone ? 'done' : ''}`}>{regalo ? (allDone ? '🏆' : '🎁') : allDone ? '✓' : num}</span>
        <span className="tg-tema">{regalo ? (allDone ? 'Logrado' : 'Desbloqueado') : 'Tema'}</span>
        <span className="tg-name">{nombre}</span>
        <span className="tg-meta">{doneCount}/{items.length}</span>
        <span className={`tg-arr ${open ? 'open' : ''}`}>▾</span>
      </button>
      {open && (
        <div className="tg-items">
          {items.map(it => <ChecklistRow key={it.a.id} it={it} mod={mod} studentId={studentId} />)}
        </div>
      )}
    </div>
  );
}

function typeIcon(t) { return { story:'📗', reading:'📖', listening:'🎧', grammar:'📝', summary:'📚', quizlet:'🃏' }[t] || '📄'; }
/* Tarjeta de práctica dirigida en el panel del alumno (ventana + avance + estados) */
function DirectedPracticeCard({ dp, student }) {
  const D = window.JUCUM_DATA, TT = window.JUCUM_TT;
  const mods = D.MODULE_CATALOG[student.level] || [];
  const prog = D.getStudentProgress(student.id);
  const st = TT.directedStatusForStudent(dp, student);
  const fmt = (d) => d ? new Date(d+'T12:00:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'}) : '—';
  const pct = st.total ? Math.round(st.done/st.total*100) : 0;
  const theme = st.state==='completed' ? {bg:'linear-gradient(120deg,#E8F5E9,#F4FBF4)',bd:'#A5D6A7',bar:'#2EA84B',badge:'#2E7D32',badgeBg:'#E8F5E9'}
    : st.state==='overdue' ? {bg:'linear-gradient(120deg,#FBE9E9,#FEF6F5)',bd:'#F1B0AA',bar:'#E08A82',badge:'#C0392B',badgeBg:'#FDEBEA'}
    : {bg:'linear-gradient(120deg,#FFF6E0,#FFFDF6)',bd:'#F0C66B',bar:'#F9A825',badge:'#B26A00',badgeBg:'#FFF3D6'};
  const stateLabel = st.state==='completed' ? `${st.done}/${st.total} · completada ✓`
    : st.state==='overdue' ? `${st.done}/${st.total} · vencida`
    : `${st.done}/${st.total} · ${st.daysLeft!=null ? (st.daysLeft<=0?'vence hoy':`te quedan ${st.daysLeft} día${st.daysLeft===1?'':'s'}`) : 'en progreso'}`;
  const winLabel = st.state==='completed' ? 'Completada a tiempo' : `Abrió ${fmt(dp.openDate)} · vence ${fmt(dp.dueDate)}`;
  const ico = st.state==='completed' ? '🎉' : st.state==='overdue' ? '⏰' : '📌';
  return (
    <div className="scard" style={{padding:0, overflow:'hidden', borderColor:theme.bd}}>
      <div style={{padding:'14px 16px', display:'flex', alignItems:'center', gap:12, background:theme.bg, borderBottom:`1px solid ${theme.bd}`}}>
        <span style={{fontSize:24}}>{ico}</span>
        <div style={{flex:1, minWidth:0}}>
          <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:15.5}}>{dp.title || 'Práctica dirigida'}</div>
          <div style={{fontSize:12.5, color:'var(--text-soft)', fontWeight:700, marginTop:1}}>{winLabel}</div>
        </div>
        <span style={{fontSize:11.5, fontWeight:800, padding:'5px 11px', borderRadius:20, whiteSpace:'nowrap', color:theme.badge, background:theme.badgeBg, border:`1px solid ${theme.bd}`}}>{stateLabel}</span>
      </div>
      <div style={{height:9, background:'#EFE9DB'}}><div style={{height:'100%', width:pct+'%', background:theme.bar, transition:'width .4s'}}></div></div>
      <div style={{padding:'12px 14px', display:'flex', flexDirection:'column', gap:7}}>
        {(dp.activities||[]).map((it, idx) => {
          const mod = mods.find(m=>m.id===it.moduleId);
          const a = mod && (mod.activities||[]).find(x=>x.id===it.activityId);
          const done = !!(prog.completed && prog.completed[`${it.moduleId}:${it.activityId}`]);
          const href = a ? linkFor(a, mod, student.id) : null;
          const Tag = href ? 'a' : 'div';
          const lkd = isLockHref(href);
          return (
            <Tag key={idx} href={href||undefined} className={`al-item ${done?'done':lkd?'locked':'open'}`}>
              <span className="al-num">{done?'✓':lkd?'🔒':idx+1}</span>
              <span className="al-ico">{typeIcon(it.type)}</span>
              <span className="al-name">{it.label || (a&&a.name) || 'Actividad'}{lkd ? <span style={{display:'block', fontSize:11.5, fontWeight:700, color:'#8A7F6A', marginTop:1}}>🔒 {lockMsgOf(href)}</span> : null}</span>
              {!done && href && !lkd && <span className="al-arr">→</span>}
            </Tag>
          );
        })}
      </div>
      {st.state==='completed' && dp.bonusXp>0 && st.onTime ? (
        <div style={{padding:'11px 14px', borderTop:'1px dashed #A5D6A7', display:'flex', alignItems:'center', gap:9, fontSize:12.5}}>
          <span style={{fontSize:18}}>🎁</span>
          <span style={{flex:1, fontWeight:700, color:'#1B5E20'}}>¡Bono ganado! Terminaste a tiempo y aprobado</span>
          <span style={{fontWeight:800, color:'#1B5E20', background:'#fff', border:'1px solid #A5D6A7', padding:'3px 10px', borderRadius:14}}>+{dp.bonusXp} XP</span>
        </div>
      ) : st.state==='overdue' ? (
        <div style={{padding:'10px 14px', borderTop:'1px dashed #F1B0AA', fontSize:12, color:'var(--text-soft)'}}>No se bloquea: puedes terminarla, pero ya no cuenta para el bono.</div>
      ) : dp.bonusXp>0 ? (
        <div style={{padding:'11px 14px', borderTop:`1px dashed ${theme.bd}`, display:'flex', alignItems:'center', gap:9, fontSize:12.5}}>
          <span style={{fontSize:18}}>🎁</span>
          <span style={{flex:1, fontWeight:700, color:theme.badge}}>Bono por terminar a tiempo y aprobado</span>
          <span style={{fontWeight:800, color:theme.badge, background:'#fff', border:`1px solid ${theme.bd}`, padding:'3px 10px', borderRadius:14}}>+{dp.bonusXp} XP</span>
        </div>
      ) : null}
    </div>
  );
}
/* Etiqueta P1/P2/P3 + 🏠Casa/🏫Clase según la metodología del teacher */
function PhaseTags({ a }) {
  const D = window.JUCUM_DATA;
  const meta = D.activityMeta ? D.activityMeta(a) : null;
  if (!meta || (!meta.phase && !meta.location)) return null;
  const loc = meta.location ? D.LOCATION_LABEL[meta.location] : null;
  return (
    <span className="phase-tags" style={{display:'inline-flex',gap:5,alignItems:'center',flexShrink:0}}>
      {meta.phase && <span style={{fontSize:10.5,fontWeight:800,letterSpacing:'.02em',padding:'2px 7px',borderRadius:9,background:'#EDEAF7',color:'#5B3FA0'}}>{meta.phase}</span>}
      {loc && <span title={loc.txt} style={{fontSize:10.5,fontWeight:800,letterSpacing:'.02em',padding:'2px 7px',borderRadius:9,background:loc.bg,color:loc.fg,whiteSpace:'nowrap'}}>{loc.ico} {loc.txt}</span>}
    </span>
  );
}
/* 🧭 Pre-examen: fila especial — ventana abierta por la profesora + botón "¿por qué?" */
function PreexamChecklistRow({ it, mod, studentId }) {
  const { a, done } = it;
  const F = window.JUCUM_EXAMFLOW;
  const D = window.JUCUM_DATA;
  const [why, setWhy] = React.useState(false);
  const stu = D.STUDENTS.find(s => s.id === studentId);
  const pre = (F && stu) ? F.getPre(stu.group, mod.id) : null;
  const href = linkFor(a, mod, studentId);
  const sub = pre && pre.open
    ? 'No es una nota · abierto por tu teacher' + (pre.toDate ? ' hasta el ' + new Date(pre.toDate + 'T12:00:00Z').toLocaleDateString('es-PE', { weekday:'short', day:'numeric', month:'short' }) + (pre.to ? ', ' + F.fmtHora(pre.to) : '') : '')
    : 'No es una nota · diagnóstico para reconocer qué dominas';
  return (
    <>
      <a className={`al-item ${done ? 'done' : 'open'}`} href={href || undefined} style={{borderColor:'#CE93D8', background: done ? undefined : '#FDFBFF'}}>
        <span className="al-num" style={done ? undefined : {background:'#F3E5F5', color:'#7B1FA2', borderColor:'#CE93D8'}}>{done ? '✓' : '🧭'}</span>
        <span className="al-ico">🧭</span>
        <span className="al-name">{a.name.replace(/^🧭\s*/, '')}<span style={{display:'block', fontSize:10.5, color:'#7B1FA2', fontWeight:800}}>{sub}</span></span>
        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setWhy(true); }}
          style={{border:'1.5px solid #CE93D8', background:'#F3E5F5', color:'#7B1FA2', fontSize:10.5, fontWeight:800, borderRadius:14, padding:'3px 10px', cursor:'pointer', fontFamily:"'Nunito',sans-serif"}}>ⓘ ¿Por qué?</button>
        <span className="al-arr">→</span>
      </a>
      {why && (
        <div className="modal-backdrop" onClick={() => setWhy(false)}>
          <div className="modal settings-modal" style={{maxWidth:500}} onClick={e => e.stopPropagation()}>
            <div className="modal-head"><div className="modal-title">🧭 ¿Por qué doy este pre-examen?</div><button className="modal-close" onClick={() => setWhy(false)}>✕</button></div>
            <div className="modal-body" style={{fontSize:13, lineHeight:1.6}}>
              <p style={{margin:'0 0 10px'}}>Este pre-examen <b>no es una nota</b> y no decide si apruebas. Tu teacher lo abre para tu grupo como preparación. Es tu <b>brújula</b>: 🧭</p>
              {[['1', 'Descubres cuánto entiendes de verdad.', 'No lo que crees que sabes — lo que realmente dominas del tema.'], ['2', 'Reconoces las áreas que aún no dominas.', 'Cada pregunta que falles te señala exactamente qué practicar antes del examen real.'], ['3', 'Repasas y recuerdas todo lo visto en clase.', 'Responderlo ya es una forma de práctica que refuerza tu memoria.']].map(s => (
                <div key={s[0]} style={{display:'flex', gap:10, marginBottom:11}}>
                  <span style={{width:24, height:24, borderRadius:'50%', background:'#FFF3E0', border:'1.5px solid #FFB74D', color:'#8A5100', fontWeight:800, fontSize:11, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0}}>{s[0]}</span>
                  <div><b>{s[1]}</b> {s[2]}</div>
                </div>
              ))}
              <div style={{display:'flex', gap:10, background:'linear-gradient(135deg,#E3F2FD,#BBDEFB)', borderRadius:12, padding:'11px 13px', fontSize:12, lineHeight:1.55, color:'#0D47A1', fontWeight:600}}>
                <span style={{fontSize:22}}>🧠</span><div><b>Consejo de Neuro:</b> hazlo sin ayuda y sin miedo. Equivocarte aquí es <b>información, no castigo</b> — al terminar sabrás exactamente qué repasar. 💪</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
/* 📦 25-sep-2026 · De qué módulo es un material (caso Lesli: el 🔁 repaso le ofreció
 * “Comprensión auditiva” del M1 con el MISMO nombre que la del M3 y la hizo en plena
 * clase del M3). review = el módulo no está activo para su grupo. */
function modTagFor(moduleId, student) {
  try {
    const D = window.JUCUM_DATA;
    if (!student || !moduleId || !D.getModuleNumber) return null;
    const n = D.getModuleNumber(student.level, moduleId);
    if (!n) return null;
    const gs = D.getGroupSettings(student.group) || {};
    const act = (gs.activeModuleIds && gs.activeModuleIds.length) ? gs.activeModuleIds : (gs.activeModuleId ? [gs.activeModuleId] : []);
    /* ⭕ 29-sep-2026 · A1/A2 no tienen orden de módulos: el chip dice el TEMA (emoji + 1.ª parte del nombre), nunca “M#”. Pre-A1 sigue con número. */
    let label = 'M' + n;
    if (student.level === 'a1' || student.level === 'a2') {
      const m = (D.MODULE_CATALOG[student.level] || []).find(x => x.id === moduleId);
      if (m) label = ((m.emoji ? m.emoji + ' ' : '') + String(m.name || '').split(/,|&| - /)[0].trim()).trim() || label;
    }
    return { n, label, review: act.length > 0 && !act.includes(moduleId) };
  } catch (e) { return null; }
}
function ModChip({ student, moduleId, onlyReview }) {
  const t = modTagFor(moduleId, student);
  if (!t || (onlyReview && !t.review)) return null;
  return t.review
    ? <span style={{display:'inline-flex', alignItems:'center', gap:3, fontSize:10.5, fontWeight:800, color:'#6B4200', background:'#FFE9B8', border:'1px solid #EFC46A', borderRadius:9, padding:'1px 7px', marginLeft:6, verticalAlign:'middle', whiteSpace:'nowrap'}}>{t.label} · repaso</span>
    : <span style={{display:'inline-flex', alignItems:'center', fontSize:10.5, fontWeight:800, color:'#1B3B6F', background:'#E4EDFB', border:'1px solid #C5D6F2', borderRadius:9, padding:'1px 7px', marginLeft:6, verticalAlign:'middle', whiteSpace:'nowrap'}}>{t.label}</span>;
}
function linkFor(a, mod, studentId, _dep) {
  // a.url = la URL real del material en GitHub Pages (se configura por actividad
  // al importar el catálogo). Sin url, el material aún NO está disponible: no
  // generamos enlace para no mandar al alumno a una página inexistente (404).
  if (!a.url) return null;
  // 🔒 CANDADO-NOTA-V1: TODOS los accesos respetan el candado secuencial por nota.
  // Bloqueada → enlace '#jlock:<mensaje>' (no navega; muestra el aviso). Abierta
  // con previa → jucum_prev para que el material lo re-verifique (enlaces guardados).
  let lockQ = '';
  try {
    const D = window.JUCUM_DATA;
    const stu0 = (D.STUDENTS || []).find(s => s.id === studentId);
    const lk = (stu0 && D.getActivityLock) ? D.getActivityLock(stu0, mod, a) : null;
    /* 🔓 CANDADO-CON-SALIDA-V1 (30-oct-2026): el candado lleva el enlace de lo que falta (siguiendo la cadena
     * si eso también está cerrado) → botón «Abrir … →» en la tarjeta y en el aviso. Caso Levi: el resumen que
     * faltaba no estaba en su lista y no tenía cómo llegar. */
    if (lk && lk.locked) {
      let go = '';
      try {
        const tg = lk.prev && lk.prev.url ? lk.prev : null; const dep = _dep || 0;
        if (tg && dep < 6) { const ph = linkFor(tg, mod, studentId, dep + 1); const g2 = isLockHref(ph) ? lockGoOf(ph) : (ph ? { url: ph, name: tg.name || '' } : null); if (g2 && g2.url) go = '#jgo:' + encodeURIComponent(g2.url) + '#jgn:' + encodeURIComponent(g2.name || ''); }
      } catch (e) {}
      return '#jlock:' + encodeURIComponent(lk.msg || 'Primero completa la actividad anterior') + go + '#jan:' + encodeURIComponent((a.name || '') + (a.type === 'grammar' && a.group && /^T\d+/.test(a.group) && !/\bT\d+\b/.test(a.name || '') ? ' ' + a.group.match(/^T\d+/)[0] : ''));
    }
    if (lk && lk.sum) lockQ += `&jucum_sum=${encodeURIComponent(lk.sum.id)}&jucum_sumname=${encodeURIComponent(lk.sum.name || '')}`;
    if (lk && lk.prev) lockQ += `&jucum_prev=${encodeURIComponent(lk.prev.id)}&jucum_prevname=${encodeURIComponent(lk.prev.name || '')}&jucum_prevlow=${lk.low ? 1 : 0}&jucum_pass=${lk.need}`;
  } catch (e) {}
  const base = a.url;
  // Adjunta la identidad para que jucum-connect.js registre el progreso
  const sep = base.includes('?') ? '&' : '?';
  // Grupo con candado libre (unlockMode 'free'): el material desbloquea todas las historias
  let free = '';
  try {
    const stu = (window.JUCUM_DATA.STUDENTS || []).find(s => s.id === studentId);
    const gs = stu && window.JUCUM_DATA.getGroupSettings(stu.group);
    if (gs && gs.unlockMode === 'free') free = '&jucum_free=1';
    const t = modTagFor(mod.id, stu);
    if (t) free += '&jucum_mtag=' + encodeURIComponent(t.label + (t.review ? ' · repaso' : ''));
  } catch (e) {}
  try { if (window.JUCUM_AUD && window.JUCUM_AUD.es((window.JUCUM_DATA.STUDENTS || []).find(s => s.id === studentId))) { const u = window.JUCUM_AUD.estado(studentId).ult; if (u) free += '&jucum_salto=' + u; } } catch (e) {}   // AUDITOR-DIAS-V1
  return `${base}${sep}jucum_uid=${encodeURIComponent(studentId)}&jucum_mod=${encodeURIComponent(mod.id)}&jucum_act=${encodeURIComponent(a.id)}&jucum_kind=${encodeURIComponent(a.type||'')}${free}${lockQ}`;
}
function isLockHref(h) { return typeof h === 'string' && h.indexOf('#jlock:') === 0; }
function lockParts(h) { const o = { msg: 'Primero completa la actividad anterior' }; try { const ps = String(h || '').slice(7).split('#j'); o.msg = decodeURIComponent(ps[0]); ps.slice(1).forEach(p => { const k = p.slice(0, 2), v = decodeURIComponent(p.slice(3)); if (k === 'go') o.url = v; else if (k === 'gn') o.name = v; else if (k === 'an') o.an = v; }); } catch (e) {} return o; }
function lockMsgOf(h) { return lockParts(h).msg; }
function lockGoOf(h) { const p = lockParts(h); return p.url ? { url: p.url, name: p.name || '' } : null; }
/* P6b · TRABADO-AVISO-V1 (30-oct): si el alumno toca 2 veces el MISMO candado en el día, se le avisa al teacher
 * (notificación con título fijo, marcada como leída para no encender la campanita del alumno). */
function lockStuck(h) {
  try {
    const u = JSON.parse(localStorage.getItem('jucum_user') || 'null'); const sid = u && u.studentId; if (!sid || !window.JUCUM_NOTIF) return;
    const p = lockParts(h); if (/^🌙/.test(p.msg)) return; const an = p.an || p.msg; const day = window.JUCUM_DAY ? window.JUCUM_DAY.today() : '';
    const k = 'jucum_stuck_v1'; let m = {}; try { m = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) {}
    if (m.d !== day || m.u !== sid) m = { d: day, u: sid, n: {}, sent: {} };
    m.n[an] = (m.n[an] || 0) + 1;
    if (m.n[an] >= 2 && !m.sent[an]) { m.sent[an] = 1; window.JUCUM_NOTIF.pushNotif(sid, { type: 'stuck', title: '🔒 Le avisamos a tu teacher', body: 'Quiso abrir «' + an + '» y está cerrado: ' + p.msg + '.', link: 'practice', read: true }); }
    localStorage.setItem(k, JSON.stringify(m));
  } catch (e) {}
}
function showLockToast(msg, go) {
  try {
    const old = document.getElementById('jec-lock-toast'); if (old) old.remove();
    const t = document.createElement('div'); t.id = 'jec-lock-toast';
    t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:100000;background:#1B3B6F;color:#fff;font:700 14px/1.4 Nunito,system-ui,sans-serif;padding:12px 18px;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:min(92vw,440px);text-align:center;';
    t.textContent = (/^🌙/.test(msg) ? '' : '🔒 ') + msg;
    if (go && go.url) {
      const b = document.createElement('button'); b.type = 'button';
      b.style.cssText = 'display:block;margin:9px auto 0;border:none;background:#fff;color:#1B3B6F;font:800 13.5px Nunito,system-ui,sans-serif;border-radius:10px;padding:8px 14px;cursor:pointer;min-height:40px;';
      b.textContent = 'Abrir ' + (go.name ? '«' + go.name + '»' : 'lo que falta') + ' →';
      b.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); try { t.remove(); } catch (e) {} openMat(go.url); };
      t.appendChild(b);
    }
    document.body.appendChild(t);
    setTimeout(() => { try { t.remove(); } catch (e) {} }, go && go.url ? 8000 : 4200);
  } catch (e) {}
}
if (!window.__JEC_LOCK_CLICK) {
  window.__JEC_LOCK_CLICK = true;
  document.addEventListener('click', e => {
    const gb = e.target && e.target.closest ? e.target.closest('[data-jgo]') : null;
    if (gb) { e.preventDefault(); e.stopPropagation(); openMat(gb.getAttribute('data-jgo')); return; }
    const el = e.target && e.target.closest ? e.target.closest('a[href^="#jlock:"]') : null;
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    const h = el.getAttribute('href');
    lockStuck(h);
    showLockToast(lockMsgOf(h), lockGoOf(h));
  }, true);
}

/* Abrir un material desde el panel. Pasa por el aviso de "nota en espera"
 * (grade-gate.js): si la nota de ese ejercicio sigue congelada, el alumno ve la
 * cuenta regresiva y decide con el botón "Practicar de todas formas". Sin el
 * guardián cargado, navega igual: nunca bloquea. */
function openMat(href) {
  if (!href) return;
  if (isLockHref(href)) { lockStuck(href); return showLockToast(lockMsgOf(href), lockGoOf(href)); }
  if (window.JUCUM_GATE) return window.JUCUM_GATE.go(href);
  window.location.href = href;
}

/* ─── Bloque C · gamification components ─── */
function XpCard({ xp, xpInfo, student }) {
  return (
    <div className="gami-card xp-card" style={{background:`linear-gradient(135deg,${xpInfo.tier.bg},#fff)`,borderTopColor:xpInfo.tier.color}}>
      <div className="gami-eyebrow" style={{color:xpInfo.tier.color}}>{xpInfo.tier.emoji} {xpInfo.tier.name.toUpperCase()}</div>
      <div className="xp-level-row">
        <div className="xp-level-badge" style={{background:xpInfo.tier.color}}>
          <span className="xp-lvl-lbl">Nivel</span>
          <span className="xp-lvl-num">{xpInfo.level}</span>
        </div>
        <div className="xp-info">
          <div className="xp-total">{xpInfo.totalXP.toLocaleString()} <span>XP</span></div>
          <div className="xp-meta">{xpInfo.currentXP} / {xpInfo.nextNeeded} para nivel {xpInfo.level + 1}</div>
        </div>
      </div>
      <div className="xp-bar"><div className="xp-fill" style={{width:xpInfo.pct+'%',background:`linear-gradient(90deg,${xpInfo.tier.color},${xpInfo.tier.color}cc)`}}></div></div>
      <div className="xp-pct">{xpInfo.pct}% al siguiente nivel</div>
    </div>
  );
}

function StreakCard({ streak, student }) {
  const flameSize = streak >= 7 ? 'huge' : streak >= 3 ? 'big' : streak > 0 ? 'med' : 'cold';
  const best = (student && window.JUCUM_DATA.getBestStreak) ? window.JUCUM_DATA.getBestStreak(student) : 0;
  const toBeat = best > streak ? best - streak : 0;
  return (
    <div className={`gami-card streak-card s-${flameSize}`}>
      <div className="gami-eyebrow">🔥 Racha activa</div>
      <div className="streak-flame">
        <span className="flame">{streak >= 7 ? '🔥🔥🔥' : streak >= 3 ? '🔥🔥' : streak > 0 ? '🔥' : '❄️'}</span>
      </div>
      <div className="streak-big">{streak}</div>
      <div className="streak-lbl-big">{streak === 1 ? 'día seguido' : 'días seguidos'}</div>
      <div className="streak-tip">
        {streak >= 7 ? '¡Imparable! Sigue así.' :
         streak >= 3 ? '¡Vas muy bien! No la rompas hoy.' :
         streak > 0  ? 'Construye tu hábito día a día.' :
                       'Practica hoy para empezar tu racha.'}
      </div>
      {best > 0 && (
        <div style={{marginTop:12, display:'flex', alignItems:'center', gap:10, background:'#FFF8EC', border:'1px solid #F3DFB6', borderRadius:12, padding:'10px 13px'}}>
          <span style={{fontSize:20}}>🏆</span>
          <div style={{flex:1, textAlign:'left'}}>
            <div style={{fontSize:12.5, fontWeight:800, color:'#9c5d00'}}>Tu récord: {best} {best===1?'día':'días'}</div>
            <div style={{fontSize:11.5, color:'#B26A00', fontWeight:700}}>{toBeat > 0 ? `Te faltan ${toBeat} para superarlo · ¡tú puedes!` : '¡Estás en tu mejor racha! 🎉'}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function RankCard({ student, groupName }) {
  const { getComplianceRanking } = window.JUCUM_DATA;
  const ranking = getComplianceRanking(student.group);
  const myRank = ranking.findIndex(r => r.student.id === student.id) + 1;
  const myScore = ranking[myRank - 1]?.score || 0;
  const top5 = ranking.slice(0, 5);
  const medalE = ['🥇','🥈','🥉','🏅','🏅'];
  return (
    <div className="gami-card rank-card">
      <div className="gami-eyebrow">🏅 Top del grupo · constancia</div>
      <div className="rank-mine">
        <div className="rank-mine-pos">#{myRank}</div>
        <div>
          <div className="rank-mine-lbl">Tu cumplimiento</div>
          <div className="rank-mine-xp">{myScore}% de dominio</div>
        </div>
      </div>
      <div className="rank-podium">
        {top5.map((r, i) => (
          <div key={r.student.id} className={`rank-row ${r.student.id===student.id?'me':''}`}>
            <span className="rank-emo">{medalE[i]}</span>
            <span className="rank-name">{r.student.fullName.split(' ')[0]}</span>
            <span className="rank-xp">{r.score}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* PASO 2 · Aviso amable para el alumno: actividades por mejorar (repetir para aprobar).
 * NUNCA muestra el 🚩 rojo (ese es solo del profesor): tono positivo y accionable. */
function ImproveBanner({ student, onGo }) {
  const { getActivitiesToImprove, passThreshold } = window.JUCUM_DATA;
  const items = getActivitiesToImprove ? getActivitiesToImprove(student) : [];
  if (!items.length) return null;
  const thr = passThreshold(student.level, student.group);
  const top = items.slice(0, 3);
  return (
    <div style={{marginTop:18, border:'1px solid #F0C66B', background:'linear-gradient(120deg,#FFF8E8,#FFFdf6)', borderRadius:14, padding:'14px 16px'}}>
      <div style={{display:'flex', alignItems:'center', gap:9, marginBottom:8}}>
        <span style={{fontSize:20}}>🔁</span>
        <div style={{flex:1}}>
          <div style={{fontWeight:800, color:'#9c5d00', fontSize:14.5}}>Tienes {items.length} práctica{items.length===1?'':'s'} por mejorar</div>
          <div style={{fontSize:12.5, color:'#B26A00', fontWeight:600}}>Repítelas para aprobar (umbral {thr}%) y ganar tus puntos completos. ¡Tú puedes! 🌱</div>
        </div>
      </div>
      <div style={{display:'flex', flexDirection:'column', gap:7}}>
        {top.map((it, i) => (
          <button key={i} type="button" onClick={() => onGo && onGo(it)}
            style={{display:'flex', alignItems:'center', gap:10, textAlign:'left', cursor:'pointer', background:'#fff', border:'1px solid #F0C66B', borderRadius:10, padding:'9px 12px', fontFamily:'inherit'}}>
            <span style={{fontSize:16}}>{typeIcon(it.type)}</span>
            <span style={{flex:1, fontWeight:700, fontSize:13, color:'var(--text)'}}>{it.name}<ModChip student={student} moduleId={it.moduleId} /></span>
            <span style={{fontSize:11, fontWeight:800, color:'#C0392B', background:'#FDEBEA', padding:'2px 8px', borderRadius:9}}>{it.pct}%</span>
            <span style={{fontSize:11, fontWeight:800, color:'#fff', background:'#F9A825', padding:'3px 10px', borderRadius:13}}>Repetir</span>
          </button>
        ))}
        {items.length > top.length && (
          <div style={{fontSize:12, color:'#B26A00', fontWeight:700, paddingLeft:2}}>+{items.length - top.length} más por mejorar</div>
        )}
      </div>
    </div>
  );
}

/* PASO 3 · Repaso espaciado — tarjetas "🔁 Repaso de hoy" + resultado antes→ahora.
 * Estilo morado del repaso (coherente con la demo aprobada). */
function ReviewSection({ student }) {
  const D = window.JUCUM_DATA;
  const { MODULE_CATALOG } = D;
  const due = D.getDueReviews ? D.getDueReviews(student) : [];
  const [result, setResult] = React.useState(() => D.getLastReviewResult ? D.getLastReviewResult(student) : null);
  if (!due.length && !result) return null;

  const goReview = (it) => {
    const mod = (MODULE_CATALOG[student.level] || []).find(m => m.id === it.moduleId);
    const a = mod && (mod.activities || []).find(x => x.id === it.activityId);
    const href = a ? linkFor(a, mod, student.id) : null;
    if (href) openMat(href);
  };
  const dismissResult = () => {
    if (result) D.markReviewResultSeen(student.id, result.moduleId, result.activityId);
    setResult(null);
  };

  return (
    <div className="scard" style={{padding:0, overflow:'hidden', borderColor:'#C3B4E4'}}>
      <div style={{padding:'12px 15px', display:'flex', alignItems:'center', gap:11, background:'#EFEAF9', borderBottom:'1px solid #D9CEEC'}}>
        <span style={{fontSize:20}}>🧠</span>
        <div style={{flex:1, fontSize:12.8, fontWeight:700, color:'#5B3FA0', lineHeight:1.4}}>Repásalo antes de que se enfríe — la <b>curva del olvido</b> lo trae de vuelta justo a tiempo</div>
        <span style={{fontSize:11, fontWeight:700, color:'#7E6CA8', whiteSpace:'nowrap'}}>Curva del olvido</span>
      </div>
      <div style={{padding:'12px 13px', display:'flex', flexDirection:'column', gap:9}}>

      {result && (() => {
        const up = result.dir === 'up', flat = result.dir === 'flat';
        const col = up ? '#2EA84B' : flat ? '#7a7466' : '#C0392B';
        const bg = up ? '#E8F5E9' : flat ? '#F4F2EA' : '#FEF1EF';
        const bd = up ? '#A5D6A7' : flat ? '#E3DDD0' : '#F1B0AA';
        const fromA = result.total ? Math.round(result.prevPct/100*result.total)+'/'+result.total : result.prevPct+'%';
        const toA = result.total ? Math.round(result.currPct/100*result.total)+'/'+result.total : result.currPct+'%';
        const label = up ? `Mejoró (+${result.delta} acierto${result.delta===1?'':'s'})` : flat ? 'Se mantiene' : `Bajó (${result.delta})`;
        return (
          <div style={{border:'1px solid '+bd, background:bg, borderRadius:11, padding:'13px 15px'}}>
            <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:10}}>
              <span style={{fontSize:18}}>{up ? '✅' : flat ? '➡️' : '⚠️'}</span>
              <div style={{flex:1, fontWeight:800, fontSize:14, color:'var(--text)'}}>{result.name} — {label}</div>
              <button type="button" onClick={dismissResult} style={{border:'none', background:'transparent', cursor:'pointer', fontSize:18, color:'#9a9a9a', lineHeight:1}}>✕</button>
            </div>
            <div style={{display:'flex', alignItems:'center', gap:12, flexWrap:'wrap'}}>
              <span style={{fontSize:12, fontWeight:800, color:'var(--text-soft, #6B6B6B)'}}>Antes</span>
              <span style={{fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize:20, color:'#A8A8A8', textDecoration:'line-through'}}>{fromA}</span>
              <span style={{fontSize:18, color:col}}>→</span>
              <span style={{fontSize:12, fontWeight:800, color:'var(--text-soft, #6B6B6B)'}}>Ahora</span>
              <span style={{fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize:20, color:col}}>{toA}</span>
              <span style={{marginLeft:'auto', fontSize:13, fontWeight:800, color:'#fff', background:col, padding:'4px 12px', borderRadius:16}}>{up?'+':''}{result.delta} {up?'↑':flat?'→':'↓'}</span>
            </div>
            {!up && !flat && <div style={{marginTop:9, fontSize:12.5, color:'#A33227', fontWeight:600}}>Lo reprogramamos <b>más pronto</b> (en 3 días) para reforzarlo.</div>}
          </div>
        );
      })()}

        {due.map((it, i) => (
          <button key={i} type="button" onClick={() => goReview(it)} className="al-item open" style={{width:'100%', textAlign:'left', font:'inherit', cursor:'pointer'}}>
            <span className="al-num" style={{background:'#EEE7F9', color:'#6C4FB0', borderColor:'#D6C9EC'}}>🔁</span>
            <span className="al-ico">{typeIcon(it.type)}</span>
            <span className="al-name">{it.name}<ModChip student={student} moduleId={it.moduleId} /><span style={{display:'block', fontSize:11, fontWeight:700, color:'var(--text-soft)', marginTop:1}}>{it.daysAgo != null ? `Hace ${it.daysAgo} día${it.daysAgo===1?'':'s'}` : 'Toca repasar'} · {it.refTotal ? Math.round(it.refPct/100*it.refTotal)+'/'+it.refTotal : it.refPct+'%'} · a ver si lo mantienes</span></span>
            <span className="al-score" style={{background:'#EEE7F9', color:'#6C4FB0'}}>{it.overdue > 1 ? `Hace ${it.overdue}d` : 'Hoy'}</span>
            <span className="al-arr">→</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* PASO 3 · Modal "tu posición cambió" — tono positivo 🌱, solo en caída real. */
function DropExplainModal({ exp, student, onClose, onGo }) {
  const n = exp.toImprove || 0;
  const why = exp.init
    ? <>Ahora una práctica solo suma cuando la <b>apruebas</b> (no solo por hacerla).{n>0 && <> Tienes <b>{n} práctica{n===1?'':'s'} por debajo del nivel</b>, así que tu avance se ajustó.</>}</>
    : exp.reasons.includes('passed')
      ? <>Ahora una práctica solo cuenta cuando la <b>apruebas</b>.{n>0 && <> Tienes <b>{n} por debajo del nivel</b>,</>} por eso tu avance bajó.</>
      : exp.reasons.includes('band')
        ? <>Tu dominio pasó de <b>{exp.fromBand}</b> a <b>{exp.toBand}</b>. Con repaso lo recuperas.</>
        : <>Dejaste de practicar y perdiste algún logro. Se recupera practicando.</>;
  return (
    <div style={{position:'fixed', inset:0, background:'rgba(20,36,89,.45)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:120, padding:20}} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{maxWidth:380, width:'100%', background:'#fff', borderRadius:22, overflow:'hidden', boxShadow:'0 20px 50px rgba(31,58,138,.3)'}}>
        <div style={{height:30, background:'#152459'}}></div>
        <div style={{padding:'24px 22px 22px', textAlign:'center'}}>
          <div style={{fontSize:42}}>🌱</div>
          <h3 style={{fontFamily:"'Fredoka',sans-serif", fontSize:19, margin:'10px 0 0'}}>Tu posición cambió</h3>
          <div style={{margin:'14px 0', background:'#FEF1EF', border:'1px solid #F1B0AA', borderRadius:12, padding:'13px 15px', textAlign:'left', fontSize:13, color:'#A33227', lineHeight:1.5}}>
            <b>¿Por qué?</b> {why}
          </div>
          <div style={{background:'#E8F5E9', border:'1px solid #A5D6A7', borderRadius:12, padding:'13px 15px', textAlign:'left', fontSize:13, color:'#1B5E20', lineHeight:1.5, marginBottom:16}}>
            <b>¿Cómo recuperarte?</b> {n>0 ? <>Repite {n>1?'esas '+n:'esa'} práctica{n===1?'':'s'} hasta aprobarla{n===1?'':'s'} y haz tus repasos del día. En cuanto suban tus notas, <b>vuelves a subir</b>. 💪</> : <>Sigue practicando y haz tus repasos del día. Tu avance se recupera solo. 💪</>}
          </div>
          <button type="button" onClick={onGo} style={{width:'100%', fontFamily:'inherit', fontWeight:800, fontSize:15, border:'none', borderRadius:24, padding:13, background:'#1F3A8A', color:'#fff', cursor:'pointer'}}>Lo entendí · Voy a mejorar</button>
          <div style={{fontSize:11.5, color:'#A8A8A8', marginTop:10}}>Este aviso solo aparece cuando tu posición baja de verdad.</div>
        </div>
      </div>
    </div>
  );
}

/* ════════ PASO 4 · Anillo de meta compacto (encabezado de Mi práctica) ════════ */
function TaskDueCartel({ assignment, onGo, onClose }) {
  const d = assignment.dueAt ? new Date(assignment.dueAt) : null;
  const days = d ? Math.max(0, Math.ceil((d - new Date()) / 86400000)) : null;
  const dueTxt = d ? d.toLocaleString('es-PE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  const daysTxt = days === 0 ? 'hoy mismo' : days === 1 ? 'mañana' : `en ${days} días`;
  return (
    <div onClick={onClose} style={{position:'fixed', inset:0, zIndex:130, background:'rgba(20,20,40,0.45)', backdropFilter:'blur(2px)', display:'flex', alignItems:'center', justifyContent:'center', padding:20}}>
      <div onClick={e => e.stopPropagation()} style={{width:'min(420px, 94%)', background:'#fff', borderRadius:20, overflow:'hidden', boxShadow:'0 18px 50px rgba(0,0,0,0.32)', animation:'jucumPop .28s cubic-bezier(.2,.8,.3,1.1) both'}}>
        <div style={{background:'linear-gradient(135deg,#F2820D,#D9690A)', padding:'20px 22px 18px', color:'#fff', position:'relative', textAlign:'center'}}>
          <button onClick={onClose} style={{position:'absolute', top:12, right:12, width:30, height:30, borderRadius:'50%', border:'none', background:'rgba(255,255,255,0.22)', color:'#fff', fontWeight:800, fontSize:14, cursor:'pointer'}}>×</button>
          <div style={{fontSize:42, lineHeight:1}}>⏰</div>
          <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:20, marginTop:6}}>¡Tienes una tarea por vencer!</div>
        </div>
        <div style={{padding:'18px 22px 22px'}}>
          <div style={{border:'1px solid #F2D9B8', background:'#FFF8F0', borderRadius:13, padding:'13px 15px', marginBottom:16}}>
            <div style={{fontSize:10.5, fontWeight:800, letterSpacing:'0.06em', textTransform:'uppercase', color:'#C46200'}}>📝 Tarea</div>
            <div style={{fontWeight:800, fontSize:14.5, color:'#2b2b2b', margin:'3px 0 6px', lineHeight:1.3}}>{assignment.title}</div>
            <div style={{display:'inline-flex', alignItems:'center', gap:6, fontSize:12.5, fontWeight:800, color:'#B23A00', background:'#FFE7D1', borderRadius:14, padding:'4px 12px'}}>⏰ Vence {daysTxt}{dueTxt ? ` · ${dueTxt}` : ''}</div>
          </div>
          <button onClick={onGo} style={{width:'100%', border:'none', cursor:'pointer', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:15, color:'#fff', background:'linear-gradient(135deg,#F2820D,#D9690A)', borderRadius:13, padding:'13px 18px', boxShadow:'0 6px 16px rgba(214,120,13,0.35)'}}>Ir a la tarea →</button>
          <button onClick={onClose} style={{width:'100%', marginTop:9, border:'none', background:'none', color:'#8a7f6a', fontFamily:'inherit', fontWeight:800, fontSize:12.5, cursor:'pointer', padding:'6px'}}>Ahora no · recordarme mañana</button>
        </div>
      </div>
    </div>
  );
}

function MiniRing({ done, target }) {
  const pct = Math.min(100, Math.round((done / Math.max(1, target)) * 100));
  const C = 113, off = C * (1 - Math.min(1, done / Math.max(1, target)));
  const met = done >= target;
  return (
    <div style={{display:'flex', alignItems:'center', gap:10, background:'#fff', border:'1px solid var(--border)', borderRadius:14, padding:'8px 13px'}}>
      <div style={{position:'relative', width:42, height:42}}>
        <svg width="42" height="42" style={{transform:'rotate(-90deg)'}}>
          <circle cx="21" cy="21" r="18" fill="none" stroke="#ECE9E0" strokeWidth="6"></circle>
          <circle cx="21" cy="21" r="18" fill="none" stroke="#2EA84B" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={off}></circle>
        </svg>
        <span style={{position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:met?15:12, fontWeight:800, color:'#1B5E20', fontFamily:"'Fredoka',sans-serif"}}>{met ? '✓' : done + "'"}</span>
      </div>
      <div>
        <b style={{fontSize:13, fontFamily:"'Fredoka',sans-serif", color:'#1B5E20', display:'block', lineHeight:1}}>{done} min</b>
        <span style={{fontSize:10.5, fontWeight:800, color:'var(--text-mute,#A8A8A8)', textTransform:'uppercase'}}>{met ? 'meta de hoy ✓' : (target - done) + ' min restantes'}</span>
      </div>
    </div>
  );
}

/* ════════ Liga semanal + tarjetas del panel rediseñado ════════ */
const LG_SCENES = {
  'theme-gold': 'repeating-conic-gradient(from 0deg at 50% -4%, rgba(255,214,120,.16) 0deg 6deg, transparent 6deg 14deg), radial-gradient(circle at 50% -8%, rgba(255,216,110,.7), transparent 56%), linear-gradient(160deg,#6E5214,#2C2006)',
  'theme-mountains': 'radial-gradient(ellipse 85% 46% at 16% 118%, #34204C 0 70%, transparent 71%), radial-gradient(ellipse 78% 44% at 86% 115%, #5A386F 0 70%, transparent 71%), radial-gradient(circle at 50% 50%, #FFE7A8 0 6%, rgba(255,180,120,.55) 7%, transparent 17%), linear-gradient(180deg,#FF9266 0%,#FF6F9C 42%,#7A4D9E 100%)',
  'theme-night': 'radial-gradient(ellipse 95% 34% at 50% 126%, #131132 0 72%, transparent 73%), radial-gradient(1.4px 1.4px at 18% 26%, #fff, transparent), radial-gradient(1.6px 1.6px at 62% 15%, #fff, transparent), radial-gradient(1.3px 1.3px at 80% 33%, #cfe, transparent), radial-gradient(1.6px 1.6px at 38% 20%, #fff, transparent), radial-gradient(1.3px 1.3px at 28% 44%, #fff, transparent), radial-gradient(circle at 76% 24%, #FBF4D0 0 5%, rgba(251,244,208,.35) 6%, transparent 13%), linear-gradient(180deg,#23266C 0%,#0B0B24 100%)',
  'theme-aurora': 'radial-gradient(ellipse 95% 34% at 50% 122%, #06131C 0 72%, transparent 73%), radial-gradient(ellipse 52% 42% at 26% 4%, rgba(80,240,180,.55), transparent 60%), radial-gradient(ellipse 46% 40% at 74% 12%, rgba(130,140,255,.5), transparent 60%), radial-gradient(ellipse 42% 32% at 50% 0%, rgba(120,255,210,.4), transparent 60%), linear-gradient(180deg,#0C3242 0%,#07151F 100%)',
  'theme-ocean': 'radial-gradient(ellipse 130% 30% at 50% 130%, rgba(120,225,255,.55) 0 60%, transparent 61%), radial-gradient(ellipse 130% 26% at 50% 119%, rgba(70,180,235,.5) 0 60%, transparent 61%), radial-gradient(circle at 50% 28%, rgba(255,240,200,.65) 0 5%, transparent 15%), linear-gradient(180deg,#0E6CA0 0%,#062236 100%)',
  'theme-party': 'radial-gradient(3px 3px at 12% 20%, #FFD54F, transparent), radial-gradient(3px 3px at 30% 52%, #FF6F9C, transparent), radial-gradient(3px 3px at 52% 14%, #5AD6FF, transparent), radial-gradient(3px 3px at 70% 40%, #7CFFB2, transparent), radial-gradient(3px 3px at 86% 22%, #FFB347, transparent), radial-gradient(3px 3px at 22% 78%, #C78BFF, transparent), radial-gradient(3px 3px at 64% 74%, #FF8AD0, transparent), radial-gradient(3px 3px at 90% 64%, #9CFF7C, transparent), linear-gradient(160deg,#2A2F86,#15184A)',
};
const LG_SCENE_META = [['theme-gold','🏆','Oro'],['theme-mountains','🏔️','Montañas'],['theme-night','🌙','Noche'],['theme-aurora','🌌','Aurora'],['theme-ocean','🌊','Océano'],['theme-party','🎉','Fiesta']];
const LG_EMOJIS = [['🦁','León'],['🦊','Zorro'],['🐯','Tigre'],['🐼','Panda'],['🦄','Unicornio'],['🐲','Dragón'],['🦅','Águila'],['🦉','Búho'],['🐙','Pulpo'],['🦖','Dino'],['🐧','Pingüino'],['🐺','Lobo'],['🦋','Mariposa'],['🐬','Delfín'],['🦈','Tiburón'],['🐝','Abeja'],['🚀','Cohete'],['⚡','Rayo'],['🔥','Fuego'],['🌟','Estrella'],['👑','Corona'],['💎','Diamante'],['🎯','Diana'],['🏆','Trofeo']];
const LG_AVA = {1:{a:58,e:30,b:60,bg:'linear-gradient(#F4B400,#D49A00)',ab:'#C99700',ring:'0 0 0 4px rgba(244,180,0,.35),0 4px 14px rgba(0,0,0,.3)'},2:{a:46,e:23,b:46,bg:'linear-gradient(#B8BCC4,#8E939C)',ab:'#8E939C',ring:'0 3px 10px rgba(0,0,0,.25)'},3:{a:44,e:22,b:34,bg:'linear-gradient(#D98C4A,#B06A2C)',ab:'#B06A2C',ring:'0 3px 10px rgba(0,0,0,.25)'}};
const lgIni = (s) => (s.fullName || '?').split(' ').map(w => w[0]).slice(0,2).join('');

/* ⏳ RACHA-TIEMPO-V1 (09-nov-2026, opción A elegida por la usuaria): tarjeta arriba de Inicio con los MINUTOS que faltan
 * para que hoy cuente en la racha (anillo) y cuánto queda del día (hasta 11:59 pm Perú). Solo con datos reales de la nube
 * (streakInfo); no sale el domingo libre ni si el día ya contaba al entrar. Al llegar a la meta se pone verde y se oculta a los 8 s. */
function StreakNowCard({ student, todayMin, target, onGo }) {
  const [, setTk] = React.useState(0);
  const [doneAt, setDoneAt] = React.useState(null);
  const pendSeen = React.useRef(false);
  const si = student && student.streakInfo;
  const goal = (si && si.goal) || target || 15;
  const done = Math.max(todayMin || 0, (si && si.todayMin) || 0);
  const met = !!si && (!!si.todayCounts || done >= goal);
  React.useEffect(() => { const iv = setInterval(() => setTk(t => t + 1), 30000); return () => clearInterval(iv); }, []);
  React.useEffect(() => {
    if (!si) return;
    if (!met) { pendSeen.current = true; return; }
    if (pendSeen.current && !doneAt) { setDoneAt(Date.now()); const to = setTimeout(() => setTk(t => t + 1), 8200); return () => clearTimeout(to); }
  }, [met, !!si]);
  if (!si) return null;
  if (met && !(doneAt && Date.now() - doneAt < 8000)) return null;
  if (!met && si.isSunday) return null;
  const p = new Date(Date.now() - 5 * 3600e3);
  const secLeft = Math.max(0, 86400 - (p.getUTCHours() * 3600 + p.getUTCMinutes() * 60 + p.getUTCSeconds()));
  const hL = Math.floor(secLeft / 3600), mL = Math.floor((secLeft % 3600) / 60);
  const left = Math.max(1, Math.ceil(goal - done));
  const pct = Math.min(100, Math.round(done / Math.max(1, goal) * 100));
  const n = si.streak || 0, late = p.getUTCHours() >= 19, urgent = secLeft < 3600;
  if (met) return (
    <div style={{display:'flex', alignItems:'center', gap:14, borderRadius:18, padding:'14px 16px', margin:'0 0 16px', background:'linear-gradient(135deg,#43C463,#1B8A3A)', color:'#fff', boxShadow:'0 10px 26px rgba(46,168,75,.35)'}}>
      <div style={{fontSize:34}}>✅</div>
      <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize:19, lineHeight:1.2}}>¡Listo! Hoy ya cuenta para tu racha 🔥</div>
    </div>
  );
  const title = n > 0
    ? (late && !si.shieldLeft ? `🔥 ¡Tu racha de ${n} día${n === 1 ? '' : 's'} se apaga hoy!` : `🔥 Tu racha de ${n} día${n === 1 ? '' : 's'}: te faltan ${left} min hoy`)
    : '🔥 Empieza tu racha hoy';
  return (
    <div className={urgent ? 'stk-now urgent' : 'stk-now'} style={{display:'flex', alignItems:'center', gap:14, borderRadius:18, padding:16, margin:'0 0 16px', background:'linear-gradient(135deg,#FF6A00,#E11930)', color:'#fff', boxShadow:'0 10px 26px rgba(225,25,48,.35)', flexWrap:'wrap'}}>
      <div style={{width:92, height:92, borderRadius:'50%', background:`conic-gradient(#fff ${pct * 3.6}deg, rgba(255,255,255,.28) 0)`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0}}>
        <div style={{width:74, height:74, borderRadius:'50%', background:'#EF3B24', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', lineHeight:1}}>
          <b style={{fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize:30}}>{left}</b>
          <small style={{fontSize:10, fontWeight:900, textTransform:'uppercase', letterSpacing:'.05em', marginTop:2}}>min faltan</small>
        </div>
      </div>
      <div style={{flex:'1 1 220px', minWidth:0}}>
        <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize:19, lineHeight:1.2}}>{title}</div>
        <div style={{fontSize:13, fontWeight:800, marginTop:5, lineHeight:1.45}}>Llevas {Math.floor(done)} de {goal} min. Tu racha solo suma si llegas a <b>{goal} min</b> en el día.{n > 0 && si.shieldLeft ? ' Si hoy no llegas, tu escudo 🛡 de la semana cubre el día.' : ''}</div>
        <div style={{display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', marginTop:10}}>
          <span style={{display:'inline-flex', alignItems:'center', gap:6, fontSize:12, fontWeight:900, background:'rgba(0,0,0,.22)', borderRadius:10, padding:'5px 9px', whiteSpace:'nowrap'}}>⏳ El día termina en {hL > 0 ? hL + ' h ' : ''}{mL} min</span>
          <button type="button" onClick={onGo} style={{border:'none', borderRadius:24, padding:'10px 18px', minHeight:44, fontFamily:'inherit', fontWeight:900, fontSize:14, background:'#fff', color:'#B71C1C', cursor:'pointer', whiteSpace:'nowrap', flexShrink:0}}>▶ Practicar {left} min</button>
        </div>
      </div>
    </div>
  );
}

/* Fusión Racha (protagonista) + Meta de hoy (secundaria) */
function DayCard({ student, streak: streakRaw, todayMin, target }) {
  const D = window.JUCUM_DATA;
  const stLoad = streakRaw == null && !!window.JUCUM_STREAK;   // RACHA-REAL-V1: sin días de la nube = «cargando», nunca un 0 falso
  const streak = streakRaw || 0;
  const best = (student && D.getBestStreak) ? D.getBestStreak(student) : 0;
  const toBeat = best > streak ? best - streak : 0;
  const flame = streak>=7?'🔥🔥🔥':streak>=3?'🔥🔥':streak>0?'🔥':'❄️';
  const met = todayMin>=target;
  const pct = Math.min(100, Math.round(todayMin/Math.max(1,target)*100));
  const tip = streak>=7?'¡Imparable! Sigue así.':streak>=3?'¡Vas muy bien! No la rompas hoy.':streak>0?'Construye tu hábito día a día.':'Practica hoy para empezar tu racha.';
  const si = student && student.streakInfo;   // RACHA-AMABLE-V1
  return (
    <div className="scard" style={{borderTop:'4px solid #F4B400', display:'flex', flexDirection:'column'}}>
      <div style={{textAlign:'center', fontSize:10.5, fontWeight:800, letterSpacing:'.08em', textTransform:'uppercase', color:'#C28A00'}}>🔥 Tu constancia</div>
      <div style={{fontSize:30, textAlign:'center', lineHeight:1, marginTop:4}}>{stLoad ? '🔥' : flame}</div>
      <div style={{fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize:52, color:'#E58A00', textAlign:'center', lineHeight:.95}}>{stLoad ? '…' : streak}</div>
      <div style={{textAlign:'center', fontWeight:800, color:'#B26A00', fontSize:13, marginTop:2}}>{stLoad ? 'días seguidos' : streak===1?'día seguido':'días seguidos'}</div>
      <div style={{textAlign:'center', fontSize:12, fontWeight:700, color:'var(--text-soft,#6B6B6B)', marginTop:8}}>{stLoad ? 'Cargando tu racha…' : tip}</div>
      {si && <div style={{display:'flex',gap:6,flexWrap:'wrap',justifyContent:'center',marginTop:9}}>
        <span style={{fontSize:11.5,fontWeight:800,borderRadius:12,padding:'4px 10px',background:si.shieldLeft?'#E3EEFB':'#F1F3F8',color:si.shieldLeft?'#0D47A1':'#6B6B6B'}}>🛡 {si.shieldLeft ? 'Escudo disponible' : 'Escudo usado esta semana'}</span>
        {si.isSunday && <span style={{fontSize:11.5,fontWeight:800,borderRadius:12,padding:'4px 10px',background:'#E8F5E9',color:'#1B5E20'}}>😴 Hoy es domingo libre</span>}
      </div>}
      {best>0 && !stLoad && <div style={{display:'flex',alignItems:'center',gap:9,background:'#FFF8EC',border:'1px solid #F3DFB6',borderRadius:11,padding:'8px 11px',marginTop:12}}>
        <span style={{fontSize:19}}>🏆</span>
        <div style={{flex:1,textAlign:'left'}}><div style={{fontSize:12,fontWeight:800,color:'#9c5d00'}}>Tu récord: {best} {best===1?'día':'días'}</div>
        <div style={{fontSize:11,color:'#B26A00',fontWeight:700}}>{toBeat>0?`Te faltan ${toBeat} para superarlo · ¡tú puedes!`:'¡Estás en tu mejor racha! 🎉'}</div></div>
      </div>}
      <div style={{marginTop:13, borderTop:'1px dashed var(--border)', paddingTop:12}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:12,fontWeight:800,marginBottom:6}}>
          <span style={{color:'#1B5E20'}}>🎯 Meta de hoy</span><span style={{color:'#1B5E20'}}>{todayMin} / {target} min</span>
        </div>
        <div style={{height:11,background:'#E9EFE9',borderRadius:7,overflow:'hidden'}}><span style={{display:'block',height:'100%',width:pct+'%',background:'linear-gradient(90deg,#43C463,#2EA84B)',borderRadius:7}}></span></div>
        <div style={{fontSize:11,fontWeight:700,color:'var(--text-soft,#6B6B6B)',marginTop:5}}>{met?<>🎉 <b>¡Meta cumplida!</b> {si ? 'Hoy cuenta para tu racha.' : 'Sigue si quieres más XP.'}</>:<>Te faltan <b>{target-todayMin} min</b> para tu meta{si && !si.isSunday ? ' y para que hoy cuente en tu racha' : ''}.</>}</div>
      </div>
    </div>
  );
}

/* Top del grupo (simple) por XP de la semana — los próximos campeones */
function GroupTopSimple({ student, onSeeTop }) {
  const { getWeeklyRanking } = window.JUCUM_DATA;
  const ranking = getWeeklyRanking(student.group) || [];
  const myIdx = ranking.findIndex(r => r.student.id === student.id);
  const me = myIdx>=0 ? ranking[myIdx] : null;
  const ranked = me && me.xp>0;
  return (
    <div className="scard" style={{padding:16}}>
      <div style={{fontSize:10.5,fontWeight:800,letterSpacing:'.1em',textTransform:'uppercase',color:'var(--text-soft,#6B6B6B)',marginBottom:10}}>🏅 Top del grupo · esta semana</div>
      {!ranked ? (
        <div style={{background:'#F6F8FD',borderRadius:10,padding:14,fontSize:12.5,fontWeight:700,textAlign:'center',lineHeight:1.5,color:'var(--text-soft,#6B6B6B)'}}>🏁 Aún no estás en el ranking. Completa tu primera práctica para <b>entrar y competir</b>.</div>
      ) : (<>
        <div style={{display:'flex',flexDirection:'column',gap:5}}>
          {ranking.slice(0,5).map((r,i)=>{const next=i<3;const isMe=r.student.id===student.id;
            return (<div key={r.student.id} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',borderRadius:10,fontSize:13,background:next?'linear-gradient(90deg,#FFF6DD,#FFFDF5)':'#F6F8FD',border:next?'1px solid #F1DDA0':(isMe?'1px solid #C9D6F0':'1px solid transparent')}}>
              <span style={{fontWeight:800,width:22,color:next?'#C28A00':'var(--text-soft,#6B6B6B)'}}>{i+1}°</span>
              <span style={{flex:1,fontWeight:700,color:'#2A3550'}}>{isMe?'Tú':r.student.fullName.split(' ')[0]+' '+((r.student.fullName.split(' ')[1]||'')[0]||'')+'.'}</span>
              {next && <span style={{fontSize:9.5,fontWeight:800,color:'#fff',background:'#E0A400',padding:'2px 7px',borderRadius:10,textTransform:'uppercase',letterSpacing:'.04em'}}>próx. campeón</span>}
              <span style={{fontWeight:800,color:'var(--text-soft,#6B6B6B)',fontSize:12}}>{(r.xp||0).toLocaleString()} XP</span>
            </div>);})}
        </div>
        <div style={{fontSize:11,color:'var(--text-mute,#A8A8A8)',fontWeight:700,textAlign:'center',marginTop:10}}>✨ El <b style={{color:'#C28A00'}}>Top 3</b> serán los próximos campeones si siguen así</div>
        {onSeeTop && <button onClick={onSeeTop} style={{marginTop:10,width:'100%',border:'none',background:'#F6F8FD',color:'#1F3A8A',fontFamily:'inherit',fontWeight:800,fontSize:12,padding:'9px',borderRadius:10,cursor:'pointer'}}>Ver mi práctica →</button>}
      </>)}
      <HowToTopButton student={student} variant="top" />
    </div>
  );
}

/* Campeones de la semana (protagonista) + botón Reclamar premio */
function WeekChampionsCard({ student }) {
  const D = window.JUCUM_DATA;
  const [, force] = React.useReducer(x=>x+1,0);
  const [modal, setModal] = React.useState(false);
  React.useEffect(()=>{ if(D.loadLeagueFromCloud) D.loadLeagueFromCloud().then(()=>force()); }, []); // eslint-disable-line
  const champ = D.getWeekChampions(student.group);
  const champions = champ.champions || [];
  const myRank = D.championRank(student);
  const sceneBg = LG_SCENES[champ.scenario] || LG_SCENES['theme-gold'];
  const champ1 = champions.find(c=>c.rank===1);
  const myEmoji = myRank ? D.getChampionEmoji(student.group, student.id) : '';   // PERSONAJES-V1: guarda que ya reclamó; la cara es su personaje
  const podMap = [2,1,3];
  return (
    <div className="scard" style={{padding:0, overflow:'hidden', border:'none', boxShadow:'0 10px 30px rgba(20,36,89,.16)'}}>
      <div style={{background:sceneBg, color:'#fff', padding:'15px 16px 18px'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>
          <div style={{fontFamily:"'Fredoka',sans-serif",fontWeight:600,fontSize:16,textShadow:'0 1px 4px rgba(0,0,0,.45)'}}>🏆 Campeones de la semana</div>
          <span style={{fontSize:10,fontWeight:800,background:'rgba(0,0,0,.28)',padding:'3px 10px',borderRadius:20,textShadow:'0 1px 2px rgba(0,0,0,.4)'}}>Hasta el lunes</span>
        </div>
        {champions.length===0 ? (
          <div style={{marginTop:14,background:'rgba(0,0,0,.22)',borderRadius:12,padding:16,fontSize:12.5,fontWeight:700,textAlign:'center',lineHeight:1.5,textShadow:'0 1px 2px rgba(0,0,0,.4)'}}>🏁 Aún no hay campeones. ¡Practica esta semana y el lunes se corona el primer podio!</div>
        ) : (
          <div style={{display:'flex',alignItems:'flex-end',justifyContent:'center',gap:10,margin:'16px 0 4px'}}>
            {podMap.map(rk=>{const c=champions.find(x=>x.rank===rk);if(!c)return <div key={rk} style={{width:60}} />;const A=LG_AVA[rk];const isMe=c.student.id===student.id;
              return (<div key={rk} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:5}}>
                <div style={{position:'relative',width:A.a,height:A.a,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:A.a*0.4,color:'#fff',overflow:'visible',background:A.ab,border:'2.5px solid rgba(255,255,255,.6)',boxShadow:(isMe?'0 0 0 3px #fff,':'')+A.ring}}>
                  {rk===1 && <span style={{position:'absolute',top:-17,left:'50%',transform:'translateX(-50%)',fontSize:18}}>👑</span>}
                  <PjCara id={c.student.id} />
                </div>
                <div style={{width:A.a+6,height:A.b,background:A.bg,borderRadius:'8px 8px 0 0',display:'flex',alignItems:'flex-start',justifyContent:'center',paddingTop:6,fontFamily:"'Fredoka',sans-serif",fontWeight:700,fontSize:17,color:'rgba(0,0,0,.45)'}}>{rk}</div>
                <div style={{fontSize:11,fontWeight:800,color:isMe?'#FFE08A':'#fff',textShadow:'0 1px 3px rgba(0,0,0,.5)'}}>{isMe?'Tú':c.student.fullName.split(' ')[0]}</div>
              </div>);})}
          </div>
        )}
        {champions.length>0 && (myRank>0 ? (myEmoji ? (
          <div style={{marginTop:14,background:'rgba(255,255,255,.92)',borderRadius:12,padding:'11px 13px',display:'flex',alignItems:'center',gap:10,color:'#3a2a00'}}>
            <PjCara id={student.id} w={44} />
            <div style={{flex:1}}><div style={{fontSize:12.5,fontWeight:800,color:'#9c5d00'}}>🎉 Premio reclamado</div><div style={{fontSize:11,color:'#B26A00',fontWeight:700}}>Todos te ven así · fijo hasta el lunes</div></div>
            <button onClick={()=>setModal(true)} style={{border:'none',background:'rgba(0,0,0,.08)',color:'#9c5d00',fontWeight:800,fontSize:11,padding:'6px 10px',borderRadius:14,cursor:'pointer'}}>Cambiar</button>
          </div>
        ) : (
          <button onClick={()=>setModal(true)} style={{display:'block',width:'100%',marginTop:14,border:'none',cursor:'pointer',fontFamily:"'Fredoka',sans-serif",fontWeight:600,fontSize:15,color:'#3a2a00',background:'linear-gradient(135deg,#FFD75E,#F4B400)',borderRadius:13,padding:13,boxShadow:'0 6px 16px rgba(244,180,0,.4)'}}>🎁 Reclama tu premio de campeón →</button>
        )) : (
          <div style={{marginTop:14,background:'rgba(255,255,255,.14)',border:'1px solid rgba(255,255,255,.28)',borderRadius:12,padding:'11px 13px',fontSize:12,fontWeight:700,lineHeight:1.45,textShadow:'0 1px 2px rgba(0,0,0,.4)',textAlign:'center'}}>{/* INICIO-VISUAL-V1: texto más corto */}{champ1?<><b style={{color:'#FFE08A'}}>{champ1.student.fullName.split(' ')[0]}</b> eligió este escenario{champ1.emoji ? ' ' + champ1.emoji : ''} · </>:''}¡Practica para reclamar el próximo <b style={{color:'#FFE08A'}}>premio</b> 🎁!</div>
        ))}
      </div>
      {modal && <ChampionRewardModal student={student} myRank={myRank} onClose={()=>setModal(false)} onSaved={()=>{setModal(false);force();}} />}
    </div>
  );
}

function ChampionRewardModal({ student, myRank, onClose, onSaved }) {
  const D = window.JUCUM_DATA;
  const champ = D.getWeekChampions(student.group);
  const champions = champ.champions || [];
  const [pick, setPick] = React.useState(window.JUCUM_PERS.lleva(student.id));
  const [sc, setSc] = React.useState(D.getLeagueScenario(student.group));
  const isOne = myRank===1;
  const previewScene = isOne ? sc : champ.scenario;
  const save = ()=>{ D.setChampionEmoji(student.group, student.id, 'pj:' + pick); window.JUCUM_PERS.usa(student.id, pick); if(isOne) D.setLeagueScenario(student.group, sc); onSaved(); };
  const mini = (highlightMe)=>{ const podMap=[2,1,3];
    return (<div style={{borderRadius:11,overflow:'hidden'}}>
      <div style={{fontSize:10,fontWeight:800,textAlign:'center',padding:5,color:'#fff',background:'rgba(0,0,0,.25)',textShadow:'0 1px 2px rgba(0,0,0,.4)'}}>{highlightMe?'👁️ En tu panel':'En el de tus compañeros'}</div>
      <div style={{display:'flex',alignItems:'flex-end',justifyContent:'center',gap:6,padding:'6px 4px 9px',background:LG_SCENES[previewScene]}}>
        {podMap.map(rk=>{const c=champions.find(x=>x.rank===rk);if(!c)return <div key={rk} style={{width:24}}/>;const isMe=c.student.id===student.id;const em=isMe?pick:c.emoji;const z={1:{a:30,b:26},2:{a:24,b:20},3:{a:23,b:15}}[rk];const ab={1:'#C99700',2:'#8E939C',3:'#B06A2C'}[rk];const bg={1:'linear-gradient(#F4B400,#D49A00)',2:'linear-gradient(#B8BCC4,#8E939C)',3:'linear-gradient(#D98C4A,#B06A2C)'}[rk];
          return (<div key={rk} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:3}}>
            <div style={{width:z.a,height:z.a,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,color:'#fff',fontSize:em?z.a*0.55:z.a*0.42,background:em?'rgba(255,255,255,.18)':ab,border:'2px solid rgba(255,255,255,.6)',boxShadow:(isMe&&highlightMe)?'0 0 0 2px #fff':'none'}}><PjCara id={c.student.id} k={isMe?pick:undefined} /></div>
            <div style={{width:z.a+4,height:z.b,background:bg,borderRadius:'5px 5px 0 0',display:'flex',alignItems:'flex-start',justifyContent:'center',paddingTop:3,fontFamily:"'Fredoka',sans-serif",fontWeight:700,fontSize:11,color:'rgba(0,0,0,.45)'}}>{rk}</div>
            <div style={{fontSize:8.5,fontWeight:800,color:(isMe&&highlightMe)?'#FFE08A':'#fff',textShadow:'0 1px 2px rgba(0,0,0,.5)'}}>{isMe?'Tú':c.student.fullName.split(' ')[0]}</div>
          </div>);})}
      </div>
    </div>);
  };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{maxWidth:500}} onClick={e=>e.stopPropagation()}>
        <div className="modal-head" style={{background:LG_SCENES[previewScene]}}>
          <div className="modal-title" style={{color:'#fff'}}>🎁 Reclama tu premio</div>
          <div className="modal-date" style={{color:'rgba(255,255,255,.9)'}}>Quedaste {myRank}.° — mira cómo te verán todos mientras eliges.</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{background:'#F4F7FD',border:'1px solid var(--border)',borderRadius:13,padding:12,marginBottom:16}}>
            <div style={{fontSize:10.5,fontWeight:800,textTransform:'uppercase',letterSpacing:'.05em',color:'var(--text-soft,#6B6B6B)',textAlign:'center',marginBottom:9}}>✨ Vista previa en vivo</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>{mini(true)}{mini(false)}</div>
          </div>
          <div style={{fontFamily:"'Fredoka',sans-serif",fontWeight:600,fontSize:14,color:'#9c5d00'}}>🎭 Tu personaje en el podio</div>
          <div style={{fontSize:12,fontWeight:700,color:'#B26A00',margin:'2px 0 10px'}}>Será tu cara en el podio. <b>Solo tú</b> cambias el tuyo.</div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:9}}>
            {window.JUCUM_PERS.lista(student).filter(q=>q[1]===0||q[4]>=q[3]||window.JUCUM_PERS.est(student.id).g[q[0]]).map(([e])=> <button key={e} title={window.JUCUM_PERS.N[e][0]} aria-label={window.JUCUM_PERS.N[e][0]} aria-pressed={pick===e} onClick={()=>setPick(e)} style={{padding:0,minWidth:0,border:pick===e?'3px solid #F4B400':'3px solid transparent',background:'none',borderRadius:'50%',cursor:'pointer'}}><PjCara k={e} /></button>)}
          </div>
          {isOne && <><div style={{borderTop:'1px solid #EEE',margin:'16px 0 14px'}}></div>
            <div style={{fontFamily:"'Fredoka',sans-serif",fontWeight:600,fontSize:14,color:'#1F3A8A'}}>👑 Escenario del grupo</div>
            <div style={{fontSize:12,fontWeight:700,color:'#6E59A8',margin:'2px 0 8px'}}>Como 1.°, tú eliges el fondo. <b>Todo el grupo lo verá.</b></div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:7}}>
              {LG_SCENE_META.map(([k,em,l])=>{const on=sc===k;return <button key={k} onClick={()=>setSc(k)} style={{position:'relative',height:50,borderRadius:10,border:on?'2px solid #1F3A8A':'2px solid transparent',boxShadow:on?'0 0 0 2px rgba(31,58,138,.3)':'none',cursor:'pointer',overflow:'hidden',background:LG_SCENES[k],color:'#fff',fontFamily:'inherit',fontWeight:800,fontSize:9.5,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',padding:'0 0 4px',textShadow:'0 1px 2px rgba(0,0,0,.6)'}}>{on&&<span style={{position:'absolute',top:2,right:4,fontSize:10}}>✓</span>}<span style={{fontSize:15}}>{em}</span>{l}</button>;})}
            </div></>}
          <div style={{display:'flex',alignItems:'center',gap:10,marginTop:14,background:'#FFFDF6',border:'1px solid #F0C66B',borderRadius:11,padding:'9px 12px'}}>
            <PjCara k={pick} w={44} />
            <div style={{fontSize:12.5,fontWeight:800,color:'#9c5d00'}}>Con este te verán todos<small style={{display:'block',fontWeight:700,color:'#B26A00',fontSize:12}}>{window.JUCUM_PERS.N[pick][0]}</small></div>
            <button onClick={save} style={{marginLeft:'auto',border:'none',background:'#F4B400',color:'#3a2a00',fontFamily:"'Fredoka',sans-serif",fontWeight:600,fontSize:13,padding:'9px 18px',borderRadius:16,cursor:'pointer'}}>Guardar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Top del grupo — podio competitivo + 4.°/5.° + a quién perseguir */
function Podium({ student, onSeeTop }) {
  const { getComplianceRanking } = window.JUCUM_DATA;
  const ranking = getComplianceRanking(student.group) || [];
  const myIdx = ranking.findIndex(r => r.student.id === student.id);
  const me = myIdx >= 0 ? ranking[myIdx] : null;
  // Entra al ranking si tiene dominio O ya ganó XP (p.ej. por tiempo de lectura).
  const ranked = me && (me.score > 0 || me.xp > 0);
  const ini = (s) => (s.fullName || '?').split(' ').map(w => w[0]).slice(0,2).join('');
  const podMap = [['p2',1],['p1',0],['p3',2]]; // visual: 2.° izq · 1.° centro · 3.° der
  const barH = { p1:62, p2:46, p3:34 }, barBg = { p1:'linear-gradient(#F4B400,#D49A00)', p2:'linear-gradient(#B8BCC4,#8E939C)', p3:'linear-gradient(#D98C4A,#B06A2C)' }, avaBg = { p1:'#C99700', p2:'#8E939C', p3:'#B06A2C' };
  const ahead = myIdx > 0 ? ranking[myIdx - 1] : null;
  return (
    <div className="scard" style={{background:'linear-gradient(150deg,#21408F,#152459)', border:'none', color:'#fff', position:'relative', overflow:'hidden'}}>
      <div style={{position:'absolute', top:-30, right:-30, width:120, height:120, background:'radial-gradient(circle,rgba(244,180,0,.4),transparent 70%)'}}></div>
      <div style={{fontSize:11, fontWeight:800, letterSpacing:'.06em', textTransform:'uppercase', color:'rgba(255,255,255,.6)'}}>Top de tu grupo</div>
      {!ranked ? (
        <div style={{position:'relative', zIndex:1, marginTop:12, background:'rgba(255,255,255,.1)', border:'1px solid rgba(255,255,255,.16)', borderRadius:12, padding:16, fontSize:13, fontWeight:700, lineHeight:1.5, textAlign:'center'}}>
          🏁 Aún no estás en el ranking.<br/>Completa tu primera práctica para <b>entrar y competir</b>.
        </div>
      ) : (
        <>
          <div style={{display:'flex', alignItems:'flex-end', justifyContent:'center', gap:8, margin:'14px 0 12px', position:'relative', zIndex:1}}>
            {podMap.map(([cls, idx]) => {
              const r = ranking[idx]; if (!r) return null;
              const isMe = r.student.id === student.id;
              return (
                <div key={cls} style={{display:'flex', flexDirection:'column', alignItems:'center', gap:5}}>
                  <div style={{width:34, height:34, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:12, color:'#fff', background:avaBg[cls], border:'2px solid rgba(255,255,255,.5)', boxShadow:isMe?'0 0 0 3px rgba(244,180,0,.6)':'none'}}>{ini(r.student)}</div>
                  <div style={{width:54, height:barH[cls], background:barBg[cls], borderRadius:'8px 8px 0 0', display:'flex', alignItems:'flex-start', justifyContent:'center', paddingTop:6, fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize:16, color:'rgba(0,0,0,.5)'}}>{idx+1}</div>
                  <div style={{fontSize:10.5, fontWeight:800, color:'rgba(255,255,255,.85)'}}>{isMe ? 'Tú' : r.student.fullName.split(' ')[0]}</div>
                </div>
              );
            })}
          </div>
          {ranking.length > 3 && (
            <div style={{position:'relative', zIndex:1, display:'flex', flexDirection:'column', gap:5, marginBottom:10}}>
              {ranking.slice(3,5).map((r, i) => (
                <div key={r.student.id} style={{display:'flex', alignItems:'center', gap:10, background:r.student.id===student.id?'rgba(244,180,0,.18)':'rgba(255,255,255,.08)', borderRadius:9, padding:'7px 11px', fontSize:12.5}}>
                  <span style={{fontWeight:800, color:'rgba(255,255,255,.6)', width:18}}>{i+4}°</span>
                  <span style={{flex:1, fontWeight:700}}>{r.student.id===student.id?'Tú':r.student.fullName}</span>
                  <span style={{fontWeight:800, color:'rgba(255,255,255,.7)', fontSize:11.5}}>{r.score}%</span>
                </div>
              ))}
            </div>
          )}
          <div style={{display:'flex', alignItems:'center', gap:10, background:'rgba(255,255,255,.1)', border:'1px solid rgba(255,255,255,.16)', borderRadius:12, padding:'9px 12px', position:'relative', zIndex:1}}>
            <span style={{fontSize:18}}>🎯</span>
            <div style={{flex:1, fontSize:12, fontWeight:700, lineHeight:1.35}}>
              {myIdx === 0 ? <>¡Vas <b style={{color:'#F4B400'}}>1.°</b>! Mantén el ritmo para no perderlo.</>
                : ahead ? <>Te falta poco para alcanzar a <b style={{color:'#F4B400'}}>{ahead.student.fullName.split(' ')[0]}</b> y subir al <b style={{color:'#F4B400'}}>{myIdx}.°</b></>
                : <>Sigue practicando para subir.</>}
            </div>
            {onSeeTop && <button onClick={onSeeTop} style={{fontSize:11.5, fontWeight:800, background:'#fff', color:'#1F3A8A', borderRadius:16, padding:'6px 12px', border:'none', cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap'}}>Ver el top →</button>}
          </div>
        </>
      )}
    </div>
  );
}

/* Ruta de módulos — mapa con desbloqueo secuencial (escala a 7+)
 * · verde sólido ✓ = módulo completado · anillo que se rellena = % de avance
 * · “Aquí vas” + borde azul SOLO en el módulo actual (el último activo)
 * · A1/A2 muestran el emoji del módulo en vez del número · 🔁 = repaso pendiente */
function ModuleRoute({ student, selectedId, onSelect }) {
  const route = window.JUCUM_DATA.getModuleRoute(student);
  let lastCur = -1;
  /* “Aquí vas” = el último módulo APERTURADO por la profesora, aunque ya esté completo
     (23-ago-2026) — antes se regresaba a un módulo anterior con pendientes. */
  route.forEach((x, i) => { if (!x.placeholder && x.active) lastCur = i; });
  if (lastCur < 0) route.forEach((x, i) => { if (x.state === 'cur') lastCur = i; });
  if (lastCur < 0) lastCur = 0;
  /* ⭕ 29-sep-2026 · “Aquí vas” = el módulo de clase del grupo (último prendido o 📌 fijado por el profesor) */
  try { const cls = window.JUCUM_DATA.getClassModuleId && window.JUCUM_DATA.getClassModuleId(student.group); const ci = route.findIndex(x => !x.placeholder && x.active && x.mod.id === cls); if (ci >= 0) lastCur = ci; } catch (e) {}
  const useEmoji = student.level === 'a1' || student.level === 'a2';
  /* ⭕ 29-sep-2026 · A1/A2 = RUEDA del nivel (Espejo v2, opción B elegida por la usuaria): se entra por cualquier módulo, sin inicio ni final → prohibido volver a M1/M2/“Módulo N de M” o candados de orden aquí. */
  if (useEmoji) return <ModuleWheel student={student} route={route} lastCur={lastCur} selectedId={selectedId} onSelect={onSelect} />;
  const BDG = window.JUCUM_BADGES;
  const badges = (BDG && BDG.enabledFor(student)) ? BDG.list(student) : [];
  const hasBadge = (id) => badges.some(b => b.mod.id === id && b.earned);
  const badgeOf = (id) => badges.find(b => b.mod.id === id);
  /* 🎁 PREA1-PLAN7-V1 · el módulo tiene un tema desbloqueado como premio que el alumno aún no hace */
  const progRG = window.JUCUM_DATA.getStudentProgress(student.id) || { completed: {} };
  const regaloPend = (m) => { try { if (!window.prea1Desbloqueados || m.placeholder) return false; const set = window.prea1Desbloqueados(student, m, progRG.completed); return [...set].some(id => !progRG.completed[`${m.id}:${id}`]); } catch (e) { return false; } };
  return (
    <div style={{background:'#fff', border:'1px solid var(--border)', borderRadius:16, padding:'14px 8px 6px', marginTop:4}}>
      <div style={{fontSize:11, fontWeight:800, letterSpacing:'.06em', textTransform:'uppercase', color:'var(--text-mute,#A8A8A8)', margin:'0 10px 4px'}}>🗺️ Tu ruta · Módulo {lastCur + 1} de {route.length} · toca un módulo para ver su contenido</div>
      <div style={{display:'flex', overflowX:'auto', padding:'16px 6px 10px', gap:0}}>
        {route.map((x, i) => {
          const sel = x.mod.id === selectedId;
          const done = x.state === 'done';
          const lock = x.state === 'lock';
          const isCur = i === lastCur && !lock;
          const pct = x.total ? Math.round(((x.doneCount || 0) / x.total) * 100) : 0;
          const gold = hasBadge(x.mod.id);
          const nextGold = i < route.length - 1 && gold && hasBadge(route[i + 1].mod.id);
          const bd = gold ? badgeOf(x.mod.id) : null;
          const face = gold ? (x.mod.emoji || '🏅') : done ? '✓' : lock ? '🔒' : (useEmoji && x.mod.emoji ? x.mod.emoji : (i + 1));
          const ring = gold ? 'radial-gradient(circle at 35% 30%,#FFF0B8,#E0AE1E 60%,#B8860B)' : done ? '#2EA84B' : lock ? '#EDE9DE' : `conic-gradient(#2EA84B ${pct * 3.6}deg, #E3E9F8 0deg)`;
          return (
            <button key={x.mod.id} onClick={() => onSelect(x.mod.id)} style={{flex:'none', width:108, display:'flex', flexDirection:'column', alignItems:'center', gap:7, position:'relative', cursor:'pointer', background:'none', border:'none', fontFamily:'inherit', padding:0}}>
              {isCur && <span style={{position:'absolute', top:-14, fontSize:9, fontWeight:800, background:'#1F3A8A', color:'#fff', padding:'2px 7px', borderRadius:10, whiteSpace:'nowrap', zIndex:2}}>Aquí vas</span>}
              {!x.placeholder && regaloPend(x.mod) && <span title="🎁 Desbloqueaste un tema nuevo aquí" style={{position:'absolute', top:-6, left:24, width:20, height:20, borderRadius:'50%', background:'#FFF3C4', fontSize:11, display:'flex', alignItems:'center', justifyContent:'center', zIndex:3, border:'2px solid #E0AE1E'}}>🎁</span>}
              {x.hasReview && <span title="Tienes un repaso pendiente aquí" style={{position:'absolute', top:-4, right:26, width:17, height:17, borderRadius:'50%', background:'#5B3FA0', color:'#fff', fontSize:9, display:'flex', alignItems:'center', justifyContent:'center', zIndex:3, border:'2px solid #fff'}}>🔁</span>}
              {i < route.length - 1 && <span style={{position:'absolute', top:24, left:78, width:54, height:nextGold ? 4 : 3, background:nextGold ? 'linear-gradient(90deg,#E0AE1E,#F5D36B)' : (done||gold)?'#2EA84B':'var(--border)', borderRadius:2, zIndex:0}}></span>}
              <span title={gold ? `🏅 Módulo conseguido${bd && bd.score != null ? ' · ' + bd.score : ''}` : undefined} style={{width:48, height:48, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', background:ring, zIndex:1, border: isCur ? '3px solid #1F3A8A' : gold ? '3px solid #A67C00' : '3px solid #fff', boxShadow: sel ? '0 0 0 4px rgba(242,148,30,.35)' : 'none'}}>
                <span style={{width:34, height:34, borderRadius:'50%', background: (done || gold) ? 'transparent' : '#fff', color: gold ? '#5C4300' : done ? '#fff' : lock ? '#A8A8A8' : '#1F3A8A', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize: (gold || (useEmoji && !done && !lock)) ? 17 : 15}}>{face}</span>
              </span>
              <span style={{fontSize:10.5, fontWeight:800, color:lock?'var(--text-mute,#A8A8A8)':'var(--text-soft,#6B6B6B)', textAlign:'center', lineHeight:1.2, maxWidth:98}}>M{i + 1}<br/>{x.mod.name}{gold ? <span style={{display:'block', color:'#9A7400', fontSize:9.5, marginTop:1}}>🏅 Conseguido{bd && bd.score != null ? ' · ' + bd.score : ''}</span> : (!done && !lock && <span style={{display:'block', color:'#2EA84B', fontSize:9.5, marginTop:1}}>{pct}% completado</span>)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ⭕ Rueda del nivel (A1/A2): cada módulo es un tramo del anillo; se completa el nivel al cerrar el círculo */
function ModuleWheel({ student, route, lastCur, selectedId, onSelect }) {
  const BDG = window.JUCUM_BADGES;
  const badges = (BDG && BDG.enabledFor(student)) ? BDG.list(student) : [];
  const badgeOf = (id) => badges.find(b => b.mod.id === id && b.earned);
  const lv = (window.JUCUM_DATA.LEVELS[student.level] || {}).code || String(student.level || '').toUpperCase();
  const items = route.map((x, i) => {
    const bd = badgeOf(x.mod.id);
    const pct = x.total ? Math.round(((x.doneCount || 0) / x.total) * 100) : 0;
    const kind = bd ? 'gold' : x.state === 'done' ? 'done' : x.placeholder ? 'soon' : x.state === 'lock' ? 'lock' : 'open';
    return { x, i, bd, pct, kind, isCur: i === lastCur && x.state !== 'lock' };
  });
  /* El módulo que se cursa AHORA va siempre arriba (12 en punto) y primero en la lista; el resto sigue el giro del círculo. */
  const st0 = items.findIndex(it => it.isCur);
  if (st0 > 0) items.push(...items.splice(0, st0));
  const n = items.length || 1, seg = 360 / n, gap = n > 1 ? 2 : 0;
  const stops = [];
  items.forEach((it, i) => {
    const a0 = i * seg, a1 = a0 + seg - gap;
    if (it.kind === 'gold') stops.push(`#E0AE1E ${a0}deg ${a1}deg`);
    else if (it.kind === 'done') stops.push(`#2EA84B ${a0}deg ${a1}deg`);
    else if (it.kind === 'open') { const m = a0 + (a1 - a0) * it.pct / 100; stops.push(`#2EA84B ${a0}deg ${m}deg`, `#D6E4FA ${m}deg ${a1}deg`); }
    else stops.push(`#E6EBF2 ${a0}deg ${a1}deg`);
    if (gap) stops.push(`#fff ${a1}deg ${a0 + seg}deg`);
  });
  const got = items.filter(it => it.kind === 'gold' || it.kind === 'done').length;
  const W = 200, R = 74, ND = n > 6 ? 40 : 48;
  const faceBg = (it) => it.kind === 'gold' ? 'radial-gradient(circle at 35% 30%,#FFF0B8,#E0AE1E 60%,#B8860B)' : it.kind === 'done' ? '#E8F5E9' : (it.kind === 'lock' || it.kind === 'soon') ? '#F4F6F9' : '#fff';
  const faceBd = (it) => it.isCur ? '3px solid #1F3A8A' : it.kind === 'gold' ? '3px solid #A67C00' : it.kind === 'done' ? '3px solid #2EA84B' : (it.kind === 'lock' || it.kind === 'soon') ? '3px dashed #C3CCDA' : '3px solid #C5D6F2';
  const status = (it) => it.kind === 'gold' ? <span style={{color:'#9A7400'}}>🏅 Conseguido{it.bd.score != null ? ' · ' + it.bd.score : ''}</span>
    : it.kind === 'done' ? <span style={{color:'#1E7B3A'}}>✓ Completado</span>
    : it.kind === 'soon' ? <span style={{color:'#8A94A6'}}>Próximamente</span>
    : it.kind === 'lock' ? <span style={{color:'#8A94A6'}}>Por conseguir</span>
    : <span style={{color:'#1E9E45'}}>{it.isCur ? 'Aquí vas · ' : ''}{it.pct}%</span>;
  return (
    <div style={{background:'#fff', border:'1px solid var(--border)', borderRadius:16, padding:'14px 14px 16px', marginTop:4, display:'flex', flexDirection:'column', gap:10}}>
      <div style={{fontSize:11, fontWeight:800, letterSpacing:'.06em', textTransform:'uppercase', color:'var(--text-mute,#A8A8A8)'}}>⭕ Tu nivel {lv} · cierra el círculo · toca un módulo para ver su contenido</div>
      <div style={{display:'flex', gap:22, alignItems:'center', flexWrap:'wrap'}}>
        <div style={{position:'relative', width:W, height:W, flex:'none', margin:'0 auto'}}>
          <div style={{position:'absolute', inset:26, borderRadius:'50%', background:`conic-gradient(${stops.join(',')})`, WebkitMask:'radial-gradient(circle,transparent 58%,#000 59%)', mask:'radial-gradient(circle,transparent 58%,#000 59%)'}}></div>
          <div style={{position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center', pointerEvents:'none'}}>
            <b style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:28, color:'#0D1B5A', lineHeight:1}}>{got}/{items.length}</b>
            <span style={{fontSize:11, fontWeight:800, color:'#6B7486'}}>módulos</span>
          </div>
          {items.map((it, i) => {
            const a = (i * seg + seg / 2) * Math.PI / 180;
            const sel = it.x.mod.id === selectedId;
            return (
              <button key={it.x.mod.id} type="button" onClick={() => onSelect(it.x.mod.id)} title={it.x.mod.name} style={{position:'absolute', left:W / 2 + R * Math.sin(a) - ND / 2, top:W / 2 - R * Math.cos(a) - ND / 2, width:ND, height:ND, borderRadius:'50%', background:faceBg(it), border:faceBd(it), boxShadow: it.isCur ? '0 0 0 4px #F9DDB8' : 'none', outline: sel ? '3px solid #64B5F6' : 'none', outlineOffset:3, display:'flex', alignItems:'center', justifyContent:'center', fontSize: ND > 44 ? 20 : 17, cursor:'pointer', padding:0, fontFamily:'inherit'}}>
                <span style={{filter:(it.kind === 'lock' || it.kind === 'soon') ? 'grayscale(1)' : 'none', opacity:(it.kind === 'lock' || it.kind === 'soon') ? .55 : 1}}>{it.x.mod.emoji || '📦'}</span>
                {it.x.hasReview && <span title="Tienes un repaso pendiente aquí" style={{position:'absolute', top:-6, right:-6, width:17, height:17, borderRadius:'50%', background:'#5B3FA0', color:'#fff', fontSize:9, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid #fff'}}>🔁</span>}
              </button>
            );
          })}
        </div>
        <div style={{flex:1, minWidth:230, display:'flex', flexDirection:'column', gap:6}}>
          {items.map(it => {
            const sel = it.x.mod.id === selectedId;
            const dot = it.kind === 'gold' ? '#E0AE1E' : (it.kind === 'done' || it.kind === 'open') ? '#2EA84B' : '#D3DAE5';
            return (
              <button key={it.x.mod.id} type="button" onClick={() => onSelect(it.x.mod.id)} style={{display:'flex', alignItems:'center', gap:10, padding:'9px 12px', minHeight:44, borderRadius:12, border:`1.5px solid ${sel ? '#64B5F6' : '#EEF1F5'}`, background:sel ? '#F2F8FF' : '#FAFBFD', cursor:'pointer', fontFamily:'inherit', textAlign:'left', fontSize:13, fontWeight:800, color:'#33415C'}}>
                <span style={{width:12, height:12, borderRadius:'50%', background:dot, flex:'none'}}></span>
                <span style={{flex:1, minWidth:0}}>{it.x.mod.emoji || '📦'} {it.x.mod.name}</span>
                <span style={{fontSize:12, fontWeight:800, whiteSpace:'nowrap', flex:'none'}}>{status(it)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* Mensaje inteligente de la meta (según el día del alumno) */
function MetaSmartMessage({ metaMet, hasPending, minsLeft, onReview }) {
  if (metaMet && hasPending) {
    return <div style={{display:'flex', alignItems:'center', gap:11, background:'#E8F5E9', border:'1px solid #A5D6A7', borderRadius:14, padding:'12px 15px', fontSize:13, fontWeight:700, color:'#1B5E20', lineHeight:1.4, marginTop:14}}><span style={{fontSize:20}}>🎉</span><div>¡Cumpliste tu meta! Pero aún te quedan prácticas de hoy. El repaso rinde más el mismo día — <b>termínalas</b> 💪</div></div>;
  }
  if (!metaMet && !hasPending) {
    return <div style={{display:'flex', alignItems:'center', gap:11, background:'#FFF7E8', border:'1px solid #F0C66B', borderRadius:14, padding:'12px 15px', fontSize:13, fontWeight:700, color:'#9c5d00', lineHeight:1.4, marginTop:14}}><span style={{fontSize:20}}>🔁</span><div>Ya terminaste lo de hoy 🙌 Te faltan <b>{minsLeft} min</b> de meta — refuerza con un repaso para fijar lo aprendido.</div>{onReview && <button onClick={onReview} style={{marginLeft:'auto', fontSize:12, fontWeight:800, color:'#fff', background:'#F9A825', borderRadius:16, padding:'7px 13px', border:'none', cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap'}}>Empezar repaso</button>}</div>;
  }
  if (!metaMet) {
    return <div style={{display:'flex', alignItems:'center', gap:11, background:'#EDF1FB', border:'1px solid #C9D6F0', borderRadius:14, padding:'12px 15px', fontSize:13, fontWeight:700, color:'#152459', lineHeight:1.4, marginTop:14}}><span style={{fontSize:20}}>🎯</span><div>Te faltan <b>{minsLeft} min</b> para tu meta. Sigue con tu práctica de hoy 💪</div></div>;
  }
  return null;
}

/* ════════ PASO 5 · "Refuerzo" · práctica extra OPCIONAL ════════
 * Bloque al final de "Mi práctica". Ofrece repetir actividades YA aprobadas
 * para fijar lo aprendido. Es opcional: se enmarca distinto (no obligatorio,
 * no cuenta para el desbloqueo). Se realza cuando al alumno le falta meta y ya
 * no tiene pendientes obligatorios — así completa su meta repasando. */
function RefuerzoSection({ student, highlight }) {
  const D = window.JUCUM_DATA;
  const pool = (D.getRefuerzo ? D.getRefuerzo(student, 6) : []);
  if (!pool.length) return null;
  const mods = D.MODULE_CATALOG[student.level] || [];
  const todayISO = peruDayKey();
  /* UNA propuesta de refuerzo POR DÍA (pedido de la usuaria: antes salían 3 fijas
   * y nunca "disminuían"). Se rota por día sobre el pool y se CONGELA por
   * alumno+día en localStorage para que no cambie al completarla ni al recargar. */
  const RKEY = 'jucum_refz_v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(RKEY) || '{}'); } catch {}
  const k = student.id + ':' + todayISO;
  let pick = pool.find(it => saved[k] === it.moduleId + ':' + it.activityId);
  if (!pick) {
    const dayN = Math.floor((Date.parse(todayISO + 'T00:00:00Z')) / 86400000);
    pick = pool[dayN % pool.length];
    try { localStorage.setItem(RKEY, JSON.stringify({ [k]: pick.moduleId + ':' + pick.activityId })); } catch {}
  }
  const items = [pick];
  // ✓ del DÍA (hora Perú): si repitió el refuerzo HOY, se le muestra — antes no
  // había ningún indicativo y el alumno no sabía si ya lo había terminado.
  const prog = D.getStudentProgress(student.id);
  const doneToday = items.map(it => {
    const e = prog.completed[`${it.moduleId}:${it.activityId}`];
    return !!(e && e.date && new Date(Date.parse(e.date) - PERU_MS).toISOString().slice(0, 10) === todayISO);
  });
  const doneN = doneToday.filter(Boolean).length;
  const allDone = doneN === items.length;
  const go = (it) => {
    const mod = mods.find(m => m.id === it.moduleId);
    const a = mod && (mod.activities || []).find(x => x.id === it.activityId);
    const href = a ? linkFor(a, mod, student.id) : null;
    if (href) openMat(href);
  };
  return (
    <div style={{marginTop:24}}>
      <div style={{display:'flex', alignItems:'center', gap:8, margin:'0 2px 10px'}}>
        <span style={{fontSize:17}}>💪</span>
        <h2 style={{fontFamily:"'Fredoka',sans-serif", fontSize:17, margin:0}}>Refuerzo <span style={{fontSize:12.5, fontWeight:700, color:'var(--text-soft)'}}>· tu propuesta de hoy</span></h2>
      </div>
      <div className="scard" style={{padding:0, overflow:'hidden', borderColor: allDone ? '#A5D6A7' : highlight ? '#9BC9F0' : '#E6DEC9', borderStyle: allDone ? 'solid' : 'dashed'}}>
        <div style={{padding:'12px 15px', display:'flex', alignItems:'center', gap:11, background: allDone ? '#E9F7EA' : highlight ? '#EDF3FC' : '#FBF8F0', borderBottom: allDone ? '1px solid #BFE3C3' : '1px dashed ' + (highlight ? '#9BC9F0' : '#E6DEC9')}}>
          <span style={{fontSize:20}}>{allDone ? '🎉' : highlight ? '🎯' : '✨'}</span>
          <div style={{flex:1, fontSize:12.8, fontWeight:700, color: allDone ? '#1B5E20' : highlight ? '#1B3B6F' : 'var(--text-soft)', lineHeight:1.4}}>
            {allDone
              ? <>¡Terminaste tu refuerzo de hoy! Repetir lo aprendido lo fija para siempre 🧠 Mañana te propondré otro.</>
              : highlight
                ? <>¿Te falta meta y ya no tienes pendientes? <b>Refuerza</b> lo que más te costó — cuenta para tu meta y fija lo aprendido.</>
                : <>Tu refuerzo de hoy: opcional, pero repetir lo aprendido lo asienta para siempre 🧠 Cada día te propongo uno distinto.</>}
          </div>
          {doneN > 0 && <span style={{fontSize:11.5, fontWeight:800, color:'#fff', background:'#2EA84B', borderRadius:14, padding:'4px 10px', whiteSpace:'nowrap'}}>✓ hecho</span>}
        </div>
        <div style={{padding:'10px 13px', display:'flex', flexDirection:'column', gap:7}}>
          {items.map((it, i) => (
            <button key={i} type="button" onClick={() => go(it)} className="al-item open" style={{width:'100%', textAlign:'left', font:'inherit', cursor:'pointer', ...(doneToday[i] ? {background:'#F2FAF3', borderColor:'#BFE3C3'} : {})}}>
              <span className="al-num" style={doneToday[i] ? {background:'#2EA84B', color:'#fff', borderColor:'#2EA84B'} : {background:'#EFE7F7', color:'#6C4FB0', borderColor:'#D6C9EC'}}>{doneToday[i] ? '✓' : '↻'}</span>
              <span className="al-ico">{typeIcon(it.type)}</span>
              <span className="al-name">{it.name}<ModChip student={student} moduleId={it.moduleId} /><span style={{display:'block', fontSize:11, fontWeight:700, color: doneToday[i] ? '#2E7D32' : 'var(--text-soft)', marginTop:1}}>{doneToday[i] ? '✓ Refuerzo hecho hoy — ¡bien ahí!' : it.moduleName + (it.group ? ' · ' + it.group : '')}</span></span>
              <span className="al-score" style={{background:'#F0ECE0', color:'#8A7F6A'}}>{it.pct}%</span>
              <span className="al-arr">→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Encabezado de sección de "Mi práctica" — chip de color + título + línea fina.
 * Da identidad de color a cada bloque (práctica/repaso/actividades) de forma sutil. */
function PracHead({ emoji, title, color, tint, line }) {
  return (
    <div style={{display:'flex', alignItems:'center', gap:10, margin:'26px 2px 12px', paddingBottom:8, borderBottom:`1.5px solid ${line}`}}>
      <span style={{fontSize:17, width:32, height:32, borderRadius:9, background:tint, display:'inline-flex', alignItems:'center', justifyContent:'center', flexShrink:0}}>{emoji}</span>
      <h2 style={{fontFamily:"'Fredoka',sans-serif", fontSize:17, margin:0, color}}>{title}</h2>
    </div>
  );
}

/* ════════ Vista "Mi práctica" — ruta + temas + repaso + por mejorar ════════ */
function NeuroCoach({ student, defaultOpen, startTopic }) {
  const [open, setOpen] = React.useState(!!defaultOpen || startTopic != null);
  const [topic, setTopic] = React.useState(startTopic != null ? startTopic : null);
  /* 🎯 El mínimo para aprobar NO es 75% en todos los niveles (Pre-A1 75 · A1 78 ·
   * A2 85; manda la nube). Decirle 75% al alumno hacía que un 80% en A2 se sintiera un error de
   * la plataforma: «la hice y no me sale terminada». (22-ago-2026) */
  const thrN = (() => { try { return window.JUCUM_DATA.passThreshold(student.level, student.group); } catch (e) { return 75; } })();
  /* ⚡ XP-EXPLICA-V1 (23-oct-2026) · “Practico 40 min y mi XP no sube” (caso Valentino). La usuaria
   * decidió NO cambiar el XP: solo explicarlo. Lo que el alumno YA cobró esta semana sale de las
   * mismas reglas de data.js (activityEarnedXP = 1 vez por material · weeklyReEarnXP = 1 vez por
   * material por SEMANA vía __JEC_WEEKS). Solo lee. El chip ⚡ de NeuroHoy abre este tema (startTopic 0). */
  const mixOn = !!(window.JUCUM_MIX && window.JUCUM_MIX.enabledFor && window.JUCUM_MIX.enabledFor(student));
  const xpWeek = (() => {
    try {
      const D = window.JUCUM_DATA, dayOf = (ms) => new Date(ms - PERU_MS).toISOString().slice(0, 10);
      const t0 = Date.parse(peruDayKey() + 'T12:00:00Z'), wd = (new Date(t0).getUTCDay() + 6) % 7;
      const wk = ((window.__JEC_WEEKS || {})[student.id] || {})[dayOf(t0 - wd * 864e5)] || {};
      const done = (D.getStudentProgress(student.id) || {}).completed || {}, names = [];
      Object.keys(wk).forEach(key => {
        const e = done[key]; if (!e) return;
        const [mId, aId] = key.split(':'); let a = null;
        Object.keys(D.MODULE_CATALOG || {}).forEach(l => (D.MODULE_CATALOG[l] || []).forEach(m => { if (!a && m.id === mId) a = (m.activities || []).find(x => x.id === aId) || null; }));
        if (!a || a.type === 'story' || a.type === 'dialog') return;
        if (a.type !== 'summary' && a.type !== 'quizlet' && !D.entryPassed(e, student.level, student.group)) return;
        const u = String(a.url || ''), t = String(a.name || '').match(/\bT\d+[a-z]?\b/i);
        const k = /identify\.html/i.test(u) ? 'Identify' : /transform\.html/i.test(u) ? 'Transform' : /fill\.html/i.test(u) ? 'Fill in' : '';
        const n = (t && k) ? t[0] + ' · ' + k : ({ reading: 'Lectura', listening: 'Listening', quizlet: 'Quizlet', summary: 'Resumen' })[a.type] || String(a.name || '').split('·')[0].trim().slice(0, 24);
        if (n && !names.includes(n)) names.push(n);
      });
      if (!names.length) return null;
      const nx = new Date(t0 + (7 - wd) * 864e5), s = names.length > 3 ? names.slice(0, 2) : names, list = [];
      s.forEach((x, i) => { if (i) list.push(i === s.length - 1 && names.length <= 3 ? ' y ' : ', '); list.push(<b key={i}>{x}</b>); });
      if (names.length > 3) list.push(' y ' + (names.length - 2) + ' más');
      return { list, one: names.length === 1, next: nx.getUTCDate() + ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'][nx.getUTCMonth()] };
    } catch (e) { return null; }
  })();
  const QA = [
    { q:'⚡ ¿Cómo subo mi XP?', a:<span>
      {xpWeek && <span style={{display:'block', background:'#FFF8E1', border:'1.5px dashed #E9C45A', borderRadius:10, padding:'8px 11px', marginBottom:8, color:'#5A3E00'}}>📌 Esta semana ya ganaste el XP de {xpWeek.list}. {xpWeek.one ? 'Repetirla' : 'Repetirlas'} entrena tu memoria, y {xpWeek.one ? 'vuelve' : 'vuelven'} a darte XP desde el <b>lunes {xpWeek.next}</b>.</span>}
      <span style={{display:'block'}}>✅ Cada práctica <b>nueva</b> te da XP <b>una vez</b>: si la apruebas (≥{thrN}%), mientras mejor tu nota, más XP (si no, +5). Las <b>stories</b> dan XP por tiempo de lectura (10 min +5 · 20 min +10 · 30 min +15).</span>
      <span style={{display:'block', marginTop:6}}>🔁 <b>Repetir</b> una práctica te da la mitad de su XP <b>una vez por semana</b>. Si la repites otra vez esa semana, solo suma si mejoras tu nota.</span>
      {mixOn && <span style={{display:'block', marginTop:6}}>🧠 En las <b>rondas con Neuro</b> cada respuesta te da XP <b>mientras esa práctica no esté terminada</b>: <b>+2</b> si aciertas y <b>+1</b> por intentarlo (también en tu caja de errores). El repaso del resumen y el vocabulario dan <b>+1</b> por acierto. Cuando la práctica llega al 100 % recibes además su XP de siempre. Tope: 80 XP por día en las rondas.</span>}
      <span style={{display:'block', marginTop:6}}>🔥 Tu <b>racha</b>: cada día que llegas a tu <b>meta de minutos</b> te da XP — <b>+10</b> los días 1 y 2, <b>+20</b> del 3 al 6 y <b>+30</b> desde el 7.º — y ese XP <b>ya no se pierde</b>. El domingo es libre y tienes <b>1 escudo 🛡 por semana</b> que cubre un día sin práctica. También suman tus medallas 🏅, tus tareas y tu participación en clase. ¡Mientras más constante, más XP! 💪</span>
    </span> },
    { q:'📚 ¿Cómo funcionan las prácticas?', a:<span>Se abren <b>en orden</b>: completa una para desbloquear la siguiente. Lee o escucha <b>sin traducir</b>, responde, y si fallas traduce <b>solo esa parte</b>. Vuelve al día siguiente para afianzar lo aprendido ✨</span> },
    { q:'🔁 ¿Por qué me vuelve a salir algo que ya hice?', a:<span>¡No es un error! Es el <b>repaso espaciado</b>: tu cerebro guarda mejor lo que repasa después de unos días de descanso. Cuando veas 🔁 en un módulo, esa práctica <b>toca repasarla</b> — hacerla de nuevo te da XP (una vez por semana) y fija lo aprendido para siempre 🧠</span> },
    { q:'📊 ¿Qué significan los porcentajes?', a:<span>Cada material muestra <b>tu mejor nota</b> en él. En tu nivel necesitas <b>≥{thrN}%</b> para aprobarlo y desbloquear lo siguiente (si sacas menos queda con ↻, o sea «puedes mejorarla»). Y el % del <b>módulo</b> en tu ruta es cuánto llevas completado de él. Si repites y subes tu nota, ¡el porcentaje sube contigo!</span> },
    { q:'⏳ Repetí la práctica y mi nota no cambió', a:<span>Es a propósito: en el <b>mismo ejercicio</b> tu nota nueva se guarda <b>media hora después</b> del intento anterior, para que muestre lo que aprendiste y no lo que acabas de memorizar. ¡Tu práctica, tu tiempo, tu racha y tu XP <b>sí</b> se registran al toque! Al abrir el material te sale una <b>cuenta regresiva</b>: cuando llegue a cero, repite y tu nota sube. Mientras tanto, avanza con otra actividad 😉</span> },
    { q:'🏁 Ya terminé todo, ¿y ahora?', a:<span>¡Bravo! Pero ojo: terminar todo en un día <b>no termina tu camino</b> 😉 Cada día tendrás tu <b>práctica diaria</b> y <b>refuerzos ✨</b> (repasar lo aprobado): dan <b>XP extra</b> (una vez por semana cada material) y mantienen tu racha viva. El que practica a diario le gana al que hace todo de golpe 🔥</span> },
    { q:'💛 ¿Cómo hago que Neuro se sienta mejor?', a:<span>¡Fácil! Practica <b>un poquito cada día</b>. Mi energía sube con tu constancia y subo de etapa (¡hasta <b>imparable</b> 🚀!). Si dejas de practicar pierdo energía y tú pierdes XP… ¡no me dejes solito! 🧠</span> },
  ];
  return (
    <div style={{background:'#fff', border:'1px solid var(--border,#E8E5DC)', borderTop:'4px solid #FF5FA0', borderRadius:16, padding:'14px 16px', marginTop:14, boxShadow:'0 2px 4px rgba(0,0,0,.06)'}}>
      <div style={{display:'flex', alignItems:'center', gap:13}}>
        <div style={{position:'relative', flexShrink:0}}>
          <div style={{width:58, height:54, borderRadius:'50% 50% 47% 47%', background:'radial-gradient(circle at 50% 30%,#FF9CC6,#FF5FA0)', boxShadow:'inset 0 -6px 10px rgba(0,0,0,.12), 0 0 0 4px rgba(255,95,160,.18)', position:'relative'}}>
            <span style={{position:'absolute', top:5, left:'50%', transform:'translateX(-50%)', width:3, height:15, background:'rgba(122,32,72,.22)', borderRadius:2}}></span>
            <span style={{position:'absolute', top:20, left:13, width:9, height:9, borderRadius:'50%', background:'#3A2230'}}></span>
            <span style={{position:'absolute', top:20, right:13, width:9, height:9, borderRadius:'50%', background:'#3A2230'}}></span>
            <span style={{position:'absolute', top:31, left:'50%', transform:'translateX(-50%)', width:18, height:9, borderBottom:'3.5px solid #7A2048', borderRadius:'0 0 16px 16px'}}></span>
            <span style={{position:'absolute', top:28, left:6, width:9, height:5, borderRadius:'50%', background:'rgba(255,255,255,.5)'}}></span>
            <span style={{position:'absolute', top:28, right:6, width:9, height:5, borderRadius:'50%', background:'rgba(255,255,255,.5)'}}></span>
          </div>
          <span className="jwave" style={{position:'absolute', right:-11, bottom:-3, fontSize:21}}>👋</span>
        </div>
        <button type="button" onClick={() => setOpen(o => !o)} style={{flex:1, textAlign:'left', background:'#FFF0F6', border:'1.5px solid #FFC9DE', borderRadius:14, padding:'12px 15px', cursor:'pointer', fontFamily:'inherit', fontWeight:800, fontSize:13.5, color:'#B23A77', lineHeight:1.45}}>
          👋 ¡Clic aquí y te explico cómo <b>aumentar tu XP</b>, cómo funcionan las <b>prácticas</b> y cómo hacer que <b>yo me sienta mejor</b>! 💛
        </button>
      </div>
      {open && (
        <div style={{marginTop:12, border:'1.5px solid #FFC9DE', borderRadius:14, overflow:'hidden'}}>
          <div style={{background:'linear-gradient(135deg,#FF7FB2,#FF5FA0)', color:'#fff', padding:'11px 15px', fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:14}}>🧠 Neuro te cuenta…</div>
          {QA.map((t, i) => (
            <div key={i} style={{borderBottom: i < QA.length-1 ? '1px solid #F3E1E9' : 'none', background:'#fff'}}>
              <button type="button" onClick={() => setTopic(topic === i ? null : i)} style={{width:'100%', textAlign:'left', background:'none', border:'none', padding:'12px 15px', fontFamily:'inherit', fontWeight:800, fontSize:13, color:'#B23A77', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'space-between', gap:10}}>
                {t.q}<span style={{fontSize:11, transform: topic === i ? 'rotate(180deg)' : 'none', transition:'transform .18s', display:'inline-block'}}>▾</span>
              </button>
              {topic === i && <div style={{padding:'0 15px 13px', fontSize:13, lineHeight:1.6, color:'var(--text,#2A2A2A)', fontWeight:600}}>{t.a}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StudentPractice({ student, settings, onBack }) {
  const D = window.JUCUM_DATA;
  const { MODULE_CATALOG, getStudentProgress, getModuleRoute, getFocusModuleId, getDueReviews } = D;
  const progress = getStudentProgress(student.id);
  const route = getModuleRoute(student);
  const [selectedId, setSelectedId] = React.useState(() => getFocusModuleId(student));
  const sel = route.find(x => x.mod.id === selectedId) || route.find(x => x.state === 'cur') || route[0];
  const due = getDueReviews(student) || [];
  const improve = D.getActivitiesToImprove(student) || [];
  const showReview = !(window.JUCUM_MIX && window.JUCUM_MIX.enabledFor && window.JUCUM_MIX.enabledFor(student)) && (due.length > 0 || !!(D.getLastReviewResult && D.getLastReviewResult(student)));
  const targetMin = settings.dailyTargetMin || 15;
  const todayMin = progress.todayMinutes || 0;
  const metaMet = todayMin >= targetMin;
  const totalPendingActs = route.reduce((n, x) => n + (x.state !== 'lock' ? (x.total - x.doneCount) : 0), 0);
  const hasPending = due.length > 0 || improve.length > 0 || totalPendingActs > 0;

  // repaso de un módulo YA terminado (curva del olvido) → banner destacado
  const doneIds = new Set(route.filter(x => x.state === 'done').map(x => x.mod.id));
  const pastReview = due.find(d => doneIds.has(d.moduleId));

  const goReviewModule = (modId) => { setSelectedId(modId); };

  const selMod = sel ? sel.mod : null;

  const routeBlock = (<>
      {/* ── 1) Tu ruta de módulos ── */}
      <div style={{marginTop:16}}>
        <ModuleRoute student={student} selectedId={selectedId} onSelect={setSelectedId} />
      </div>

  </>);
  const extrasBlock = (<>
      {(() => {
        const F2 = window.JUCUM_EXAMFLOW;
        const solos = (F2 && F2.standaloneExams ? F2.standaloneExams(student.level) : []);
        return (solos.length && window.ModuleExamBanner) ? <div style={{marginTop:12}}>{solos.map(e => <ModuleExamBanner key={e.id} mod={{ id: 'exam:' + e.id, name: e.title, emoji: '🎓', activities: [] }} studentId={student.id} />)}</div> : null;
      })()}
      {(() => {
        const dps = window.JUCUM_TT ? window.JUCUM_TT.getActiveDirectedForStudent(student) : [];
        return dps.length ? <div style={{marginTop:14, display:'flex', flexDirection:'column', gap:12}}>{dps.map(dp => <DirectedPracticeCard key={dp.id} dp={dp} student={student} />)}</div> : null;
      })()}

  </>);
  const restBlock = (<>
      {/* ── 3) Tu repaso de hoy ── */}
      {showReview && (
        <>
          <PracHead emoji="🔁" title="Tu repaso de hoy" color="#5B3FA0" tint="#ECE5F8" line="#DCD0F0" />
          <ReviewSection student={student} />
        </>
      )}

      {/* ── 4) Actividades del módulo (con aviso "por mejorar" como entrada) ── */}
      <PracHead emoji="📚" title="Actividades" color="#9C5D00" tint="#FCEFD0" line="#F0DDB0" />
      <ImproveBanner student={student} onGo={(it) => {
        const mod = (MODULE_CATALOG[student.level] || []).find(m => m.id === it.moduleId);
        const a = mod && (mod.activities || []).find(x => x.id === it.activityId);
        const href = a ? linkFor(a, mod, student.id) : null;
        if (href) openMat(href);
      }} />

      {selMod && (
        <div style={{marginTop:14}}>
          {sel.state === 'lock' ? (
            <div className="scard" style={{display:'flex', alignItems:'center', gap:12, color:'var(--text-soft)'}}>
              <span style={{fontSize:24}}>🔒</span>
              <div style={{fontSize:13.5, fontWeight:700}}>{sel.placeholder
                ? <>El módulo <b>{selMod.name}</b> aún no está disponible — llegará más adelante en tu ruta.</>
                : (student.level === 'a1' || student.level === 'a2')
                  ? <>El módulo <b>{selMod.name}</b> se abre cuando lo curses en clase con tu grupo. Mientras tanto, sigue con tu módulo actual.</>
                  : <>El módulo <b>{selMod.name}</b> se abrirá cuando tu teacher lo active. Mientras tanto, sigue con tu módulo actual.</>}</div>
            </div>
          ) : (
            <div className="scard">
              {sel.state === 'done' && (
                <div style={{display:'flex', alignItems:'center', gap:11, background:'#E8F5E9', border:'1px solid #A5D6A7', borderRadius:12, padding:'11px 14px', marginBottom:14, fontSize:13, fontWeight:700, color:'#1B5E20'}}>
                  <span style={{fontSize:20}}>✅</span><div><b>{selMod.name}</b> · completado.{sel.hasReview ? ' Tienes un repaso pendiente de este módulo 👇' : ' Sus repasos vuelven según la curva del olvido.'}</div>
                </div>
              )}
              <ModuleProgress mod={selMod} progress={progress} pct={sel.total?Math.round(sel.doneCount/sel.total*100):0} doneCount={sel.doneCount} studentId={student.id} freeUnlock={settings.unlockMode === 'free'} unlockMode={settings.unlockMode} unlockedActivities={settings.unlockedActivities} />
            </div>
          )}
        </div>
      )}

      {/* ── 5) Refuerzo opcional — realzado si falta meta y no hay pendientes ── */}
      <RefuerzoSection student={student} highlight={!metaMet && !hasPending} />
  </>);
  /* IFAZ-P2-V1: diseño nuevo de Mi práctica */
  const j2 = !!(window.JUCUM_UI && window.JPractica && window.JUCUM_UI.on(student.group)), mix = !!(window.NeuroPractice && window.JUCUM_MIX && window.JUCUM_MIX.enabledFor(student));
  if (j2 && !mix) return <JPracticaSimple student={student} settings={settings} extras={extrasBlock} />;
  /* 🧠 NEURO-HOY-V1 (14-oct-2026) · Pre-A1: Mi práctica = 🎯 Hoy (Conexiones de Neuro: lo del profe + caja de errores
   * + ⭐ repasos de la semana) y 🧭 Explorar (ruta, repaso y actividades de siempre). Otros niveles: sin cambios. */
  if (window.NeuroPractice && window.JUCUM_MIX && window.JUCUM_MIX.enabledFor(student)) {
    return <NeuroPractice student={student} settings={settings} onBack={onBack}
      helpers={{ linkFor, openMat, isLockHref, lockMsgOf, showLockToast, quizletGames }}
      coach={<NeuroCoach student={student} defaultOpen />}
      extras={<>{window.StudentRhythmNotice && <StudentRhythmNotice student={student} />}{extrasBlock}</>}
      explore={<>{routeBlock}{restBlock}</>} />;
  }

  return (
    <main>
      <div style={{display:'flex', alignItems:'center', gap:14, marginBottom:4}}>
        <button className="back-btn back-panel" onClick={onBack} style={{marginBottom:0}}>← Mi panel</button>
        <div style={{flex:1}}>
          <h1 style={{fontFamily:"'Fredoka',sans-serif", fontSize:24, margin:0}}>Mi práctica</h1>
          <div style={{fontSize:12.5, color:'var(--text-soft)', fontWeight:700}}>Sigue tu ruta de módulos</div>
        </div>
        <MiniRing done={todayMin} target={targetMin} />
      </div>

      <MetaSmartMessage metaMet={metaMet} hasPending={hasPending} minsLeft={Math.max(0, targetMin - todayMin)} onReview={pastReview ? () => goReviewModule(pastReview.moduleId) : null} />

      <NeuroCoach student={student} />

      {routeBlock}

      {/* ── 2) Tu práctica de hoy ── */}
      <PracHead emoji="🎯" title="Tu práctica de hoy" color="#1B3B6F" tint="#E4EDFB" line="#D2E0F5" />
      {window.StudentRhythmNotice && <StudentRhythmNotice student={student} />}
      {window.DocSetLiveBanner && <div style={{marginTop:10}}><DocSetLiveBanner student={student} /></div>}
      <div style={{marginTop:10}}><TodayPracticeCard student={student} /></div>
      {extrasBlock}

      {restBlock}
    </main>
  );
}

function AchievementWarning({ student }) {
  const { getAchievementAlert } = window.JUCUM_DATA;
  const alert = getAchievementAlert(student);
  if (alert && window.JUCUM_DATA.getRealInactiveDays) alert.days = window.JUCUM_DATA.getRealInactiveDays(student);
  React.useEffect(() => {
    if (!alert || alert.days < 2 || !window.JUCUM_NOTIF) return;
    const today = peruDayKey();
    const key = 'jucum_ach_warn_' + student.id;
    if (localStorage.getItem(key) === today) return;
    localStorage.setItem(key, today);
    window.JUCUM_NOTIF.pushNotif(student.id, {
      type: 'achievement',
      title: '⚠️ Tus logros están en peligro',
      body: `Hace ${alert.days} días no practicas. ${alert.lost > 0 ? `Ya empezaste a perder ${alert.lost} logro${alert.lost===1?'':'s'}.` : `${alert.atRisk} logro${alert.atRisk===1?'':'s'} en riesgo.`} ¡Practica hoy para recuperarlos!`,
      link: 'practica',
    });
  }, [alert && alert.days]);
  if (!alert || alert.days < 2) return null;
  return (
    <div className="ach-warn">
      <span className="ach-warn-ico">⚠️</span>
      <div className="ach-warn-text">
        <b>Hace {alert.days} días no practicas — tus logros están en peligro.</b>
        {alert.lost > 0
          ? <> Ya empezaste a perder <b>{alert.lost}</b> logro{alert.lost===1?'':'s'} y otros se están debilitando. Practica hoy para recuperarlos — cada día sin practicar pierdes más.</>
          : <> Tienes <b>{alert.atRisk}</b> logro{alert.atRisk===1?'':'s'} debilitándose. Practica hoy y vuelven a brillar.</>}
      </div>
    </div>
  );
}

function MedalShowcase({ student, defs }) {
  const { medalProgress } = window.JUCUM_DATA;
  return (
    <div className="medal-grid">
      {Object.entries(defs).map(([key, def]) => {
        const p = medalProgress(student, key);
        const ringColor = p.lost ? '#C62828' : def.color;
        const ringBg = `conic-gradient(${ringColor} ${p.pct}%, #ECE9E0 ${p.pct}%)`;
        const cls = p.done ? (p.fading ? 'unlocked fading' : 'unlocked') : (p.lost ? 'locked lost' : 'locked');
        return (
          <div key={key} className={`medal ${cls}`}
               style={{'--ring':def.color,'--ringDark':def.colorDark,'--glow':def.glow}}>
            <div className="medal-ring" style={{background:ringBg}}>
              <div className="medal-inner">
                <span className="medal-ico" style={p.done?undefined:{filter:'grayscale(0.7)',opacity:0.5}}>{def.icon}</span>
              </div>
              {p.lost && <span className="medal-risk-badge">⚠️</span>}
            </div>
            <div className="medal-name">{def.name}</div>
            <div className="medal-desc">{def.how}</div>
            {p.done ? (
              p.fading
                ? <div className="medal-rarity" style={{color:'#E65100'}}>⚠️ En riesgo — ¡practica!</div>
                : <div className="medal-rarity done" style={{color:def.colorDark}}>✓ ¡Conseguida!</div>
            ) : p.lost ? (
              <div className="medal-prog">
                <div className="medal-lost-txt">💔 En peligro por no practicar</div>
                <span className="medal-prog-txt">Practica para recuperarla</span>
              </div>
            ) : (
              <div className="medal-prog">
                <div className="medal-prog-bar"><span style={{width:p.pct+'%', background:def.color}}></span></div>
                <span className="medal-prog-txt">{p.current}/{p.goal}{def.unit||''} · te falta {p.remaining}{def.unit||''}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ActivityRow({ act }) {
  const ICONS = { reading:'📖', listening:'🎧', grammar:'📝', story:'📗', achievement:'🏆' };
  const COLORS = { reading:'#1565C0', listening:'#E65100', grammar:'#7B1FA2', story:'#2E7D32', achievement:'#F57C00' };
  return (
    <div className="act-row">
      <div className="act-ico" style={{background:COLORS[act.type]+'22',color:COLORS[act.type]}}>{ICONS[act.type]}</div>
      <div className="act-body">
        <div className="act-line"><b>{act.detail}</b>{act.module && <span className="act-mod"> · {act.module}</span>}</div>
        <div className="act-meta">{act.date}</div>
      </div>
      {act.score !== undefined && (
        <div className={`act-score ${act.score/act.max >= 0.85 ? 'high' : act.score/act.max >= 0.7 ? 'mid' : 'low'}`}>
          {act.score}/{act.max}
        </div>
      )}
    </div>
  );
}

/* Alarma reflexiva (1 vez al día) — inactividad o racha en peligro.
 * Visual rojo + sonido (sounds.js). Mensajes pensados para que el alumno
 * entienda que avanzar/seguir con nosotros depende de SU constancia. */
function StudentAlertModal({ kind, student, onClose }) {
  const data = kind === 'inactive'
    ? {
        ico: '⚠️',
        title: `Hace ${student.lastActiveDays} días que no practicas`,
        body: 'El inglés que ganaste se desvanece sin práctica. Y algo importante: para rendir tu examen de avance de módulo necesitas mantener tu constancia. Si te sigues alejando, no podrás dar tu examen ni continuar avanzando con nosotros. Hoy puedes cambiarlo — bastan 10 minutos para retomar el camino. 💪',
        cta: '🚀 Practicar ahora',
      }
    : {
        ico: '🔥',
        title: `Tu racha de ${student.streak} día${student.streak === 1 ? '' : 's'} está en peligro`,
        body: (student.streakInfo ? `Te faltan ${Math.ceil(student.streakInfo.left)} min de tu meta para que hoy cuente${student.streakInfo.shieldLeft ? ' (si no llegas, tu escudo 🛡 de la semana cubre hoy)' : ''}. ` : '') + 'Pasar al siguiente nivel depende de TU práctica constante, no de la suerte. Cada día que practicas te acerca a tu examen; cada día que lo dejas, retrocedes. Si quieres seguir avanzando con nosotros, no sueltes justo hoy: dedícale unos minutos y mantén el fuego encendido. 🔥',
        cta: '✅ No romper mi racha',
      };
  return (
    <div className="onb-backdrop" onClick={onClose}>
      <div className="onb-card" onClick={e => e.stopPropagation()} style={{borderTop:'6px solid #E11930'}}>
        <button className="onb-skip" onClick={onClose}>Cerrar</button>
        <div className="onb-ico" style={{filter:'drop-shadow(0 0 12px rgba(225,25,48,0.55))'}}>{data.ico}</div>
        <div className="onb-title" style={{color:'#C62828'}}>{data.title}</div>
        <div className="onb-body">{data.body}</div>
        <div className="onb-actions">
          <button className="btn-save" onClick={onClose}>{data.cta}</button>
        </div>
      </div>
    </div>
  );
}

/* 🔇 Moderación del foro · avisos al alumno (motivo + días restantes).
 * La restricción la pone el teacher desde el foro; aquí solo se informa. */
function ForumMuteBanner({ student }) {
  const F = window.JUCUM_FORUM;
  const info = F && F.getMuteInfo ? F.getMuteInfo(student.id) : null;
  if (!info) return null;
  const until = new Date(info.until).toLocaleDateString('es-PE', { day:'numeric', month:'long' });
  return (
    <div style={{display:'flex', gap:12, alignItems:'flex-start', background:'#FFF8E1', border:'2px solid #F6C445', borderRadius:16, padding:'13px 16px', marginTop:14}}>
      <div style={{fontSize:26, lineHeight:1}}>🔇</div>
      <div style={{fontSize:13.5, lineHeight:1.6, color:'#6B4A00'}}>
        <b style={{fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:14.5, color:'#8C5A00'}}>Tu participación en el foro está pausada</b><br/>
        Motivo: <b>{info.reasonEmoji} {info.reasonLabel}</b>. Podrás publicar y comentar de nuevo el <b>{until}</b> ({info.daysLeft} {info.daysLeft === 1 ? 'día' : 'días'} más). Mientras tanto puedes leer el foro y seguir practicando con normalidad. 💛
      </div>
    </div>
  );
}
function ForumMuteModal({ info, onClose }) {
  const until = new Date(info.until).toLocaleDateString('es-PE', { day:'numeric', month:'long' });
  return (
    <div className="onb-backdrop" onClick={onClose}>
      <div className="onb-card" onClick={e => e.stopPropagation()} style={{borderTop:'6px solid #F6A609'}}>
        <button className="onb-skip" onClick={onClose}>Cerrar</button>
        <div className="onb-ico">🔇</div>
        <div className="onb-title" style={{color:'#8C5A00'}}>Tu participación en el foro está pausada</div>
        <div className="onb-body" style={{textAlign:'left'}}>
          Motivo: <b>{info.reasonEmoji} {info.reasonLabel}</b>{info.reasonStudent ? <> — {info.reasonStudent}.</> : '.'}<br/><br/>
          El foro es de todos, y todos merecemos sentirnos respetados. Las palabras tienen poder: pueden animar a un compañero o hacerlo sentir muy mal. Aprovecha estos días para pensar cómo decir las cosas de una forma amable. 💛<br/><br/>
          Podrás publicar y comentar de nuevo el <b>{until}</b> ({info.daysLeft} {info.daysLeft === 1 ? 'día' : 'días'}). Mientras tanto puedes <b>leer el foro</b> y seguir practicando con normalidad.
        </div>
        <div className="onb-actions">
          <button className="btn-save" onClick={onClose}>Entendido, lo haré mejor 💪</button>
        </div>
      </div>
    </div>
  );
}

function ProgressExplainer({ studentId }) {
  const key = 'jucum_explainer_dismissed_' + studentId;
  const [open, setOpen] = React.useState(false); // por defecto plegado: aparece como enlace discreto
  const [expanded, setExpanded] = React.useState(false);
  if (!open) return (
    <div style={{marginTop:18, textAlign:'right'}}>
      <button className="att-btn" onClick={() => setExpanded(e => !e)} style={{fontSize:12}}>❔ ¿Cómo funciona mi avance?</button>
      {expanded && <div style={{marginTop:8}}><ExplainerBody /></div>}
    </div>
  );
  return (
    <div className="scard" style={{marginTop:18, background:'#FFF8E8', borderColor:'#F4C430'}}>
      <div className="sec-head">
        <div className="sec-title">📣 ¿Cómo crece (o baja) tu avance?</div>
        <button className="modal-close" onClick={() => { try { localStorage.setItem(key, '1'); } catch {} setOpen(false); }}>✕</button>
      </div>
      <ExplainerBody />
      <div style={{marginTop:10, fontSize:12, color:'#7A5C00'}}>Puedes volver a leer esto cuando quieras con el botón “❔ ¿Cómo funciona mi avance?”.</div>
    </div>
  );
}

function ExplainerBody() {
  return (
    <div style={{fontSize:13.5, lineHeight:1.65, color:'var(--text)'}}>
      <p style={{margin:'0 0 10px'}}>Tu <b>barra de avance no es fija: sube y baja según tu constancia.</b> No basta con hacer una actividad una vez — lo que más cuenta es <b>practicar un poco cada día</b>.</p>
      <div style={{display:'grid', gap:8}}>
        <div style={{display:'flex', gap:10, alignItems:'flex-start'}}><span style={{fontSize:18}}>📈</span><div><b>Sube</b> cuando practicas seguido, avanzas en los temas del módulo y entregas tus tareas.</div></div>
        <div style={{display:'flex', gap:10, alignItems:'flex-start'}}><span style={{fontSize:18}}>📉</span><div><b>Baja</b> si dejas de practicar varios días: a los 4 días empieza a bajar, y más aún a los 7 o más.</div></div>
        <div style={{display:'flex', gap:10, alignItems:'flex-start'}}><span style={{fontSize:18}}>🎯</span><div>Para estar <b>listo para tu examen</b> necesitas <b>dos cosas</b>: llegar al <b>75%</b> de preparación <b>y</b> tener aprobadas al menos el <b>60%</b> de las prácticas del módulo — no solo unas pocas actividades.</div></div>
        <div style={{display:'flex', gap:10, alignItems:'flex-start'}}><span style={{fontSize:18}}>🌱</span><div>Empezar un hábito cuesta. Si te cuesta arrancar, hazlo <b>fácil</b>: 10 minutos al día, siempre a la misma hora. ¡Tú puedes!</div></div>
      </div>
    </div>
  );
}

/* Propuesta de práctica del día (genérica o la que dejó el profesor).
 * Cada actividad muestra su ✓ del DÍA (hora Perú): el alumno VE lo que avanzó.
 * Al completar todo aparece "¡Terminaste tu práctica de hoy!" + recomendaciones
 * (nota baja por mejorar · repaso pendiente · meta diaria / refuerzo). */
/* 🔁 REPETIR-CON-CUENTA-V1 (31-oct-2026): nota baja → «vuelve a hacerla» con la MISMA cuenta regresiva del aviso
 * de nota en espera (JUCUM_GATE, ½ hora por ejercicio). Sin ancla en la nube: solo «vuelve a hacerla». */
function RetryNote({ studentId, moduleId, activityId, pct }) {
  const G = window.JUCUM_GATE; const [, tick] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => { if (G) G.load(studentId).then(tick, () => {}); }, [studentId]);
  const left = G ? G.leftMs(moduleId, activityId) : 0;
  React.useEffect(() => { if (left <= 0) return; const iv = setInterval(tick, 1000); return () => clearInterval(iv); }, [left > 0]);
  if (left > 0) { const at = new Date(Date.now() + left - 5 * 3600e3); const h = at.getUTCHours(); const hh = (h % 12 || 12) + ':' + String(at.getUTCMinutes()).padStart(2, '0') + (h < 12 ? ' am' : ' pm');
    return <span style={{color:'#92510F', fontWeight:800}}>Hecha hoy · {pct}% · 🔁 Vuelve a hacerla para subir tu nota desde las {hh} <span style={{fontVariantNumeric:'tabular-nums'}}>(en {G.fmt(left)})</span></span>; }
  return <span style={{color:'#92510F', fontWeight:800}}>Hecha hoy · {pct}% · 🔁 ¡Ya puedes subir tu nota! Vuelve a hacerla</span>;
}
/* 📋 TAREA-MATERIAL-V1 (09-nov-2026): una tarea puesta en la práctica de la semana → fila en la práctica de hoy que abre 📝 Tareas */
function ptGoTasks() { try { window.dispatchEvent(new CustomEvent('jucum-go', { detail: { view: 'tasks' } })); } catch (e) {} }
function PracticeTaskRow({ it, student }) {
  const T = window.JUCUM_TASKS; const a = T ? T.getAssignments().find(x => x.id === it.taskId) : null;
  if (!a || !student) return null;
  const sub = T.getSubmission(a.id, student.id);
  const bb = {width:22, height:22, borderRadius:'50%', border:'2px solid', display:'inline-flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:13, flexShrink:0};
  const due = a.dueAt ? new Date(a.dueAt).toLocaleDateString('es-PE', { weekday:'short', day:'numeric', month:'short' }) : '';
  return (
    <div role="button" tabIndex={0} className="next-card" onClick={ptGoTasks} onKeyDown={e => { if (e.key === 'Enter') ptGoTasks(); }} style={{cursor:'pointer', ...(sub ? {background:'#F2FAF3', borderColor:'#BFE3C3'} : {})}}>
      {sub ? <span style={{...bb, background:'#2EA84B', borderColor:'#2EA84B', color:'#fff'}}>✓</span> : <span style={{...bb, background:'#fff', borderColor:'#D8D2C0', color:'transparent'}}>·</span>}
      <span className="next-ico">📋</span>
      <div className="next-info"><b>{it.label || a.title}</b><span>{sub ? <span style={{color:'#2E7D32', fontWeight:800}}>✓ Entregada</span> : <>Tarea · ábrela en 📝 Tareas{due ? ' · cierra ' + due : ''}</>}</span></div>
      <span className="next-arr">→</span>
    </div>);
}
function PracticeTaskStrip({ student, items }) {
  const list = (items || []).filter(it => it && it.taskId);
  if (!list.length) return null;
  return (
    <div style={{display:'flex', flexDirection:'column', gap:8, margin:'10px 0'}}>
      <div style={{fontSize:11, fontWeight:900, letterSpacing:'.06em', textTransform:'uppercase', color:'#8a7f6a'}}>📋 Tareas de esta práctica</div>
      {ptTaskRows(list, student)}
    </div>);
}
/* 📋 TAREAS-VENTANA-V1 (14-nov-2026, aprobado en «Propuesta - Volver a hacer tareas (modo espejo)»): las tareas de la práctica
 * van en UNA fila que abre una ventana DENTRO del plan con los pasos en orden (mismo orden que 📝 Tareas · PASOS-ORDEN-V1).
 * Las de documento (🏠) se hacen ahí mismo con DocSetPlayer y al cerrar vuelve a la lista; las demás abren 📝 Tareas.
 * El orden se RECOMIENDA («Paso N», el siguiente resaltado), no se bloquea. */
/* 🔗 TAREA-DESTINO-V1 (14-nov): la teacher elige adónde va cada tarea: 'win' = ventana de pasos (por defecto) · 'one' = solo esa tarea · 'list' = 📝 Mis tareas */
const ptDest = it => (it && (it.dest === 'one' || it.dest === 'list')) ? it.dest : 'win';
function PracticeTaskOne({ it, student }) {
  const [play, setPlay] = React.useState(false); const [, setTick] = React.useState(0);
  const T = window.JUCUM_TASKS; const a = T && student ? T.getAssignments().find(x => x.id === it.taskId) : null; if (!a) return null;
  const s = ptTaskState(a, student);
  const bb = {width:22, height:22, borderRadius:'50%', border:'2px solid', display:'inline-flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:13, flexShrink:0};
  const go = () => { if (s.inline) setPlay(true); else ptGoTasks(); };
  return (<>
    <div role="button" tabIndex={0} className="next-card" onClick={go} onKeyDown={e => { if (e.key === 'Enter') go(); }} style={{cursor:'pointer', ...(s.done ? {background:'#F2FAF3', borderColor:'#BFE3C3'} : {background:'#FFFAF3', borderColor:'#FDBA74'})}}>
      {s.done ? <span style={{...bb, background:'#2EA84B', borderColor:'#2EA84B', color:'#fff'}}>✓</span> : <span style={{...bb, background:'#fff', borderColor:'#D8D2C0', color:'transparent'}}>·</span>}
      <span className="next-ico">📋</span>
      <div className="next-info"><b>{it.label || a.title}</b><span>{s.done ? <span style={{color:'#2E7D32', fontWeight:800}}>✓ Entregada{s.g != null ? ' · ' + s.g + '/100' : ''}</span> : s.ro ? '🔁 Otra oportunidad · tócala para hacerla' : s.late ? '⏰ Cerró el ' + ptFmt(s.due) : 'Tarea · tócala para hacerla'}</span></div>
      <span className="next-arr">→</span>
    </div>
    {play && ptPortal(<DocSetPlayer a={a} student={student} onClose={() => { setPlay(false); setTick(t => t + 1); }} />)}
  </>);
}
function ptTaskRows(items, student) {   // todas las tareas de la práctica, cada una con su destino
  const L = (items || []).filter(it => it && it.taskId); const w = L.findIndex(it => ptDest(it) === 'win');
  return L.map((it, i) => ptDest(it) === 'one' ? <PracticeTaskOne key={'o' + i} it={it} student={student} /> : ptDest(it) === 'list' ? <PracticeTaskRow key={'l' + i} it={it} student={student} /> : i === w ? <PracticeTasksGroup key="w" items={L} student={student} /> : null);
}
/* 📋 PRACTICA-TAREA-SET-V1 (14-nov): item taskId '*' = TODAS las tareas disponibles del alumno (las de clase 🏫 no; las que ya cerraron
 * solo si tiene otra oportunidad abierta), en orden de pasos y luego por fecha de cierre */
function ptAllAvail(student) {
  const T = window.JUCUM_TASKS, X = window.JUCUM_DOCSETS; if (!T || !student || !T.assignmentsForStudent) return [];
  const now = Date.now();
  return T.assignmentsForStudent(student).filter(a => { const isDs = X && X.isDocset && X.isDocset(a), ds = isDs ? X.meta(a) : null; if (ds && ds.mode === 'class') return false;
    const due = T.dueFor ? T.dueFor(a, student.id) : a.dueAt; if (!due || Date.parse(due) >= now) return true;
    const sub = T.getSubmission(a.id, student.id), z = sub && ds ? X.unpack(sub.text) : null; return !!(z && X.redoOpen && X.redoOpen(ds, student.id, z)); });
}
function ptTaskList(items, student) {
  const T = window.JUCUM_TASKS, X = window.JUCUM_DOCSETS; if (!T) return [];
  const seen = {}, all = T.getAssignments(), src = (items || []).filter(it => it && it.taskId && ptDest(it) === 'win'), out = [];
  src.forEach(it => { if (it.taskId === '*') ptAllAvail(student).forEach(a => out.push({ it: { taskId: a.id, label: a.title, dest: 'win' }, a })); else out.push({ it, a: all.find(x => x.id === it.taskId) }); });
  const list = out.filter(o => { if (!o.a || seen[o.a.id]) return false; seen[o.a.id] = 1; return true; });
  const dsOf = a => (X && X.isDocset && X.isDocset(a)) ? X.meta(a) : null;
  if (src.some(it => it.taskId === '*')) { const dueK = a => { const d = T.dueFor ? T.dueFor(a, student && student.id) : a.dueAt; return d ? Date.parse(d) || 9e15 : 9e15; }, sk = a => { const d = dsOf(a); return d && d.seq != null ? d.seq : 1e6; };
    list.sort((p, q) => (sk(p.a) - sk(q.a)) || String((dsOf(p.a) || {}).step || '').localeCompare(String((dsOf(q.a) || {}).step || ''), undefined, { numeric: true }) || (dueK(p.a) - dueK(q.a))); }
  else if (list.length > 1 && list.every(o => dsOf(o.a))) { const key = a => { const d = dsOf(a) || {}; return d.seq != null ? d.seq : 1e6; }; list.sort((p, q) => (key(p.a) - key(q.a)) || String((dsOf(p.a) || {}).step).localeCompare(String((dsOf(q.a) || {}).step), undefined, { numeric: true })); }
  return list;
}
function ptTaskState(a, student) {
  const T = window.JUCUM_TASKS, X = window.JUCUM_DOCSETS; const sub = T.getSubmission(a.id, student.id);
  const isDs = !!(X && X.isDocset && X.isDocset(a)), ds = isDs ? X.meta(a) : null, z = sub && isDs ? X.unpack(sub.text) : null;
  const ro = z && X.redoOpen ? X.redoOpen(ds, student.id, z) : null;   // 🔁 TAREA-REHACER-V1
  const g = sub ? (typeof sub.grade === 'number' ? sub.grade : (z && ds ? X.score(ds, z.res || []) : null)) : null;
  const due = T.dueFor ? T.dueFor(a, student.id) : a.dueAt, late = !sub && due && Date.parse(due) < Date.now();
  return { sub, isDs, ds, ro, g, due, late, done: !!sub && !ro, inline: isDs && ds && ds.mode !== 'class' && !late && !!window.DocSetPlayer };
}
const ptFmt = (iso) => { try { return new Date(iso).toLocaleDateString('es-PE', { weekday:'short', day:'numeric', month:'short' }); } catch (e) { return ''; } };
/* TAREAS-VENTANA-PORTAL-V1 (14-nov): la ventana se dibuja en <body>. Dentro de la práctica, una tarjeta con transform/animación
 * atrapaba el position:fixed (no se veía). Además, los clics no suben a la tarjeta de afuera. */
function ptPortal(el) { const stop = e => e.stopPropagation(); const box = <div onClick={stop} onKeyDown={stop}>{el}</div>; try { return (window.ReactDOM && ReactDOM.createPortal && document.body) ? ReactDOM.createPortal(box, document.body) : box; } catch (e) { return box; } }
function PracticeTasksGroup({ items, student }) {
  const [open, setOpen] = React.useState(false); const [, setTick] = React.useState(0);
  if (!student || !window.JUCUM_TASKS) return null;
  const list = ptTaskList(items, student);
  if (!list.length) return (items || []).some(it => it && it.taskId === '*') ? <div role="button" tabIndex={0} className="next-card" onClick={ptGoTasks} style={{cursor:'pointer', background:'#F2FAF3', borderColor:'#BFE3C3'}}><span style={{width:22, height:22, borderRadius:'50%', background:'#2EA84B', color:'#fff', display:'inline-flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:13, flexShrink:0}}>✓</span><span className="next-ico">📋</span><div className="next-info"><b>Tareas</b><span>No tienes tareas por hacer ahora</span></div><span className="next-arr">→</span></div> : null;
  const sts = list.map(o => ptTaskState(o.a, student)); const n = list.length, k = sts.filter(s => s.done).length, nx = sts.findIndex(s => !s.done), allDone = k === n;
  const bb = {width:22, height:22, borderRadius:'50%', border:'2px solid', display:'inline-flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:13, flexShrink:0};
  return (<>
    <div role="button" tabIndex={0} className="next-card" onClick={() => setOpen(true)} onKeyDown={e => { if (e.key === 'Enter') setOpen(true); }} style={{cursor:'pointer', ...(allDone ? {background:'#F2FAF3', borderColor:'#BFE3C3'} : {background:'#FFFAF3', borderColor:'#FDBA74'})}}>
      {allDone ? <span style={{...bb, background:'#2EA84B', borderColor:'#2EA84B', color:'#fff'}}>✓</span> : <span style={{...bb, background:'#fff', borderColor:'#D8D2C0', color:'transparent'}}>·</span>}
      <span className="next-ico">📋</span>
      <div className="next-info"><b>{n === 1 ? (list[0].it.label || list[0].a.title) : 'Tus tareas de hoy'}</b><span>{allDone ? <span style={{color:'#2E7D32', fontWeight:800}}>✓ {n === 1 ? 'Entregada' : 'Las ' + n + ' entregadas'}</span> : n === 1 ? (sts[0].ro ? '🔁 Otra oportunidad · tócala para hacerla' : 'Tarea · tócala para hacerla') : k + ' de ' + n + ' hechas · sigue el paso ' + (nx + 1)}</span></div>
      <span className="next-arr">→</span>
    </div>
    {open && ptPortal(<PracticeTasksSheet list={list} student={student} onClose={() => { setOpen(false); setTick(t => t + 1); }} />)}
  </>);
}
function PracticeTasksSheet({ list, student, onClose }) {
  const [play, setPlay] = React.useState(null); const [, setTick] = React.useState(0);
  if (play) return <DocSetPlayer a={play} student={student} onClose={() => { setPlay(null); setTick(t => t + 1); }} />;
  const sts = list.map(o => ptTaskState(o.a, student)); const nx = sts.findIndex(s => !s.done), n = list.length, allDone = nx < 0;
  const go = (o, s) => { if (s.inline) { setPlay(o.a); return; } onClose(); ptGoTasks(); };
  return (
    <div onClick={onClose} style={{position:'fixed', inset:0, zIndex:1100, background:'rgba(15,23,42,.5)', display:'flex', alignItems:'flex-end', justifyContent:'center'}}>
      <div onClick={e => e.stopPropagation()} role="dialog" aria-label="Tus tareas de hoy" style={{background:'#fff', width:'100%', maxWidth:560, maxHeight:'88vh', overflowY:'auto', borderRadius:'20px 20px 0 0', padding:'12px 16px 20px', boxShadow:'0 -10px 30px rgba(0,0,0,.25)', display:'flex', flexDirection:'column', gap:9}}>
        <div style={{width:44, height:5, borderRadius:3, background:'#D6DEEA', margin:'0 auto 4px'}}></div>
        <div style={{display:'flex', alignItems:'center', gap:8}}><b style={{flex:1, fontFamily:"'Fredoka',sans-serif", fontWeight:600, fontSize:17, color:'#0D1B5A'}}>📋 Tus tareas de hoy</b><button type="button" onClick={onClose} aria-label="Cerrar" style={{width:40, height:40, borderRadius:'50%', border:'none', background:'#F2F0EA', color:'#555', fontWeight:800, fontSize:15, cursor:'pointer'}}>✕</button></div>
        {n > 1 && <div style={{fontSize:12.5, fontWeight:700, color:'#6B7A93', lineHeight:1.45}}>Hazlas en orden: cada paso te prepara para el siguiente.</div>}
        {list.map((o, i) => { const s = sts[i], next = i === nx, hot = !s.done && (next || s.ro);
          const subTxt = s.ro ? '🔁 Otra oportunidad para mejorar tu nota' : s.done ? '✓ Entregada' + (s.g != null ? ' · ' + s.g + '/100' : '') : s.late ? '⏰ Cerró el ' + ptFmt(s.due) : (s.isDs && s.ds ? s.ds.items.length + ' ejercicios' : 'Se abre en 📝 Tareas') + (s.due ? ' · cierra ' + ptFmt(s.due) : '');
          return (
          <button key={o.a.id} type="button" onClick={() => go(o, s)} style={{display:'flex', gap:10, alignItems:'center', width:'100%', textAlign:'left', border:'1.5px solid ' + (s.done ? '#BFE3C3' : next ? '#1565C0' : '#E1E7F0'), boxShadow: next ? '0 0 0 3px #E3F2FD' : 'none', background: s.done ? '#F2FAF3' : '#fff', borderRadius:13, padding:'10px 12px', minHeight:58, cursor:'pointer', fontFamily:'inherit', color:'inherit'}}>
            <span style={{width:30, height:30, borderRadius:'50%', flex:'none', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:13, background: s.done ? '#2EA84B' : next ? '#1565C0' : '#E3E9F8', color: s.done || next ? '#fff' : '#1F3A8A'}}>{s.done ? '✓' : i + 1}</span>
            <span style={{flex:1, minWidth:0}}><b style={{display:'block', fontSize:13.8, color:'#0D1B5A', lineHeight:1.35}}>{n > 1 ? 'Paso ' + (i + 1) + ' · ' : ''}{o.it.label || o.a.title}</b><small style={{fontSize:11.8, fontWeight:700, color: s.ro ? '#6A1B9A' : s.late ? '#C62828' : '#6B7A93'}}>{subTxt}</small></span>
            <span style={{flex:'none', fontWeight:900, fontSize:12.5, borderRadius:10, padding:'7px 11px', whiteSpace:'nowrap', background: hot ? (s.ro ? '#6A1B9A' : '#1565C0') : s.done ? 'transparent' : '#F2F0EA', color: hot ? '#fff' : s.done ? '#2E7D32' : '#444'}}>{s.done || s.late ? 'Ver' : s.ro ? '🔁 Rehacer' : '▶ Hacer'}</span>
          </button>); })}
        {allDone && <div style={{background:'#E8F5E9', border:'1.5px solid #A5D6A7', color:'#1E6B23', borderRadius:12, padding:'10px 12px', fontSize:13, fontWeight:800}}>🎉 ¡Terminaste {n > 1 ? 'las ' + n + ' tareas' : 'tu tarea'} de hoy!</div>}
        <button type="button" onClick={() => { onClose(); ptGoTasks(); }} style={{alignSelf:'center', border:'none', background:'none', color:'#1F3A8A', fontWeight:800, fontSize:13, textDecoration:'underline', cursor:'pointer', padding:10, minHeight:44, fontFamily:'inherit'}}>Ver todas mis tareas →</button>
      </div>
    </div>);
}
Object.assign(window, { PracticeTaskRow, PracticeTaskStrip, PracticeTasksGroup, PracticeTasksSheet, PracticeTaskOne });
function TodayPracticeCard({ student }) {
  const TT = window.JUCUM_TT; if (!TT) return null;
  const D = window.JUCUM_DATA;
  const todayISO = peruDayKey();
  const { items, isGeneric } = TT.getTodayPracticeForStudent(student, todayISO);
  const mods = D.MODULE_CATALOG[student.level] || [];
  const dayName = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][new Date(todayISO + 'T12:00:00').getDay()];
  if (!items || !items.length) return null;
  const prog = D.getStudentProgress(student.id);
  // Estado del DÍA por actividad: ok = hecha hoy y aprobada (o lectura/participación)
  // · low = hecha hoy con nota baja (puede mejorarla) · todo = aún no la hace hoy.
  const stats = items.map(it => {
    if (!it.moduleId || !it.activityId) return { st: 'na' };
    const e = prog.completed[`${it.moduleId}:${it.activityId}`];
    if (!e || !e.date) return { st: 'todo' };
    const day = new Date(Date.parse(e.date) - PERU_MS).toISOString().slice(0, 10);
    if (day !== todayISO) return { st: 'todo' };
    const noGrade = it.type === 'story' || it.type === 'dialog' || it.type === 'summary' || it.type === 'quizlet';
    const ok = noGrade || D.entryPassed(e, student.level, student.group);
    return { st: ok ? 'ok' : 'low', pct: noGrade ? null : (D.scorePct ? D.scorePct(e.score) : e.score) };
  });
  const ableN = stats.filter(s => s.st !== 'na').length;
  const doneN = stats.filter(s => s.st === 'ok' || s.st === 'low').length;
  const lowN = stats.filter(s => s.st === 'low').length;
  const allDone = ableN > 0 && doneN === ableN;
  const due = allDone ? (D.getDueReviews(student) || []) : [];
  const refz = (allDone && D.getRefuerzo) ? D.getRefuerzo(student, 1) : [];
  const gset = D.getGroupSettings(student.group) || {};
  const metaLeft = Math.max(0, (gset.dailyTargetMin || 15) - (prog.todayMinutes || 0));
  const badgeBase = {width:22, height:22, borderRadius:'50%', border:'2px solid', display:'inline-flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:13, flexShrink:0};
  const badge = (s) => s.st === 'na' ? null
    : s.st === 'ok' ? <span style={{...badgeBase, background:'#2EA84B', borderColor:'#2EA84B', color:'#fff'}}>✓</span>
    : s.st === 'low' ? <span style={{...badgeBase, background:'#FFF3D6', borderColor:'#F0C66B', color:'#92510F', fontSize:12}}>↻</span>
    : <span style={{...badgeBase, background:'#fff', borderColor:'#D8D2C0', color:'transparent'}}>·</span>;
  // Instructivo "Cómo practicar hoy" — del set asignado por el profe (si lo trae)
  const plansToday = (TT.getPracticePlansForStudentOnDate ? TT.getPracticePlansForStudentOnDate(student, todayISO) : [])
    .filter(p => p.assignToStudents !== false);
  const planWithGuide = plansToday.find(p => p.guide && p.guide.steps && p.guide.steps.length);
  const openGuide = () => {
    if (!window.JUCUM_GUIDE) return;
    let g = planWithGuide ? planWithGuide.guide : window.JUCUM_GUIDE.build(student.level, items.map(it => ({ moduleId: it.moduleId, activityId: it.activityId, label: it.label, type: it.type })), '', { title: 'Cómo practicar hoy' });
    // resolver links de cada paso a su material
    const links = (g.steps || []).map(s => {
      const mod = mods.find(m => m.id === s.moduleId);
      const a = mod && (mod.activities || []).find(x => x.id === s.activityId);
      if (mod && a && a.type === 'quizlet') { const gs = quizletGames(a); const q = gs.find(x => x.key === s.quizKey) || gs[0]; return s.quizUrl || (q && q.url) || null; }
      return (mod && a) ? linkFor(a, mod, student.id) : null;
    });
    window.JUCUM_GUIDE.openOverlay(g, { links, studentName: (student.fullName || '').split(' ')[0] });
  };
  return (
    <div className="scard" style={{padding:0, overflow:'hidden', borderColor: allDone ? '#A5D6A7' : '#90CAF9'}}>
      <div style={{padding:'12px 15px', display:'flex', alignItems:'center', gap:11, background: allDone ? '#E9F7EA' : '#EAF3FE', borderBottom:'1px solid ' + (allDone ? '#BFE3C3' : '#C5DEF7')}}>
        <span style={{fontSize:20}}>{allDone ? '🎉' : '🗓️'}</span>
        <div style={{flex:1, fontSize:12.8, fontWeight:700, color: allDone ? '#1B5E20' : '#1B3B6F', lineHeight:1.4}}>
          {allDone ? '¡Terminaste tu práctica de hoy!' : (isGeneric ? 'Tu plan recomendado para hoy' : 'Lo que tu teacher te dejó para hoy')}
        </div>
        {ableN > 0 && <span style={{fontSize:11.5, fontWeight:800, color: allDone ? '#fff' : '#1B5E20', background: allDone ? '#2EA84B' : '#DDF0DE', borderRadius:14, padding:'4px 10px', whiteSpace:'nowrap'}}>{doneN}/{ableN} ✓</span>}
        <span style={{fontSize:11, fontWeight:700, color: allDone ? '#4C7A50' : '#5B7BA8', whiteSpace:'nowrap', textTransform:'capitalize'}}>{dayName}</span>
      </div>
      {window.JUCUM_GUIDE && (
        <button onClick={openGuide} style={{display:'flex', alignItems:'center', gap:11, width:'100%', textAlign:'left', cursor:'pointer', border:'none', borderBottom:'1px solid #E7DFF5', background:'linear-gradient(120deg,#F3EEFC,#FBFAFF)', padding:'12px 15px', font:'inherit'}}>
          <span style={{fontSize:22}}>📋</span>
          <div style={{flex:1}}>
            <div style={{fontWeight:800, fontSize:13.5, color:'#4A2E86'}}>Cómo practicar hoy</div>
            <div style={{fontSize:11.5, fontWeight:700, color:'#7A66B0', marginTop:1}}>Abre el instructivo con los pasos en orden</div>
          </div>
          <span style={{fontSize:12, fontWeight:800, color:'#fff', background:'#6C4FB0', borderRadius:16, padding:'6px 12px', whiteSpace:'nowrap'}}>Ver →</span>
        </button>
      )}
      <div className="next-row" style={{padding:'12px 13px'}}>
        {items.map((it, i) => {
          if (it.taskId) return items.findIndex(x => x && x.taskId) === i ? <React.Fragment key={i}>{ptTaskRows(items, student)}</React.Fragment> : null;   // 🔗 TAREA-DESTINO-V1   // 📋 TAREA-MATERIAL-V1 · TAREAS-VENTANA-V1 (todas en una fila)
          const st = stats[i];
          const mod = mods.find(m => m.id === it.moduleId);
          const a = mod && (mod.activities || []).find(x => x.id === it.activityId);
          const href = (mod && a) ? linkFor(a, mod, student.id) : null;
          /* 📄 Plan del teacher: Quizlet abre el juego exacto que pidió (vocabulario/traducir/ordenar) */
          const qGame = (mod && a && a.type === 'quizlet') ? (() => { const gs = quizletGames(a); const g = gs.find(x => x.key === it.quizKey) || gs[0]; return g ? { ...g, url: it.quizUrl || g.url } : (it.quizUrl ? { key: it.quizKey, url: it.quizUrl } : null); })() : null;
          /* 📘 RESUMEN-2-DE-2 (30-oct): parte de un tema con 2 resúmenes que aún falta y la otra ya está hecha → ámbar */
          const partHalf = !!it.sumPart && st.st === 'todo' && !prog.completed[`${it.moduleId}:${it.activityId}`] && items.some((x, j) => j !== i && x.sumPart && x.sumGroup === it.sumGroup && x.moduleId === it.moduleId && prog.completed[`${x.moduleId}:${x.activityId}`]);
          const tint = st.st === 'ok' ? {background:'#F2FAF3', borderColor:'#BFE3C3'} : (st.st === 'low' || partHalf) ? {background:'#FFFBF0', borderColor:'#F0DDB0'} : null;
          const lkd = isLockHref(href) && st.st !== 'ok' && st.st !== 'low';
          const lgo = lkd ? lockGoOf(href) : null;
          const sub = lkd
            ? <span style={{color:'#8A7F6A', fontWeight:800, display:'flex', alignItems:'center', gap:8, flexWrap:'wrap'}}>🔒 {lockMsgOf(href)}{lgo && <span role="button" data-jgo={lgo.url} style={{display:'inline-flex', alignItems:'center', minHeight:34, background:'#1B3B6F', color:'#fff', borderRadius:9, padding:'5px 11px', fontSize:12, fontWeight:800, cursor:'pointer', whiteSpace:'nowrap'}}>Abrir →</span>}</span>
            : partHalf
            ? <span style={{color:'#92510F', fontWeight:800}}>Te falta esta parte del resumen · 8 min</span>
            : st.st === 'ok'
            ? <span style={{color:'#2E7D32', fontWeight:800}}>✓ Hecha hoy{st.pct != null ? ` · ${st.pct}%` : ''} — ¡bien ahí!</span>
            : st.st === 'low'
              ? <RetryNote studentId={student.id} moduleId={it.moduleId} activityId={it.activityId} pct={st.pct} />
              : <span>{isGeneric ? 'Recomendado para ti' : (it.fromImport ? '📌 Según el plan de tu teacher' : 'Indicado por tu teacher')}{it.prio ? <b style={{color:'#AD1457'}}> · primero esto</b> : null}</span>;
          const inner = (<>
            {partHalf ? <span style={{...badgeBase, borderColor:'#F0C66B', background:'linear-gradient(90deg,#FB8C00 50%,#FFE0B2 50%)', color:'transparent'}}>·</span> : badge(st)}
            <span className="next-ico">{typeIcon(it.type)}</span>
            <div className="next-info"><b>{it.label}<ModChip student={student} moduleId={it.moduleId} onlyReview /></b>{it.note ? <span style={{display:'block', fontSize:12, color:'#555', fontWeight:600, lineHeight:1.4, margin:'2px 0'}}>{it.note}</span> : null}{sub}</div>
            {(href || qGame) && !lkd && <span className="next-arr">→</span>}
          </>);
          if (qGame) return <a key={i} className="next-card" href={qGame.url} target="_blank" rel="noopener" style={tint} onClick={() => { try { D.markActivityComplete(student.id, mod.id, a.id, null, 0, { quizlet: qGame.key }); } catch (e) {} }}>{inner}</a>;
          return href
            ? <a key={i} className="next-card" href={href} style={lkd ? {opacity:.75} : tint}>{inner}</a>
            : <div key={i} className="next-card" style={{cursor:'default', ...(tint || {})}}>{inner}</div>;
        })}
      </div>
      {allDone && (
        <div style={{margin:'0 13px 13px', border:'1.5px solid #A5D6A7', background:'#F0FAF1', borderRadius:14, padding:'12px 14px'}}>
          <div style={{fontWeight:800, fontSize:13.5, color:'#1B5E20', marginBottom:7}}>🌟 Completaste lo de hoy{metaLeft === 0 ? ' y tu meta diaria ✓' : ''}. ¿Y ahora?</div>
          <div style={{display:'flex', flexDirection:'column', gap:6, fontSize:12.5, fontWeight:700, color:'#2E5231', lineHeight:1.5}}>
            {lowN > 0 && <div>📈 Te quedaron <b>{lowN}</b> con nota baja: repasa el feedback y vuelve a intentarlas — tu nota se actualiza pasada la <b>media hora</b> del intento anterior.</div>}
            {due.length > 0 && <div>🔁 Tienes <b>{due.length}</b> repaso{due.length === 1 ? '' : 's'} pendiente{due.length === 1 ? '' : 's'} — más abajo en <b>“Tu repaso de hoy”</b>. Hacerlo hoy fija lo aprendido 🧠</div>}
            {metaLeft > 0 && <div>⏱ Te faltan <b>{metaLeft} min</b> para tu meta diaria{refz.length ? <> — complétala con un <b>Refuerzo ✨</b> (al final de esta página)</> : <> — una story es perfecta para cerrarla</>}.</div>}
            {lowN === 0 && due.length === 0 && metaLeft === 0 && <div>Día redondo: práctica completa, sin pendientes y meta cumplida. ¡Vuelve mañana y cuida tu racha! 🔥</div>}
          </div>
        </div>
      )}
    </div>
  );
}

/* Pantalla amable cuando el alumno aún no tiene grupo/nivel asignado. */
function StudentNoGroup({ onLogout, student }) {
  return (
    <>
      <header className="app-header">
        <div className="app-logo">
          <img src={window.JUCUM_LOGO || 'logo-jucum.png'} alt="JUCUM EC" />
          <div className="pgtitle">Mi panel de aprendizaje</div>
        </div>
        <div className="app-right">
          <span className="role-pill s">🎓 Alumno</span>
          <button className="logout-btn" onClick={onLogout} title="Cerrar sesión">⎂ Salir</button>
        </div>
      </header>
      <main>
        <div className="scard" style={{marginTop:24, textAlign:'center', padding:'44px 24px'}}>
          <div style={{fontSize:52, marginBottom:12}}>🎒</div>
          <div className="sec-title" style={{justifyContent:'center', display:'flex'}}>
            {student && student.fullName ? `¡Hola, ${student.fullName.split(' ')[0]}!` : '¡Hola!'}
          </div>
          <p style={{marginTop:12, color:'var(--text-soft)', maxWidth:460, margin:'12px auto 0', lineHeight:1.6}}>
            Tu cuenta está activa, pero todavía <b>no estás asignado/a a ningún grupo</b>.
            Pídele a tu teacher que te agregue a tu grupo para ver tus módulos y
            empezar a practicar. 🌱
          </p>
        </div>
      </main>
    </>
  );
}

/* Une "¿Cómo voy?" + "Mi reporte" en una sola entrada con sub-pestañas. */
function StudentAvance({ user, student, onBack }) {
  const [tab, setTab] = React.useState('diag');
  const tabs = (
    <div className="mm-tabs" style={{margin:'0 0 4px'}}>
      <button className={`mm-tab ${tab==='diag'?'on':''}`} onClick={()=>setTab('diag')}>📈 ¿Cómo voy?</button>
      <button className={`mm-tab ${tab==='report'?'on':''}`} onClick={()=>setTab('report')}>📄 Mi reporte</button>
    </div>
  );
  return tab === 'diag'
    ? <StudentDiagnosis user={user} onBack={onBack} topTabs={tabs} />
    : <StudentReport student={student} onBack={onBack} topTabs={tabs} />;
}

/* Sección plegable reutilizable — agrupa lo secundario sin saturar el panel. */
function Collapsible({ title, meta, defaultOpen, children }) {
  const [open, setOpen] = React.useState(!!defaultOpen);
  return (
    <div className="collapse" style={{marginTop:18}}>
      <button type="button" className="collapse-head" onClick={() => setOpen(o => !o)}>
        <span className="collapse-title">{title}</span>
        {meta && <span className="collapse-meta">{meta}</span>}
        <span className={`collapse-arr ${open ? 'open' : ''}`}>▾</span>
      </button>
      {open && <div className="collapse-body">{children}</div>}
    </div>
  );
}

Object.assign(window, { StudentDashboard, ForumMuteBanner, ForumMuteModal, DirectedPracticeCard, ActivityRow, DailyRing, ModuleProgress, XpCard, StreakCard, RankCard, MedalShowcase, AchievementWarning, ImproveBanner, StudentAlertModal, ProgressExplainer, ExplainerBody, TodayPracticeCard, Collapsible, StudentAvance, StudentNoGroup });
