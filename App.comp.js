/* App root — auth + role routing.
 * When Supabase is present, bootstraps the real roster (users + groups)
 * into window.JUCUM_DATA before rendering, so every component keeps working
 * with live data instead of the local demo seed.
 */

/* Vuelca el roster de la nube (groups + users) en window.JUCUM_DATA.
 * Se usa al arrancar y en cada refresco: así un cambio de grupo o de nivel
 * hecho por la profesora llega al alumno sin que tenga que volver a entrar. */
function applyRoster(groups, users) {
  window.JUCUM_DATA.GROUPS.length = 0;
  groups.forEach(g => window.JUCUM_DATA.GROUPS.push({
    id: g.id, level: g.level, name: (window.JUCUM_GROUP_NAME ? window.JUCUM_GROUP_NAME(g.name, g.schedule) : g.name), rawName: g.name, schedule: g.schedule,   // GROUP-HOUR-V1
    startDate: g.start_date,
    // 🎓 script 28 · grupo finalizado (sin columnas → undefined → activo)
    finishedAt: g.finished_at || null, finishedLabel: g.finished_label || '', finishedMsg: g.finished_msg || '',
    finishedKeep: Array.isArray(g.finished_keep) ? g.finished_keep : [],
    finishedFailed: Array.isArray(g.finished_failed) ? g.finished_failed : [], finishedMsgFail: g.finished_msg_fail || '',
    _settings: {
      activeModuleId: g.active_module_id, deadline: g.deadline,
      dailyTargetMin: g.daily_target_min ?? 15, isPaused: g.is_paused,
      dailyTargetHist: Array.isArray(g.daily_target_hist) ? g.daily_target_hist : null,   // RACHA-BLINDADA-V1 (script 36)
      unlockMode: g.unlock_mode || 'sequential',
      unlockedActivities: g.unlocked_activities || [],
      activeModuleIds: g.active_module_ids || (g.active_module_id ? [g.active_module_id] : []),
    },
  }));
  const students = users.filter(u => u.role === 'student').map(u => ({
    id: u.id, username: u.username, fullName: u.full_name,
    level: u.level, group: u.group_id, starred: u.starred || false,
    email: u.email || null, age: u.age ?? null, dni: u.dni || null,
    guardianName: u.guardian_name || null, guardianDni: u.guardian_dni || null,
    phone: u.phone || null, payMode: u.pay_mode || null,
    source: u.source || null, createdAt: u.created_at || null, status: u.status || null,
    completedModules: 0, avgScore: 0, streak: 0,
    lastActiveDays: 0, totalMinutes: 0, achievements: [],
    lastSeenAt: u.last_seen_at || null,   // 📶 último ingreso real (script 22)
    // ⏸ avance cerrado (script 29) — sin columnas → null → activo
    extraModules: Array.isArray(u.extra_modules) ? u.extra_modules : [],   // 🔐 MOD-ACCESO-V1 (script 34)
    closedGroup: u.closed_group || '', closedAt: u.closed_at || null, closedModule: u.closed_module || '', closedMsg: u.closed_msg || '', closedReason: u.closed_reason || '',
  }));
  window.JUCUM_DATA.STUDENTS.length = 0;
  students.forEach(s => window.JUCUM_DATA.STUDENTS.push(s));
}

