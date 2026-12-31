/* Personajes.comp.js · PERSONAJES-V1 (31-dic-2026 · álbum aprobado por Ari en el espejo «Interfaz del área de alumnos», 23-dic)
 * 38 personajes: Neuro en distintas situaciones y la familia JUCUM. Reemplazan a los emojis del podio, al nivel personal y a los títulos.
 *  · 3 son de todos desde el primer día. Los demás se ganan con lo que la plataforma ya registra; nadie los da a mano.
 *  · Lo ganado queda para siempre, aunque después se pierda la racha.
 *  · Guardado por alumno en app_settings 'pers_<id>': { g:{ <personaje>:día }, s:[anunciados], u:'<el que lleva>', t, guia:[días], pal:[días], pod:[semanas] }.
 *  · Participación por tipo (respondió, leyó, preguntó, ayudó): app_settings 'partk_<id>', la escribe el Modo clase (ClassParticipation.comp.js). */
(function () {
  const D = () => window.JUCUM_DATA, SB = () => window.JUCUM_SB && window.JUCUM_SB.getClient(), J = () => window.JUCUM_DAY, IMG = 'assets/j2/a-';
  const K = 'jucum_pers_v1';
  /* id: [nombre, color de fondo] */
  const N = { karate: ['Karateca', '#ffd23a'], lentes: ['Con estilo', '#25c4e8'], flores: ['Primavera', '#8be08f'], audif: ['Con música', '#c9b0ff'], gorra: ['Deportista', '#ffe08a'], mono: ['Con lazo', '#8fdcff'], futbol: ['Futbolista', '#6fdc8c'], cafe: ['Con café', '#ffc98a'], libro: ['Lector', '#a8e6cf'], grado: ['Graduado', '#ffb3c9'], nave: ['Astronauta', '#5a49e0'], dormilon: ['Dormilón', '#6b8cff'], oro: ['Neuro de oro', '#3a27b8'], otorongo: ['Otorongo', '#2fae6a'], dragon: ['Dragón', '#ffcf33'], heroe: ['Superhéroe', '#ffd23a'], detective: ['Detective', '#ffb74d'], platano: ['Plátano', '#25c4e8'], gallito: ['Gallito de las rocas', '#9be36b'], mago: ['Mago', '#ff9ecb'], chispa: ['Chispa', '#8fdcff'], fenix: ['Fénix', '#ffd23a'], diamante: ['Diamante', '#5b4be0'], samurai: ['Samurái', '#ff9c8a'], loro: ['Loro', '#ffd23a'], rockstar: ['Rockstar', '#ffe45c'], rana: ['Rana saltarina', '#ffb74d'], perezoso: ['Perezoso', '#9be3a8'], pulpo: ['Pulpo', '#8fe9e0'], robot: ['Robot', '#ffc98a'], pirata: ['Pirata', '#6fd3f7'], abeja: ['Abeja', '#7fdc8c'],
    ariela: ['Ariela', '#ffb3c9'], lillibella: ['Lillibella', '#8be08f'], giuliana: ['Giuliana', '#ffd23a'], joe: ['Teacher Joe', '#8fdcff'], adelaida: ['Adelaida', '#ffe08a'], yoel: ['Yoel', '#25c4e8'] };
  const G = [['Para empezar', 'Tuyos desde el primer día.'], ['Días de racha', 'Cada racha más larga trae uno mejor.'], ['En clase', 'Tu teacher marca lo que haces y se suman solos.'], ['Leyendas', 'Reconocen algo que cuesta de verdad.'], ['Ganados practicando', ''], ['Familia JUCUM', 'Cada uno reconoce lo mejor de su sección.']];

  /* ── guardado ── */
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }, pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const vacio = () => ({ g: {}, s: [], u: '', t: 0, guia: [], pal: [], pod: [], rec: [] }), est = id => Object.assign(vacio(), lee(K, {})[id] || {}), uni = (a, b) => Array.from(new Set([].concat(a || [], b || []))).sort();
  const ev = () => { try { window.dispatchEvent(new CustomEvent('jucum-pers')); } catch (e) {} };
  const obj = v => { if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } } return v && typeof v === 'object' ? v : null; };
  const une = (a, b) => { a = Object.assign(vacio(), a); b = Object.assign(vacio(), b); const n = (b.t || 0) > (a.t || 0) ? b : a; return { g: Object.assign({}, b.g, a.g), s: uni(a.s, b.s), u: n.u || a.u || b.u, t: Math.max(a.t || 0, b.t || 0), guia: uni(a.guia, b.guia), pal: uni(a.pal, b.pal), pod: uni(a.pod, b.pod), rec: uni(a.rec, b.rec) }; };
  const listos = {};   // la nube ya contestó: antes no se escribe, para no pisar lo que ganó en otro equipo
  const sube = id => { if (!listos[id]) return; try { SB().from('app_settings').upsert({ key: 'pers_' + id, value: est(id) }, { onConflict: 'key' }).then(() => {}, () => {}); } catch (e) {} };
  const guarda = (id, e) => { const all = lee(K, {}); all[id] = e; pon(K, all); sube(id); ev(); };
  const usa = (id, k) => guarda(id, Object.assign(est(id), { u: k, t: Date.now() }));
  const anota = (id, campo, v) => { const e = est(id); if (!id || (e[campo] || []).indexOf(v) >= 0) return; e[campo] = uni(e[campo], [v]); guarda(id, e); };
  const OTR = {};   // personajes de los campeones
  const lleva = id => { const u = (OTR[id] && !lee(K, {})[id] ? OTR[id] : est(id).u) || 'gorra'; return N[u] ? u : 'gorra'; };
  const otros = ids => { const F = ids.filter(i => i && OTR[i] == null); if (!F.length || !SB()) return; F.forEach(i => { OTR[i] = ''; }); SB().from('app_settings').select('key,value').in('key', F.map(i => 'pers_' + i)).then(r => { ((r && r.data) || []).forEach(x => { const v = obj(x.value); if (v && v.u) OTR[x.key.slice(5)] = v.u; }); ev(); }, () => { F.forEach(i => { delete OTR[i]; }); }); };

  /* ── datos que no están en el equipo del alumno ── */
  const X = {}, AT = {};
  async function trae(st) {
    const id = st.id; if (AT[id] && Date.now() - AT[id] < 120000) return; AT[id] = Date.now(); const sb = SB(); if (!sb) { AT[id] = 0; return; }
    const o = X[id] = X[id] || {}, ok = async (k, p, f) => { try { const r = await p; if (r && r.error) throw r.error; o[k] = f(r); } catch (e) {} };
    try {
      const r = await sb.from('app_settings').select('key,value').in('key', ['pers_' + id, 'partk_' + id]); if (r.error) throw r.error;
      (r.data || []).forEach(x => { const v = obj(x.value); if (!v) return; if (x.key === 'partk_' + id) o.tk = v; else { const all = lee(K, {}); all[id] = (window.JUCUM_AUD && window.JUCUM_AUD.es(st)) ? Object.assign(vacio(), v) : une(all[id], v); pon(K, all); } });
      listos[id] = 1;
    } catch (e) { AT[id] = 0; return; }
    const SG = window.JUCUM_SEG;
    await Promise.all([
      ok('partes', sb.from('activity_parts').select('module_id,activity_id,part,score').eq('user_id', id).lt('part', 90).limit(1000), r => r.data || []),
      ok('corr', sb.from('practice_items').select('item_id').eq('user_id', id).eq('status', 'ok').eq('first_ok', false).limit(100), r => (r.data || []).length),
      ok('att', sb.from('diagnostic_attempts').select('*').eq('user_id', id).order('created_at', { ascending: true }).limit(400), r => r.data || []),
      SG && st.group ? ok('seg', SG.load({ ids: [id], groups: [st.group], since: J().add(J().today(), -60) }), F => SG.studentItems(st, F)) : null,
    ]);
    o.listo = 1; ev();
  }

  /* ── logros: [id, grupo, qué hacer, meta, cuánto lleva, unidad, frase] ── */
  const HB = { story: 'L', dialog: 'L', reading: 'L', listening: 'E', grammar: 'G', summary: 'G', quizlet: 'V', writing: 'W', dictation: 'W' };
  const lunes = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); return x.toISOString().slice(0, 10); }; /* día-ok */
  function seguidas(L) { let m = 0, n = 0; L.forEach(ok => { n = ok ? n + 1 : 0; if (n > m) m = n; }); return m; }
  function lista(st) {
    const d = D(), id = st.id, o = X[id] || {}, e = est(id), C = (d.getStudentProgress(id) || {}).completed || {}, mods = d.MODULE_CATALOG[st.level] || [], pre = st.level === 'pre-a1', hoy = J().today(), T = o.tk || {};
    const meta = (d.getGroupSettings(st.group) || {}).dailyTargetMin || 15, DM = window.__JEC_DAYMIN || {}, mis = DM[id] || {}, da = (window.__JEC_DAYACT || {})[id] || {}, n0 = f => { try { return f() || 0; } catch (x) { return 0; } };
    const best = n0(() => d.getBestStreak(st)), min = st.totalMinutes || 0, pct = k => d.scorePct ? d.scorePct((C[k] || {}).score) : null;
    const A = []; mods.forEach(m => (m.activities || []).forEach(a => { const k = m.id + ':' + a.id; A.push({ m, a, k, e: C[k], ok: !!C[k] && (d.entryPassed(C[k], st.level, st.group) || a.type === 'summary' || a.type === 'quizlet') }); }));
    const cien = A.filter(x => x.e && x.a.type !== 'summary' && x.a.type !== 'quizlet' && typeof x.e.score === 'number' && pct(x.k) >= 100).length;
    const pts = tipo => { const M = {}; (o.partes || []).forEach(p => { const x = A.find(z => z.m.id === p.module_id && z.a.id === p.activity_id); if (x && tipo(x.a)) (M[p.module_id] = M[p.module_id] || new Set()).add(p.activity_id + p.part); }); return M; };
    const ST = pts(a => (a.type === 'story' || a.type === 'dialog') && !a.extra), sT = Object.keys(ST).reduce((a, k) => a + ST[k].size, 0), sM = Object.keys(ST).reduce((a, k) => Math.max(a, ST[k].size), 0);
    const LI = pts(a => a.type === 'listening' && !a.extra), liOk = mods.some(m => { const l = (m.activities || []).filter(a => a.type === 'listening' && !a.extra); return l.length && l.every(a => A.some(x => x.m === m && x.a === a && x.ok)); }), li = liOk ? 4 : Math.min(3, Object.keys(LI).reduce((a, k) => Math.max(a, LI[k].size), 0));
    const casos = new Set((o.partes || []).filter(p => /^act-(detectives|caza)$/.test(p.activity_id) && p.part > 0 && p.part < 5 && p.score >= jMinimo(st)).map(p => p.module_id + p.activity_id + p.part)).size;
    let exT = 5, exN = 0; mods.forEach(m => { const l = A.filter(x => x.m === m && x.a.extra), n = l.filter(x => x.ok).length; if (l.length && n / l.length > exN / exT) { exT = l.length; exN = n; } });
    const SE = {}; const pone = (dia, k) => { const x = dia && A.find(z => z.k === k), h = x && (x.a.hab && x.a.hab !== 'X' ? x.a.hab : HB[x.a.type]); if (h) (SE[lunes(dia)] = SE[lunes(dia)] || new Set()).add(h); };
    Object.keys(da).forEach(dia => Object.keys(da[dia] || {}).forEach(k => pone(dia, k))); A.forEach(x => { if (x.e && x.e.date) pone(J().of(x.e.date), x.k); });
    const habs = new Set(A.map(x => x.a.hab && x.a.hab !== 'X' ? x.a.hab : HB[x.a.type]).filter(Boolean)).size || 5, pul = Object.keys(SE).reduce((a, k) => Math.max(a, SE[k].size), 0);
    const cumple = Object.keys(mis).filter(x => mis[x] >= meta), dom = cumple.some(x => new Date(x + 'T12:00:00Z').getUTCDay() === 0);
    const asi = n0(() => seguidas((window.JUCUM_ATT.getStudentHistory(id) || []).slice().reverse().map(r => r.status !== 'falto')));
    const cer = (o.seg || []).filter(x => x.phase === 'closed' || x.state === 'ok'), sam = seguidas(cer.filter(x => x.kind === 'set').map(x => x.state === 'ok')), tar = seguidas(cer.filter(x => x.kind === 'task').map(x => x.state === 'ok'));
    let P = []; try { P = mpPlanets(st, o.att || null).list || []; } catch (x) {} const oro = P.filter(p => p.kind === 'gold'), nor = P.filter(p => !p.final), domi = nor.filter(p => p.kind === 'gold' || p.kind === 'dom').length;
    const flor = n0(() => mods.reduce((a, m) => a + window.JUCUM_BOSQUE.temasDe(m).filter(t => window.JUCUM_BOSQUE.estadoTema(st, m, t, C).flor).length, 0));
    let prom = 0; try { const nota = {}; (o.att || []).forEach(a => { if (a.module_id && (!nota[a.module_id] || a.score > nota[a.module_id].score)) nota[a.module_id] = a; }); const pa = boPartis(id); mods.forEach(m => { const b = boModulo(st, m, nota, pa); if (b && b.estado === 'ok' && b.final > prom) prom = b.final; }); } catch (x) {}
    const foro = n0(() => { const en = t => (String(t).toLowerCase().match(/\b(the|is|are|i|you|my|and|to|in|do|does|have|has|was|were|what|where|he|she|we|they|it|can|like|not)\b/g) || []).length >= 2; let n = 0; (window.JUCUM_FORUM.getGroupForum(st.group).posts || []).forEach(p => { if (p.authorId === id && en(p.title + ' ' + p.body)) n++; (p.replies || []).forEach(r => { if (r.authorId === id && en(r.body)) n++; }); }); return n; });
    /* grupo: quien más mejoró en la última semana terminada · todo el grupo cumple su meta el mismo día */
    const Gr = (d.STUDENTS || []).filter(s => s.group && s.group === st.group && !s.closedAt), l1 = J().add(lunes(hoy), -7), sum = (s, l) => { let t = 0; for (let i = 0; i < 7; i++) t += (DM[s.id] || {})[J().add(l, i)] || 0; return t; };
    const mej = s => { const a = sum(s, J().add(l1, -7)), b = sum(s, l1); return a > 0 ? b - a : 0; }, mi = mej(st), rana = Gr.length > 2 && mi > 0 && Gr.every(s => s.id === id || mej(s) < mi) ? 1 : 0;
    let abe = 0; if (Gr.length > 2) for (let i = 0; i < 30 && !abe; i++) { const x = J().add(hoy, -i); if (Gr.every(s => ((DM[s.id] || {})[x] || 0) >= meta)) abe = 1; }
    const ra = (k, m, f) => [k, 1, m + ' días de racha', m, best, 'días', f];
    return [
      ['gorra', 0, '', 0, 0], ['flores', 0, '', 0, 0], ['mono', 0, '', 0, 0],
      ra('chispa', 3, 'Se encendió'), ra('karate', 7, 'Una semana entera'), ra('nave', 14, 'Dos semanas volando'), ra('oro', 30, 'Un mes sin parar'), ra('fenix', 60, 'Dos meses ardiendo'), ra('diamante', 100, 'Nada me rompe'),
      ['platano', 2, 'Lee o habla en voz alta 5 veces, aunque dé vergüenza', 5, T.read || 0, '', 'Me atrevo'], ['heroe', 2, 'Ayuda a tus compañeros 3 veces', 3, T.help || 0, '', 'Ayudo a mi grupo'], ['loro', 2, 'Haz 5 preguntas', 5, T.ask || 0, '', 'Pregunto sin miedo'], ['gallito', 2, 'Ven a 12 clases seguidas, sin faltar', 12, asi, 'clases', 'Siempre presente'],
      ['samurai', 3, 'Completa dentro de su plazo 12 prácticas seguidas de las que te deja tu teacher', 12, sam, 'prácticas', 'Cumplo mi palabra'],
      ['otorongo', 3, pre ? 'Lee 20 stories distintas hasta el final' : 'Lee hasta el final todas las stories de un módulo', pre ? 20 : 4, pre ? sT : sM, 'stories', 'Devoro historias'],
      window.JUCUM_MIX && window.JUCUM_MIX.enabledFor(st) ? ['detective', 3, 'Corrige 20 preguntas que antes fallaste', 20, o.corr || 0, '', 'Aprendo de mis errores'] : ['detective', 3, 'Aprueba 12 stories en «Detectives de la story» y «Caza en el párrafo»', 12, casos, '', 'Encuentro lo que otros no ven'], ['mago', 3, 'Guarda o repasa la palabra del día 30 días', 30, e.pal.length, 'días', 'Palabras mágicas'],
      ['perezoso', 3, 'Cumple tu meta 20 días en total, aunque no sean seguidos', 20, cumple.length, 'días', 'Lento, pero seguro'], ['rana', 3, 'Sé quien más mejoró de tu grupo en una semana, si también practicaste la anterior', 1, rana, '', 'El gran salto'],
      ['abeja', 3, 'Que todo tu grupo cumpla su meta el mismo día', 1, abe, '', 'Juntos somos más'], ['rockstar', 3, 'Llega 4 veces al podio de la semana', 4, e.pod.length, 'podios', 'El público me aclama'],
      ['grado', 3, 'Aprueba el examen final de tu nivel', 1, oro.some(p => p.final) ? 1 : 0, '', 'Lo logré'], ['dragon', 3, 'Domina todos los planetas de tu nivel', nor.length || 5, domi, 'planetas', 'Domino mi nivel'],
      ['cafe', 4, 'Practica 1 hora en total', 60, min, 'min'], ['libro', 4, 'Completa 15 prácticas', 15, A.filter(x => x.ok).length, ''], ['lentes', 4, 'Saca 100 % en una actividad', 1, Math.min(1, cien), ''], ['futbol', 4, 'Practica 5 horas en total', 5, Math.floor(min / 60), 'h'],
      ['robot', 4, 'Saca 100 % en 3 actividades distintas', 3, cien, ''], ['pulpo', 4, `Practica las ${habs} habilidades en una misma semana`, habs, pul, ''], ['audif', 4, 'Termina todos los Listening de un módulo', 4, li, ''], ['pirata', 4, 'Completa todas las actividades Extra ⭐ de un módulo', exT, exN, ''], ['dormilon', 4, 'Cumple tu meta un domingo, tu día libre', 1, dom ? 1 : 0, ''],
      ['giuliana', 5, 'Completa tu Guía de práctica 5 días', 5, e.guia.length, 'días'], ['joe', 5, 'Aprueba tu primer examen', 1, Math.min(1, oro.length), ''], ['ariela', 5, 'Entrega a tiempo 6 tareas seguidas', 6, tar, 'tareas'], ['lillibella', 5, 'Haz florecer 10 plantas en Mi bosque', 10, flor, 'plantas'], ['adelaida', 5, 'Cierra un módulo con promedio de 85 % o más', 85, prom, '%'], ['yoel', 5, 'Participa 5 veces en inglés en el Foro', 5, foro, ''],
    ].map(q => { q[4] = Math.min(q[3], q[4] || 0); return q; });
  }
  /* AUDITOR-TODO-V1: el auditor puede ver y llevar los 38; no se apunta como ganado */
  const estV = student => { const e = est(student.id); return window.JUCUM_AUD && window.JUCUM_AUD.todo && window.JUCUM_AUD.todo(student) ? Object.assign({}, e, { g: Object.keys(N).reduce((o, k) => { o[k] = 1; return o; }, {}) }) : e; };
  const mio = (q, e) => q[1] === 0 || !!e.g[q[0]] || q[4] >= q[3];
  /* apunta lo que ganó; espera a la nube para no anunciar dos veces lo mismo */
  function revisa(st) {
    if (!X[st.id] || !X[st.id].listo || !listos[st.id] || !window.__JEC_DAYMIN || !window.__JEC_DAYACT) return;
    try { const r = D().championRank(st); if (r > 0) anota(st.id, 'pod', D().getWeekChampions(st.group).week); } catch (e) {}
    const e = est(st.id), hoy = J().today(); let c = 0; lista(st).forEach(q => { if (q[1] && !e.g[q[0]] && q[4] >= q[3]) { e.g[q[0]] = hoy; c = 1; } }); if (c) guarda(st.id, e);
  }
  const nuevos = id => { const e = est(id); return listos[id] ? Object.keys(e.g).filter(k => N[k] && e.s.indexOf(k) < 0) : []; };
  const vistos = id => { const e = est(id); e.s = uni(e.s, Object.keys(e.g)); guarda(id, e); };

  /* Modo clase: suma o quita una participación por tipo (una escritura a la vez) */
  let fila = Promise.resolve();
  const sumaTipo = (id, k, n) => { if (!id || !k) return; fila = fila.then(async () => { const sb = SB(), r = await sb.from('app_settings').select('value').eq('key', 'partk_' + id).maybeSingle(); if (r.error) throw r.error; const v = obj(r.data && r.data.value) || {}; v[k] = Math.max(0, (v[k] || 0) + n); const w = await sb.from('app_settings').upsert({ key: 'partk_' + id, value: v }, { onConflict: 'key' }); if (w.error) throw w.error; }).catch(e => { try { console.warn('participación por tipo:', e && e.message); } catch (x) {} }); };

  /* ── piezas ── */
  const CSS = `.pjz .pjf{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#e6eef8;border-radius:16px;padding:5px;position:sticky;top:-10px;z-index:3;box-shadow:0 0 0 8px #fff}
.pjz .pjf button{min-height:44px;border-radius:12px;background:none;font-weight:800;font-size:15px;color:#14213d;padding:0 4px}
.pjz .pjf [aria-pressed=true]{background:#fff;box-shadow:0 1px 4px #0003;outline:0}
.pjz .pjf b{color:#0f52b0}
.pjz .rch .pjx small{font-size:14px}
.pjz .rch .pji{width:92px;height:92px}
.pjz .pjm .pji{width:92px;height:92px}
.pjz .tr3 .pjc{min-width:0}
.pjz .tr3 .pjx b{font-size:16px;overflow-wrap:anywhere}
.pjz .pjt{display:flex;gap:14px;align-items:center;background:var(--l2);border-radius:20px;padding:12px}
.pjz .pjt>span{width:96px;height:96px;border-radius:50%;flex:none;border:4px solid #fff;position:relative}
.pjz .pjt img{position:absolute;left:-4px;bottom:-2px;width:104px}
.pjz .pjt div{flex:1;min-width:0}
.pjz .pjt>div>b{font:600 22px/1.1 Fredoka,sans-serif}
.pjz .pjt p{margin:2px 0 0}
.pjz .pjt .bz,.pjz .pjc .bz{display:block;height:10px;border-radius:9px;background:#fff;overflow:hidden;margin:6px 0 3px}
.pjz .pjc .bz{background:#dbe4ee;margin:5px 0 2px}
.pjz .pjt .bz i,.pjz .pjc .bz i{display:block;height:100%;background:#ff7a1f;border-radius:9px}
.pjz .pjd{margin:-6px 0 0!important}
.pjz .pjg{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pjz .pjg.tr3{grid-template-columns:repeat(3,1fr)}
.pjz .tr3 .pjc{padding:8px 4px!important}
.pjz .pjy{display:grid;gap:10px}
.pjz .pjc{height:auto;min-height:0;background:#f1f6fc;border-radius:18px;padding:10px;text-align:center;display:grid;justify-items:center;align-content:start;gap:7px;color:#14213d;font-size:14px;line-height:1.25;opacity:1}
.pjz .pjy .pjc{grid-template-columns:104px 1fr;justify-items:start;text-align:left;align-items:center;gap:14px;background:#fff3c4}
.pjz .pjy .pjc.cer2{background:#f1f6fc}
.pjz .pjc[aria-pressed=true]{outline:3px solid #ffb700}
.pjz .pji{position:relative;width:88px;height:88px;border-radius:24px;display:grid;align-items:end;overflow:hidden}
.pjz .pjy .pji{width:104px;height:104px}
.pjz .pji img{display:block;width:92%;margin:0 auto 3px}
.pjz .cer2 .pji img{filter:grayscale(.85) opacity(.6)}
.pjz .pji i{position:absolute;right:5px;top:5px;font-style:normal;font-size:17px}
.pjz .pjx{display:grid;gap:1px;width:100%}
.pjz .pjx b{font:600 17px/1.15 Fredoka,sans-serif}
.pjz .pjx small{font-size:14px;font-weight:700;color:#3f4d66}
.pjz .pjx em{font-style:normal;font-weight:800;color:#9c3400}
.pjz .pjx u{text-decoration:none;font-weight:800;color:#0f52b0;margin-top:3px}
.pjz .pjx .tch{color:#7a1fa8}
.pjz .pjp{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:360px}
.pjz .pjp .avz{aspect-ratio:1;height:auto}
.pjz .pjn{position:relative;height:250px;margin:0 -16px;background:var(--c1);overflow:hidden;display:grid;place-items:center}
.pjz .pjn svg{position:absolute;inset:-60%;width:220%;height:220%;animation:kpjr 40s linear infinite}
@keyframes kpjr{to{transform:rotate(360deg)}}
.pjz .pjn img{position:relative;width:220px;animation:kpjz .7s cubic-bezier(.3,1.6,.5,1) .15s both}
@keyframes kpjz{from{transform:scale(0) rotate(-25deg)}}
.pjz .pjn>i{position:absolute;left:50%;top:50%;width:13px;height:13px;border-radius:4px;animation:kpjq 1s ease-out .35s both}
@keyframes kpjq{from{transform:none;opacity:1}to{transform:translate(var(--x),var(--y)) rotate(200deg);opacity:.9}}
.pjz .pjk{text-align:center;display:grid;gap:4px}
.pjz .pjk em{font-style:normal;font-weight:800;font-size:17px;color:#9c3400}
.pjz .pjk h3{font:600 32px/1.1 Fredoka,sans-serif;margin:0}
.pjz .pjk p{margin:0;font-size:16px}
.pjz{display:grid;gap:14px}.pjz h4{font:600 19px/1.2 Fredoka,sans-serif;margin:0}.pjz p{margin:0}.pjz .pjn{margin:0;border-radius:20px}.pjz .pjc{cursor:pointer;border:0;font-family:Nunito,sans-serif}.pjz .pjc:disabled{cursor:default}.pjz .pjf{top:0}
@media(prefers-reduced-motion:reduce){.pjz .pjn *{animation:none!important}}
`;
  const css = () => { if (!document.getElementById('pj-css')) { const s = document.createElement('style'); s.id = 'pj-css'; s.textContent = CSS; document.head.appendChild(s); } };
  const useP = () => { const [, f] = React.useReducer(x => x + 1, 0); React.useEffect(() => { window.addEventListener('jucum-pers', f); return () => window.removeEventListener('jucum-pers', f); }, []); };
  const Img = ({ k }) => <img src={IMG + k + '.webp'} alt="" />;
  /* cara redonda: podio, tarjetas */
  function PjCara({ id, k, w }) { useP(); React.useEffect(() => { if (id) otros([id]); }, [id]); const q = k || lleva(id); return <img className="avz" src={IMG + q + '.webp'} alt={N[q][0]} style={{ background: N[q][1], width: w || '100%', height: w || undefined, borderRadius: '50%' }} />; }
  const Barra = ({ a, b }) => <span className="bz"><i style={{ width: (b ? a / b * 100 : 0) + '%' }}></i></span>;
  function PjAlbum({ student, onElige }) {
    css(); useP(); const [f, setF] = React.useState('t'), [ab, setAb] = React.useState(''); React.useEffect(() => { trae(student); }, [student.id]);
    const e = estV(student), L = lista(student), S = L.filter(q => mio(q, e)), ak = lleva(student.id), cerca = L.filter(q => !mio(q, e) && q[3] > 1 && q[5] !== '%' && q[4] > 0).sort((a, z) => z[4] / z[3] - a[4] / a[3])[0];
    const pone = k => { usa(student.id, k); setAb(k); if (onElige) onElige(k); };
    const Carta = q => { const [k, g, h, me, ll, u, fr] = q, ok = mio(q, e), on = ak === k; return <button type="button" key={k} className={'pjc' + (ok ? '' : ' cer2')} disabled={!ok} aria-pressed={ok ? on : undefined} onClick={() => pone(k)}><span className="pji" style={{ background: ok ? N[k][1] : '#dde5ef' }}><Img k={k} />{!ok && <i>🔒</i>}</span>
      <span className="pjx"><b>{N[k][0]}</b>{fr && g !== 1 && <em>«{fr}»</em>}{h && <small>{h}</small>}{ok ? <u>{on ? 'Lo llevas' : 'Usar'}</u> : me > 1 ? <><Barra a={ll} b={me} /><small>{ll} de {me}{u ? ' ' + u : ''}</small></> : null}</span></button>; };
    return <div className="pjz"><div className="pjt"><span style={{ background: N[ak][1] }}><Img k={ak} /></span><div><b aria-live="polite">{N[ak][0]}</b><p>{ab ? '✓ Ahora llevas este' : `${S.length} de ${L.length} personajes`}</p><Barra a={S.length} b={L.length} />{cerca && <p>El más cerca: <b>{N[cerca[0]][0]}</b></p>}</div></div>
      <div className="pjf" role="group" aria-label="Qué personajes ver">{[['t', 'Todos', L.length], ['m', 'Los míos', S.length], ['f', 'Faltan', L.length - S.length]].map(([z, t, c]) => <button type="button" key={z} aria-pressed={f === z} onClick={() => setF(z)}>{t} <b>{c}</b></button>)}</div>
      {f === 'm' ? <div className="pjg tr3 pjm">{S.map(([k]) => <button type="button" key={k} className="pjc" aria-pressed={ak === k} onClick={() => pone(k)}><span className="pji" style={{ background: N[k][1] }}><Img k={k} /></span><span className="pjx"><b>{N[k][0]}</b>{ak === k && <u>Lo llevas</u>}</span></button>)}</div>
        : G.map(([t, dd], g) => { const Q = L.filter(q => q[1] === g && (f === 't' || !mio(q, e))); return Q.length ? <React.Fragment key={g}><h4>{t}</h4>{dd && <p className="pjd">{dd}</p>}<div className={g === 2 || g === 3 ? 'pjy' : g < 2 ? 'pjg tr3' + (g ? ' rch' : '') : 'pjg'}>{Q.map(Carta)}</div></React.Fragment> : null; })}
      <p className="m">Lo que ganas es tuyo para siempre, aunque pierdas la racha.</p></div>;
  }
  /* «¡Personaje nuevo!»: una vez. Si ganó varios juntos, salen en una sola ventana */
  function PjGana({ student, onClose }) {
    css(); const [L] = React.useState(() => nuevos(student.id)), [alb, setAlb] = React.useState(false), k = L[L.length - 1];
    React.useEffect(() => { if (!k) onClose(); }, []); if (!k) return null;
    const fin = () => { vistos(student.id); onClose(); }, q = lista(student).find(z => z[0] === k) || [k, 1, ''];
    if (alb) return <JVentana student={student} titulo="Mis personajes" onClose={fin}><PjAlbum student={student} /></JVentana>;
    if (L.length > 1) return <JVentana student={student} titulo={`¡Ganaste ${L.length} personajes!`} onClose={fin}><div className="pjz"><p>Son tuyos por todo lo que ya hiciste. Toca uno para llevarlo.</p><div className="pjg tr3 pjm">{L.map(i => <button type="button" key={i} className="pjc" onClick={() => { usa(student.id, i); fin(); }}><span className="pji" style={{ background: N[i][1] }}><Img k={i} /></span><span className="pjx"><b>{N[i][0]}</b></span></button>)}</div><button type="button" className="go" onClick={() => setAlb(true)}>Ver mis personajes</button></div></JVentana>;
    return <JVentana student={student} titulo="¡Personaje nuevo!" onClose={fin}><div className="pjz"><div className="pjn" style={{ '--c1': N[k][1] }}><svg viewBox="-200 -200 400 400" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0,0L-34,-300H34Z" transform={`rotate(${i * 30})`} fill="#fff" opacity=".38" />)}</svg>{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--x': Math.round(Math.cos(i / 14 * 6.28) * 150) + 'px', '--y': Math.round(Math.sin(i / 14 * 6.28) * 110) + 'px', background: ['#ffc928', '#35c94a', '#25c4e8', '#ff6fae'][i % 4] }}></i>)}<Img k={k} /></div>
      <div className="pjk">{q[6] && <em>«{q[6]}»</em>}<h3>{N[k][0]}</h3><p>Tu logro: {q[2]}.</p></div><button type="button" className="go" onClick={() => { usa(student.id, k); fin(); }}>¡Ponérmelo!</button><button type="button" className="lk" onClick={() => setAlb(true)}>Ver mis personajes</button></div></JVentana>;
  }
  /* vigila si ganó algo. libre = no hay otra ventana y está en una sección tranquila */
  function PjVigila({ student, listoNube, libre, onCambio }) {
    const [ver, setVer] = React.useState(false), [, f] = React.useReducer(x => x + 1, 0);
    React.useEffect(() => { if (!listoNube) return; let v = true; const va = () => trae(student).then(() => { if (v) { revisa(student); f(); } }); const t0 = setTimeout(va, 1500), t = setInterval(va, 60000); window.addEventListener('focus', va); window.addEventListener('jucum-streak-change', va); return () => { v = false; clearTimeout(t0); clearInterval(t); window.removeEventListener('focus', va); window.removeEventListener('jucum-streak-change', va); }; }, [student.id, student.level, listoNube]);
    const hay = listoNube && nuevos(student.id).length > 0;
    React.useEffect(() => { if (!libre || !hay || ver) return; const t = setTimeout(() => setVer(true), 900); return () => clearTimeout(t); }, [libre, hay, ver]);
    React.useEffect(() => { onCambio && onCambio(ver); }, [ver]);
    return ver ? <PjGana student={student} onClose={() => setVer(false)} /> : null;
  }
  function PjPerfil({ student }) {
    css(); useP(); const [ver, setVer] = React.useState(false); React.useEffect(() => { trae(student); }, [student.id]); const e = estV(student), S = lista(student).filter(q => mio(q, e));
    return <div className="pjz"><h4 className="tkt">Mis personajes</h4><div className="pjp">{S.slice(-4).map(q => <PjCara key={q[0]} k={q[0]} />)}</div><JFila e="🎭" t="Ver mis personajes" s={S.length + ' de 38'} onClick={() => setVer(true)} />{ver && <JVentana student={student} titulo="Mis personajes" onClose={() => setVer(false)}><PjAlbum student={student} /></JVentana>}</div>;
  }
  window.JUCUM_PERS = { VERSION: 'PERSONAJES-V1', N, lleva, usa, anota, otros, lista, est, trae, revisa, nuevos, sumaTipo, useP };
  Object.assign(window, { PjAlbum, PjCara, PjGana, PjVigila, PjPerfil });
})();
