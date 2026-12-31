/* Auditor.comp.js · AUDITOR-DIAS-V1 (26-dic-2026, pedido de Ari)
 * Los auditores viven la experiencia de un alumno sin esperar los días. SOLO para alumnos de los grupos marcados en
 * Mantenimiento (JUCUM_DATA.isAuditGroup); a un alumno normal nada de esto le aparece.
 *  · «Adelantar N días» NO cambia el reloj: corre N días hacia atrás lo que ESE auditor ya hizo (minutos por día, notas,
 *    partes y repasos). Así toda la plataforma y los materiales lo ven como hecho hace N días, sin tocar a nadie más.
 *  · Racha: los días saltados son días libres (data.js isPausedDay). También se puede pedir que sumen, o simular una falta.
 *  · Nivel y módulo: cada auditor pasa de Pre-A1 a A1 y A2 con su mismo usuario y elige el módulo.
 * Estado por auditor en app_settings 'aud_<id>': { dias, faltas:[días], mod:{nivel:id}, ult }. */
(function () {
  'use strict';
  const K = 'jucum_aud_v1', PEND = 'jucum_aud_pend_v1';
  const D = () => window.JUCUM_DATA, SB = () => window.JUCUM_SB && window.JUCUM_SB.getClient();
  const NIV = [['pre-a1', 'Pre-A1'], ['a1', 'A1'], ['a2', 'A2']];
  const grupoDe = lv => 'Auditoría ' + NIV.find(n => n[0] === lv)[1];
  const PERSONAS = [['Lillibella', 'pre-a1'], ['Yoel', 'pre-a1'], ['Giuliana', 'a1'], ['Adelaida', 'a1'], ['Ariela', 'a2'], ['Joe', 'a2']];
  const lee = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v || d; } catch (e) { return d; } };
  const pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const dias = (s, n) => new Date(Date.parse(s + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); /* día-ok */
  const hoy = () => window.JUCUM_STREAK.peruToday();
  const sesion = () => { const u = lee('jucum_user', null); return u && u.role === 'student' && u.studentId && D() && D().isAuditGroup(u.groupId) ? u : null; };
  /* AUDITOR-TODO-V1 (31-dic-2026, pedido de Ari): el auditor entra con TODO abierto: materiales, personajes, insignias, logros, paisajes, planetas
   * y Mi bosque florecido. Es solo la vista: no escribe notas ni premios. En «Auditoría» puede pasar a «Como un alumno» (estado.real). */
  const todo1 = st => { const u = sesion(); return !!u && !!st && String(st.id) === String(u.studentId) && !estado(u.studentId).real; };
  const vacio = () => ({ dias: 0, faltas: [], mod: {}, ult: 0 });
  const estado = id => Object.assign(vacio(), lee(K, {})[id] || {});
  const guarda = async (id, e) => {
    const all = lee(K, {}); all[id] = e; pon(K, all);
    const r = await SB().from('app_settings').upsert({ key: 'aud_' + id, value: e }, { onConflict: 'key' }); if (r.error) throw r.error;
  };
  const trae = async id => {
    const r = await SB().from('app_settings').select('value').eq('key', 'aud_' + id).maybeSingle(); if (r.error) throw r.error;
    let v = r.data && r.data.value; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } }
    if (v && typeof v === 'object') { const all = lee(K, {}); all[id] = v; pon(K, all); return true; } return false;
  };

  /* data.js: el módulo elegido por este auditor manda en su equipo (el último de la lista es «En clase ahora») */
  function ajustes(groupId, s) {
    const u = sesion(); if (!u || String(u.groupId) !== String(groupId)) return s;
    const mods = (D().MODULE_CATALOG[u.level] || []).filter(m => (m.activities || []).length); if (!mods.length) return s;
    const i = Math.max(0, mods.findIndex(m => m.id === estado(u.studentId).mod[u.level]));
    /* AUDITOR-MODULOS-V1 (31-dic-2026, pedido de Ari): los auditores tienen abiertos TODOS los módulos del nivel; el último de la lista es «En clase ahora» */
    const ids = mods.filter((m, k) => k !== i).map(m => m.id).concat(mods[i].id);
    return Object.assign({}, s, { activeModuleIds: ids, activeModuleId: ids[0] }, estado(u.studentId).real ? {} : { unlockMode: 'free' });   // AUDITOR-TODO-V1: candado libre = cada material se abre con un clic
  }
  const esFalta = (id, day) => estado(id).faltas.indexOf(day) >= 0;

  /* ── correr los días ── */
  const atras = (x, n) => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) ? dias(x, -n)
    : typeof x === 'string' && /^\d{4}-\d\d-\d\dT/.test(x) ? new Date(Date.parse(x) - n * 864e5).toISOString()
    : Array.isArray(x) ? x.map(y => atras(y, n)) : x && typeof x === 'object' ? Object.keys(x).reduce((o, k) => { o[k] = atras(x[k], n); return o; }, {}) : x;
  const todo = async (t, id, orden) => {
    let out = [];
    for (let f = 0; ; f += 1000) {
      let q = SB().from(t).select('*').eq('user_id', id); orden.forEach(o => { q = q.order(o); });
      const r = await q.range(f, f + 999); if (r.error) throw r.error;
      out = out.concat(r.data || []); if ((r.data || []).length < 1000) return out;
    }
  };
  const corre = async (t, id, n, clave) => {   // una sola escritura por tabla: o se guarda entera o no se guarda
    const rows = (await todo(t, id, clave)).filter(r => r.completed_at).map(r => { const o = Object.assign({}, r, { completed_at: atras(r.completed_at, n) }); delete o.id; return o; });
    if (!rows.length) return;
    const w = await SB().from(t).upsert(rows, { onConflict: clave.join(',') }); if (w.error) throw w.error;
    const c = await SB().from(t).select('completed_at').eq('user_id', id).order('completed_at', { ascending: false }).limit(1); if (c.error) throw c.error;
    const max = Math.max.apply(null, rows.map(r => Date.parse(r.completed_at)));
    if (c.data && c.data[0] && Date.parse(c.data[0].completed_at) > max + 60000) throw new Error('la nube no aceptó la fecha nueva');
  };
  async function aplica(id, p, avisa) {   // p = { n, dias:[…], hecho:{}, estado, sumar:[…], meta, mod }: si se corta, sigue donde quedó
    const sb = SB(), marca = k => { p.hecho[k] = 1; pon(PEND, { id, p }); };
    pon(PEND, { id, p });
    avisa('Corriendo tus minutos…');
    for (const d of p.dias) {   // del más viejo al más nuevo: el lugar de destino ya quedó libre
      if (p.hecho['d' + d]) continue;
      const r = await sb.from('daily_sessions').update({ day: dias(d, -p.n) }).eq('user_id', id).eq('day', d); if (r.error) throw r.error; marca('d' + d);
    }
    avisa('Corriendo tus notas…');
    if (!p.hecho.prog) { await corre('progress', id, p.n, ['user_id', 'module_id', 'activity_id']); marca('prog'); }
    if (!p.hecho.part) { await corre('activity_parts', id, p.n, ['user_id', 'module_id', 'activity_id', 'part']); marca('part'); }
    if (!p.hecho.rep) {   // repasos: se conserva lo de los demás alumnos
      const r = await sb.from('app_settings').select('value').eq('key', 'reviews').maybeSingle(); if (r.error) throw r.error;
      let v = r.data && r.data.value; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } } if (v && typeof v === 'object' && v[id]) { const nv = Object.assign({}, v, { [id]: atras(v[id], p.n) }); const w = await sb.from('app_settings').upsert({ key: 'reviews', value: nv }, { onConflict: 'key' }); if (w.error) throw w.error; }
      marca('rep');
    }
    if (!p.hecho.bosq) {   // BOSQUE-V2: días en que llegaron los animales
      const r = await sb.from('app_settings').select('value').eq('key', 'bosq_' + id).maybeSingle(); if (r.error) throw r.error;
      let v = r.data && r.data.value; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } }
      if (v && typeof v === 'object') { const nv = atras(v, p.n), w = await sb.from('app_settings').upsert({ key: 'bosq_' + id, value: nv }, { onConflict: 'key' }); if (w.error) throw w.error; const q = lee('jucum_bosq_v1', {}); q[id] = nv.a || {}; pon('jucum_bosq_v1', q); }
      const rp = await sb.from('app_settings').select('value').eq('key', 'pers_' + id).maybeSingle(); if (rp.error) throw rp.error;   // PERSONAJES-V1
      let vp = rp.data && rp.data.value; if (typeof vp === 'string') { try { vp = JSON.parse(vp); } catch (e) { vp = null; } }
      if (vp && typeof vp === 'object') { const np = atras(vp, p.n), w = await sb.from('app_settings').upsert({ key: 'pers_' + id, value: np }, { onConflict: 'key' }); if (w.error) throw w.error; const q = lee('jucum_pers_v1', {}); q[id] = np; pon('jucum_pers_v1', q); }
      const rq = await sb.from('app_settings').select('value').eq('key', 'pts_' + id).maybeSingle(); if (rq.error) throw rq.error;   // PUNTOS-SEMANA-V1
      let vq = rq.data && rq.data.value; if (typeof vq === 'string') { try { vq = JSON.parse(vq); } catch (e) { vq = null; } }
      if (vq && typeof vq === 'object') { const nq = atras(vq, p.n), w = await sb.from('app_settings').upsert({ key: 'pts_' + id, value: nq }, { onConflict: 'key' }); if (w.error) throw w.error; const q = lee('jucum_pts_v1', {}); q[id] = nq; pon('jucum_pts_v1', q); }
      marca('bosq');
    }
    if (!p.hecho.neuro) {   // preguntas de Neuro en espera: si la nube calcula ella la fecha, no pasa nada
      try { const r = await sb.from('practice_items').select('mat_key,item_id,due_at').eq('user_id', id).eq('status', 'box').limit(1000);
        await Promise.all((r.data || []).filter(x => x.due_at).map(x => sb.from('practice_items').update({ due_at: atras(x.due_at, p.n) }).eq('user_id', id).eq('mat_key', x.mat_key).eq('item_id', x.item_id))); } catch (e) {}
      marca('neuro');
    }
    if (p.sumar.length && !p.hecho.sumar) {
      const w = await sb.from('daily_sessions').upsert(p.sumar.map(d => ({ user_id: id, day: d, module_id: p.mod, activity_id: 'auditoria', kind: 'auditoria', minutes: p.meta, updated_at: new Date().toISOString() })), { onConflict: 'user_id,day,module_id,activity_id' });
      if (w.error) throw w.error; marca('sumar');
    }
    await guarda(id, p.estado);
    // copias de este equipo: los días se vuelven a leer de la nube y los repasos quedan con su fecha nueva
    const ad = lee('jucum_active_days_v1', null); if (ad && ad[id]) { delete ad[id]; pon('jucum_active_days_v1', ad); }
    const rv = lee('jucum_reviews_v1', null); if (rv && rv[id]) { rv[id] = atras(rv[id], p.n); pon('jucum_reviews_v1', rv); }
    try { localStorage.removeItem('jucum_gate_v1'); localStorage.removeItem('jucum_riego_int_v1'); localStorage.removeItem(PEND); } catch (e) {}
  }
  async function adelantar(st, n, modo, avisa) {   // modo: 'libre' (racha a salvo) · 'suma' (cuentan) · 'falta' (como si no hubieras entrado)
    const id = st.id, si = st.streakInfo || {}, t = hoy(), e = estado(id), cumple = !!si.todayCounts;
    const k = modo === 'falta' ? n + (cumple ? 1 : 0) : n;
    const r = await SB().from('daily_sessions').select('day').eq('user_id', id).order('day').limit(5000); if (r.error) throw r.error;
    const ds = Array.from(new Set((r.data || []).map(x => x.day))).sort();
    const entre = []; for (let i = k; i >= 1; i--) entre.push(dias(t, -i));
    const nuevo = Object.assign({}, e, { dias: e.dias + k, ult: Date.now(), faltas: e.faltas.map(d => dias(d, -k)).concat(modo === 'falta' ? entre.slice(cumple ? 1 : 0) : []).filter(d => d > dias(t, -130)) });
    const s = D().getGroupSettings(st.group);
    await aplica(id, { n: k, dias: ds, hecho: {}, estado: nuevo, sumar: modo === 'suma' ? entre.slice(cumple ? 1 : 0) : [], meta: s.dailyTargetMin || 15, mod: s.activeModuleId || 'auditoria' }, avisa);
  }

  /* ── ¿qué está esperando este alumno? ── */
  function esperas(st) {
    const out = [];
    try {
      const mo = window.JUCUM_BOSQUE && window.JUCUM_BOSQUE.aplica(st) ? window.JUCUM_BOSQUE.modelo(st) : null, L = [];
      (mo ? mo.islas : []).forEach(x => (x.parcelas || []).forEach(p => { if (p.arbolito && !p.listo && p.faltaMs > 0) L.push([Math.max(1, Math.ceil(p.faltaMs / 864e5)), p.tema.nombre || p.tema.name || p.tema.titulo || '', x.mod.id + p.tema.tr.id]); }));
      L.sort((a, b) => a[0] - b[0]); if (mo && mo.semillas === 0 && !L.length) out.push({ k: 'semilla', n: 1, t: 'para sembrar otro tema' });
      if (L[0]) out.push({ k: 'riego:' + L[0][2], n: L[0][0], t: 'para regar tu planta' + (L[0][1] ? ' de «' + L[0][1] + '»' : '') });
    } catch (e) {}
    if (st.streakInfo && st.streakInfo.todayCounts) out.push({ k: 'racha', n: 1, t: 'para sumar otro día a tu racha' });
    return out;
  }

  /* ── crear los grupos y usuarios (desarrollador) ── */
  async function crear(clave, avisa) {
    const sb = SB(), S = window.JUCUM_SB, g0 = await sb.from('groups').select('*'), u0 = await sb.from('users').select('id,username');
    if (g0.error) throw g0.error; if (u0.error) throw u0.error;
    const G = {}; let ng = 0, nu = 0;
    for (const [lv, nom] of NIV) {
      let g = (g0.data || []).find(x => x.name === grupoDe(lv));
      if (!g) { avisa('Creando el grupo de ' + nom + '…'); g = await S.insert('groups', { level: lv, name: grupoDe(lv), schedule: '', start_date: hoy(), daily_target_min: 15, is_paused: false }); ng++; }
      if (!g || !g.id) throw new Error('la nube no confirmó el grupo ' + nom);
      const m = (D().MODULE_CATALOG[lv] || [])[0]; if (m && !g.active_module_id) { const w = await sb.from('groups').update({ active_module_id: m.id, active_module_ids: [m.id] }).eq('id', g.id); if (w.error) throw w.error; }
      G[lv] = g.id;
    }
    for (const [n, lv] of PERSONAS) {
      const user = 'aud.' + n.toLowerCase(); if ((u0.data || []).some(u => String(u.username).toLowerCase() === user)) continue;
      avisa('Creando el usuario de ' + n + '…');
      const r = await S.insert('users', { username: user, full_name: n + ' (auditoría)', role: 'student', level: lv, group_id: G[lv], starred: false, password: clave, source: 'admin' });
      if (!r || !r.id) throw new Error('la nube no confirmó el usuario ' + user); nu++;
    }
    const m = await D().loadMaintenanceFromCloud(), ids = Object.values(G).map(String);
    D().setMaintenance({ auditGroups: Array.from(new Set((m.auditGroups || []).map(String).concat(ids))) });
    const c = await D().checkMaintenanceCloud(); if (!c.ok) throw new Error('se crearon, pero no se guardó la marca en Mantenimiento: ' + c.error);
    return { ng, nu };
  }
  /* AUDITOR-NIVELES-V1 (26-dic, pedido de Ari): cada auditor entra a los tres niveles con su mismo usuario; el avance de cada nivel se conserva */
  async function ponNivel(id, lv) {
    const g = (D().GROUPS || []).find(x => (x.rawName || x.name) === grupoDe(lv) || (D().isAuditGroup(x.id) && x.level === lv && /auditor/i.test(x.rawName || x.name)));
    if (!g) throw new Error('no existe el grupo «' + grupoDe(lv) + '»');
    const r = await SB().from('users').update({ group_id: g.id, level: lv }).eq('id', id); if (r.error) throw r.error;
    return g.id;
  }
  async function cambiarNivel(st, lv) { const g = await ponNivel(st.id, lv), u = lee('jucum_user', {}); u.level = lv; u.groupId = g; pon('jucum_user', u); }
  /* INGRESO-UNICO-V1: el equipo pasa a su alumno de prueba con su misma cuenta y vuelve a su panel sin otra contraseña */
  const EQ = 'jucum_aud_equipo_v1', YO = 'jucum_aud_yo_v1', equipo = () => lee(EQ, null);
  const pruebas = () => (D().STUDENTS || []).filter(s => D().isAuditGroup(s.group));
  const suyo = u => { const L = pruebas(), id = lee(YO, {})[u.id || u.username], pl = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), n = pl(u.name).split(/[^a-z]+/).concat(pl(u.username).split(/[^a-z]+/));
    return L.find(s => s.id === id) || L.find(s => /^aud\./.test(s.username || '') && n.indexOf(pl(s.username).slice(4)) >= 0) || null; };
  const probar = async (u, s, lv) => { const g = lv === s.level ? s.group : await ponNivel(s.id, lv); const y = lee(YO, {}); y[u.id || u.username] = s.id; pon(YO, y); pon(EQ, u);
    pon('jucum_user', { role: 'student', studentId: s.id, name: s.fullName, username: s.username, level: lv, groupId: g }); if (window.JUCUM_NAV) window.JUCUM_NAV.clearAll(); location.reload(); };
  const volver = () => { const u = equipo(); if (!u) return; pon('jucum_user', u); localStorage.removeItem(EQ); if (window.JUCUM_NAV) window.JUCUM_NAV.clearAll(); location.reload(); };
  window.JUCUM_AUD = { todo: todo1, equipo, pruebas, suyo, probar, volver, VERSION: 'AUDITOR-DIAS-V1', NIV, PERSONAS, sesion, estado, guarda, trae, ajustes, esFalta, adelantar, aplica, esperas, crear, cambiarNivel, atras,
    es: st => !!st && !!D() && D().isAuditGroup(st.group), pendiente: () => lee(PEND, null) };
})();

