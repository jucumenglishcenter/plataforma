/* ModuloNuevo.comp.js · MODULO-NUEVO-V1 (31-dic-2026, aprobado por Ari en el espejo: «El planeta se enciende»)
 * Cuando a un alumno se le abre un módulo: Neuro llega en su nave, el candado se abre y el planeta toma color. Una sola vez por módulo.
 *  · «Después» deja una tarjeta en Inicio hasta que entre al módulo.
 *  · Los auditores tienen todos los módulos abiertos: lo ven la primera vez que entran a cada uno.
 *  · Lo visto se guarda por alumno en app_settings 'modv_<id>': { v:[ids], p:'<id pendiente>', t } y en el equipo.
 *  · Primera vez de un alumno que ya venía practicando: sus módulos de siempre no se anuncian; solo el de clase si aún no lo empezó.
 *  · MODULO-NUEVO-QUIETO-V1: al terminar la entrada (.fin) solo se saltan las animaciones de una vez, por nombre. Nunca con «*»: aceleraba también
 *    las que se repiten (Neuro y las estrellas vibraban).
 *  · Va en la fila de ventanas (VENTANAS-UNA-A-LA-VEZ-V1), nunca encima de otra. */
(function () {
  const K = 'jucum_modv_v1', lee = () => { try { return JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { return {}; } };
  const pon = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} };
  const SB = () => window.JUCUM_SB && window.JUCUM_SB.getClient(), ev = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
  const est = id => { const e = lee()[id]; return e ? { v: e.v || [], p: e.p || '', t: e.t || 0 } : null; };
  const guarda = (id, e) => { const n = { v: Array.from(new Set(e.v)), p: e.p || '', t: Date.now() }, o = lee(); o[id] = n; pon(o); ev('jucum-modn-c');
    try { SB().from('app_settings').upsert({ key: 'modv_' + id, value: n }, { onConflict: 'key' }).then(() => {}, () => {}); } catch (x) {} };
  /* true = ya se sabe qué vio (aunque sea nada); si la nube no contesta, no se anuncia */
  const trae = async id => {
    const r = await SB().from('app_settings').select('value').eq('key', 'modv_' + id).maybeSingle(); if (r.error) throw r.error;
    let c = r.data && r.data.value; if (typeof c === 'string') { try { c = JSON.parse(c); } catch (e) { c = null; } }
    const l = est(id); if (!c || typeof c !== 'object') return !!l;
    const m = l && l.t > (c.t || 0) ? l : c, o = lee(); o[id] = { v: Array.from(new Set((c.v || []).concat(l ? l.v : []))), p: m.p || '', t: Math.max(c.t || 0, l ? l.t : 0) }; pon(o); ev('jucum-modn-c'); return true;
  };
  const visto = (id, mod) => { const e = est(id); return !!e && e.v.indexOf(mod) >= 0; };
  /* PRIMER-MODULO-V1 (31-dic, Ari): con el primer módulo no se desbloqueó nada, así que no se anuncia. Es el M1 de Pre-A1 (lineal) y, en
   * cualquier nivel, el primero que ese alumno tiene. Se marca como visto en silencio; el segundo ya se anuncia. */
  const primero = (st, mod) => { const D = window.JUCUM_DATA, L = D.MODULE_CATALOG[st.level] || [], o = (D.getLevelOutline(st.level) || [])[0], m = L.find(x => x.id === mod);
    return !!m && ((st.level === 'pre-a1' && !!o && o.name === m.name) || !L.some(x => x.id !== mod && visto(st.id, x.id))); };
  const listo = (id, mod) => { const e = est(id); if (e && e.p === mod) guarda(id, { v: e.v, p: '' }); };
  const ir = mod => { try { sessionStorage.setItem('jucum_nh_tab_v1', 'ex'); sessionStorage.setItem('jucum_exp_mod_v1', mod); } catch (e) {} ev('jucum-go', { view: 'practica' }); ev('jucum-modn-ir', { id: mod }); };
  window.JUCUM_MODN = { est, guarda, trae, visto, primero, listo, ir, anuncia: id => ev('jucum-modn', { id }) };
})();

