/* 👥 GroupPicker + distintivo de nivel · marcador GROUP-PICKER-V1 (06-oct-2026)
 * Aprobado en "Espejo - Selector de grupos y nivel.html" (selector B + distintivo 1).
 *  - GroupPicker: reemplazo directo de <select> de grupo. onChange recibe {target:{value:id}}
 *    (igual que un select) para no tocar los manejadores existentes. Lista agrupada por nivel
 *    con su color, horario a la derecha, buscador, Esc/clic afuera cierra. Finalizados y
 *    grupos de prueba/pausa van al final, en su propia sección.
 *  - LevelRibbon: franja fija del color del nivel arriba de toda la pantalla.
 *  - LevelStamp: sello “Nivel A2 · grupo” (se pone en el encabezado de la pantalla).
 */
/* 🙈 GRUPOS-CERRADOS-FUERA-V1 (14-dic-2026) · Ari: un grupo finalizado (cerrado, el que el panel
 * de grupos oculta en «Activos») ya no se ofrece para programar exámenes, tareas, clases, sets,
 * asistencia ni nada. Sigue en 👥 Grupos → 🎓 Finalizados (diplomas, reabrir).
 *  - jucumOpenGroups(keep, list): grupos NO finalizados. keep = id (o lista de ids) que se conserva
 *    aunque esté finalizado: solo el que YA está elegido en esa pantalla, para no dejarla en blanco.
 *  - jucumFirstOpenId(): el primer grupo abierto (para el grupo que una pantalla elige por defecto). */
function jucumOpenGroups(keep, list) {
  const all = list || (window.JUCUM_DATA && window.JUCUM_DATA.GROUPS) || [];
  const ks = [].concat(keep == null ? [] : keep);
  return all.filter(g => g && (!g.finishedAt || ks.indexOf(g.id) >= 0));
}
function jucumFirstOpenId(list) { const o = jucumOpenGroups(null, list); return o[0] ? o[0].id : ''; }
window.jucumOpenGroups = jucumOpenGroups; window.jucumFirstOpenId = jucumFirstOpenId;

const GP_LV_ORDER = ['pre-a1', 'a1', 'a2'];
function gpLevel(lv) {
  const L = (window.JUCUM_DATA && window.JUCUM_DATA.LEVELS) || {};
  return L[lv] || { code: String(lv || '?').toUpperCase(), color: '#B0AC9E', dark: '#5b5648' };
}
function gpIsOther(g) { return /prueba|pausa/i.test(String(g && g.name || '')); }
function gpSection(g) { return g.finishedAt ? 'fin' : gpIsOther(g) ? 'otros' : (g.level || '?'); }
function gpSort(list) {
  return (list || []).slice().sort((a, b) => {
    const ia = GP_LV_ORDER.indexOf(a.level), ib = GP_LV_ORDER.indexOf(b.level);
    return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib) || String(a.name).localeCompare(String(b.name)) || String(a.schedule || '').localeCompare(String(b.schedule || ''));
  });
}
function gpFind(id) { return ((window.JUCUM_DATA && window.JUCUM_DATA.GROUPS) || []).find(g => g.id === id) || null; }

function GpChip({ level, small }) {
  const L = gpLevel(level);
  return <span style={{display:'inline-flex', alignItems:'center', borderRadius:7, padding: small ? '1px 6px' : '2px 8px', fontSize: small ? 10.5 : 11.5, fontWeight:900, whiteSpace:'nowrap', background:L.color + '1F', color:L.dark, border:'1px solid ' + L.color + '66', flex:'none'}}>{L.code}</span>;
}

