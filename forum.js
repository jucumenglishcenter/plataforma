/* Bloque F · Forum (per-group)
 * Posts and replies stored in localStorage. Multi-tab sync via storage events.
 * Teacher can: pin posts (max 3), delete posts, restrict students (motivo + días).
 * 🛡️ Moderación (ago-2026): filtro de lisuras (el mensaje NO se publica, queda en
 * el registro de intentos y el teacher recibe aviso en su campanita).
 */

const FORUM_KEY  = 'jucum_forum_v1';
const MUTES_KEY  = 'jucum_mutes_v1';
const LIKES_KEY  = 'jucum_likes_v1';
const FSEEN_KEY  = 'jucum_forum_seen_v1';
const FLAGS_KEY  = 'jucum_forum_flags_v1';

/* 🧯 FORO-LIMITE-V1 (02-nov-2026): el 30-oct 21 mensajes de relleno (hasta 9 MB cada uno)
 * hicieron que el foro pesara 47 MB y tumbaron la plataforma. Límite al publicar
 * (título 120 · mensaje 2000) y, si llega algo más largo, se RECORTA al mostrarlo. */
const FORUM_MAX_TITLE = 120, FORUM_MAX_BODY = 2000;
const FORUM_CUT_NOTE = '… ✂ (recortado: era demasiado largo)';
function forumClip(s, max, note) {
  if (typeof s !== 'string' || s.length <= max) return s;
  const tail = note || '';
  let n = Math.max(0, max - tail.length);
  const c = s.charCodeAt(n - 1);
  if (c >= 0xD800 && c <= 0xDBFF) n--;   // no partir un emoji a la mitad
  return s.slice(0, n) + tail;
}
function forumClipPost(p) {
  if (!p) return p;
  const title = forumClip(p.title, FORUM_MAX_TITLE, '…');
  const body = forumClip(p.body, FORUM_MAX_BODY, FORUM_CUT_NOTE);
  let cut = title !== p.title || body !== p.body;
  const replies = Array.isArray(p.replies) ? p.replies.map(r => {
    const b = r ? forumClip(r.body, FORUM_MAX_BODY, FORUM_CUT_NOTE) : r;
    if (!r || b === r.body) return r;
    cut = true; return { ...r, body: b };
  }) : p.replies;
  return cut ? { ...p, title, body, replies } : p;
}

/* ── "Visto" del foro por usuario+grupo (para el punto rojo del botón Foro) ── */
function getForumSeen() {
  try { return JSON.parse(localStorage.getItem(FSEEN_KEY) || '{}'); } catch { return {}; }
}
function markForumSeen(userId, groupId) {
  if (!userId || !groupId) return;
  const all = getForumSeen();
  all[userId] = all[userId] || {};
  all[userId][groupId] = new Date().toISOString();
  localStorage.setItem(FSEEN_KEY, JSON.stringify(all));
}
function forumUnreadCount(userId, groupId) {
  if (!userId || !groupId) return 0;
  const seen = (getForumSeen()[userId] || {})[groupId] || '1970-01-01T00:00:00.000Z';
  const forum = getGroupForum(groupId);
  let n = 0;
  (forum.posts || []).forEach(p => {
    if (p.date > seen && p.authorId !== userId) n++;
    (p.replies || []).forEach(r => { if (r.date > seen && r.authorId !== userId) n++; });
  });
  return n;
}
function findPostById(postId) {
  const data = loadForum();
  for (const gid of Object.keys(data)) {
    const p = (data[gid].posts || []).find(p => p.id === postId);
    if (p) return { post: p, groupId: gid };
  }
  return null;
}
function _forumName(userId) {
  if (userId === 'teacher') return 'El teacher';
  try { const s = (window.JUCUM_DATA.STUDENTS || []).find(s => s.id === userId); return s ? s.fullName.split(' ')[0] : 'Alguien'; }
  catch { return 'Alguien'; }
}

function loadForum() {
  try { return JSON.parse(localStorage.getItem(FORUM_KEY) || '{}'); }
  catch { return {}; }
}
function saveForum(data) { localStorage.setItem(FORUM_KEY, JSON.stringify(data)); }

function getMutes() {
  try { return JSON.parse(localStorage.getItem(MUTES_KEY) || '{}'); }
  catch { return {}; }
}
/* Restricción con MOTIVO: el valor guardado ahora es {until, reason, since}.
 * Se acepta el formato viejo (string ISO) para no romper datos ya guardados. */