/* Planeta de cada módulo (assets/j2/pl-*.webp) y lo que el alumno va a poder hacer; por nombre, porque A1 y A2 no llevan número */
const JMN = {
  'Personal Identity': ['p1', 'presentarte y decir quién eres'], 'Essential Actions': ['p2', 'decir de quién son las cosas'],
  'Place, Time & Movement': ['p3', 'decir dónde están las cosas'], 'Home, School & Objects': ['p4', 'hablar de tu día en casa y en clase'],
  'Nature, Food & Animals': ['p5', 'preguntar por comidas y animales'], 'Feelings, States & Qualities': ['p6', 'decir qué pasa ahora y qué sabes hacer'],
  'Connectors & Key Expressions': ['p7', 'contar algo que ya pasó'],
  'Daily life and responsibilities': ['1', 'contar tu rutina y tus responsabilidades'], 'Places': ['3', 'pedir y dar direcciones'],
  'Shopping, food and services': ['2', 'comprar y pedir comida'], 'Past events': ['n4', 'contar lo que hiciste ayer'],
  'Plans and invitations': ['n5', 'hacer planes e invitar a alguien'],
  'Explaining past events and problems': ['s1', 'explicar qué pasó y por qué'], 'Experience and progress': ['s4', 'contar tus experiencias'],
  'Describing people, work and options': ['s5', 'describir personas y comparar opciones'],
  'Quantities, services and responsibilities': ['s2', 'resolver trámites y servicios'], 'Plans and possibilities': ['s3', 'hablar de planes y posibilidades'],
};
function jmnTrae(mod) {
  const A = mod.activities || [], n = new Set(A.filter(a => a.group).map(a => a.group)).size, x = A.filter(a => a.extra).length, T = [];
  if (A.some(a => a.type === 'story')) T.push('4 stories');
  if (n) T.push(n === 1 ? '1 tema de gramática' : n + ' temas de gramática');
  if (x) T.push(x === 1 ? '1 actividad extra' : x + ' actividades extra');
  return T.length < 2 ? T.join('') : T.slice(0, -1).join(', ') + ' y ' + T[T.length - 1];
}
function JmnPlaneta({ mod, candado }) {
  const f = JMN[mod.name], P = c => f ? <img className={c} src={window.JUCUM_UI.B + 'pl-' + f[0] + '.webp'} alt="" /> : <span className={'em ' + c}>{mod.emoji || '📦'}</span>;
  return <>{candado && P('gris')}{P('color')}{candado && <><i className="aro"></i>
    <svg className="cnd" viewBox="0 0 92 116"><path className="ar" d="M20,58V38a26,26 0 0 1 52,0V58" fill="none" stroke="#ffb300" strokeWidth="13" strokeLinecap="round" /><rect x="4" y="48" width="84" height="66" rx="14" fill="#ffc928" /><path d="M4,96v4a14,14 0 0 0 14,14H74a14,14 0 0 0 14,-14v-4q-10,8 -42,8t-42,-8z" fill="#f2a900" /><circle cx="46" cy="75" r="9" fill="#8a4a00" /><path d="M42,78h8l4,19H38z" fill="#8a4a00" /></svg></>}</>;
}
const JMN_CSS = `
.jmn{position:fixed;inset:0;z-index:9000;color:#fff;overflow-y:auto;overflow-x:hidden;background:linear-gradient(#1b1466,#2f3fc4 62%,#5f9df7);font-family:Nunito,sans-serif;animation:jmF .7s ease-out both}@keyframes jmF{from{opacity:0}}
.jmn>div{position:relative;min-height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:64px 22px 30px;text-align:center;overflow:hidden}
.jmn .est{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.jmn .est path{animation:jmE 3s ease-in-out infinite}.jmn .est path:nth-child(2n){animation-delay:-1.4s}@keyframes jmE{50%{opacity:.35}}
.jmp{position:relative;width:210px;height:210px;flex:none;animation:jmP 1s cubic-bezier(.2,.8,.3,1) .25s both}@keyframes jmP{from{opacity:0;transform:translateY(46px) scale(.82)}}
.jmp img,.jmp .em{position:absolute;inset:0;width:100%;height:100%;display:block}.jmp .em{border-radius:50%;background:#5b95ff;display:grid;place-items:center;font-size:96px}.jmp .gris{filter:grayscale(1) brightness(.72) contrast(.8)}
.jmp .color{animation:jmK 1.15s cubic-bezier(.45,.05,.35,1) 3s both}@keyframes jmK{from{clip-path:inset(100% -12% -4% -12%)}to{clip-path:inset(-4% -12% -4% -12%)}}
.jmp .aro{position:absolute;inset:-6px;border-radius:50%;border:7px solid #ffd84a;opacity:0;animation:jmO .9s ease-out 3.75s}@keyframes jmO{0%{opacity:.95;transform:scale(.96)}100%{opacity:0;transform:scale(1.42)}}
.jmp .cnd{position:absolute;left:50%;top:50%;width:92px;height:116px;margin:-58px 0 0 -46px;overflow:visible;animation:jmT .5s ease-in-out 2.05s,jmC .62s cubic-bezier(.5,-.3,.9,.6) 2.95s both}.jmp .ar{transform-origin:72px 46px;animation:jmA .32s cubic-bezier(.3,1.6,.6,1) 2.6s both}
@keyframes jmT{25%{transform:rotate(-9deg)}50%{transform:rotate(8deg)}75%{transform:rotate(-5deg)}}@keyframes jmA{to{transform:translateY(-12px) rotate(24deg)}}@keyframes jmC{to{transform:translateY(190px) rotate(38deg);opacity:0}}
.jmp .nav.j2{background:none!important;min-height:0;padding:0;position:absolute;right:-74px;bottom:-30px;animation:jmN 1.75s cubic-bezier(.25,.6,.3,1) .55s both,jmH 3.2s ease-in-out 4.4s infinite}@keyframes jmN{0%{opacity:0;transform:translate(-330px,250px) rotate(20deg) scale(.32)}18%{opacity:1}72%{transform:translate(-66px,-26px) rotate(-7deg) scale(.96)}84%{transform:translate(-58px,-22px) rotate(4deg)}100%{transform:none}}@keyframes jmH{50%{transform:translateY(-7px)}}
.jmt{position:relative;display:grid;gap:8px;justify-items:center;width:100%;max-width:430px;animation:jmX .6s ease-out 3.85s both}@keyframes jmX{from{opacity:0;visibility:hidden;transform:translateY(20px)}}.jmt small{font-weight:800;font-size:16px;color:#ffe27a}.jmt h2{font:600 31px/1.1 Fredoka,sans-serif;margin:0;text-wrap:balance;color:#fff}.jmt p{margin:0;font-size:17px;line-height:1.4;font-weight:700;text-wrap:balance}.jmt p+p{font-size:15px}
.jmn button{font-family:Nunito,sans-serif;cursor:pointer;border:0}.jmt .si{background:#ffc928;color:#2b1c00;box-shadow:0 3px 0 #d99a00;margin-top:10px;width:100%;min-height:52px;border-radius:15px;font-weight:800;font-size:17px}.jmt .no{background:none;color:#fff;font-weight:800;font-size:16px;min-height:46px;padding:0 20px;text-decoration:underline}
.jmn .sal{position:absolute;right:12px;top:12px;z-index:2;color:#fff;font-weight:800;font-size:15px;min-height:44px;padding:0 16px;border-radius:14px;background:#ffffff2e}.jmn button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.jmn.fin .jmp,.jmn.fin .jmp .color,.jmn.fin .jmp .cnd,.jmn.fin .jmp .ar,.jmn.fin .jmt{animation-duration:.001s!important;animation-delay:0s!important}.jmn.fin .nav{animation:jmH 3.2s ease-in-out infinite!important}.jmn.fin .aro{display:none}
.jmn.sale{animation:jmS .55s ease-in both!important}.jmn.sale .jmp{animation:jmV .55s cubic-bezier(.6,0,.9,.5) both!important}.jmn.sale .jmt,.jmn.sale .nav{visibility:hidden}@keyframes jmS{60%{opacity:1}to{opacity:0}}@keyframes jmV{to{transform:scale(4.6)}}
.jmc{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;text-align:left;background:#2f3fc4;color:#fff;border:0;border-radius:22px;padding:14px 16px;flex:none;cursor:pointer;font-family:Nunito,sans-serif}.jmc:hover{background:#2a38b2}.jmc .jmp{width:92px;height:92px;animation:none}.jmc .jmp .color{animation:none}.jmc .jmp .em{font-size:44px}.jmc>span:last-child{flex:1;min-width:0;display:block;font-weight:700;font-size:15px;line-height:1.35}.jmc em{display:block;font-style:normal;font-weight:800;font-size:14px;color:#ffe27a}.jmc b{display:block;font:600 20px/1.15 Fredoka,sans-serif;margin:1px 0 3px}.jmc i{display:inline-block;font-style:normal;background:#ffc928;color:#2b1c00;font:600 16px/42px Fredoka,sans-serif;border-radius:13px;padding:0 18px;margin-top:8px;box-shadow:0 3px 0 #d99a00}
@media(max-height:600px){.jmn>div{gap:12px;padding-top:58px}.jmp{width:150px;height:150px}.jmc .jmp{width:92px;height:92px}}
@media(prefers-reduced-motion:reduce){.jmn,.jmn *{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important}.jmp .aro{display:none}.jmn.fin .nav{animation:none!important}}`;
const jmnCss = () => { if (!document.getElementById('jmn-css')) { const s = document.createElement('style'); s.id = 'jmn-css'; s.textContent = JMN_CSS; document.head.appendChild(s); } };
const JMN_E = [[13, 8, 7], [30, 20, 5], [72, 9, 8], [90, 22, 6], [6, 44, 5], [94, 48, 6], [52, 5, 5], [83, 36, 5]];

