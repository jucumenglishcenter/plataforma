/* 📊 EXAM-REPORTE-V1 (16-dic-2026 · aprobado por la usuaria en «Espejo · Reporte después del examen»)
 * Reporte de «en qué fallan más» después de un examen de módulo. Se arma SOLO con lo que ya se guarda:
 *   · diagnostic_attempts.sections (h/t por parte L R X V G W, _bv = firma del banco, _v = versión niños/adultos)
 *   · diagnostic_attempts.answers  [{ i, p, ok }]  (i = posición en BANK[_v] del examen; el orden del banco es fijo)
 *   · el banco de preguntas del examen (const BANK=… en la página del examen en GitHub Pages; se baja una vez y se guarda)
 * Vale el PRIMER intento de cada parte (como la nota). Las recuperaciones no cambian el reporte.
 *
 *   · Teacher: 🎓 Exámenes → grupo → examen → paso 4 «📊 Reporte» (ExamReport).
 *   · Ficha del alumno (teacher): «📊 Su último examen» (ErFichaLine).
 *   · Alumno: tarjeta del planeta del examen rendido → «📊 Lo que más te costó» (ErStudentBlock, dark).
 *   · Campanita del teacher: «📊 El reporte del examen está listo» cuando pasa el día del examen (erCheckReady).
 *   · «📌 Dejar como refuerzo»: una tarea por práctica (Material JUCUM) para los que no aprobaron, con fecha.
 *
 * TEMAS (ER_TEMAS): cada pregunta de Gramática/Writing de los exámenes A1/A2 va etiquetada con el tema del catálogo de su
 * módulo («T#»). El nombre sale del catálogo (grupo «T# · …»); si no está, del respaldo ER_TEMA_NOMBRES.
 * Un examen nuevo o rehecho (BANKV nuevo) necesita su línea aquí para salir en «Por tema»; sin ella el resto igual funciona.
 * ⚠ 🌳 Mi bosque: el refuerzo enlaza las prácticas del tema (Fill in / Transform); no cambia riego ni florecer. */
(function erCss() {
  if (document.getElementById('er-css')) return;
  const el = document.createElement('style'); el.id = 'er-css';
  el.textContent = [
    '.er{display:flex;flex-direction:column;gap:14px}',
    '.er-card{background:#fff;border:1.5px solid #EFE7D2;border-radius:16px;padding:15px}',
    '.er-h{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:0 0 10px}.er-h b{font-family:"Fredoka",sans-serif;font-weight:600;font-size:17px}.er-h small{font-size:12px;font-weight:800;color:#8a7f6a}',
    '.er-kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:9px}',
    '.er-kp div{background:#F7F5F0;border-radius:13px;padding:9px 11px;display:flex;flex-direction:column}.er-kp b{font-family:"Fredoka",sans-serif;font-weight:600;font-size:24px;line-height:1.1}.er-kp small{font-size:11.5px;font-weight:800;color:#6B6B6B}',
    '.er-find{margin-top:10px;background:#FDECEA;border:1px solid #F5C2BD;border-radius:13px;padding:10px 12px;font-size:13.5px;font-weight:800;color:#8E1B1B;line-height:1.45}',
    '.er-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}',
    '.er-rw{display:grid;grid-template-columns:minmax(0,170px) minmax(0,1fr) 44px;gap:10px;align-items:center;font-size:13px;font-weight:800;margin-bottom:9px}',
    '.er-rw small{display:block;font-size:11px;font-weight:700;color:#888}',
    '.er-tr{position:relative;height:13px;border-radius:7px;background:#EEE9E0}.er-tr span{position:absolute;left:0;top:0;bottom:0;border-radius:7px}.er-tr i{position:absolute;top:-3px;bottom:-3px;width:2px;background:#1F3A8A}',
    '.er-rw em{font-style:normal;text-align:right;font-family:"Fredoka",sans-serif;font-size:15px}',
    '.er-q{border:1px solid #EFE7D2;border-radius:13px;background:#FFFCF6;margin-bottom:8px}',
    '.er-qh{display:grid;grid-template-columns:34px minmax(0,1fr) 112px;gap:10px;align-items:center;width:100%;border:0;background:none;text-align:left;padding:9px 11px;min-height:52px;cursor:pointer;font-family:inherit}',
    '.er-qh .n{width:30px;height:28px;border-radius:9px;background:#FDECEA;color:#B71C1C;font-weight:900;font-size:12px;display:flex;align-items:center;justify-content:center}',
    '.er-qh .p{font-size:13px;font-weight:800;line-height:1.35;color:#2A2A2A}.er-qh .p small{display:block;font-size:11px;font-weight:800;color:#8a7f6a;margin-top:2px}',
    '.er-qh .f{display:flex;flex-direction:column;gap:3px;font-size:11.5px;font-weight:900;color:#B71C1C;text-align:right}',
    '.er-qh .f .er-tr{height:7px}.er-qh .f .er-tr span{left:auto;right:0;background:#E53935}',
    '.er-qb{padding:2px 13px 13px 55px;display:flex;flex-direction:column;gap:7px}',
    '.er-op{display:grid;grid-template-columns:minmax(0,1fr) 100px 28px;gap:8px;align-items:center;font-size:12.5px;font-weight:800}.er-op b{text-align:right}',
    '.er-why{background:#E8EEFB;border-radius:11px;padding:8px 10px;font-size:12.5px;font-weight:700;color:#1F3A8A}',
    '.er-hm{overflow-x:auto}.er-hm table{border-collapse:separate;border-spacing:4px;width:100%;font-size:12.5px;font-weight:800}',
    '.er-hm th{font-size:11px;color:#8a7f6a;font-weight:900;text-align:center}.er-hm th:first-child{text-align:left}',
    '.er-hm td{text-align:center;border-radius:8px;padding:6px 4px;min-width:42px}.er-hm td.nm{text-align:left;padding:2px 4px;white-space:nowrap}',
    '.er-hm td.nm button{border:0;background:none;font:inherit;padding:4px 2px;cursor:pointer;color:inherit;text-align:left;min-height:30px}',
    '.er-c0{background:#FDECEA;color:#B71C1C}.er-c1{background:#FFF3D6;color:#8A5100}.er-c2{background:#E8F5E9;color:#1B5E20}',
    '.er-td{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:10px;align-items:center;background:#F7F5F0;border-radius:13px;padding:10px 12px;margin-bottom:8px}',
    '.er-td .i{font-size:21px;text-align:center}.er-td .x{font-size:13px;font-weight:800;line-height:1.4}.er-td .x small{display:block;font-size:11.5px;color:#6B6B6B;font-weight:700}',
    '.er-btn{border:0;border-radius:11px;padding:9px 12px;min-height:40px;background:#1F3A8A;color:#fff;font-weight:900;font-size:12.5px;white-space:nowrap;cursor:pointer;font-family:inherit}',
    '.er-btn.s{background:#fff;color:#1F3A8A;border:1.5px solid #1F3A8A}.er-btn:disabled{opacity:.6;cursor:default}',
    '.er-ref{background:#fff;border:1.5px solid #D9E2F6;border-radius:13px;padding:11px 12px;display:flex;flex-direction:column;gap:7px;margin:-2px 0 10px}',
    '.er-ref label{display:flex;gap:8px;align-items:center;font-size:13px;font-weight:700}',
    '.er-ok{background:#E8F5E9;border:1px solid #A5D6A7;border-radius:10px;padding:7px 10px;font-size:12.5px;font-weight:800;color:#1B5E20}',
    '.er-trend{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}',
    '.er-tc{background:#F7F5F0;border-radius:12px;padding:9px;display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:900}',
    '.er-tc .bs{display:flex;align-items:flex-end;gap:5px;height:66px}.er-tc .bs div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:2px}',
    '.er-tc .bs span{width:100%;border-radius:5px 5px 2px 2px}.er-tc .bs small{font-size:10px;color:#888}',
    '.er-st{background:#F3F6FD;border:1px solid #D9E2F6;border-radius:13px;padding:11px 12px;display:flex;flex-direction:column;gap:8px}',
    '.er-st .h{font-family:"Fredoka",sans-serif;font-weight:600;font-size:16px}',
    '.er-fq{background:#fff;border:1px solid #E6EAF4;border-radius:11px;padding:8px 10px;display:flex;flex-direction:column;gap:3px;font-size:12.5px;font-weight:700}',
    '.er-fq .p{font-weight:800}.er-fq .a{color:#C62828}.er-fq .c{color:#2E7D32}.er-fq .w{color:#555}',
    '.er-dark .er-fq{background:rgba(255,255,255,.06);border:0;color:#E8ECF8}.er-dark .er-fq .a{color:#FF8A80}.er-dark .er-fq .c{color:#8BE34A}.er-dark .er-fq .w{color:#C3CBE6}',
    '.er-dark .er-tr{background:rgba(255,255,255,.12)}',
    /* ER-VENTANAS-V1: filas cortas + ventana emergente */
    '.er-qh:hover,.er-fr:hover{background:#FFF6E3}.er-qh .go,.er-fr .go{font-size:18px;font-weight:900;color:#B9AE96}',
    '.er-qh{grid-template-columns:34px minmax(0,1fr) 112px 14px}',
    '.er-qh .p .t,.er-fr .p .t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.er-modal{max-width:640px;max-height:88vh}.er-modal .modal-title{padding-right:40px;font-size:17px;line-height:1.3}',
    '.er-msub{font-size:12px;font-weight:800;color:#8a7f6a;margin-top:4px;line-height:1.4}',
    '.er-mfoot{display:flex;align-items:center;gap:8px;padding:10px 16px;border-top:1.5px solid var(--border,#EFE7D2);background:#FFFCF6}',
    '.er-mfoot .c{flex:1;text-align:center;font-size:12px;font-weight:900;color:#8a7f6a}',
    '.er-mq{background:#FFFCF6;border:1px solid #EFE7D2;border-radius:12px;padding:10px 12px;font-size:14px;font-weight:800;line-height:1.45;color:#2A2A2A;white-space:pre-line}',
    '.er-ans{border-radius:11px;padding:8px 11px;font-size:13px;font-weight:700;line-height:1.45}.er-ans b{font-weight:900}',
    '.er-ans.a{background:#FDECEA;color:#9B1C1C}.er-ans.c{background:#E8F5E9;color:#1B5E20}',
    '.er-lb{font-size:11.5px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;color:#8a7f6a;margin-top:2px}',
    '.er-who{display:flex;flex-wrap:wrap;gap:6px}.er-who button{border:1.5px solid #D9E2F6;background:#fff;color:#1F3A8A;border-radius:20px;padding:5px 11px;min-height:32px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer}.er-who button:hover{background:#F3F6FD}',
    '.er-fr{display:grid;grid-template-columns:38px minmax(0,1fr) 14px;gap:10px;align-items:center;width:100%;border:1px solid #EFE7D2;border-radius:12px;background:#FFFCF6;text-align:left;padding:8px 10px;min-height:48px;cursor:pointer;font-family:inherit;margin-bottom:6px}',
    '.er-fr .n{height:26px;border-radius:8px;background:#FDECEA;color:#B71C1C;font-weight:900;font-size:11.5px;display:flex;align-items:center;justify-content:center}',
    '.er-fr .p{font-size:12.5px;font-weight:800;line-height:1.35;color:#2A2A2A}.er-fr .p small{display:block;font-size:11px;font-weight:800;color:#8a7f6a;margin-top:2px}',
    '.er-fg{font-size:12.5px;font-weight:900;color:#1F3A8A;margin:8px 0 6px;display:flex;gap:6px;align-items:baseline}.er-fg small{font-size:11px;color:#8a7f6a;font-weight:800}',
    '.er-hm td.nm button{text-decoration:underline;text-decoration-color:#C9BFA6;text-underline-offset:3px}',
    '@media (max-width:560px){.er-qh{grid-template-columns:30px minmax(0,1fr)}.er-qh .f{grid-column:2;text-align:left}.er-qb{padding-left:13px}.er-rw{grid-template-columns:minmax(0,1fr) 90px 40px}.er-td{grid-template-columns:28px minmax(0,1fr)}.er-td .er-btn{grid-column:2;justify-self:start}}',
    '@media (max-width:560px){.er-qh{grid-template-columns:30px minmax(0,1fr) 12px}.er-qh .f{grid-column:2;grid-row:2;text-align:left}.er-qh .go{grid-column:3;grid-row:1}.er-mfoot .er-btn{padding:8px 9px;font-size:12px}}',
  ].join('');
  document.head.appendChild(el);
})();