const MUTE_REASONS = {
  lisuras: { emoji:'🤬', label:'Lenguaje inapropiado (lisuras)', student:'usaste palabras que pueden herir u ofender a los demás' },
  respeto: { emoji:'💔', label:'Falta de respeto a un compañero', student:'trataste a un compañero de una forma que lo hizo sentir mal' },
  pelea:   { emoji:'⚡', label:'Pelea / discusión en el foro', student:'tuviste una pelea o discusión con compañeros en el foro' },
  spam:    { emoji:'🌀', label:'Mal uso del foro (spam)', student:'usaste el foro de una forma que no ayuda a la clase' },
};
function setMute(studentId, untilISO, reason) {
  const m = getMutes();
  if (untilISO) m[studentId] = { until: untilISO, reason: reason || null, since: new Date().toISOString() };
  else delete m[studentId];
  localStorage.setItem(MUTES_KEY, JSON.stringify(m));
  if (window.JUCUM_SYNC) window.JUCUM_SYNC.pushMute(studentId, untilISO, reason || null);
}
function _muteRec(studentId) {
  const m = getMutes()[studentId];
  if (!m) return null;
  return typeof m === 'string' ? { until: m, reason: null, since: null } : m;
}
function isMuted(studentId) {
  const m = _muteRec(studentId);
  return !!(m && m.until && new Date(m.until) > new Date());
}
/* Datos completos de la restricción activa (o null) — para los avisos al alumno. */
function getMuteInfo(studentId) {
  const m = _muteRec(studentId);
  if (!m || !m.until || new Date(m.until) <= new Date()) return null;
  const r = MUTE_REASONS[m.reason];
  return {
    until: m.until, since: m.since, reason: m.reason || null,
    daysLeft: Math.max(1, Math.ceil((new Date(m.until) - Date.now()) / 86400000)),
    reasonEmoji: r ? r.emoji : '🔇',
    reasonLabel: r ? r.label : 'Decisión del teacher',
    reasonStudent: r ? r.student : null,
  };
}

function getLikes() {
  try { return JSON.parse(localStorage.getItem(LIKES_KEY) || '{}'); }
  catch { return {}; }
}
/* Reacciones: [{u:userId, e:emoji}] por publicación. 1 reacción por usuario
 * (elegir otra la reemplaza). Migra el formato viejo (array de userIds = ❤️). */
function getReactions(postId) {
  const raw = getLikes()[postId] || [];
  return raw.map(x => typeof x === 'string' ? { u: x, e: '❤️' } : x);
}
function toggleReaction(postId, userId, emoji) {
  const all = getLikes();
  let list = (all[postId] || []).map(x => typeof x === 'string' ? { u: x, e: '❤️' } : x);
  const mine = list.find(r => r.u === userId);
  let added = false;
  if (mine && mine.e === emoji) { list = list.filter(r => r.u !== userId); }
  else if (mine) { mine.e = emoji; added = true; }
  else { list.push({ u: userId, e: emoji }); added = true; }
  all[postId] = list;
  localStorage.setItem(LIKES_KEY, JSON.stringify(all));
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.pushLike) window.JUCUM_SYNC.pushLike(postId, userId, added ? emoji : null);
  // Aviso en la campanita del AUTOR cuando reaccionan a SU publicación
  if (added && window.JUCUM_NOTIF) {
    const found = findPostById(postId);
    const p = found && found.post;
    if (p && p.authorId && p.authorId !== userId && p.authorRole === 'student') {
      window.JUCUM_NOTIF.pushNotif(p.authorId, {
        type: 'forum-like',
        title: `${emoji} A ${_forumName(userId)} le gustó tu publicación`,
        body: `Reaccionó a “${p.title}” en el foro.`,
        link: 'forum',
      });
    }
  }
  return list;
}
function toggleLike(postId, userId) { return toggleReaction(postId, userId, '❤️').map(r => r.u); }
function postLikes(postId) {
  return getReactions(postId).map(r => r.u);
}