const AU_CSS = `
.auchip{position:fixed;right:12px;bottom:12px;z-index:60;min-height:46px;padding:6px 16px;border:0;border-radius:24px;background:#14213d;color:#fff;font:800 14px/1.2 Nunito,sans-serif;box-shadow:0 4px 14px #0005;cursor:pointer}
body:has(.aubar){padding-bottom:70px}.aubar{position:fixed;right:10px;bottom:10px;z-index:60;display:flex;align-items:center;gap:3px;padding:4px;border-radius:26px;background:#14213d;box-shadow:0 4px 14px #0005;max-width:calc(100vw - 20px);box-sizing:border-box}.aubar button{min-height:44px;min-width:44px;padding:0 11px;border:0;border-radius:22px;background:none;color:#fff;font:800 14px/1.1 Nunito,sans-serif;cursor:pointer}.aubar [aria-pressed=true]{background:#ffc928;color:#2b1c00}.aubar .auchip{position:static;box-shadow:none;border-left:1px solid #ffffff55;border-radius:0 22px 22px 0}
.auven{display:grid;gap:18px;padding-bottom:8px;color:#1b2740}.auven h5{font:600 17px/1.25 Fredoka,sans-serif;margin:0 0 8px}.auven p{margin:0 0 10px;font-size:15px;line-height:1.5}
.aufila{display:flex;flex-wrap:wrap;gap:8px}.aufila button,.auven select{min-height:46px;padding:0 16px;border:0;border-radius:14px;background:#e6eef8;color:#14213d;font:800 15px Nunito,sans-serif;cursor:pointer}.aufila [aria-pressed=true]{background:#0b3f93;color:#fff}.auven select{width:100%}
.auven .ausi{background:#ffc928;color:#2b1c00;min-height:52px;width:100%;border:0;border-radius:15px;font:800 16px Nunito,sans-serif;box-shadow:0 3px 0 #d99a00;cursor:pointer}.auven .auno{background:none;border:0;min-height:46px;color:#0b3f93;font:800 15px Nunito,sans-serif;text-decoration:underline;cursor:pointer}
.auven label{display:flex;gap:10px;align-items:flex-start;font-size:15px;font-weight:700;line-height:1.4;padding:8px 0;cursor:pointer}.auven label input{width:22px;height:22px;flex:none;margin:0}.auerr{background:#ffe3e1;color:#8d0f18;border-radius:12px;padding:11px 14px;font-weight:700}.auven button:disabled{opacity:.55;cursor:default}
.auex{color:#1b2740;padding:18px;max-width:1120px;margin:0 auto;box-sizing:border-box;font-family:Nunito,sans-serif}.auex h2{font:600 25px/1.15 Fredoka,sans-serif;margin:0}.auex p{margin:4px 0 0;font-size:16px;line-height:1.45;font-weight:600}.auext{display:flex;flex-wrap:wrap;gap:12px 20px;justify-content:space-between;align-items:center;margin-bottom:14px}
.auexn{display:flex;background:#e6eef8;border-radius:14px;padding:4px}.auexn button{min-height:44px;padding:0 16px;border:0;border-radius:11px;background:none;color:#14213d;font:800 15px Nunito,sans-serif;cursor:pointer}.auexn [aria-pressed=true]{background:#14213d;color:#fff}
.auexl{--c:#2196F3;--s:#e6f4ff;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:12px}.auexl.n-pre-a1{--c:#F9A825;--s:#fff6dc}.auexl.n-a2{--c:#2EA84B;--s:#e3f9e8}
.auexl button{display:grid;gap:3px;align-content:start;grid-template-rows:auto auto 1fr auto;text-align:left;background:var(--s);color:#1b2740;border:0;border-radius:22px;padding:15px 16px;cursor:pointer;font:600 15px/1.35 Nunito,sans-serif}.auexl small{font-size:15px;font-weight:800;color:#3f4a63}.auexl b{font:600 19px/1.2 Fredoka,sans-serif}.auexl i{font:600 17px/46px Fredoka,sans-serif;text-align:center;background:var(--c);color:#04172b;border-radius:15px;margin-top:10px}.auex button:focus-visible{outline:3px solid #0b3f93;outline-offset:2px}
.aufila.auniv button{flex:1;min-height:56px;background:#ffc928;color:#2b1c00;font-size:17px;box-shadow:0 3px 0 #d99a00}.aucen{text-align:center}.aucen .nro{margin:0 auto}`;