/* La animación */
function JmnAnuncio({ student, mod, auditor, onEntrar, onDespues }) {
  const [fin, setFin] = React.useState(false), [sale, setSale] = React.useState(false), si = React.useRef(null), caja = React.useRef(null), F = React.useRef(); jmnCss();
  const M = JMN[mod.name], pre = student.level === 'pre-a1', i = pre ? (window.JUCUM_DATA.getLevelOutline(student.level) || []).findIndex(o => o.name === mod.name) + 1 : 0;
  const quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const entrar = () => { if (sale) return; if (quieto) return onEntrar(); setSale(true); setTimeout(onEntrar, 520); };
  F.current = e => {
    if (e.key === 'Escape') { if (!fin) setFin(true); else if (auditor) entrar(); else onDespues(); }
    else if (e.key === 'Tab' && caja.current) { const B = [...caja.current.querySelectorAll('button')], a = B.indexOf(document.activeElement); e.preventDefault(); if (B.length) B[(a + (e.shiftKey ? B.length - 1 : 1) + B.length) % B.length].focus(); }
  };
  React.useEffect(() => { const k = e => F.current(e), ov = document.body.style.overflow; document.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; const t = setTimeout(() => setFin(true), quieto ? 50 : 4500);
    return () => { clearTimeout(t); document.removeEventListener('keydown', k); document.body.style.overflow = ov; }; }, []);
  React.useEffect(() => { if (fin) try { si.current.focus({ preventScroll: true }); } catch (e) {} }, [fin]);
  return ReactDOM.createPortal(<div className={'jmn' + (fin ? ' fin' : '') + (sale ? ' sale' : '')} role="dialog" aria-modal="true" aria-label={'Módulo desbloqueado: ' + mod.name} ref={caja}><div>
    <svg className="est" aria-hidden="true">{JMN_E.map(([x, y, r], k) => <svg key={k} x={x + '%'} y={y + '%'} overflow="visible"><path d={`M0,${-r}Q${r * .2},${-r * .2} ${r},0Q${r * .2},${r * .2} 0,${r}Q${-r * .2},${r * .2} ${-r},0Q${-r * .2},${-r * .2} 0,${-r}Z`} fill="#fff" /></svg>)}</svg>
    {!fin && <button type="button" className="sal" onClick={() => setFin(true)}>Saltar</button>}
    <div className="jmp" aria-hidden="true"><JmnPlaneta mod={mod} candado /><span className="nav j2 cu" dangerouslySetInnerHTML={{ __html: window.JUCUM_UI.tira('n01-neuro-nave', 118) }} /></div>
    <div className="jmt"><small>{i ? `Módulo ${i} desbloqueado` : 'Módulo desbloqueado'}</small><h2 lang="en">{mod.name}</h2>{M && <p>Aprenderás a {M[1]}.</p>}{jmnTrae(mod) && <p>Trae {jmnTrae(mod)}.</p>}
      <button type="button" className="si" ref={si} onClick={entrar}>Entrar al módulo</button>{!auditor && <button type="button" className="no" onClick={onDespues}>Después</button>}</div>
  </div></div>, document.body);
}