function getGroupForum(groupId) {
  const data = loadForum();
  const g = data[groupId] || { posts: [] };
  // FORO-LIMITE-V1: nada gigante llega a la pantalla (tampoco de una copia vieja del equipo)
  return { ...g, posts: (g.posts || []).map(forumClipPost) };
}
function createPost(groupId, post) {
  const data = loadForum();
  data[groupId] = data[groupId] || { posts: [] };
  const newPost = {
    id: 'p-' + Date.now(),
    date: new Date().toISOString(),
    pinned: false,
    replies: [],
    ...post,
  };
  // FORO-LIMITE-V1: nunca se guarda ni se sube más que el límite
  newPost.title = forumClip(newPost.title, FORUM_MAX_TITLE);
  newPost.body = forumClip(newPost.body, FORUM_MAX_BODY);
  data[groupId].posts.unshift(newPost);
  saveForum(data);
  if (window.JUCUM_SYNC) window.JUCUM_SYNC.pushPost(groupId, newPost);
  _notifyMentions(groupId, newPost.body, newPost.authorId, newPost.authorName, newPost.title, []);   // FORO-ETIQUETAS-V1
  return newPost.id;
}
function addReply(groupId, postId, reply) {
  const data = loadForum();
  const p = (data[groupId]?.posts || []).find(p => p.id === postId);
  if (!p) return;
  p.replies = p.replies || [];
  const newReply = {
    id: 'r-' + Date.now(),
    date: new Date().toISOString(),
    ...reply,
  };
  newReply.body = forumClip(newReply.body, FORUM_MAX_BODY);   // FORO-LIMITE-V1
  p.replies.push(newReply);
  saveForum(data);
  if (window.JUCUM_SYNC) window.JUCUM_SYNC.pushReply(postId, newReply);
  // 🏷️ FORO-ETIQUETAS-V1: los @etiquetados reciben su aviso (el autor etiquetado no recibe dos)
  const tagged = _notifyMentions(groupId, newReply.body, reply.authorId, reply.authorName, p.title, []);
  // Aviso en la campanita del AUTOR cuando responden a SU publicación
  if (window.JUCUM_NOTIF && p.authorId && p.authorId !== reply.authorId && p.authorRole === 'student' && tagged.indexOf(p.authorId) < 0) {
    const snippet = (reply.body || '').slice(0, 80);
    window.JUCUM_NOTIF.pushNotif(p.authorId, {
      type: 'forum-reply',
      title: `💬 ${reply.authorName} respondió tu publicación`,
      body: `En “${p.title}”: ${snippet}${(reply.body || '').length > 80 ? '…' : ''}`,
      link: 'forum',
    });
  }
}
function togglePin(groupId, postId) {
  const data = loadForum();
  const posts = data[groupId]?.posts || [];
  const p = posts.find(p => p.id === postId);
  if (!p) return;
  if (!p.pinned) {
    const pinnedCount = posts.filter(x => x.pinned).length;
    if (pinnedCount >= 3) { alert('Solo puedes fijar 3 publicaciones máximo. Desfija una primero.'); return; }
  }
  p.pinned = !p.pinned;
  saveForum(data);
  if (window.JUCUM_SYNC) window.JUCUM_SYNC.pushPin(postId, p.pinned);
}
function deletePost(groupId, postId) {
  const data = loadForum();
  if (!data[groupId]) return;
  data[groupId].posts = data[groupId].posts.filter(p => p.id !== postId);
  saveForum(data);
  if (window.JUCUM_SYNC) window.JUCUM_SYNC.deletePostDb(postId);
}
function deleteReply(groupId, postId, replyId) {
  const data = loadForum();
  const p = data[groupId]?.posts.find(p => p.id === postId);
  if (!p) return;
  p.replies = (p.replies || []).filter(r => r.id !== replyId);
  saveForum(data);
  if (window.JUCUM_SYNC) window.JUCUM_SYNC.deleteReplyDb(replyId);
}

/* ── 🛡️ Filtro de lenguaje inapropiado (ES Perú/México/España + EN) ──────────
 * Detecta lisuras aunque vengan disfrazadas: MAYÚSCULAS, acentos, números por
 * letras (m13rda), signos entre letras (m.i.e.r.d.a), letras repetidas
 * (mieeerda) y letras sueltas (p u t a). */