function GroupPicker({ value, onChange, groups, allOption, placeholder, invalid, style, includeFinished }) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState('');
  const boxRef = React.useRef(null);
  const inRef = React.useRef(null);
  const base = groups || ((window.JUCUM_DATA && window.JUCUM_DATA.GROUPS) || []);
  const list = gpSort(includeFinished ? base : jucumOpenGroups(value, base));   // GRUPOS-CERRADOS-FUERA-V1
  const cur = list.find(g => g.id === value) || null;
  React.useEffect(() => {
    if (!open) return;
    const off = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', esc);
    setTimeout(() => { try { inRef.current && inRef.current.focus(); } catch (e) {} }, 30);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', esc); };
  }, [open]);
  const pick = (id) => { setOpen(false); setQ(''); if (onChange) onChange({ target: { value: id } }); };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const nq = norm(q);
  const shown = list.filter(g => !nq || norm(g.name + ' ' + (g.schedule || '') + ' ' + gpLevel(g.level).code).includes(nq));
  const sections = [...GP_LV_ORDER, ...[...new Set(shown.map(gpSection))].filter(s => !GP_LV_ORDER.includes(s) && s !== 'otros' && s !== 'fin'), 'otros', 'fin'];
  const isAll = allOption && value === allOption.value;
  const L = cur ? gpLevel(cur.level) : null;
  return (
    <div ref={boxRef} style={{position:'relative', minWidth:220, maxWidth:'100%', ...(style || {})}}>
      <button type="button" onClick={() => setOpen(o => !o)} style={{width:'100%', display:'flex', alignItems:'center', gap:10, border:'1.5px solid ' + (invalid ? '#EF9A9A' : open ? '#3F5BB8' : '#E3DCC9'), borderRadius:12, padding:'7px 12px', background:'#fff', cursor:'pointer', fontFamily:'inherit', textAlign:'left', minHeight:44}}>
        {cur ? <GpChip level={cur.level} /> : null}
        <span style={{flex:1, minWidth:0, display:'flex', flexDirection:'column'}}>
          <b style={{fontSize:14, color: cur || isAll ? '#2A2A2A' : '#A8A08C', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{cur ? cur.name : isAll ? allOption.label : (placeholder || '— Elige el grupo —')}</b>
          {cur && cur.schedule ? <small style={{fontSize:12, color:'#8a7f6a', fontWeight:700, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>⏰ {cur.schedule}{cur.finishedAt ? ' · 🎓 finalizado' : ''}</small> : null}
        </span>
        <span style={{color: L ? L.dark : '#8a7f6a', fontWeight:900, fontSize:12}}>{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div style={{position:'absolute', left:0, top:'calc(100% + 6px)', width:'max(100%, 340px)', maxWidth:'calc(100vw - 32px)', background:'#fff', border:'1px solid #D6DEEA', borderRadius:14, boxShadow:'0 14px 34px rgba(13,27,90,.22)', zIndex:500, padding:10, display:'flex', flexDirection:'column', gap:4, maxHeight:420, overflowY:'auto'}}>
          <input ref={inRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar grupo, día u horario…" style={{border:'1.5px solid #E3DCC9', borderRadius:9, padding:'8px 10px', fontFamily:'inherit', fontSize:13, marginBottom:4}} />
          {allOption && !nq && (
            <button type="button" onClick={() => pick(allOption.value)} style={gpOptStyle(isAll)}><b style={{fontSize:13.5}}>{allOption.label}</b></button>
          )}
          {sections.map(sec => {
            const items = shown.filter(g => gpSection(g) === sec);
            if (!items.length) return null;
            const SL = sec === 'fin' ? { code:'🎓 Finalizados', dark:'#8a7f6a', color:'#C9BFA6' } : sec === 'otros' ? { code:'Otros', dark:'#8a7f6a', color:'#C9BFA6' } : gpLevel(sec);
            return (
              <React.Fragment key={sec}>
                <div style={{display:'flex', alignItems:'center', gap:6, fontSize:10.5, fontWeight:900, letterSpacing:'.08em', textTransform:'uppercase', color:SL.dark, padding:'6px 6px 2px'}}>
                  <span style={{width:8, height:8, borderRadius:'50%', background:SL.color}}></span>{SL.code}
                </div>
                {items.map(g => {
                  const gl = gpLevel(g.level), on = g.id === value;
                  return (
                    <button type="button" key={g.id} onClick={() => pick(g.id)} style={gpOptStyle(on)}>
                      <span style={{width:10, height:10, borderRadius:'50%', background:gl.color, flex:'none'}}></span>
                      <b style={{fontSize:13.5, color:'#2A2A2A', minWidth:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{g.name}</b>
                      {(sec === 'fin' || sec === 'otros') && <GpChip level={g.level} small />}
                      <small style={{marginLeft:'auto', fontSize:12, color:'#8a7f6a', fontWeight:700, whiteSpace:'nowrap'}}>{g.schedule || ''}</small>
                    </button>
                  );
                })}
              </React.Fragment>
            );
          })}
          {!shown.length && <div style={{fontSize:12.5, color:'#8a7f6a', fontWeight:700, padding:'8px 6px'}}>Ningún grupo coincide con “{q}”.</div>}
        </div>
      )}
    </div>
  );
}
function gpOptStyle(on) {
  return {display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:9, cursor:'pointer', border:0, background: on ? '#EEF2FC' : 'transparent', fontFamily:'inherit', textAlign:'left', width:'100%', minHeight:40};
}

function LevelRibbon({ groupId }) {
  const g = gpFind(groupId);
  if (!g) return null;
  const L = gpLevel(g.level);
  return <div aria-hidden="true" style={{position:'fixed', top:0, left:0, right:0, height:6, background:L.color, zIndex:900, pointerEvents:'none'}}></div>;
}
function LevelStamp({ groupId }) {
  const g = gpFind(groupId);
  if (!g) return null;
  const L = gpLevel(g.level);
  const ink = g.level === 'pre-a1' ? '#3A2200' : '#fff';
  return (
    <div title={'Estás trabajando con ' + g.name} style={{display:'flex', alignItems:'center', gap:10, background:L.color, color:ink, borderRadius:14, padding:'8px 14px', boxShadow:'0 4px 12px rgba(0,0,0,.16)', flex:'none', maxWidth:'100%'}}>
      <span style={{fontFamily:"'Fredoka',sans-serif", fontWeight:700, fontSize:20, letterSpacing:'.02em', whiteSpace:'nowrap'}}>Nivel {L.code}</span>
      <span style={{width:1, alignSelf:'stretch', background:ink, opacity:.35}}></span>
      <span style={{display:'flex', flexDirection:'column', minWidth:0}}>
        <b style={{fontSize:12.5, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{g.name}</b>
        {g.schedule ? <small style={{fontSize:11.5, fontWeight:700, opacity:.92, whiteSpace:'nowrap'}}>⏰ {g.schedule}</small> : null}
      </span>
    </div>
  );
}


/* 👥 GRUPOS-POR-NIVEL-V1 (14-dic-2026) · Ari: en 🎓 Exámenes las pestañas de grupos se amontonaban.
 * Ahora todos los grupos ABIERTOS se ven a la vez, ordenados en una fila por nivel (Pre-A1 · A1 · A2),
 * con nombre corto (sin repetir el nivel). Nada se esconde en un menú. Se recuerda el último elegido. */
function gpShortName(g) {
  let n = String(g && g.name || '').replace(/^\s*(pre-?a1|a1|a2)\b\s*/i, '').replace(/^\((\w+)\)\s*[-·–:]\s*/, '$1 · ').replace(/^[-·–:]\s*/, '').trim();
  return n || String(g && g.name || '');
}
/* orden dentro del nivel: por el primer día de clase (lunes → domingo), luego por hora; sin días, al final */
const GP_DIAS = ['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
function gpDayKey(g) {
  const s = String(g && g.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let best = 99; GP_DIAS.forEach((d, i) => { const p = s.indexOf(d); if (p >= 0 && i < best) best = i; });
  const m = s.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/); let h = 99;
  if (m) { h = (+m[1] % 12) + (m[3] === 'pm' ? 12 : 0) + (+m[2]) / 60; }
  return best * 100 + h;
}
function GroupLevelChooser({ value, onChange, groups, title }) {
  const list = gpSort(groups || jucumOpenGroups(value)).sort((a, b) => (GP_LV_ORDER.indexOf(a.level) - GP_LV_ORDER.indexOf(b.level)) || (gpDayKey(a) - gpDayKey(b)) || gpShortName(a).localeCompare(gpShortName(b)));
  const secs = [];
  list.forEach(g => { const s = gpSection(g); let x = secs.find(y => y.k === s); if (!x) { x = { k: s, items: [] }; secs.push(x); } x.items.push(g); });
  const ord = k => { const i = GP_LV_ORDER.indexOf(k); return i >= 0 ? i : k === 'otros' ? 8 : k === 'fin' ? 9 : 7; };
  secs.sort((a, b) => ord(a.k) - ord(b.k));
  return (
    <div style={{background:'#fff', border:'1px solid #E3DCC9', borderRadius:16, padding:'12px 14px', display:'flex', flexDirection:'column', gap:8, marginTop:14}}>
      <div style={{fontSize:11.5, fontWeight:900, letterSpacing:'.04em', textTransform:'uppercase', color:'#8a7f6a'}}>{title || '👥 Elige el grupo'} · {list.length}</div>
      {secs.map(sec => {
        const L = sec.k === 'fin' ? { code:'🎓 Finalizados', dark:'#8a7f6a', color:'#C9BFA6' } : sec.k === 'otros' ? { code:'Otros', dark:'#8a7f6a', color:'#C9BFA6' } : gpLevel(sec.k);
        return (
          <div key={sec.k} style={{display:'flex', alignItems:'flex-start', gap:10, borderTop:'1px solid #F1ECE0', paddingTop:8}}>
            <span style={{flex:'0 0 74px', marginTop:7, fontSize:12, fontWeight:900, color:L.dark, display:'inline-flex', alignItems:'center', gap:6}}>
              <span style={{width:9, height:9, borderRadius:'50%', background:L.color, flex:'none'}}></span>{L.code}
            </span>
            <div style={{flex:1, minWidth:0, display:'flex', flexWrap:'wrap', gap:6}}>
              {sec.items.map(g => {
                const on = g.id === value, gl = gpLevel(g.level);
                return (
                  <button key={g.id} type="button" onClick={() => onChange && onChange(g.id)} title={g.name} aria-pressed={on} style={{
                    fontFamily:'inherit', fontWeight: on ? 900 : 700, fontSize:12.5, cursor:'pointer', borderRadius:10, minHeight:36,
                    padding:'6px 11px', textAlign:'left', maxWidth:'100%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                    border:'1.5px solid ' + (on ? gl.color : '#E3DCC9'), background: on ? gl.color + '22' : '#FBF9F4', color: on ? gl.dark : '#4A4538',
                    boxShadow: on ? '0 0 0 2px ' + gl.color + '33' : 'none' }}>
                    {on ? '✓ ' : ''}{gpShortName(g)}{(sec.k === 'otros' || sec.k === 'fin') ? ' · ' + gl.code : ''}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {!list.length && <div style={{fontSize:13, fontWeight:700, color:'#8a7f6a'}}>No hay grupos abiertos.</div>}
    </div>
  );
}
/* recuerda el grupo elegido en Exámenes (solo si sigue abierto) */
function gpExamsInitial(initialGroup) {
  if (initialGroup) return initialGroup;
  let v = ''; try { v = localStorage.getItem('jucum_exams_group_v1') || ''; } catch (e) {}
  const op = jucumOpenGroups();
  return (op.find(g => g.id === v) || op[0] || {}).id || null;
}
function gpExamsRemember(id) { try { if (window.JUCUM_STORE) window.JUCUM_STORE.set('jucum_exams_group_v1', id); else localStorage.setItem('jucum_exams_group_v1', id); } catch (e) {} }
Object.assign(window, { GroupPicker, LevelRibbon, LevelStamp, gpSortGroups: gpSort, GroupLevelChooser, gpExamsInitial, gpExamsRemember, gpShortName });