/* ¿Hay otra ventana encima? Cualquier capa fija que cubra la pantalla cuenta (encuesta, avisos, llegada, foro…) */
function auTapado() {
  if (document.querySelector('[role="dialog"],.onb-backdrop')) return true;
  let e = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  for (; e && e !== document.body; e = e.parentElement) { const r = e.getBoundingClientRect(); if (getComputedStyle(e).position === 'fixed' && r.width > innerWidth * .9 && r.height > innerHeight * .9) return true; }
  return false;
}

/* Botón y ventanas del auditor, encima de la pantalla del alumno */
function AuditorBarra({ student, onExamenes }) {
  const A = window.JUCUM_AUD, D = window.JUCUM_DATA;
  const [ven, setVen] = React.useState('');            // '' · 'panel' · 'aviso'
  const [esp, setEsp] = React.useState(null), [paso, setPaso] = React.useState(''), [err, setErr] = React.useState('');
  const [n, setN] = React.useState(1), [modo, setModo] = React.useState('libre'), [, pinta] = React.useState(0), [niv, setNiv] = React.useState('');
  const st = A.estado(student.id), ocupado = !!paso;
  React.useEffect(() => {
    if (!document.getElementById('au-css')) { const s = document.createElement('style'); s.id = 'au-css'; s.textContent = AU_CSS; document.head.appendChild(s); }
    A.trae(student.id).then(ok => { if (ok) pinta(x => x + 1); }, () => {});
    const p = A.pendiente(); if (p && p.id === student.id) { setVen('panel'); corre(av => A.aplica(p.id, p.p, av)); }
  }, []);
  /* El aviso sale solo una vez por espera y por día de auditoría, y nunca sobre otra ventana */
  React.useEffect(() => {
    const iv = setInterval(() => {
      if (ven || paso || document.visibilityState !== 'visible' || auTapado()) return;
      if (A.todo(student)) return;   // AUDITOR-TODO-V1: con todo abierto no hay nada que esperar
      const S = (D.STUDENTS || []).find(x => x.id === student.id) || student; let v = {}; try { v = JSON.parse(sessionStorage.getItem('jucum_aud_vistos') || '{}'); } catch (e) {}
      const q = A.esperas(S).find(x => !v[x.k + '|' + st.dias]); if (!q) return;
      v[q.k + '|' + st.dias] = 1; try { sessionStorage.setItem('jucum_aud_vistos', JSON.stringify(v)); } catch (e) {}
      setEsp(q); setVen('aviso');
    }, 4000);
    return () => clearInterval(iv);
  }, [ven, paso, st.dias]);
  const corre = async f => {
    setErr(''); setPaso('Un momento…');
    try { await f(setPaso); setPaso('Listo. Abriendo tu nuevo día…'); setTimeout(() => location.reload(), 500); }
    catch (e) { setPaso(''); setErr('No se pudo terminar: ' + (e.message || 'sin conexión') + '. No pierdes nada: vuelve a intentarlo.'); }
  };
  const vivo = () => (D.STUDENTS || []).find(x => x.id === student.id) || student;
  const seguir = f => { const p = A.pendiente(); corre(p && p.id === student.id ? av => A.aplica(p.id, p.p, av) : f); };
  const d = x => x + (x === 1 ? ' día' : ' días');
  const cierra = () => { if (!ocupado) { setVen(''); setErr(''); } };
  const mods = (D.MODULE_CATALOG[student.level] || []).filter(m => (m.activities || []).length);
  const act = D.getGroupSettings(student.group).activeModuleIds, act1 = act[act.length - 1];
  const avisos = <>{err && <div className="auerr" role="alert">{err}</div>}{paso && <p role="status"><b>{paso}</b></p>}</>;
  return (
    <>
      <div className="aubar" role="group" aria-label="Nivel que quieres revisar">
        {A.NIV.map(([k, t]) => <button key={k} type="button" disabled={ocupado} aria-pressed={student.level === k} onClick={() => { if (k !== student.level) { setNiv(t); setVen('nivel'); corre(() => A.cambiarNivel(student, k)); } }}>{t}</button>)}
        {onExamenes && <button type="button" onClick={onExamenes}>Exámenes</button>}
        <button type="button" className="auchip" onClick={() => setVen('panel')}>Auditoría</button>
      </div>
      {ven === 'nivel' && <JVentana student={student} titulo={'Ir a ' + niv} onClose={cierra}><div className="auven">{avisos}<p>Tu avance en este nivel se guarda. Puedes volver cuando quieras.</p></div></JVentana>}
      {ven === 'aviso' && esp && <JVentana student={student} titulo="Aviso para auditores" onClose={cierra}>
        <div className="auven aucen">
          {window.JUCUM_UI && window.JUCUM_UI.neuro && <JHtml h={window.JUCUM_UI.neuro('piensa', 130)} />}
          <div><h5>En este punto tendrías que esperar {d(esp.n)} {esp.t}.</h5><p>¿Deseas adelantar {esp.n === 1 ? 'ese día' : 'esos días'}? Tu racha no se pierde.</p></div>
          {avisos}
          <div><button type="button" className="ausi" disabled={ocupado} onClick={() => seguir(av => A.adelantar(vivo(), esp.n, 'libre', av))}>Sí, adelantar {d(esp.n)}</button>
          <button type="button" className="auno" disabled={ocupado} onClick={cierra}>No, seguir en este día</button></div>
        </div></JVentana>}
      {ven === 'panel' && <JVentana student={student} titulo="Auditoría" onClose={cierra}>
        <div className="auven">
          {avisos}
          {A.equipo() && <button type="button" className="ausi" disabled={ocupado} onClick={A.volver}>‹ Volver a mi panel</button>}
          <section><h5>Cómo quieres revisar</h5><div className="aufila">{[[false, 'Todo abierto'], [true, 'Como un alumno']].map(([k, t]) => <button key={t} type="button" disabled={ocupado} aria-pressed={!!st.real === k} onClick={() => { if (!!st.real !== k) corre(() => A.guarda(student.id, Object.assign({}, st, { real: k }))); }}>{t}</button>)}</div>
            <p style={{ margin: '10px 0 0' }}>{st.real ? 'Los materiales, los personajes y el bosque se abren paso a paso, igual que a un alumno.' : 'Todo está desbloqueado para que lo veas con un clic. Tus notas se guardan igual.'}</p></section>
          {mods.length > 0 && <section><h5><label htmlFor="aumod" style={{ font: 'inherit', padding: 0 }}>Módulo en clase ahora</label></h5>
            <select id="aumod" disabled={ocupado} value={act1} onChange={e => { const v = e.target.value; corre(() => A.guarda(student.id, Object.assign({}, st, { mod: Object.assign({}, st.mod, { [student.level]: v }) }))); }}>{mods.map((m, i) => <option key={m.id} value={m.id}>{student.level === 'pre-a1' ? (i + 1) + '. ' : ''}{m.name}</option>)}</select></section>}
          <section><h5>Adelantar días</h5>{st.dias > 0 && <p>Ya adelantaste {d(st.dias)}.</p>}
            <div className="aufila">{[1, 2, 3, 7, 14, 30].map(x => <button key={x} type="button" disabled={ocupado} aria-pressed={n === x} onClick={() => setN(x)}>{d(x)}</button>)}</div>
            <div role="radiogroup" aria-label="Qué pasa con la racha" style={{ margin: '8px 0' }}>
              {[['libre', 'Mi racha se queda igual'], ['suma', 'Que esos días sumen a mi racha, como si hubiera practicado'], ['falta', 'Como si no hubiera entrado, para ver qué pasa cuando un alumno falta']].map(([k, t]) => <label key={k}><input type="radio" name="aumodo" disabled={ocupado} checked={modo === k} onChange={() => setModo(k)} />{t}</label>)}</div>
            <button type="button" className="ausi" disabled={ocupado} onClick={() => seguir(av => A.adelantar(vivo(), n, modo, av))}>{modo === 'falta' ? 'Faltar ' : 'Adelantar '}{d(n)}</button></section>
          <p>Antes de adelantar, cierra las actividades que tengas abiertas. Las fechas de tareas, exámenes y clases no cambian, porque son de todo el grupo.</p>
        </div></JVentana>}
    </>
  );
}