const _LEET = { '0':'o','1':'i','3':'e','4':'a','5':'s','6':'g','7':'t','8':'b','@':'a','$':'s','€':'e','+':'t','!':'i' };
const _LEET_NUM = { '0':'o','1':'i','3':'e','4':'a','5':'s','6':'g','7':'t','8':'b' };
function _deaccent(s) { return s.replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ'); }
function _wordForms(raw) {
  const base = _deaccent(String(raw).toLowerCase());
  const mapped = base.split('').map(c => _LEET[c] || c).join('').replace(/[^a-zñ]/g, '');
  const stripped = base.replace(/[^a-zñ]/g, '');
  // Solo dígitos → letra, resto de signos fuera ('put4!' → 'puta', 'm13rda!!' → 'mierda')
  const numOnly = base.split('').map(c => _LEET_NUM[c] || c).join('').replace(/[^a-zñ]/g, '');
  const out = new Set();
  [mapped, stripped, numOnly].forEach(f => { if (!f) return; out.add(f); out.add(f.replace(/(.)\1{2,}/g, '$1$1')); out.add(f.replace(/(.)\1+/g, '$1')); });
  return out;
}
const BAD_TOKENS = new Set(('mierda mierdas carajo carajos huevon huevona huevones huevonas hueon hueona weon weona webon webona wevon wevona cojudo cojuda cojudos cojudas cojudez cojudeces ' +
  'pendejo pendeja pendejos pendejas pendejada pendejadas puta puto putas putos putamadre cabron cabrona cabrones cabronas malparido malparida malparidos malparidas ' +
  'chucha chuchas rechucha recontrachucha xuxa pinga pingas verga vergas vrga vrg culo culos ojete zorra zorras perra perras maldito maldita malditos malditas ' +
  'imbecil imbeciles estupido estupida estupidos estupidas idiota idiotas tarado tarada tarados taradas conchudo conchuda chupame chupamela ' +
  'pinche pinches chinga chingar chingada chingado chingadas chingados chingon chingona culero culera culeros culeras mames mamon mamona mamones ' +
  'joder jodete jodido jodida gilipollas coño coños cabronazo putada cagada ' +
  'fuck fucking fucker fuckers fucked shit shitty shits bullshit bitch bitches asshole assholes ass jackass dumbass bastard bastards dick dickhead dicks pussy cunt cunts whore whores slut sluts motherfucker motherfuckers retard retarded nigga niggas nigger niggers faggot fag ' +
  'csm ctm ctmr ptm ptmr mrd wn hdp hpta wtf stfu fck fuk fkn').split(/\s+/));
const BAD_SUBSTR = ('conchatumadre conchetumadre conchesumadre conchadetumadre conchadesumadre chuchatumadre chuchasumadre chuchadetumadre ' +
  'hijodeputa hijadeputa hijosdeputa hijueputa jueputa chingatumadre chingasumadre mecagoentu mecagoenla vetealamierda motherfucker sonofabitch fuckyou').split(/\s+/);
function containsBadLanguage(text) {
  if (!text) return false;
  const hit = (tok) => { for (const f of _wordForms(tok)) if (BAD_TOKENS.has(f)) return true; return false; };
  const words = String(text).split(/\s+/).filter(Boolean);
  for (const w of words) if (hit(w)) return true;
  let run = '';   // letras sueltas: "p u t a"
  for (const w of words) {
    const one = _deaccent(String(w).toLowerCase()).split('').map(c => _LEET[c] || c).join('').replace(/[^a-zñ]/g, '');
    if (one.length === 1) { run += one; continue; }
    if (run.length >= 2 && hit(run)) return true;
    run = '';
  }
  if (run.length >= 2 && hit(run)) return true;
  for (const f of _wordForms(String(text))) for (const s of BAD_SUBSTR) if (f.includes(s)) return true;
  return false;
}

/* ── 🚩 Registro de intentos (lo ve el teacher en el foro + aviso en campanita) ── */
const _peruDayM = t => new Date((t == null ? Date.now() : (typeof t === 'number' ? t : Date.parse(t))) - 5 * 3600000).toISOString().slice(0, 10);
function getFlags() {
  try { return JSON.parse(localStorage.getItem(FLAGS_KEY) || '[]'); } catch { return []; }
}
function registerBadAttempt(student, groupId, content) {
  const flags = getFlags();
  const flag = {
    id: 'fl-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
    studentId: student.id, studentName: student.name || '', groupId: groupId || null,
    content: String(content || '').slice(0, 280), date: new Date().toISOString(),
  };
  flags.unshift(flag);
  if (flags.length > 300) flags.length = 300;
  localStorage.setItem(FLAGS_KEY, JSON.stringify(flags));
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.pushFlag) window.JUCUM_SYNC.pushFlag(flag);
  // Aviso al teacher · los intentos del día se cuentan en día PERÚ
  const today = _peruDayM();
  const todayCount = flags.filter(f => f.studentId === student.id && _peruDayM(f.date) === today).length;
  let gname = '';
  try { const g = (window.JUCUM_DATA.GROUPS || []).find(g => g.id === groupId); gname = g ? ' · ' + g.name : ''; } catch (e) {}
  if (window.JUCUM_NOTIF) {
    window.JUCUM_NOTIF.pushNotif('teacher', todayCount >= 3 ? {
      type: 'forum-flag', link: 'forum',
      title: `🚨 ${student.name}: ya van ${todayCount} intentos de lisuras hoy`,
      body: `Sigue intentando publicar lenguaje inapropiado${gname}. Nada se publicó. Si lo ves necesario, restrínge su participación desde el foro (🔇 en el registro de intentos o en sus publicaciones).`,
    } : {
      type: 'forum-flag', link: 'forum',
      title: `🚩 ${student.name} intentó publicar lenguaje inapropiado`,
      body: `El mensaje NO se publicó y quedó en el registro del foro${gname}: “${flag.content.slice(0, 80)}${flag.content.length > 80 ? '…' : ''}”`,
    });
  }
  return todayCount;
}
function deleteStudentFlags(studentId) {
  localStorage.setItem(FLAGS_KEY, JSON.stringify(getFlags().filter(f => f.studentId !== studentId)));
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.deleteFlagsDb) window.JUCUM_SYNC.deleteFlagsDb(studentId);
}