/* Decide cuándo sale. libre = no hay otra ventana en la fila y el alumno está en Inicio o Mi práctica */
function JModuloNuevo({ student, ids, listoNube, libre, onCambio }) {
  const S = window.JUCUM_MODN, D = window.JUCUM_DATA, aud = D.isAuditGroup(student.group);
  const [sabe, setSabe] = React.useState(false), [mod, setMod] = React.useState(null), cat = id => (D.MODULE_CATALOG[student.level] || []).find(m => m.id === id && (m.activities || []).length);
  React.useEffect(() => { onCambio && onCambio(!!mod); }, [mod]);
  React.useEffect(() => {
    if (!listoNube) return; let v = true, t = 0;
    const va = () => S.trae(student.id).then(hay => { if (!v) return;
      if (!hay) {
        const c = Object.keys((D.getStudentProgress(student.id) || {}).completed || {}), foco = D.getFocusModuleId(student), venia = c.length > 0, sin = !c.some(k => k.indexOf(foco + ':') === 0);
        S.guarda(student.id, { v: aud ? [] : D.getStudentModuleIds(student).filter(id => !(venia && sin && id === foco)) });
      }
      setSabe(true); }, () => { if (v) t = setTimeout(va, 20000); });
    va(); return () => { v = false; clearTimeout(t); };
  }, [student.id, listoNube]);
  const abre = id => { const m = cat(id); if (!m) return; const e = S.est(student.id) || { v: [], p: '' };
    if (S.primero(student, id)) return S.guarda(student.id, { v: e.v.concat(aud ? [] : D.getStudentModuleIds(student), [id]), p: e.p });
    S.guarda(student.id, { v: e.v.concat(aud ? [id] : D.getStudentModuleIds(student), [id]), p: aud ? '' : id }); setMod(m); };
  React.useEffect(() => {
    if (!sabe || !libre || mod) return;
    const mira = () => {
      if (document.visibilityState !== 'visible' || document.querySelector('.j2lle') || (window.auTapado && window.auTapado())) return;
      const foco = D.getFocusModuleId(student), N = (aud ? [foco] : D.getStudentModuleIds(student)).filter(id => id && !S.visto(student.id, id) && cat(id));
      if (N.length) abre(N.indexOf(foco) >= 0 ? foco : N[N.length - 1]);
    };
    const t = setTimeout(mira, 500), iv = setInterval(mira, 2500); return () => { clearTimeout(t); clearInterval(iv); };
  }, [sabe, libre, mod, ids]);
  React.useEffect(() => { const f = e => abre(e.detail.id); window.addEventListener('jucum-modn', f); return () => window.removeEventListener('jucum-modn', f); });
  if (!mod) return null;
  return <JmnAnuncio key={mod.id} student={student} mod={mod} auditor={aud} onEntrar={() => { S.listo(student.id, mod.id); setMod(null); S.ir(mod.id); }} onDespues={() => setMod(null)} />;
}