/* EXAMENES-AUDITOR-V1 (28-dic-2026, pedido de Ari): los auditores dan TODOS los exámenes sin restricciones: sin apto, sin fecha, sin
 * candado y las veces que quieran. La lista es fija (no depende de que el examen esté registrado ni anunciado). El enlace lleva
 * jucum_aud=1 (jucum-connect no toca el avance) y jucum_retry=1 (el examen no dice «Ya rendiste»). Los intentos se guardan aparte,
 * en diagnostic_attempts, con el usuario del auditor. */
const AU_EX = (() => {
  const O = ['m1', 'm3', 'm2', 'm4', 'm5'], Q = ['m1', 'm4', 'm5', 'm2', 'm3'];
  const B = 'https://jucumenglishcenter.github.io/', f = (rp, pre, L) => L.map((n, i) => ({ n, sub: 'Módulo ' + (i + 1), act: pre + 'm' + (i + 1), url: B + rp + '/m' + (i + 1) + '/examen/index.html' }));
  return {
    'pre-a1': f('Pre-a1', 'examen-', ['Personal Identity', 'Essential Actions', 'Place, Time & Movement', 'Home, School & Objects', 'Nature, Food & Animals', 'Feelings, States & Qualities'])
      .concat([1, 2].map(d => ({ n: 'Examen final · Parte ' + d, sub: 'Todo el nivel', act: 'examen-final-d' + d, url: B + 'Pre-a1/m7/examen-dia' + d + '/index.html' }))),
    /* A1 y A2 son cíclicos: sin número, en el orden del currículo */
    a1: f('A1', 'examen-a1-', ['Daily life and responsibilities', 'Shopping, food and services', 'Places', 'Past events', 'Plans and invitations']).map((x, i) => ({ ...x, sub: 'Examen del módulo ' + ['🌅', '🛍️', '🗺️', '📸', '📅'][i] })).sort((a, b) => O.indexOf(a.act.slice(-2)) - O.indexOf(b.act.slice(-2))),
    a2: f('A2', 'examen-a2-', ['Explaining past events and problems', 'Quantities, services and responsibilities', 'Plans and possibilities', 'Experience and progress', 'Describing people, work and options']).map((x, i) => ({ ...x, sub: 'Examen del módulo ' + ['🧩', '🧾', '🔮', '🏆', '👥'][i] })).sort((a, b) => Q.indexOf(a.act.slice(-2)) - Q.indexOf(b.act.slice(-2))),
  };
})();
const auExUrl = (x, student) => x.url + '?jucum_exam=1&jucum_aud=1&jucum_retry=1&jucum_uid=' + encodeURIComponent(student.id) + '&jucum_group=' + encodeURIComponent(student.group || '') + '&jucum_mod=' + encodeURIComponent('aud-' + x.act) + '&jucum_act=examen';
/* AUDITOR-TODO-V1: el examen de un planeta, dentro de su tarjeta. El M7 de Pre-A1 no tiene examen propio: lo cubre el final */
function AuditorPlaneta({ student, p }) {
  const L = AU_EX[student.level] || [], F = L.filter(x => /final/.test(x.act)), E = p.final ? F : L.filter(x => x.n === p.mod.name), V = E.length ? E : F; if (!V.length) return null;
  return <div className="cj">{V === F && !p.final && <p>Este módulo se evalúa en el examen final.</p>}{V.map(x => <a key={x.act} className="go" href={auExUrl(x, student)}>{/final/.test(x.act) ? 'Dar el ' + x.n.replace('Examen final · ', 'examen final, ').replace('Parte', 'parte') : 'Dar examen'}</a>)}</div>;
}
function AuditorExamenes({ student }) {
  const [lv, setLv] = React.useState(student.level), [notas, setNotas] = React.useState({}), [mal, setMal] = React.useState(false);
  React.useEffect(() => {
    let vivo = true; const sb = window.JUCUM_SB && window.JUCUM_SB.getClient(); if (!sb) return;
    sb.from('diagnostic_attempts').select('activity_id,score,created_at').eq('user_id', student.id).order('created_at', { ascending: true }).limit(500).then(r => {
      if (!vivo) return; if (r.error) { setMal(true); return; }
      const o = {}; (r.data || []).forEach(x => { const y = o[x.activity_id] || { n: 0 }; o[x.activity_id] = { n: y.n + 1, s: x.score }; }); setNotas(o);
    }, () => vivo && setMal(true));
    return () => { vivo = false; };
  }, [student.id]);
  const ir = x => { location.href = auExUrl(x, student); };
  return (
    <section className="auex" aria-label="Exámenes para auditores">
      <div className="auext"><div><h2>Todos los exámenes</h2><p>Están abiertos para ti: sin fecha, sin requisitos y las veces que quieras.</p></div>
        <div className="auexn" role="group" aria-label="Nivel">{window.JUCUM_AUD.NIV.map(([k, t]) => <button key={k} type="button" aria-pressed={lv === k} onClick={() => setLv(k)}>{t}</button>)}</div></div>
      <div className={'auexl n-' + lv}>{AU_EX[lv].map(x => { const y = notas[x.act]; return (
        <button key={x.act} type="button" onClick={() => ir(x)}><small>{x.sub}</small><b>{x.n}</b><span>{y ? 'Última nota: ' + y.s + ' · ' + (y.n === 1 ? '1 vez' : y.n + ' veces') : 'Sin dar todavía'}</span><i>{y ? 'Dar otra vez' : 'Dar examen'}</i></button>); })}</div>
      <p>{mal ? 'No se pudieron leer tus notas. Los exámenes funcionan igual.' : 'Si encuentras un error, toca ⚙ dentro del examen y «Reportar un error».'}</p>
    </section>
  );
}