/* Seed sample posts the first time forum is opened */
function seedSampleForum() {
  if (window.JUCUM_SB) return; // cloud mode: forum comes from Supabase
  if (localStorage.getItem(FORUM_KEY)) return;
  const now = Date.now();
  const data = {
    g1: { posts: [
      { id:'p-seed1', date:new Date(now - 86400000*2).toISOString(), pinned:true,
        authorId:'teacher', authorName:'Teacher', authorRole:'teacher',
        title:'📌 Bienvenidos al foro del grupo',
        body:'Hola a todos! Este espacio es para preguntas, dudas o conversación sobre el curso. Recuerden ser respetuosos y ayudarse entre ustedes. Yo voy a fijar las preguntas más importantes 📌',
        replies:[]
      },
      { id:'p-seed2', date:new Date(now - 86400000).toISOString(), pinned:false,
        authorId:'s02', authorName:'Ana Flores', authorRole:'student',
        title:'¿Cuándo es el examen del módulo 1?',
        body:'Profe, ¿podemos saber la fecha del primer examen? Quiero organizar mi estudio.',
        replies:[
          { id:'r-seed1', date:new Date(now - 3600000*20).toISOString(),
            authorId:'teacher', authorName:'Teacher', authorRole:'teacher',
            body:'Hola Ana! El examen del Módulo 1 será el viernes 23 de mayo. Voy a fijar esta pregunta para que todos lo vean.' },
        ]
      },
      { id:'p-seed3', date:new Date(now - 3600000*8).toISOString(), pinned:false,
        authorId:'s01', authorName:'Leonardo Cruz', authorRole:'student',
        title:'No entiendo bien "There is" vs "There are"',
        body:'Hola compañeros, alguien me puede explicar cuando se usa "there is" y cuando "there are"? Lo confundo con singular y plural.',
        replies:[
          { id:'r-seed2', date:new Date(now - 3600000*7).toISOString(),
            authorId:'s04', authorName:'Sofía Díaz', authorRole:'student',
            body:'Hola Leo! "There is" es para una sola cosa (singular): There is a book. "There are" es para muchas (plural): There are 3 books. Espero te sirva 😊' },
        ]
      },
    ]},
    g3: { posts: [
      { id:'p-seed4', date:new Date(now - 3600000*3).toISOString(), pinned:false,
        authorId:'s14', authorName:'Mia Tagle', authorRole:'student',
        title:'¿Alguien tiene tips para Past Continuous?',
        body:'Estoy practicando pero me cuesta diferenciarlo del Past Simple. ¿Alguna recomendación?',
        replies:[]
      },
    ]},
  };
  saveForum(data);
}
seedSampleForum();

/* ── 📢 FORO-AVISOS-V1 (09-nov-2026, aprobado en «Propuesta - Foro avisos y comentarios») ──────────
 * Aviso = publicación del teacher con kind:'aviso'. Mientras esté vigente (annUntil ≥ hoy Perú, o sin fecha)
 * va ARRIBA del foro y, si annHome, como tarjeta en el Inicio del alumno hasta «✓ Entendido».
 * Leídos: tabla forum_ann_reads (script 40) + copia chiquita local (solo ids y fechas). */