const ER_PARTS = [['L', '🎧 Listening'], ['R', '📖 Lectura'], ['X', '🧩 ¿Qué regla uso?'], ['V', '🔤 Vocabulario'], ['G', '📝 Gramática'], ['W', '✍️ Writing']];
const ER_PL = Object.fromEntries(ER_PARTS);
const ER_TIPOS = { single: '🔘 Opción única', vf: '✅ Verdadero · falso · no lo dice', multi: '☑️ Marca todas las correctas', write: '✍️ Escribir', tap: '🔍 Toca la palabra con error',
  order: '🧩 Armar con fichas', cloze: '🧱 Completar con fichas', boxes: '🗂️ Clasificar', match: '🔗 Unir parejas', insert: '➕ ¿Dónde va la palabra?', hotspot: '🗺️ Tocar en el mapa',
  seq: '🔢 Ordenar lo que pasa', hs: '🔎 Hide and Seek', caza: '🧭 Caza en el párrafo' };

/* Pregunta (posición en el banco) → tema(s) del catálogo del módulo. Formato: 'i:T#,T#|i:T#'. */
const ER_TEMAS = {
  'a1-m1-v1-100p': '57:T3,T1,T4,T5|58:T2|59:T6|60:T5|61:T2|62:T3|63:T5|64:T5|65:T4|66:T1|67:T6|68:T5|69:T6|70:T3|71:T5|72:T6|74:T1,T3,T5,T6,T2,T4|75:T1|76:T5|77:T3',
  'a1-m2-v3-100p': '57:T7,T6,T8|58:T1|59:T5|60:T8|61:T2|62:T6|63:T4|64:T3|65:T5|66:T7|67:T1|68:T4|69:T7|70:T1,T3|71:T5|72:T3|74:T2,T3,T5,T1,T7|75:T6|76:T5|77:T7',
  'a1-m3-v1-100p': '57:T1,T2,T4|58:T4|59:T5|60:T2|61:T5|62:T1|63:T6|64:T6|65:T5|66:T3|67:T4|68:T5|69:T4|70:T2|71:T6|72:T5|74:T3,T1,T2,T5,T6|75:T3|76:T4|77:T6',
  'a2-m1-v1-100p': '53:T1,T2,T3,T4,T5|54:T4|55:T8|56:T7|57:T2|58:T4|59:T5|60:T4|61:T8|62:T5|63:T3|64:T7|65:T2|66:T2|67:T4|69:T4,T2,T5,T7,T8|70:T4|71:T5|72:T5|73:T8|74:T7|75:T3|76:T3|77:T2|78:T3',
  'a2-m2-v1-100p': '53:T3,T13,T11,T5,T12|54:T6|55:T5|56:T4|57:T13|58:T11|60:T12|61:T3|62:T3|63:T13|64:T6|65:T5|66:T12|67:T13|69:T10,T4,T13,T3,T1,T5|70:T12|71:T12|72:T3|73:T13|74:T4|75:T5|76:T6|77:T9|78:T2',
  'a2-m3-v1-100p': '53:T5,T7,T11,T9|54:T1|56:T10|57:T11|58:T1|59:T7|60:T2|61:T9|62:T7|63:T8|64:T4|65:T3|66:T8|67:T5|69:T7,T5,T3,T8,T10,T1|70:T2|71:T5|72:T7|73:T6|74:T9|75:T1|76:T3|77:T11|78:T10',
};
/* Respaldo de nombres (los mismos grupos «T# · …» de los catalogo.json de cada módulo, dic-2026) */
const ER_TEMA_NOMBRES = {
  'a1-m1': ['Imperatives', 'Articles', 'There is/are + To be', 'Wh-questions in the past', 'Past Continuous + Past Simple vs Continuous', 'Modals + Will / Probably / Might'],
  'a1-m2': ['Adverbs of Frequency', 'Prepositions of Time (at/in/on)', 'Present Continuous', 'Present Perfect (ever/never)', 'Present Perfect (just/already/yet)', 'Present Simple Negative (3rd)', 'Present Simple Questions', 'Word Order with Adverbials'],
  'a1-m3': ['Countable vs Uncountable + How much / How many', 'Some / Any', 'Future: going to + will', 'Have to + Should', 'Present Perfect (since / for) + Been vs Gone', 'First Conditional + Zero Conditional'],
  'a2-m1': ['Countable & How much-many', 'A few-A little & Too many-Too much', 'Modals Deduction & Obligation', 'Present Perfect & Past Simple', 'Indirect Questions', 'Punctuation', 'Tag Questions', 'Used to', 'Quantifiers'],
  'a2-m2': ['A few / A little', 'Partitives', 'Comparatives', 'Adverbs of Manner', 'Enough / Too', 'Intensifiers & Mitigators', 'Zero Article', 'Linkers', 'Past Simple', 'Past Continuous', 'Past Simple vs Continuous', 'Time Linkers (When / While)', 'Relative Clauses'],
  'a2-m3': ['Adverbs of Manner', 'Present Simple vs Present Continuous', 'Verb Patterns: like + -ing / want to', 'Adverbs of Degree', 'Comparatives + not as…as', 'Intensifiers with Comparatives', 'Relative Clauses (defining)', 'Sequencers & Linkers', 'Superlatives with in / of', 'Phrasal Verbs', 'to-infinitive vs -ing'],
};
const _erTemaCache = {};
function erTemasOf(bv) {
  if (bv && _erTemaCache[bv]) return _erTemaCache[bv];
  if (!bv || !ER_TEMAS[bv]) return null;
  const m = {};
  ER_TEMAS[bv].split('|').forEach(x => { const [i, ts] = x.split(':'); m[+i] = ts.split(','); });
  return (_erTemaCache[bv] = m);
}
function erTemaName(bv, t, mod) {
  const grp = mod && (mod.activities || []).map(a => String(a.group || '')).find(g => new RegExp('^' + t + '\\b').test(g));
  if (grp) return grp.replace(/^T\d+\s*·\s*/, '');
  const k = String(bv || '').split('-v')[0];
  const l = ER_TEMA_NOMBRES[k]; const n = parseInt(String(t).slice(1), 10);
  return (l && l[n - 1]) || t;
}