function App() {
  const [user, setUser] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem('jucum_user') || 'null'); }
    catch { return null; }
  });
  const DEMO = !!(window.JUCUM_DEMO && window.JUCUM_DEMO.isDemo());
  const [ready, setReady] = React.useState(!window.JUCUM_SB || DEMO); // local/demo = ready immediately
  const [bootErr, setBootErr] = React.useState('');
  const [rosterReady, setRosterReady] = React.useState(false); // ⚡ lista de alumnos lista → el login ya puede mostrarse
  const [staleMsg, setStaleMsg] = React.useState(false); // sesión de una cuenta que ya no existe
  // Modo mantenimiento (lo activa el dev). Se consulta a la nube y se sondea.
  const [maint, setMaint] = React.useState(() => (window.JUCUM_DATA.getMaintenance ? window.JUCUM_DATA.getMaintenance() : { active:false }));
  const [staffAccess, setStaffAccess] = React.useState(false); // “acceso del equipo” desde la pantalla de mantenimiento
  React.useEffect(() => {
    let alive = true;
    const D = window.JUCUM_DATA;
    if (!D.loadMaintenanceFromCloud) return;
    const pull = () => D.loadMaintenanceFromCloud().then(v => { if (alive && v) setMaint(v); }).catch(() => {});
    pull();
    if (window.JUCUM_FORUM && window.JUCUM_FORUM.loadAfterClose) window.JUCUM_FORUM.loadAfterClose().then(ok => { if (ok && alive) setMaint(m => ({ ...m })); });   // FORO-HS-ABIERTO-V1
    const iv = setInterval(() => { if (document.visibilityState === 'visible') pull(); }, 20000);
    const onVis = () => { if (document.visibilityState === 'visible') pull(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', pull);
    return () => { alive = false; clearInterval(iv); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('focus', pull); };
  }, []);

  // 📶 Conexión real: mientras un ALUMNO tenga la app abierta, sella su
  // last_seen_at (al entrar, al volver a la pestaña y cada 10 min). Así el
  // profesor ve la última conexión de verdad, no la última práctica.
  React.useEffect(() => {
    if (!user || user.role !== 'student' || !user.studentId) return;
    if (!window.JUCUM_SB || !window.JUCUM_SB.touchLastSeen || DEMO) return;
    const touch = () => window.JUCUM_SB.touchLastSeen(user.studentId);
    touch();
    const iv = setInterval(() => { if (document.visibilityState === 'visible') touch(); }, 10 * 60000);
    const onVis = () => { if (document.visibilityState === 'visible') touch(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(iv); document.removeEventListener('visibilitychange', onVis); };
  }, [user]);

  // Bootstrap real roster from Supabase (se omite en modo demostración)
  React.useEffect(() => {
    if (!window.JUCUM_SB || DEMO) { if (DEMO && window.JUCUM_DEMO) { try { window.JUCUM_DEMO.seedAll(); } catch {} } return; }
    (async () => {
      try {
        const sb = window.JUCUM_SB.getClient();
        // ⚡ CARGA-RAPIDA-V1 (13-oct-2026): grupos + usuarios ya vienen en camino desde
        // fast-loader (JUCUM_SYNC.prefetch), en paralelo con la preparación del código.
        const SY = window.JUCUM_SYNC;
        const [{ data: groups, error: gE }, { data: users, error: uE }] = await (SY && SY.roster ? SY.roster() : Promise.all([
          sb.from('groups').select('*'),
          sb.from('users').select('*'),
        ]));
        if (gE) throw gE; if (uE) throw uE;

        // Roster (grupos + alumnos) → window.JUCUM_DATA
        applyRoster(groups, users);
        try { (window.__JUCUM_BOOT = window.__JUCUM_BOOT || {}).roster = Math.round(performance.now()); } catch (e) {}
        /* 🔐 25-sep-2026 · Sesión de una cuenta BORRADA (p. ej. al pasar a un alumno de
         * Pre-A1 a A1 se le creó una cuenta nueva): el equipo seguía con el id viejo y el
         * panel mostraba al PRIMER alumno de la lista (caso Yoel → “perfil de Dylan”).
         * Si la cuenta ya no existe, se cierra la sesión y se pide entrar de nuevo. */
        try {
          const cur = JSON.parse(localStorage.getItem('jucum_user') || 'null');
          if (cur && cur.role === 'student' && cur.studentId && users.length && !users.some(x => x.id === cur.studentId)) {
            localStorage.removeItem('jucum_user');
            if (window.JUCUM_NAV) window.JUCUM_NAV.clearAll();
            setUser(null); setStaleMsg(true);
          }
        } catch (e) {}

        setRosterReady(true);

        // Hydrate localStorage cache from cloud (settings, progress, notifs, evals, forum)
        if (window.JUCUM_SYNC) {
          try { await window.JUCUM_SYNC.hydrate(groups, users); } catch (e) { console.warn('hydrate:', e.message); }
          // Module catalog: load from cloud, or seed cloud with the local catalog on first run
          try {
            const rows = await window.JUCUM_SYNC.fetchModules();
            const CAT = window.JUCUM_DATA.MODULE_CATALOG;
            const seedM1 = (CAT['pre-a1'] || []).find(m => m.id === 'pa1-m1');
            if (rows && rows.length > 0) {
              Object.keys(CAT).forEach(k => CAT[k].length = 0);
              // De-dup: la tabla en la nube puede traer el MISMO módulo repetido
              // (mismo nombre, distinto id) si se importó dos veces. Conservamos
              // una sola copia por nombre (la más completa), reapuntamos los
              // grupos que tuvieran activada la copia descartada y borramos las
              // filas sobrantes de la nube para que no vuelvan a aparecer.
              const seenMod = {};   // `${level}::${nombre}` -> módulo conservado
              const dupRemap = {};  // idDescartado -> idConservado
              rows.forEach(r => {
                const mod = { id:r.id, name:r.name, emoji:r.emoji, topics:r.topics||[], activities:(r.activities||[]).filter(a => !(a && /pre-?examen/i.test(String(a.id || '') + ' ' + String(a.name || '')))) /* SIN-PREEXAMEN-V1 (29-nov-2026): el 🧭 pre-examen ya no existe en la plataforma */ };
                const key = r.level + '::' + String(r.name || '').trim().toLowerCase();
                const prev = seenMod[key];
                if (!prev) {
                  seenMod[key] = mod;
                  CAT[r.level] = CAT[r.level] || [];
                  CAT[r.level].push(mod);
                  return;
                }
                const keep = (mod.activities.length > prev.activities.length) ? mod : prev;
                const drop = (keep === mod) ? prev : mod;
                if (keep === mod) {
                  const arr = CAT[r.level]; arr[arr.indexOf(prev)] = mod; seenMod[key] = mod;
                }
                dupRemap[drop.id] = keep.id;
              });
              const dupIds = Object.keys(dupRemap);
              if (dupIds.length) {
                (window.JUCUM_DATA.GROUPS || []).forEach(g => {
                  const st = window.JUCUM_DATA.getGroupSettings(g.id);
                  const ids = (st.activeModuleIds && st.activeModuleIds.length) ? st.activeModuleIds : (st.activeModuleId ? [st.activeModuleId] : []);
                  if (ids.some(id => dupRemap[id])) {
                    const next = [...new Set(ids.map(id => dupRemap[id] || id))];
                    window.JUCUM_DATA.setGroupSettings(g.id, { activeModuleIds: next });
                  }
                });
                if (window.JUCUM_SYNC.deleteModuleDb) dupIds.forEach(id => { try { window.JUCUM_SYNC.deleteModuleDb(id); } catch {} });
              }
              // One-time upgrade: if the cloud copy of M1 has no URLs but the
              // built-in seed does, replace it with the URL-loaded seed.
              const cloudM1 = (CAT['pre-a1'] || []).find(m => m.id === 'pa1-m1');
              if (cloudM1 && seedM1 && !(cloudM1.activities||[]).some(a => a.url) && seedM1.activities.some(a => a.url)) {
                const i = CAT['pre-a1'].indexOf(cloudM1);
                CAT['pre-a1'][i] = seedM1;
                window.JUCUM_SYNC.pushModule('pre-a1', seedM1, i);
              }
            } else if (rows) {
              // table empty → seed it with the built-in catalog
              Object.entries(CAT).forEach(([lvl, mods]) =>
                mods.forEach((m, i) => window.JUCUM_SYNC.pushModule(lvl, m, i)));
            }
            try { localStorage.setItem('jucum_module_catalog_cache', JSON.stringify(CAT)); } catch {}
          } catch (e) { console.warn('modules:', e.message); }
          // Real stats (minutes, avg score, streak, completed modules) from progress
          try { window.JUCUM_SYNC.computeStats(); } catch (e) { console.warn('stats:', e.message); }
        }

        setReady(true);
        try { const BT = window.__JUCUM_BOOT || (window.__JUCUM_BOOT = {}); BT.ready = Math.round(performance.now()); console.info('⚡ arranque (ms desde que abrió la página):', JSON.stringify(BT)); } catch (e) {}
      } catch (e) {
        setBootErr('No se pudieron cargar los datos: ' + e.message);
        setReady(true);
      }
    })();
  }, []);

  /* 🔄 22-sep-2026 · Cambio de grupo o de nivel SIN volver a entrar.
   * El roster se leía UNA sola vez al arrancar y la sesión (jucum_user) guarda
   * el nivel y el grupo del momento del ingreso: si la profesora movía a un
   * alumno de grupo/nivel, él seguía viendo el anterior hasta cerrar sesión.
   * Ahora volvemos a leer groups+users al volver a la pestaña (máximo una vez
   * por minuto, y cada 5 min con la pestaña visible) y si su fila cambió,
   * actualizamos también la sesión. */
  const [, setRosterTick] = React.useState(0);
  React.useEffect(() => {
    if (!window.JUCUM_SB || DEMO || !ready) return;
    let alive = true, last = Date.now(), busy = false;
    const refresh = async () => {
      if (!alive || busy || document.visibilityState !== 'visible') return;
      if (Date.now() - last < 60000) return;
      busy = true; last = Date.now();
      try {
        const sb = window.JUCUM_SB.getClient();
        const [{ data: groups, error: gE }, { data: users, error: uE }] = await Promise.all([
          sb.from('groups').select('*'),
          sb.from('users').select('*'),
        ]);
        if (!alive || gE || uE || !groups || !users) return;
        applyRoster(groups, users);
        if (window.JUCUM_SYNC) { try { window.JUCUM_SYNC.computeStats(); } catch (e) {} }
        setUser(u => {
          if (!u || u.role !== 'student' || !u.studentId) return u;
          const row = users.find(x => x.id === u.studentId);
          if (!row && users.length) {   // la cuenta fue borrada/migrada → fuera la sesión vieja
            try { localStorage.removeItem('jucum_user'); if (window.JUCUM_NAV) window.JUCUM_NAV.clearAll(); } catch (e) {}
            setStaleMsg(true);
            return null;
          }
          if (!row || (row.level === u.level && row.group_id === u.groupId)) return u;
          const next = { ...u, level: row.level, groupId: row.group_id };
          try { localStorage.setItem('jucum_user', JSON.stringify(next)); } catch (e) {}
          return next;
        });
        setRosterTick(t => t + 1);
      } catch (e) { /* sin conexión: se queda con lo que ya tenía */ }
      finally { busy = false; }
    };
    const onVis = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', refresh);
    const iv = setInterval(refresh, 5 * 60000);
    return () => { alive = false; clearInterval(iv); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('focus', refresh); };
  }, [ready]);

  const onLogin = (u) => {
    setUser(u); localStorage.setItem('jucum_user', JSON.stringify(u));
    // ⚡ Al arrancar sin sesión no se pidieron notificaciones: se traen ahora (solo las suyas).
    try { if (window.JUCUM_SYNC && window.JUCUM_SYNC.pullNotifs) window.JUCUM_SYNC.pullNotifs(u); } catch (e) {}
  };
  const onLogout = () => {
    if (window.JUCUM_NAV) window.JUCUM_NAV.clearAll();
    setUser(null);
    localStorage.removeItem('jucum_user'); localStorage.removeItem('jucum_aud_equipo_v1');
    document.body.removeAttribute('data-level');
  };

  // ⚡ Sin sesión, el formulario de ingreso NO espera a que bajen todos los datos.
  if (!ready && !(rosterReady && !user)) {
    if (window.__J2_LLEGA && window.JEspera) return <JEspera />;   // IFAZ-V1: la nave espera los datos
    return (
      <div style={{minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14,fontFamily:'Nunito,sans-serif',color:'#777'}}>
        <img src={window.JUCUM_LOGO || 'logo-jucum.png'} alt="JUCUM EC" style={{height:80}} />
        <div style={{fontWeight:700}}>Conectando con la base de datos…</div>
      </div>
    );
  }
  if (bootErr) {
    return <div style={{padding:40,fontFamily:'Nunito,sans-serif',color:'#C62828',textAlign:'center'}}>⚠ {bootErr}<br/><button onClick={()=>location.reload()} style={{marginTop:14,padding:'10px 20px',borderRadius:20,border:'none',background:'#1F3A8A',color:'#fff',fontWeight:800,cursor:'pointer'}}>Reintentar</button></div>;
  }

  /* 👁 29-sep-2026 · Vista “Ver como alumno” (iframe del visor del profesor): se enruta
   * EXACTAMENTE como si ese alumno hubiera entrado (egresado/cerrado → su pantalla de cierre). */
  const pvE = window.JUCUM_PV_EMBED;
  if (pvE && user && user.role !== 'student') {
    const pu = pvE.user();
    if (!pu) return <div style={{padding:40,fontFamily:'Nunito,sans-serif',color:'#777',textAlign:'center',fontWeight:700}}>Cargando la pantalla del alumno…</div>;
    const pvExit = () => pvE.exit();
    if (window.JUCUM_GRAD && window.StudentGraduated && (window.JUCUM_GRAD.isGraduated(pu.studentId) || (window.JUCUM_GRAD.isClosed && window.JUCUM_GRAD.isClosed(pu.studentId)))) return <StudentGraduated user={pu} onLogout={pvExit} />;
    return <StudentDashboard user={pu} onLogout={pvExit} />;
  }

  if (!user) {
    // Durante el mantenimiento, los visitantes ven la pantalla de mantenimiento.
    // El equipo entra por un acceso discreto que revela el login (para que el
    // dev pueda iniciar sesión y desactivarlo).
    if (maint.active && !staffAccess) return <MaintenanceScreen maint={maint} onStaff={() => setStaffAccess(true)} />;
    if (staleMsg) return (
      <>
        <div style={{background:'#FFF4D6', borderBottom:'1px solid #F0C66B', color:'#6B4200', fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:14, textAlign:'center', padding:'12px 16px'}}>
          Tu cuenta se actualizó (nuevo nivel o grupo). Vuelve a entrar con tu usuario y contraseña.
        </div>
        <Login onLogin={(u) => { setStaleMsg(false); onLogin(u); }} />
      </>
    );
    return <Login onLogin={onLogin} />;
  }
  // Con sesión iniciada: el dev SIEMPRE pasa (puede trabajar y apagar el modo).
  // AUDITORES-V1: también los grupos de prueba y, si el dev lo permite, el equipo. El resto queda fuera.
  if (maint.active && !(window.JUCUM_DATA.maintenanceLets ? window.JUCUM_DATA.maintenanceLets(user, maint) : user.role === 'dev')) return <MaintenanceScreen maint={maint} user={user} onLogout={onLogout} />;
  const probar = window.AuditorEntrar && user.role !== 'student' ? <AuditorEntrar user={user} /> : null;   // INGRESO-UNICO-V1: el equipo prueba como alumno con su misma cuenta
  if (user.role === 'admin') return <><AdminDashboard user={user} onLogout={onLogout} />{probar}</>;
  if (user.role === 'dev') return <><DevDashboard user={user} onLogout={onLogout} />{probar}</>;
  if (user.role === 'teacher') return <><TeacherDashboard onLogout={onLogout} user={user} />{probar}</>;
  // 🎓 Egresado (grupo finalizado y no marcado como “sigue activo”) → solo su pantalla de cierre
  if (window.JUCUM_GRAD && window.StudentGraduated && (window.JUCUM_GRAD.isGraduated(user.studentId) || (window.JUCUM_GRAD.isClosed && window.JUCUM_GRAD.isClosed(user.studentId)))) return <StudentGraduated user={user} onLogout={onLogout} />;
  return <StudentDashboard user={user} onLogout={onLogout} />;
}

/* Pantalla que ve todo el mundo (menos el dev) mientras el mantenimiento está activo. EN-OBRA-V1: Neuro y la familia trabajando */
function MaintenanceScreen({ maint, user, onLogout, onStaff }) {
  const F = window.JUCUM_FORUM, foro = !user && F && F.closedForumGroups ? F.closedForumGroups() : [];   // FORO-HS-ABIERTO-V1
  const obra = React.useMemo(() => (window.JUCUM_UI && window.JUCUM_UI.obra ? window.JUCUM_UI.obra() : ''), []);   // no se redibuja al consultar la nube: la animación no salta
  return (
    <div className="j2 mant">
      <img className="ml" src={window.JUCUM_LOGO || 'logo-jucum.png'} alt="JUCUM EC" />
      {obra && <div className="me" dangerouslySetInnerHTML={{ __html: obra }} />}
      <h1>¡Estamos en obra!</h1>
      <p>{maint.message || 'Estamos haciendo mejoras. Volvemos en un ratito 💛'}</p>
      {foro.length > 0 && (
        <div className="mf">
          <div>El foro sigue abierto para {foro.map(g => g.name).join(' y ')}.</div>
        </div>
      )}
      {user ? <button type="button" className="ms" onClick={onLogout}>Cerrar sesión</button>
        : <button type="button" className="mb" onClick={onStaff}>Entrar</button>}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