const ANNR_KEY = 'jucum_ann_reads_v1';
function _annDay(off) { return new Date(Date.now() - 5 * 3600000 + (off || 0) * 864e5).toISOString().slice(0, 10); }
function _annLoad() { try { return JSON.parse(localStorage.getItem(ANNR_KEY) || '{}') || {}; } catch (e) { return {}; } }
function _annSave(m) { try { if (window.JUCUM_STORE && window.JUCUM_STORE.setJSON) window.JUCUM_STORE.setJSON(ANNR_KEY, m); else localStorage.setItem(ANNR_KEY, JSON.stringify(m)); } catch (e) {} }
function _annSB() { try { return window.JUCUM_SB ? window.JUCUM_SB.getClient() : null; } catch (e) { return null; } }
function isAnnActive(p) { return !!(p && p.kind === 'aviso' && (!p.annUntil || p.annUntil >= _annDay(0))); }
function annReads(postId) { return _annLoad()[postId] || {}; }
async function loadAnnReads(postIds, userId) {
  const c = _annSB(); if (!c || !postIds || !postIds.length) return false;
  try {
    let q = c.from('forum_ann_reads').select('post_id,user_id,read_at').in('post_id', postIds);
    if (userId) q = q.eq('user_id', userId);
    const r = await q; if (r.error) throw r.error;
    const m = _annLoad();
    if (!userId) postIds.forEach(id => { m[id] = {}; });
    (r.data || []).forEach(x => { (m[x.post_id] = m[x.post_id] || {})[x.user_id] = x.read_at || true; });
    _annSave(m); return true;
  } catch (e) { console.warn('JUCUM_FORUM avisos:', e.message, '— ¿corriste el script 40?'); return false; }
}
function markAnnRead(postId, userId) {
  if (!postId || !userId) return;
  const m = _annLoad(); if ((m[postId] || {})[userId]) return;
  const at = new Date().toISOString();
  (m[postId] = m[postId] || {})[userId] = at; _annSave(m);
  const c = _annSB();
  if (c) c.from('forum_ann_reads').upsert({ post_id: postId, user_id: userId, read_at: at }, { onConflict: 'post_id,user_id' })
    .then(r => { if (r && r.error) console.warn('JUCUM_FORUM avisos:', r.error.message); }).catch(() => {});
}
function endAnn(groupId, postId) {
  const data = loadForum();
  const p = (data[groupId]?.posts || []).find(x => x.id === postId); if (!p) return;
  p.annUntil = _annDay(-1); saveForum(data);
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.pushPostFields) window.JUCUM_SYNC.pushPostFields(postId, { ann_until: p.annUntil });
}
function studentAnns(student) {
  if (!student || !student.group) return [];
  const m = _annLoad();
  return (getGroupForum(student.group).posts || []).filter(p => isAnnActive(p) && p.annHome && !(m[p.id] || {})[student.id])
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

/* ── 📊 FORO-ENCUESTAS-V1 (09-nov-2026, pedido de la usuaria) ─────────────────────────────
 * Encuesta = publicación con kind:'encuesta' y poll = {opts, multi, show:'after'|'author', closes, home}.
 * Votos: tabla forum_votes (script 40), uno por alumno y encuesta (choices = índices). Copia local chica. */
const VOTES_KEY = 'jucum_forum_votes_v1';
function _vLoad() { try { return JSON.parse(localStorage.getItem(VOTES_KEY) || '{}') || {}; } catch (e) { return {}; } }
function _vSave(m) { try { if (window.JUCUM_STORE && window.JUCUM_STORE.setJSON) window.JUCUM_STORE.setJSON(VOTES_KEY, m); else localStorage.setItem(VOTES_KEY, JSON.stringify(m)); } catch (e) {} }
function isPoll(p) { return !!(p && p.kind === 'encuesta' && p.poll && Array.isArray(p.poll.opts)); }
function pollOpen(p) { return isPoll(p) && (!p.poll.closes || p.poll.closes >= _annDay(0)); }
function getVotes(postId) { return _vLoad()[postId] || {}; }
async function loadVotes(postIds) {
  const c = _annSB(); if (!c || !postIds || !postIds.length) return false;
  try {
    const r = await c.from('forum_votes').select('post_id,user_id,choices').in('post_id', postIds);
    if (r.error) throw r.error;
    const m = _vLoad(); postIds.forEach(id => { m[id] = {}; });
    (r.data || []).forEach(x => { let ch = x.choices; try { if (typeof ch === 'string') ch = JSON.parse(ch); } catch (e) { ch = []; } if (Array.isArray(ch) && ch.length) (m[x.post_id] = m[x.post_id] || {})[x.user_id] = ch; });
    _vSave(m); return true;
  } catch (e) { console.warn('JUCUM_FORUM encuestas:', e.message, '— ¿corriste el script 40?'); return false; }
}
function vote(postId, userId, choices) {
  if (!postId || !userId) return;
  const m = _vLoad(); m[postId] = m[postId] || {};
  const ch = (choices || []).filter(n => typeof n === 'number');
  if (ch.length) m[postId][userId] = ch; else delete m[postId][userId];
  _vSave(m);
  const c = _annSB(); if (!c) return;
  const q = ch.length
    ? c.from('forum_votes').upsert({ post_id: postId, user_id: userId, choices: ch, voted_at: new Date().toISOString() }, { onConflict: 'post_id,user_id' })
    : c.from('forum_votes').delete().eq('post_id', postId).eq('user_id', userId);
  q.then(r => { if (r && r.error) console.warn('JUCUM_FORUM voto:', r.error.message); }).catch(() => {});
}
function endPoll(groupId, postId) {
  const data = loadForum();
  const p = (data[groupId]?.posts || []).find(x => x.id === postId); if (!isPoll(p)) return;
  p.poll = Object.assign({}, p.poll, { closes: _annDay(-1) }); saveForum(data);
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.pushPostFields) window.JUCUM_SYNC.pushPostFields(postId, { poll: p.poll });
}
function studentPolls(student) {
  if (!student || !student.group) return [];
  const m = _vLoad();
  return (getGroupForum(student.group).posts || []).filter(p => pollOpen(p) && p.poll.home && p.authorRole === 'teacher' && !((m[p.id] || {})[student.id] || []).length)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}


/* ── 🏷️ FORO-ETIQUETAS-V1 (17-dic-2026, pedido de Ari) ─────────────────────────────────────────
 * @etiquetar a un compañero del grupo o al teacher en publicaciones y respuestas. La etiqueta va
 * escrita en el texto (@Ana, @Teacher; si dos se llaman igual: @Ana F.) y quien es etiquetado
 * recibe un aviso en su campanita. No necesita columnas nuevas. */