/* ── Helpers del motor del examen (mismo criterio que ansText / corrText de la página del examen) ── */
const erTxt = (v) => String((v && typeof v === 'object' && !Array.isArray(v)) ? (v.es || v.en || '') : (v == null ? '' : v));
const erStrip = (h) => erTxt(h).replace(/<br\s*\/?>/gi, ' · ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
function erNorm(s) { return String(s || '').toLowerCase().replace(/[’‘´`]/g, "'").replace(/[.?!¿¡,]+\s*$/, '').replace(/\s+/g, ' ').trim(); }
function erIns(q, k) { const w = (q.words || []).slice(); w.splice(k, 0, q.ins); return w.join(' ') + (q.end || ''); }
function erHot(q, z) { if (Array.isArray(q.map)) return 'Lugar ' + z; const f = ((q.map || {}).zones || []).find(x => x.id === z); return f ? f.label : String(z); }
function erAns(q, p) {
  if (!q || p == null) return null;
  try {
    if (q.lab) return q.lab['ABCD'.indexOf(p)] || String(p);   /* EXAMEN-V4: opciones con dibujo */
    if (q.type === 'hs') return (q.finds || []).map((f, k) => (k + 1) + ') ' + (((p || {})[k]) || '—')).join(' · ');
    if (q.type === 'insert') return erIns(q, p);
    if (q.type === 'hotspot') return erHot(q, p);
    if (q.type === 'caza') return 'Caza en el párrafo';
    if (q.type === 'tap') return p === -1 ? 'No tiene error' : (q.words || [])[p];
    if (q.type === 'boxes') return (q.boxes || []).map(b => b.lab + ': ' + ((p || {})[b.id] || []).join(' / ')).join(' · ');
    if (q.type === 'cloze') return Object.keys(q.key || {}).map((g, x) => (x + 1) + ') ' + ((p || {})[g] || '—')).join(' · ');
    if (q.type === 'match') return (q.left || []).map((tx, li) => (li + 1) + ') ' + ((q.right || [])[(p || {})[li]] || '—')).join(' · ');
    if (q.type === 'seq') return (Array.isArray(p) ? p : []).map(x => (q.items || [])[x]).join(' → ');
    if (q.type === 'order') return Array.isArray(p) ? p.join(' ') : String(p);
    if (Array.isArray(p)) return p.length ? p.join(', ') : null;
    return String(p).trim() || null;
  } catch (e) { return null; }
}
function erCorr(q) {
  if (!q) return '';
  try {
    if (q.lab) return q.lab[0];
    if (q.type === 'hs') return (q.finds || []).map((f, k) => (k + 1) + ') oración ' + f.ans).join(' · ');
    if (q.type === 'insert') return erIns(q, q.slot);
    if (q.type === 'hotspot') return erHot(q, q.zone);
    if (q.type === 'caza') return 'todas las parejas y los errores';
    if (q.type === 'single') return erTxt(q.correct);
    if (q.type === 'multi') return (q.correct || []).join(', ');
    if (q.type === 'write') return q.show || (q.acc || [])[0] || '';
    if (q.type === 'tap') return q.err === -1 ? 'No tiene error' : '«' + (q.words || [])[q.err] + '» → ' + (q.fix || '');
    if (q.type === 'boxes') return (q.boxes || []).map(b => b.lab + ': ' + ((q.key || {})[b.id] || []).join(' / ')).join(' · ');
    if (q.type === 'cloze') return Object.keys(q.key || {}).map((g, x) => (x + 1) + ') ' + q.key[g]).join(' · ');
    if (q.type === 'match') return (q.left || []).map((tx, li) => tx + ' → ' + (q.right || [])[li]).join(' · ');
    if (q.type === 'seq') return (q.items || []).map((tx, x) => (x + 1) + ') ' + tx).join(' · ');
    if (q.type === 'order') return (q.chips || []).join(' ');
  } catch (e) {}
  return '';
}
function erTipo(q) {
  if (q.type === 'single' && (q.opts || []).some(o => /^(true|false|it doesn'?t say)$/i.test(String(o)))) return 'vf';
  return q.type;
}
function erPrompt(q) {
  let t = erStrip(q.prompt);
  const extra = typeof q.text === 'string' ? q.text : (q.type === 'write' && q.text ? erStrip(q.text) : '');
  if (extra && t.indexOf(extra.slice(0, 20)) < 0) t += ' — ' + erStrip(extra);
  if (q.type === 'tap' && q.words) t += ' — ' + q.words.join(' ');
  if (q.type === 'insert' && q.words) t += ' — ' + q.words.join(' ');
  return t.length > 190 ? t.slice(0, 187) + '…' : t;
}
const erCol = v => v < 60 ? '#E53935' : v < 75 ? '#F9A825' : '#2EA84B';
const erCls = v => v < 60 ? 'er-c0' : v < 75 ? 'er-c1' : 'er-c2';
const erPct = (h, t) => t ? Math.round(h / t * 100) : null;

/* ── Banco del examen: se baja de GitHub Pages UNA vez por versión (memoria + localStorage) ── */
const _erBanks = {};
function erExtractBank(txt) {
  const bvm = /BANKV\s*=\s*['"]([^'"]+)['"]/.exec(txt);
  const at = txt.indexOf('const BANK=');
  if (at < 0) return null;
  let i = txt.indexOf('{', at), depth = 0, inStr = false, q = '', esc = false, end = -1;
  for (let k = i; k < txt.length; k++) {
    const c = txt[k];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === q) inStr = false; continue; }
    if (c === '"' || c === "'") { inStr = true; q = c; continue; }
    if (c === '{') depth++; else if (c === '}') { depth--; if (depth === 0) { end = k; break; } }
  }
  if (end < 0) return null;
  try { return { bv: bvm ? bvm[1] : '', bank: JSON.parse(txt.slice(i, end + 1)) }; } catch (e) { return null; }
}
async function erLoadBank(url) {
  if (!url) return null;
  const base = String(url).split('?')[0].split('#')[0];
  if (_erBanks[base]) return _erBanks[base];
  _erBanks[base] = (async () => {
    try {
      const res = await Promise.race([fetch(base + (base.endsWith('/') || /\.html?$/.test(base) ? '' : '/') + '?er=' + Date.now(), { cache: 'no-store' }), new Promise((_, rej) => setTimeout(() => rej(new Error('tiempo')), 15000))]);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const b = erExtractBank(await res.text());
      if (!b) throw new Error('sin banco');
      /* EXAMEN-V4: cada pregunta trae su tema (tm: 'T3' o ['T1','T4']); ya no hace falta la lista ER_TEMAS. Solo A1 y A2 (una versión). */
      if (b.bv && !ER_TEMAS[b.bv] && b.bank.adults && !b.bank.kids) { const m = {}; b.bank.adults.forEach((q, i) => { const t = [].concat(q.tm || []).filter(x => /^T\d+$/.test(x)); if (t.length) m[i] = t; }); if (Object.keys(m).length) _erTemaCache[b.bv] = m; }
      return b;
    } catch (e) { delete _erBanks[base]; return null; }
  })();
  return _erBanks[base];
}
async function erBanksFor(exam) {
  const parts = ((exam && exam.parts) || []).filter(p => p && p.url);
  const out = {};
  const list = await Promise.all(parts.map(p => erLoadBank(p.url)));
  list.forEach(b => { if (b && b.bv) out[b.bv] = b; });
  return out;
}
function erQsFor(banks, att) {
  const sec = (att && att.sections) || {};
  const b = (sec._bv && banks[sec._bv]) || Object.values(banks)[0];
  if (!b) return { qs: [], bv: sec._bv || '' };
  const v = sec._v && b.bank[sec._v] ? sec._v : (b.bank.adults ? 'adults' : Object.keys(b.bank)[0]);
  return { qs: b.bank[v] || [], bv: b.bv };
}

/* ── Intentos (nube) ── */
async function erFetchAttempts(ids) {
  const SBW = window.JUCUM_SB; const sb = SBW && SBW.getClient ? SBW.getClient() : null;
  if (!sb || !ids.length) return [];
  const res = await Promise.race([
    sb.from('diagnostic_attempts').select('*').in('user_id', ids).order('created_at', { ascending: true }).limit(3000),
    new Promise(r => setTimeout(() => r({ data: null, error: { message: 'tiempo' } }), 15000)),
  ]);
  if (!res || res.error || !Array.isArray(res.data)) throw new Error((res && res.error && res.error.message) || 'sin datos');
  return res.data;
}
function erSlugs(exam) { return ((exam && exam.parts) || []).map(p => (((p.url || '').match(/\/(m\d+)\/examen/) || [])[1])).filter(Boolean); }
function erBelongs(r, exam) { return r.module_id === 'exam-' + exam.id || erSlugs(exam).some(sl => r.activity_id === 'examen-' + sl); }
/* Primer intento de cada parte, desde que el examen vale para el alumno */
function erFirsts(rows, exam, s) {
  const F = window.JUCUM_EXAMFLOW;
  const desde = F && F.desdePara ? F.desdePara(exam, s.group, s.id) : null;
  const mine = rows.filter(r => r.user_id === s.id && erBelongs(r, exam) && (!F || !F.despuesDe || F.despuesDe(r.created_at, desde)));
  const by = {};
  mine.forEach(r => { const k = r.activity_id || 'x'; if (!by[k]) by[k] = r; });
  return Object.values(by);
}

/* ── El cálculo del reporte del grupo ── */
function erCompute({ exam, mod, members, rows, banks, min }) {
  const res = { students: [], secs: {}, q: {}, temas: {}, tipos: {}, n: 0, sum: 0, pass: 0, durN: 0, dur: 0, hasAns: false };
  members.forEach(s => {
    const firsts = erFirsts(rows, exam, s);
    if (!firsts.length) { res.students.push({ s, none: true }); return; }
    res.n++;
    const sc = Math.round(firsts.reduce((a, r) => a + (r.score || 0), 0) / firsts.length);
    res.sum += sc; if (sc >= min) res.pass++;
    const ss = {};
    firsts.forEach(r => {
      if (r.duration_sec) { res.dur += r.duration_sec; res.durN++; }
      const sec = r.sections || {};
      ER_PARTS.forEach(([k]) => { const x = sec[k]; if (x && x.t) { (ss[k] = ss[k] || { h: 0, t: 0 }); ss[k].h += x.h || 0; ss[k].t += x.t; (res.secs[k] = res.secs[k] || { h: 0, t: 0 }); res.secs[k].h += x.h || 0; res.secs[k].t += x.t; } });
      const { qs, bv } = erQsFor(banks, r);
      const tm = erTemasOf(bv);
      (Array.isArray(r.answers) ? r.answers : []).forEach(a => {
        const q = qs[a.i]; if (!q) return;
        res.hasAns = true;
        const key = bv + '#' + a.i;
        const st = res.q[key] = res.q[key] || { key, i: a.i, q, bv, n: 0, fail: 0, picks: {}, who: [] };
        st.n++;
        const tx = erAns(q, a.p) || '(sin responder)';
        const kx = q.type === 'write' ? erNorm(tx) || '(sin responder)' : tx;
        st.picks[kx] = st.picks[kx] || { t: tx, c: 0, ok: !!a.ok }; st.picks[kx].c++;
        if (!a.ok) { st.fail++; st.who.push(s); }
        const tp = erTipo(q); (res.tipos[tp] = res.tipos[tp] || { ok: 0, n: 0, qs: {} }); res.tipos[tp].n++; if (a.ok) res.tipos[tp].ok++; res.tipos[tp].qs[key] = 1;
        ((tm && tm[a.i]) || []).forEach(t => { const tt = res.temas[t] = res.temas[t] || { t, bv, ok: 0, n: 0, qs: {} }; tt.n++; if (a.ok) tt.ok++; tt.qs[key] = 1; });
      });
    });
    res.students.push({ s, sc, ss, firsts });
  });
  res.avg = res.n ? Math.round(res.sum / res.n) : 0;
  res.mins = res.durN ? Math.round(res.dur / res.durN / 60) : null;
  res.secList = ER_PARTS.filter(([k]) => res.secs[k]).map(([k, l]) => ({ k, l, v: erPct(res.secs[k].h, res.secs[k].t), nq: null })).sort((a, b) => a.v - b.v);
  res.temaList = Object.values(res.temas).filter(t => t.n).map(t => ({ t: t.t, name: erTemaName(t.bv, t.t, mod), v: Math.round(t.ok / t.n * 100), nq: Object.keys(t.qs).length })).sort((a, b) => a.v - b.v);
  res.tipoList = Object.keys(res.tipos).map(k => ({ k, l: ER_TIPOS[k] || k, v: Math.round(res.tipos[k].ok / res.tipos[k].n * 100), nq: Object.keys(res.tipos[k].qs).length })).sort((a, b) => a.v - b.v).slice(0, 8);
  res.qList = Object.values(res.q).filter(x => x.fail > 0 && x.q.type !== 'caza').sort((a, b) => b.fail / b.n - a.fail / a.n || b.fail - a.fail).slice(0, 10);
  return res;
}

function ErBars({ list, thr }) {
  return <div>{list.map(x => <div key={x.k || x.t} className="er-rw"><span>{x.l || x.name}{x.nq ? <small>{x.nq} pregunta{x.nq === 1 ? '' : 's'}</small> : null}</span><div className="er-tr"><span style={{width:x.v + '%', background:erCol(x.v)}}></span>{thr ? <i style={{left:thr + '%'}}></i> : null}</div><em style={{color:erCol(x.v)}}>{x.v}%</em></div>)}</div>;
}

/* Detalle de UN alumno (sus partes y sus preguntas falladas) — lo usan el reporte, la ficha y el planeta */
function erStudentModel(firsts, banks, mod) {
  const ss = {}, fails = [];
  (firsts || []).forEach(r => {
    const sec = r.sections || {};
    ER_PARTS.forEach(([k]) => { const x = sec[k]; if (x && x.t) { (ss[k] = ss[k] || { h: 0, t: 0 }); ss[k].h += x.h || 0; ss[k].t += x.t; } });
    const { qs, bv } = erQsFor(banks, r); const tm = erTemasOf(bv);
    (Array.isArray(r.answers) ? r.answers : []).forEach(a => {
      const q = qs[a.i]; if (!q || a.ok || q.type === 'caza') return;
      fails.push({ i: a.i, q, part: q.part, mine: erAns(q, a.p) || '(sin responder)', ok: erCorr(q), why: erStrip(q.why), tema: ((tm && tm[a.i]) || []).map(t => erTemaName(bv, t, mod)) });
    });
  });
  const secs = ER_PARTS.filter(([k]) => ss[k]).map(([k, l]) => ({ k, l, v: erPct(ss[k].h, ss[k].t) })).sort((a, b) => a.v - b.v);
  const order = {}; secs.forEach((x, i) => { order[x.k] = i; });
  fails.sort((a, b) => (order[a.part] ?? 9) - (order[b.part] ?? 9));
  return { secs, fails };
}
function ErStudentDetail({ model, dark, max }) {
  const { secs, fails } = model;
  const show = fails.slice(0, max || 6);
  return (
    <div className={dark ? 'er-dark' : ''} style={{display:'flex', flexDirection:'column', gap:8}}>
      {secs.map(x => <div key={x.k} className="er-rw" style={{marginBottom:2, color: dark ? '#E8ECF8' : undefined}}><span>{x.l}</span><div className="er-tr"><span style={{width:x.v + '%', background:erCol(x.v)}}></span></div><em style={{color: dark ? (x.v < 60 ? '#FF8A80' : x.v < 75 ? '#FFD54F' : '#8BE34A') : erCol(x.v)}}>{x.v}%</em></div>)}
      {show.length > 0 && <b style={{fontSize:13, fontWeight:900, marginTop:4, color: dark ? '#8EE6F2' : '#1F3A8A'}}>🔁 {dark ? 'Tus preguntas para repasar' : 'Preguntas que falló'}{fails.length > show.length ? ' (' + show.length + ' de ' + fails.length + ')' : ''}</b>}
      {show.map((f, i) => <div key={i} className="er-fq">
        <span className="p">{erPrompt(f.q)}</span>
        <span className="a">{dark ? 'Tú' : 'Respondió'}: <b>{f.mine}</b></span>
        <span className="c">Correcta: <b>{f.ok}</b></span>
        {f.why && <span className="w">💡 {f.why}</span>}
        {f.tema.length > 0 && <span className="w">📚 Tema: {f.tema.join(' · ')}</span>}
      </div>)}
    </div>);
}

/* ── 📌 Refuerzo: prácticas del módulo para lo que más fallaron ── */
function erRefOptions(mod, rep) {
  const acts = (mod && mod.activities) || [], out = [];
  const pick = (a, why, on) => { if (a && a.url && !out.some(o => o.a.id === a.id)) out.push({ a, why, on }); };
  rep.temaList.filter(t => t.v < 75).slice(0, 2).forEach(t => {
    const grp = acts.filter(a => new RegExp('^' + t.t + '\\b').test(String(a.group || '')));
    pick(grp.find(a => a.type === 'summary'), t.name, false);
    pick(grp.find(a => /fill/i.test(a.id + ' ' + a.name)), t.name, true);
    pick(grp.find(a => /(^|-)tr$|transform/i.test(a.id + ' ' + a.name)), t.name, true);
  });
  const TY = { L: 'listening', R: 'reading', V: 'quizlet' };
  rep.secList.filter(x => TY[x.k] && x.v < 75).slice(0, 1).forEach(x => pick(acts.find(a => a.type === TY[x.k]), x.l, true));
  return out;
}
function ErRefuerzo({ group, exam, mod, rep, label }) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(() => { try { return JSON.parse(localStorage.getItem('jucum_er_ref_' + group.id + '_' + exam.id) || 'null'); } catch (e) { return null; } });
  const opts = React.useMemo(() => erRefOptions(mod, rep), [mod && mod.id, rep]);
  const fails = rep.students.filter(x => !x.none && x.sc < rep.min).map(x => x.s);
  const [who, setWho] = React.useState('fail');
  const [sel, setSel] = React.useState(() => opts.filter(o => o.on).map(o => o.a.id));
  const D0 = window.JUCUM_DAY;
  const [due, setDue] = React.useState(() => D0 ? D0.add(D0.today(), 5) : '');
  const targets = who === 'fail' ? fails : rep.students.filter(x => !x.none).map(x => x.s);
  const crear = async () => {
    if (!window.JUCUM_TASKS || !sel.length || !targets.length) return;
    setBusy(true);
    let ok = 0;
    for (const o of opts.filter(o => sel.includes(o.a.id))) {
      try {
        const r = await window.JUCUM_TASKS.createAssignment({
          groupId: group.id, targetStudentIds: targets.map(s => s.id),
          title: '📌 Refuerzo ' + label + ' · ' + o.a.name + (o.why ? ' (' + o.why.replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ¿0-9]+/, '') + ')' : ''),
          description: 'Repaso después del examen: es lo que más le costó al grupo. Hazlo con calma y apunta a la nota mínima.',
          dueAt: due ? new Date(due + 'T23:59:00-05:00').toISOString() : null,   /* día-ok: fin del día en Perú */
          gradable: false,
          attachments: [{ kind: 'link', url: o.a.url, linkType: o.a.type === 'quizlet' ? 'ext' : 'jucum', name: o.a.name }],
        });
        if (r && r.synced !== false) ok++;
      } catch (e) {}
    }
    const info = { n: ok, alumnos: targets.length, due, at: new Date().toISOString() };
    try { localStorage.setItem('jucum_er_ref_' + group.id + '_' + exam.id, JSON.stringify(info)); } catch (e) {}
    setDone(info); setBusy(false); setOpen(false);
  };
  return (
    <>
      <div className="er-td"><span className="i">📌</span>
        <span className="x">Dejar refuerzo a {fails.length ? 'los ' + fails.length + ' que no aprobaron' : 'quien lo necesite'}<small>Prácticas del módulo de lo que más fallaron, como tarea con fecha. La ven en 📝 Tareas.</small>
          {done && <span className="er-ok" style={{display:'block', marginTop:6}}>✓ {done.n} tarea{done.n === 1 ? '' : 's'} de refuerzo para {done.alumnos} alumno{done.alumnos === 1 ? '' : 's'}{done.due ? ' · vence el ' + done.due.split('-').reverse().join('/') : ''}.</span>}</span>
        <button type="button" className="er-btn" onClick={() => setOpen(o => !o)} disabled={!opts.length}>{opts.length ? (open ? 'Cerrar' : '📌 Dejar como refuerzo') : 'Sin prácticas para enlazar'}</button>
      </div>
      {open && <div className="er-ref">
        <b style={{fontSize:13}}>Prácticas (una tarea por cada una)</b>
        {opts.map(o => <label key={o.a.id}><input type="checkbox" checked={sel.includes(o.a.id)} onChange={e => setSel(v => e.target.checked ? v.concat(o.a.id) : v.filter(x => x !== o.a.id))} />{o.a.name}<span style={{color:'#8a7f6a', fontSize:12}}>· {o.why}</span></label>)}
        <b style={{fontSize:13, marginTop:4}}>¿Para quién?</b>
        <label><input type="radio" checked={who === 'fail'} onChange={() => setWho('fail')} />Los que no aprobaron ({fails.length})</label>
        <label><input type="radio" checked={who === 'all'} onChange={() => setWho('all')} />Todos los que rindieron ({rep.n})</label>
        <label style={{marginTop:4}}>Vence el <input type="date" className="input-text" value={due} onChange={e => setDue(e.target.value)} style={{maxWidth:170}} /></label>
        <button type="button" className="er-btn" disabled={busy || !sel.length || !targets.length} onClick={crear}>{busy ? 'Creando…' : 'Crear ' + sel.length + ' tarea' + (sel.length === 1 ? '' : 's') + ' para ' + targets.length + ' alumno' + (targets.length === 1 ? '' : 's')}</button>
      </div>}
    </>);
}

/* ── 📊 Paso 4 del examen: el reporte del grupo ── */
/* ══ 🪟 ER-VENTANAS-V1 (18-dic-2026 · pedido de Ari) ══════════════════════════════════════════════════
 * En vez de abrir todo debajo de la fila, «Las preguntas que más fallaron» y el detalle de cada alumno
 * («Mapa por alumno» y la ficha) se abren en una ventana emergente. Esc o tocar afuera la cierra;
 * ‹ › (o las flechas del teclado) pasan a la anterior / siguiente. */
function ErModal({ title, sub, onClose, onPrev, onNext, foot, width, scrollKey, children }) {
  const ref = React.useRef({}); ref.current = { onClose, onPrev, onNext };
  const closeBtn = React.useRef(null), bodyRef = React.useRef(null);
  React.useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = 0; }, [scrollKey]);
  React.useEffect(() => {
    const k = (e) => {
      const r = ref.current;
      if (e.key === 'Escape') { e.preventDefault(); r.onClose && r.onClose(); }
      else if (e.key === 'ArrowLeft' && r.onPrev && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); r.onPrev(); }
      else if (e.key === 'ArrowRight' && r.onNext && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); r.onNext(); }
    };
    document.addEventListener('keydown', k);
    const ov = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const back = document.activeElement;
    try { closeBtn.current && closeBtn.current.focus({ preventScroll: true }); } catch (e) {}
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ov; try { back && back.focus && back.focus({ preventScroll: true }); } catch (e) {} };
  }, []);
  const box = (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal er-modal" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : 'Detalle'} style={width ? { maxWidth: width } : undefined} onClick={e => e.stopPropagation()}>
        <div className="modal-head"><div className="modal-title">{title}</div>{sub ? <div className="er-msub">{sub}</div> : null}<button ref={closeBtn} type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">✕</button></div>
        <div className="modal-body" ref={bodyRef}>{children}</div>
        {foot ? <div className="er-mfoot">{foot}</div> : null}
      </div>
    </div>);
  return window.ReactDOM && ReactDOM.createPortal ? ReactDOM.createPortal(box, document.body) : box;
}
function ErNav({ pos, total, onPrev, onNext, what }) {
  return (<>
    <button type="button" className="er-btn s" onClick={onPrev} disabled={!onPrev}>‹ Anterior</button>
    <span className="c">{what} {pos} de {total}</span>
    <button type="button" className="er-btn s" onClick={onNext} disabled={!onNext}>Siguiente ›</button>
  </>);
}
const erShort = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

/* Ventana de UNA de las preguntas que más fallaron */
function ErQuestionModal({ x, mod, pos, total, onPrev, onNext, onClose, onStudent }) {
  const picks = Object.values(x.picks).sort((a, b) => b.c - a.c).slice(0, 6), why = erStrip(x.q.why), tm = erTemasOf(x.bv);
  const tema = tm && tm[x.i] ? tm[x.i].map(t => erTemaName(x.bv, t, mod)).join(' · ') : '';
  const wrong = picks.find(p => !p.ok);
  return (
    <ErModal scrollKey={pos} title={'#' + (x.i + 1) + ' · ' + x.fail + ' de ' + x.n + ' la fallaron'}
      sub={(ER_PL[x.q.part] || x.q.part) + ' · ' + (ER_TIPOS[erTipo(x.q)] || x.q.type) + (tema ? ' · 📚 ' + tema : '')}
      onClose={onClose} onPrev={onPrev} onNext={onNext}
      foot={<ErNav what="Pregunta" pos={pos} total={total} onPrev={onPrev} onNext={onNext} />}>
      <div className="er-mq">{erPrompt(x.q)}</div>
      <div className="er-ans c">✅ Respuesta correcta: <b>{erCorr(x.q)}</b></div>
      {wrong && <div className="er-ans a">❌ La respuesta equivocada más elegida: <b>{wrong.t}</b> ({wrong.c} de {x.n})</div>}
      {picks.length > 0 && <><div className="er-lb">Qué respondieron</div>
        {picks.map((p, j) => <div key={j} className="er-op"><span>{p.t}{p.ok ? ' ✓' : ''}</span><div className="er-tr" style={{height:9}}><span style={{width:(p.c / x.n * 100) + '%', background: p.ok ? '#2EA84B' : '#E53935'}}></span></div><b>{p.c}</b></div>)}</>}
      {why && <div className="er-why">💡 {why}</div>}
      {x.who.length > 0 && <><div className="er-lb">La fallaron · toca un nombre para ver su detalle</div>
        <div className="er-who">{x.who.map(s => <button key={s.id} type="button" onClick={() => onStudent && onStudent(s.id)}>{(s.fullName || '').split(' ').slice(0, 2).join(' ')}</button>)}</div></>}
    </ErModal>);
}

/* Ventana de UN alumno: sus partes, la lista corta de lo que falló y, al tocar una, su detalle */
function ErStudentModal({ name, score, min, examTitle, model, nav, onClose }) {
  const [fi, setFi] = React.useState(null);
  const { secs, fails } = model;
  const f = fi != null ? fails[fi] : null;
  const aprobo = score != null && score >= min;
  const groups = []; fails.forEach((x, k) => { const g = groups[groups.length - 1]; if (g && g.part === x.part) g.items.push(k); else groups.push({ part: x.part, items: [k] }); });
  const prevQ = f && fi > 0 ? () => setFi(fi - 1) : null, nextQ = f && fi < fails.length - 1 ? () => setFi(fi + 1) : null;
  const title = f ? '#' + (f.i + 1) + ' · ' + name : name + (score != null ? ' · ' + score : '');
  const sub = f ? (ER_PL[f.part] || f.part) + ' · ' + (ER_TIPOS[erTipo(f.q)] || f.q.type) : (score != null ? (aprobo ? '✓ aprobó' : '✗ no aprobó') + ' (mín. ' + min + ')' : '') + (examTitle ? (score != null ? ' · ' : '') + examTitle : '');
  return (
    <ErModal scrollKey={name + ':' + (fi == null ? 'l' : fi)} title={title} sub={sub} onClose={onClose}
      onPrev={f ? prevQ : (nav && nav.prev)} onNext={f ? nextQ : (nav && nav.next)}
      foot={f ? <><button type="button" className="er-btn s" onClick={() => setFi(null)}>← Todas</button><ErNav what="Pregunta" pos={fi + 1} total={fails.length} onPrev={prevQ} onNext={nextQ} /></>
        : nav ? <ErNav what="Alumno" pos={nav.pos} total={nav.total} onPrev={nav.prev} onNext={nav.next} /> : null}>
      {f ? (<>
        <div className="er-mq">{erPrompt(f.q)}</div>
        <div className="er-ans a">Respondió: <b>{f.mine}</b></div>
        <div className="er-ans c">Correcta: <b>{f.ok}</b></div>
        {f.why && <div className="er-why">💡 {f.why}</div>}
        {f.tema.length > 0 && <div style={{fontSize:12.5, fontWeight:800, color:'#555'}}>📚 Tema: {f.tema.join(' · ')}</div>}
      </>) : (<>
        {secs.length > 0 && <div>{secs.map(x => <div key={x.k} className="er-rw" style={{marginBottom:6}}><span>{x.l}</span><div className="er-tr"><span style={{width:x.v + '%', background:erCol(x.v)}}></span>{min ? <i style={{left:min + '%'}}></i> : null}</div><em style={{color:erCol(x.v)}}>{x.v}%</em></div>)}</div>}
        <div className="er-lb" style={{color:'#1F3A8A'}}>🔁 Preguntas que falló · {fails.length} · toca una para ver qué respondió</div>
        {!fails.length && <div className="settings-hint">No falló ninguna pregunta (o aún no pude abrir las preguntas del examen).</div>}
        {groups.map(g => <div key={g.part + g.items[0]}>
          <div className="er-fg">{ER_PL[g.part] || g.part}<small>{g.items.length} pregunta{g.items.length === 1 ? '' : 's'}</small></div>
          {g.items.map(k => { const x = fails[k]; return <button key={k} type="button" className="er-fr" onClick={() => setFi(k)}>
            <span className="n">#{x.i + 1}</span>
            <span className="p"><span className="t">{erShort(erPrompt(x.q), 140)}</span><small>{ER_TIPOS[erTipo(x.q)] || x.q.type}{x.tema.length ? ' · ' + x.tema.join(' · ') : ''}</small></span>
            <span className="go" aria-hidden="true">›</span></button>; })}
        </div>)}
      </>)}
    </ErModal>);
}

function ExamReport({ group, exam, mod, members }) {
  const D = window.JUCUM_DATA, F = window.JUCUM_EXAMFLOW, X = window.JUCUM_EXAMS;
  const [st, setSt] = React.useState({ rows: null, banks: null, err: '' });
  const [openQ, setOpenQ] = React.useState(-1);   /* ER-VENTANAS-V1: nada abierto al entrar */
  const [stu, setStu] = React.useState(null);
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    let dead = false;
    setSt(s => ({ ...s, err: '' }));
    (async () => {
      try {
        const [rows, banks] = await Promise.all([erFetchAttempts(members.map(s => s.id)), erBanksFor(exam)]);
        if (!dead) setSt({ rows, banks, err: '' });
      } catch (e) { if (!dead) setSt({ rows: [], banks: {}, err: (e && e.message) || 'error' }); }
    })();
    return () => { dead = true; };
  }, [exam && exam.id, group.id, tick]);
  if (!exam) return null;
  if (st.rows === null) return <div className="settings-hint">📊 Armando el reporte…</div>;
  const min = F && F.minGradeFor ? F.minGradeFor(group.id) : 75;
  const rep = erCompute({ exam, mod, members, rows: st.rows, banks: st.banks || {}, min });
  rep.min = min;
  const label = mod ? ((D.getLevelOutline ? (() => { const i = D.getLevelOutline(group.level).findIndex(o => o.name === mod.name); return i >= 0 ? 'M' + (i + 1) : ''; })() : '') || mod.name) : exam.title;
  if (!rep.n) return <div className="er-card"><b>📊 Aún no hay intentos de este examen en el grupo.</b><div className="settings-hint" style={{marginTop:6}}>El reporte se arma solo apenas los alumnos lo rindan.{st.err ? ' (No pude leer la nube: ' + st.err + ')' : ''}</div><button className="er-btn s" style={{marginTop:8}} onClick={() => setTick(t => t + 1)}>↻ Actualizar</button></div>;
  const worst = rep.secList[0], t1 = rep.temaList[0], q1 = rep.qList[0];
  const banksOk = Object.keys(st.banks || {}).length > 0;
  /* tendencia: los últimos exámenes del nivel que rindió el grupo (mismo cálculo por partes) */
  const trend = (() => {
    try {
      const mods = D.MODULE_CATALOG[group.level] || [];
      const exams = mods.map(m => ({ m, e: X.examForModule(m.id, group.level) })).filter(x => x.e);
      const idx = exams.findIndex(x => x.e.id === exam.id);
      const pick = exams.slice(Math.max(0, idx - 2), idx + 1);
      if (pick.length < 2) return null;
      const cols = pick.map(x => { const sec = {}; members.forEach(s => erFirsts(st.rows, x.e, s).forEach(r => ER_PARTS.forEach(([k]) => { const y = (r.sections || {})[k]; if (y && y.t) { (sec[k] = sec[k] || { h: 0, t: 0 }); sec[k].h += y.h || 0; sec[k].t += y.t; } }))); return { lab: 'M' + (mods.indexOf(x.m) + 1), sec }; });
      const parts = ER_PARTS.filter(([k]) => cols[cols.length - 1].sec[k]);
      return parts.map(([k, l]) => ({ k, l, vs: cols.map(c => ({ lab: c.lab, v: c.sec[k] ? erPct(c.sec[k].h, c.sec[k].t) : null })) }));
    } catch (e) { return null; }
  })();
  const stSel = stu != null ? rep.students.find(x => x.s.id === stu) : null;
  const qSel = openQ >= 0 ? rep.qList[openQ] : null;
  const ranked = rep.students.filter(x => !x.none).sort((a, b) => (a.sc || 0) - (b.sc || 0));   /* mismo orden que el mapa */
  const stPos = stSel ? ranked.findIndex(x => x.s.id === stSel.s.id) : -1;
  const cols = rep.secList.map(x => x.k).sort((a, b) => ER_PARTS.findIndex(p => p[0] === a) - ER_PARTS.findIndex(p => p[0] === b));
  return (
    <div className="er">
      <div className="er-card">
        <div className="er-h"><b>📊 Reporte · {exam.title || label}</b><small>primer intento de cada alumno</small><button className="er-btn s" style={{marginLeft:'auto', minHeight:34, padding:'5px 10px'}} onClick={() => setTick(t => t + 1)}>↻ Actualizar</button></div>
        <div className="er-kp">
          <div><b>{rep.n}/{members.length}</b><small>rindieron</small></div>
          <div><b style={{color:erCol(rep.avg)}}>{rep.avg}</b><small>promedio del grupo</small></div>
          <div><b>{rep.pass}/{rep.n}</b><small>aprobaron (mín. {min})</small></div>
          {rep.mins != null && <div><b>{rep.mins} min</b><small>tiempo promedio</small></div>}
          <div><b style={{color:'#B71C1C'}}>{rep.n - rep.pass}</b><small>necesitan apoyo</small></div>
        </div>
        {worst && <div className="er-find">🔎 Donde más falla el grupo: <b>{worst.l} ({worst.v} %)</b>{t1 ? <>, y en gramática sobre todo <b>{t1.name} ({t1.v} %)</b></> : null}.{q1 ? <> La pregunta que más fallaron: {q1.fail} de {q1.n}.</> : null}</div>}
        {!banksOk && <div className="settings-hint" style={{marginTop:8}}>⚠ No pude abrir las preguntas del examen: se ve el reporte por competencia y por alumno. Toca ↻ Actualizar en un rato.</div>}
      </div>
      <div className="er-two">
        <div className="er-card"><div className="er-h"><b>Por competencia</b><small>% de acierto · línea = {min} %</small></div><ErBars list={rep.secList} thr={min} /></div>
        {rep.temaList.length > 0 && <div className="er-card"><div className="er-h"><b>Por tema de gramática</b><small>temas del módulo</small></div><ErBars list={rep.temaList} thr={min} /></div>}
      </div>
      {rep.qList.length > 0 && <div className="er-card"><div className="er-h"><b>Las preguntas que más fallaron</b><small>toca una para ver qué respondieron</small></div>
        {rep.qList.map((x, k) => { const pct = Math.round(x.fail / x.n * 100), tm = erTemasOf(x.bv);
          return <div key={x.key} className="er-q">
            <button type="button" className="er-qh" onClick={() => setOpenQ(k)} aria-haspopup="dialog"><span className="n">#{x.i + 1}</span>
              <span className="p"><span className="t">{erPrompt(x.q)}</span><small>{ER_PL[x.q.part] || x.q.part} · {ER_TIPOS[erTipo(x.q)] || x.q.type}{tm && tm[x.i] ? ' · ' + tm[x.i].map(t => erTemaName(x.bv, t, mod)).join(' · ') : ''}</small></span>
              <span className="f">{x.fail} de {x.n} fallaron<span className="er-tr"><span style={{width:pct + '%'}}></span></span></span>
              <span className="go" aria-hidden="true">›</span></button>
          </div>; })}
      </div>}
      {qSel && <ErQuestionModal x={qSel} mod={mod} pos={openQ + 1} total={rep.qList.length}
        onPrev={openQ > 0 ? () => setOpenQ(openQ - 1) : null} onNext={openQ < rep.qList.length - 1 ? () => setOpenQ(openQ + 1) : null}
        onClose={() => setOpenQ(-1)} onStudent={(id) => { setOpenQ(-1); setStu(id); }} />}
      <div className="er-two">
        {rep.tipoList.length > 0 && <div className="er-card"><div className="er-h"><b>Por tipo de actividad</b><small>qué formato les cuesta</small></div><ErBars list={rep.tipoList} thr={min} /></div>}
        <div className="er-card"><div className="er-h"><b>Mapa por alumno</b><small>% de acierto por competencia</small></div>
          <div className="er-hm"><table><thead><tr><th>Alumno</th>{cols.map(k => <th key={k}>{(ER_PL[k] || k).split(' ')[0]} {k}</th>)}<th>Nota</th></tr></thead><tbody>
            {rep.students.slice().sort((a, b) => (a.none ? 1 : 0) - (b.none ? 1 : 0) || (a.sc || 0) - (b.sc || 0)).map(x => x.none
              ? <tr key={x.s.id}><td className="nm" style={{color:'#999'}}>{(x.s.fullName || '').split(' ')[0]}</td><td colSpan={cols.length + 1} style={{background:'#F3F0E8', color:'#999', fontSize:11.5}}>aún no rinde</td></tr>
              : <tr key={x.s.id}><td className="nm"><button type="button" onClick={() => setStu(x.s.id)} aria-haspopup="dialog">{(x.s.fullName || '').split(' ').slice(0, 2).join(' ')}</button></td>
                {cols.map(k => { const y = x.ss[k]; const v = y ? erPct(y.h, y.t) : null; return <td key={k} className={v == null ? '' : erCls(v)}>{v == null ? '—' : v}</td>; })}
                <td className={x.sc >= min ? 'er-c2' : 'er-c0'}><b>{x.sc}</b></td></tr>)}
          </tbody></table></div>
          <div style={{fontSize:11.5, fontWeight:800, color:'#888', marginTop:6}}>Toca un nombre para ver su detalle. Rojo &lt;60 % · amarillo 60–74 % · verde 75 % o más.</div>
          {stSel && !stSel.none && <ErStudentModal name={stSel.s.fullName} score={stSel.sc} min={min} model={erStudentModel(stSel.firsts, st.banks || {}, mod)}
            nav={{ pos: stPos + 1, total: ranked.length, prev: stPos > 0 ? () => setStu(ranked[stPos - 1].s.id) : null, next: stPos < ranked.length - 1 ? () => setStu(ranked[stPos + 1].s.id) : null }}
            onClose={() => setStu(null)} />}
        </div>
      </div>
      <div className="er-card"><div className="er-h"><b>Qué hacer ahora</b><small>armado con lo que más fallaron</small></div>
        {(t1 || worst) && <div className="er-td"><span className="i">🗣️</span><span className="x">Repasar en clase: <b>{t1 && t1.v < 75 ? t1.name : worst.l}</b><small>{q1 ? 'La más fallada: ' + erPrompt(q1.q).slice(0, 90) + (erStrip(q1.q.why) ? ' · ' + erStrip(q1.q.why) : '') : ''}</small></span><span></span></div>}
        <ErRefuerzo group={group} exam={exam} mod={mod} rep={rep} label={label} />
      </div>
      {trend && <div className="er-card"><div className="er-h"><b>Cómo va el grupo examen a examen</b><small>% de acierto por competencia</small></div>
        <div className="er-trend">{trend.map(c => { const vs = c.vs.filter(v => v.v != null), d = vs.length > 1 ? vs[vs.length - 1].v - vs[0].v : 0; return <div key={c.k} className="er-tc"><span>{c.l}</span>
          <div className="bs">{c.vs.map((v, j) => <div key={j}><span style={{height:(v.v || 0) + '%', background: j === c.vs.length - 1 ? erCol(v.v || 0) : '#D9D3C4'}}></span><small>{v.lab}</small></div>)}</div>
          <span style={{color: d < 0 ? '#C62828' : '#2E7D32'}}>{d < 0 ? '↓ ' + (-d) : '↑ ' + d} pts</span></div>; })}</div></div>}
    </div>);
}

/* ── 🧑‍🎓 «📊 Lo que más te costó» en la tarjeta del planeta (alumno) ── */
function ErStudentBlock({ student, exam, att, mod }) {
  const [banks, setBanks] = React.useState(null);
  React.useEffect(() => { let dead = false; erBanksFor(exam).then(b => { if (!dead) setBanks(b || {}); }); return () => { dead = true; }; }, [exam && exam.id]);
  if (!exam || !att || !att.sections) return null;
  const model = erStudentModel([att], banks || {}, mod);
  if (!model.secs.length) return null;
  return (
    <div className="mp-card">
      <b className="mp-h" style={{'--a':'#8EE6F2'}}>📊 Lo que más te costó</b>
      <ErStudentDetail model={model} dark max={5} />
      {banks === null && <span className="mp-s">Cargando tus preguntas…</span>}
      {banks && !Object.keys(banks).length && Array.isArray(att.answers) && <span className="mp-s">No pude abrir tus preguntas ahora. Vuelve a tocar el planeta en un rato.</span>}
    </div>);
}

/* ── 👩‍🏫 Ficha del alumno: «📊 Su último examen» ── */
function ErFichaLine({ student }) {
  const D = window.JUCUM_DATA, X = window.JUCUM_EXAMS;
  const [st, setSt] = React.useState(null);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const rows = (await erFetchAttempts([student.id])).filter(r => String(r.module_id || '').indexOf('exam-') === 0 && r.sections).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
        const last = rows[rows.length - 1];
        const exam = last && X && X.getExam ? X.getExam(String(last.module_id).slice(5)) : null;
        if (!exam) { if (!dead) setSt({ none: true }); return; }
        const firsts = erFirsts(rows, exam, student);
        const banks = await erBanksFor(exam);
        const mod = (D.MODULE_CATALOG[student.level] || []).find(m => (exam.moduleIds || []).includes(m.id)) || null;
        if (!dead) setSt({ exam, firsts, banks, mod });
      } catch (e) { if (!dead) setSt({ none: true }); }
    })();
    return () => { dead = true; };
  }, [student.id]);
  if (!st || st.none || !st.firsts.length) return null;
  const model = erStudentModel(st.firsts, st.banks || {}, st.mod);
  const sc = Math.round(st.firsts.reduce((a, r) => a + (r.score || 0), 0) / st.firsts.length);
  const low = model.secs.filter(x => x.v < 75).slice(0, 3);
  const F = window.JUCUM_EXAMFLOW, min = F && F.minGradeFor ? F.minGradeFor(student.group) : 75;
  return (
    <div className="scard" style={{marginTop:16}}>
      <div style={{display:'flex', alignItems:'center', gap:10, flexWrap:'wrap'}}>
        <div className="sec-title" style={{flex:1, minWidth:200}}>📊 Su último examen · {st.exam.title}</div>
        <span className="mm-chip" style={{background: sc >= min ? '#E8F5E9' : '#FFEBEE', color: sc >= min ? '#2E7D32' : '#C62828'}}>{sc}</span>
      </div>
      <div style={{fontSize:13, fontWeight:700, color:'var(--text-soft)', margin:'6px 0 8px'}}>Lo que más le costó: {low.length ? low.map(x => x.l + ' ' + x.v + ' %').join(' · ') : 'nada por debajo de 75 % 🎉'} · falló {model.fails.length} pregunta{model.fails.length === 1 ? '' : 's'}.</div>
      <button className="er-btn s" onClick={() => setOpen(true)} aria-haspopup="dialog">🔎 Ver qué preguntas falló</button>
      {open && <ErStudentModal name={student.fullName} score={sc} min={min} examTitle={st.exam.title} model={model} onClose={() => setOpen(false)} />}
    </div>);
}

/* ── 🔔 «📊 El reporte del examen está listo» (campanita del teacher) ──
 * Cuando pasa el último día de un examen anunciado en un grupo abierto. La primera vez solo marca como vistos los
 * exámenes que ya pasaron (no llena la campanita con exámenes viejos). */
function erCheckReady() {
  try {
    const D = window.JUCUM_DATA, F = window.JUCUM_EXAMFLOW, X = window.JUCUM_EXAMS, N = window.JUCUM_NOTIF;
    if (!D || !F || !X || !N || !F.getAnn) return;
    const KEY = 'jucum_er_notif_v1';
    let seen = null; try { seen = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    const first = !seen; seen = seen || {};
    const hoy = window.JUCUM_DAY.today();
    let changed = first;
    (D.GROUPS || []).filter(g => !g.finishedAt).forEach(g => (D.MODULE_CATALOG[g.level] || []).forEach(m => {
      if (!X.examForModule(m.id, g.level)) return;
      const a = F.getAnn(g.id, m.id); if (!a || !a.date) return;
      const fin = (F.annFin ? F.annFin(a) : (a.dateTo || a.date)) || a.date;
      if (fin >= hoy) return;
      const k = g.id + ':' + m.id + ':' + a.date;
      if (seen[k]) return;
      seen[k] = 1; changed = true;
      if (!first) N.pushNotif('teacher', { type: 'exam', title: '📊 El reporte del examen está listo', body: (g.name || '') + ' · ' + m.name + ': mira en qué fallaron más.', link: 'exam-report|' + g.id + '|' + m.id });
    }));
    if (changed) localStorage.setItem(KEY, JSON.stringify(seen));
  } catch (e) {}
}

Object.assign(window, { ExamReport, ErStudentBlock, ErFichaLine, erCheckReady, erCompute, erLoadBank, erExtractBank, ER_TEMAS });