/* Panel del equipo → probar como alumno (solo mientras haya grupos de prueba marcados en Mantenimiento) */
function AuditorEntrar({ user }) {
  const A = window.JUCUM_AUD, [ven, setVen] = React.useState(false), [id, setId] = React.useState(''), [oc, setOc] = React.useState(''), [mal, setMal] = React.useState(''), L = A.pruebas(), yo = L.find(s => s.id === id) || A.suyo(user);
  const ir = async (lv, t) => { setMal(''); setOc('Abriendo ' + t + '…'); try { await A.probar(user, yo, lv); } catch (e) { setOc(''); setMal('No se pudo entrar: ' + (e.message || 'sin conexión') + '. Vuelve a intentarlo.'); } };
  React.useEffect(() => { if (!document.getElementById('au-css')) { const s = document.createElement('style'); s.id = 'au-css'; s.textContent = AU_CSS; document.head.appendChild(s); } }, []);
  if (!L.length) return null;
  const nom = s => String(s.fullName || s.username).replace(/\s*\(auditor[ií]a\)/i, '');
  return (
    <>
      <button type="button" className="auchip" onClick={() => setVen(true)}>Probar como alumno</button>
      {ven && <JVentana student={{ level: 'a1' }} titulo="Probar como alumno" onClose={() => setVen(false)}><div className="auven">
        <section><h5>¿Quién eres?</h5><div className="aufila">{L.map(s => <button key={s.id} type="button" disabled={!!oc} aria-pressed={s === yo} onClick={() => setId(s.id)}>{nom(s)}</button>)}</div></section>
        {yo && <section><h5>¿Qué nivel quieres revisar?</h5><div className="aufila auniv">{A.NIV.map(([k, t]) => <button key={k} type="button" disabled={!!oc} onClick={() => ir(k, t)}>{t}</button>)}</div></section>}
        {oc && <p role="status"><b>{oc}</b></p>}{mal && <div className="auerr" role="alert">{mal}</div>}
        <p>Adentro puedes cambiar de nivel cuando quieras. Para regresar, toca «Auditoría» y «Volver a mi panel».</p>
      </div></JVentana>}
    </>
  );
}