function _firstName(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
function forumMembers(groupId) {
  const D = window.JUCUM_DATA || {};
  const studs = (D.STUDENTS || []).filter(s => s.group === groupId && !s.closedAt)
    .sort((a, b) => String(a.fullName || '').localeCompare(String(b.fullName || '')));
  const cnt = {}; studs.forEach(s => { const f = _firstName(s.fullName).toLowerCase(); cnt[f] = (cnt[f] || 0) + 1; });
  const list = studs.map(s => {
    const w = String(s.fullName || '').trim().split(/\s+/);
    const handle = cnt[w[0].toLowerCase()] > 1 && w[1] ? w[0] + ' ' + w[1][0].toUpperCase() + '.' : w[0];
    return { id: s.id, name: s.fullName, handle, role: 'student' };
  });
  return [{ id: 'teacher', name: 'Teacher', handle: 'Teacher', role: 'teacher' }].concat(list);
}
function _escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function mentionRegex(groupId) {
  const hs = forumMembers(groupId).map(m => m.handle).filter(Boolean).sort((a, b) => b.length - a.length).map(_escRe);
  return hs.length ? new RegExp('@(' + hs.join('|') + ')(?![\\wÁÉÍÓÚáéíóúÑñ])', 'g') : null;
}
function mentionsIn(text, groupId) {
  const re = mentionRegex(groupId); if (!re || !text) return [];
  const byH = {}; forumMembers(groupId).forEach(m => { byH[m.handle] = m; });
  const out = []; let m;
  while ((m = re.exec(text))) { const mem = byH[m[1]]; if (mem && out.indexOf(mem) < 0) out.push(mem); }
  return out;
}
function _notifyMentions(groupId, text, authorId, authorName, title, skip) {
  const ids = [];
  try {
    if (!window.JUCUM_NOTIF) return ids;
    const who = authorId === 'teacher' ? 'El teacher' : (_firstName(authorName) || 'Un compañero');
    const snippet = String(text || '').slice(0, 90) + (String(text || '').length > 90 ? '…' : '');
    mentionsIn(text, groupId).forEach(m => {
      if (m.id === authorId || (skip || []).indexOf(m.id) >= 0) return;
      ids.push(m.id);
      window.JUCUM_NOTIF.pushNotif(m.id, {
        type: 'forum-mention',
        title: `🏷️ ${who} te etiquetó en el foro`,
        body: `En “${title || 'el foro'}”: ${snippet}`,
        link: m.id === 'teacher' ? 'forum|' + groupId : 'forum',
      });
    });
  } catch (e) { console.warn('JUCUM_FORUM etiquetas:', e.message); }
  return ids;
}

/* ── 😀 FORO-REACC-RESP-V1 (17-dic-2026): reacciones en cada RESPUESTA (1 por persona; otra la reemplaza).
 * Tabla forum_reply_reacts (script 42). Copia local: { replyId: [{u, e}] }. */
const RREACT_KEY = 'jucum_rreacts_v1';
function _rrLoad() { try { return JSON.parse(localStorage.getItem(RREACT_KEY) || '{}') || {}; } catch (e) { return {}; } }
function getReplyReactions(replyId) { return _rrLoad()[replyId] || []; }
function toggleReplyReaction(groupId, postId, replyId, userId, emoji) {
  const all = _rrLoad();
  let list = (all[replyId] || []).slice();
  const mine = list.find(r => r.u === userId);
  let added = false;
  if (mine && mine.e === emoji) list = list.filter(r => r.u !== userId);
  else if (mine) { list = list.map(r => r.u === userId ? { u: userId, e: emoji } : r); added = true; }
  else { list.push({ u: userId, e: emoji }); added = true; }
  if (list.length) all[replyId] = list; else delete all[replyId];
  try { localStorage.setItem(RREACT_KEY, JSON.stringify(all)); } catch (e) {}
  if (window.JUCUM_SYNC && window.JUCUM_SYNC.pushReplyReact) window.JUCUM_SYNC.pushReplyReact(replyId, userId, added ? emoji : null, groupId);
  if (added && window.JUCUM_NOTIF) {
    try {
      const p = (getGroupForum(groupId).posts || []).find(x => x.id === postId);
      const r = p && (p.replies || []).find(x => x.id === replyId);
      if (r && r.authorId && r.authorId !== userId && r.authorRole === 'student') {
        window.JUCUM_NOTIF.pushNotif(r.authorId, { type: 'forum-like', title: `${emoji} A ${_forumName(userId)} le gustó tu respuesta`, body: `En “${p.title}”: ${String(r.body || '').slice(0, 70)}`, link: 'forum' });
      }
    } catch (e) {}
  }
  return list;
}

/* ── 🎓 FORO-CIERRE-V1 (17-dic-2026): el foro de un grupo FINALIZADO puede seguir abierto.
 * Modo por grupo: 'open' (leen, publican, responden, reaccionan) · 'read' (solo leen) · 'off' (como antes).
 * Sin elegir = 'off'. Se guarda en app_settings 'forum_after_close' = { groupId: modo } + copia local. */
const AFTERC_KEY = 'jucum_forum_afterclose_v1';
function _acLoad() { try { return JSON.parse(localStorage.getItem(AFTERC_KEY) || '{}') || {}; } catch (e) { return {}; } }
function _acSave(m) { try { localStorage.setItem(AFTERC_KEY, JSON.stringify(m)); } catch (e) {} }
function forumMode(groupId) {
  const g = ((window.JUCUM_DATA || {}).GROUPS || []).find(x => x.id === groupId);
  if (!g || !g.finishedAt) return 'open';
  const m = _acLoad()[groupId];
  if (m === 'open' || m === 'read' || m === 'off') return m;
  return _acSiempre(g) ? 'open' : 'off';
}
/* FORO-HS-ABIERTO-V1 (24-dic-2026, pedido de Ari): el Pre-A1 (HS) Lunes, Miércoles y Viernes se comunica por el foro.
 * Si nadie eligió nada, está ABIERTO; «Cerrado» en Configurar se guarda como 'off' y manda. */
function _acSiempre(g) {
  const t = [g.rawName, g.name, g.schedule].join(' ');
  return /\(\s*HS\s*\)/i.test(t) && /\blun/i.test(t) && /\bmi[eé]/i.test(t) && /\bvie/i.test(t);
}
/* ¿Este alumno egresado puede entrar a su foro? Vale también con la página cerrada por mantenimiento (solo ve su pantalla de cierre). */
function forumLets(studentId) {
  const D = window.JUCUM_DATA || {}, GR = window.JUCUM_GRAD;
  const s = (D.STUDENTS || []).find(x => x.id === studentId);
  if (!s || !GR || !GR.isGraduated(s.id) || (GR.isClosed && GR.isClosed(s.id))) return false;
  return forumMode(s.group) !== 'off';
}
function closedForumGroups() {
  return ((window.JUCUM_DATA || {}).GROUPS || []).filter(g => g.finishedAt && forumMode(g.id) !== 'off');
}
/* 👩‍🏫 FORO-FINALIZADOS-TEACHER-V1 (18-dic-2026): el teacher SIEMPRE puede leer el foro de sus grupos finalizados,
 * aunque esté 🔒 cerrado para los alumnos (el modo solo decide qué hacen los egresados). Más reciente primero. */
function finishedForumGroups() {
  return ((window.JUCUM_DATA || {}).GROUPS || []).filter(g => g.finishedAt).sort((a, b) => String(b.finishedAt).localeCompare(String(a.finishedAt)));
}
/* app_settings.value puede venir como texto (script 19) o como jsonb: se acepta cualquiera de los dos */
function _acParse(v) {
  if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } }
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}
async function loadAfterClose() {
  const c = _annSB(); if (!c) return false;
  try {
    const r = await c.from('app_settings').select('value').eq('key', 'forum_after_close').maybeSingle();
    if (r.error) throw r.error;
    _acSave(_acParse(r.data && r.data.value)); return true;   // FORO-FINALIZADOS-TEACHER-V1: también si viene como texto
  } catch (e) { console.warn('JUCUM_FORUM cierre:', e.message); return false; }
}
async function setAfterClose(groupId, mode) {
  const m = _acLoad();
  m[groupId] = mode === 'open' || mode === 'read' ? mode : 'off';   // FORO-HS-ABIERTO-V1: «Cerrado» también se guarda
  _acSave(m);
  const c = _annSB(); if (!c) return true;
  try {
    const r = await c.from('app_settings').select('value').eq('key', 'forum_after_close').maybeSingle();   // mezcla con lo que haya en la nube
    const cloud = Object.assign({}, _acParse(r && r.data && r.data.value));
    cloud[groupId] = m[groupId];
    const w = await c.from('app_settings').upsert({ key: 'forum_after_close', value: cloud }, { onConflict: 'key' });
    if (w && w.error) throw w.error;
    _acSave(cloud); return true;
  } catch (e) { console.warn('JUCUM_FORUM cierre:', e.message); return false; }
}

window.JUCUM_FORUM = {
  getGroupForum, createPost, addReply, togglePin, deletePost, deleteReply,
  isMuted, setMute, getMutes, toggleLike, postLikes, getReactions, toggleReaction,
  markForumSeen, forumUnreadCount, findPostById,
  MUTE_REASONS, getMuteInfo, containsBadLanguage, registerBadAttempt, getFlags, deleteStudentFlags,
  MAX_TITLE: FORUM_MAX_TITLE, MAX_BODY: FORUM_MAX_BODY,   // FORO-LIMITE-V1
  isAnnActive, annReads, loadAnnReads, markAnnRead, endAnn, studentAnns, annDay: _annDay,   // FORO-AVISOS-V1
  isPoll, pollOpen, getVotes, loadVotes, vote, endPoll, studentPolls,   // FORO-ENCUESTAS-V1
  forumMembers, mentionRegex, mentionsIn,   // FORO-ETIQUETAS-V1
  getReplyReactions, toggleReplyReaction,   // FORO-REACC-RESP-V1
  forumMode, forumLets, closedForumGroups, loadAfterClose, setAfterClose,   // FORO-CIERRE-V1
  finishedForumGroups,   // FORO-FINALIZADOS-TEACHER-V1
};