/* Tarjeta de Inicio: queda si tocó «Después», hasta que entre */
function JModuloTarjeta({ student }) {
  const S = window.JUCUM_MODN, D = window.JUCUM_DATA, [, pinta] = React.useReducer(x => x + 1, 0); jmnCss();
  React.useEffect(() => { window.addEventListener('jucum-modn-c', pinta); return () => window.removeEventListener('jucum-modn-c', pinta); }, []);
  const e = S.est(student.id), id = e && e.p, m = id && D.getStudentModuleIds(student).indexOf(id) >= 0 && (D.MODULE_CATALOG[student.level] || []).find(x => x.id === id);
  if (!m || S.primero(student, id) || Object.keys((D.getStudentProgress(student.id) || {}).completed || {}).some(k => k.indexOf(id + ':') === 0)) return null;
  return <button type="button" className="jmc" onClick={() => { S.listo(student.id, id); S.ir(id); }}><span className="jmp" aria-hidden="true"><JmnPlaneta mod={m} /></span><span><em>Módulo desbloqueado</em><b lang="en">{m.name}</b>{JMN[m.name] ? 'Aprenderás a ' + JMN[m.name][1] + '.' : ''}<br /><i>Entrar al módulo</i></span></button>;
}
Object.assign(window, { JModuloNuevo, JModuloTarjeta });