/* Mantenimiento → crear a los auditores de una vez */
function AuditorAltas({ onListo }) {
  const A = window.JUCUM_AUD; const [c, setC] = React.useState(''), [t, setT] = React.useState(''), [mal, setMal] = React.useState(false), [oc, setOc] = React.useState(false);
  const ir = async () => {
    setOc(true); setMal(false);
    try { const r = await A.crear(c.trim(), setT); setT('Listo: ' + r.ng + ' grupos y ' + r.nu + ' usuarios nuevos, ya marcados. Recarga la página para verlos en la lista.'); setC(''); if (onListo) onListo(); }
    catch (e) { setMal(true); setT('No se terminó: ' + (e.message || 'sin conexión') + '. Puedes volver a tocar el botón: no se repite lo que ya se creó.'); }
    setOc(false);
  };
  return (
    <div style={{ margin: '14px 0', border: '1px solid #E0D6CF', borderRadius: 11, padding: '13px 14px', fontSize: 14, lineHeight: 1.55 }}>
      <b>Crear los alumnos de prueba de la familia JUCUM</b>
      <div style={{ margin: '4px 0 10px' }}>Crea los grupos Auditoría Pre-A1, A1 y A2 y los usuarios {A.PERSONAS.map(p => 'aud.' + p[0].toLowerCase()).join(', ')}. Todos entran a los tres niveles con su mismo usuario. Quien ya tiene cuenta del equipo no necesita esa contraseña: entra con la suya y toca «Probar como alumno».</div>
      <label htmlFor="auclave" style={{ display: 'block', fontWeight: 700, marginBottom: 5 }}>Contraseña para quien no tiene cuenta del equipo (mínimo 6 letras o números)</label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input id="auclave" type="text" autoComplete="off" value={c} onChange={e => setC(e.target.value)} style={{ flex: '1 1 180px', minHeight: 44, border: '1px solid #B9AEA6', borderRadius: 11, padding: '0 12px', fontSize: 16 }} />
        <button type="button" onClick={ir} disabled={oc || c.trim().length < 6} style={{ minHeight: 44, padding: '0 18px', border: 0, borderRadius: 11, background: oc || c.trim().length < 6 ? '#D8D2CC' : '#14213d', color: oc || c.trim().length < 6 ? '#4a4540' : '#fff', fontWeight: 800, cursor: 'pointer' }}>{oc ? 'Creando…' : 'Crear alumnos de prueba'}</button>
      </div>
      {t && <div role="status" style={{ marginTop: 10, fontWeight: 700, color: mal ? '#8D0F18' : '#14532D' }}>{t}</div>}
    </div>
  );
}
window.AuditorPlaneta = AuditorPlaneta; window.auTapado = auTapado; window.AuditorBarra = AuditorBarra; window.AuditorEntrar = AuditorEntrar; window.AuditorAltas = AuditorAltas; window.AuditorExamenes = AuditorExamenes;
