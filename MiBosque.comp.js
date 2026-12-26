/* 🌳 MiBosque.comp.js · BOSQUE-V1 (16-dic-2026 · pedido de la usuaria, espejo «Mi bosque» v6)
 * Sección «🌳 Mi bosque» del alumno (A1/A2) + tarjeta de Inicio. La lógica (etapas, riego, agua, avisos) está en
 * bosque.js (window.JUCUM_BOSQUE); aquí solo se dibuja: una isla isométrica por módulo con su ecosistema del Perú
 * (selva, sierra, bosque de neblina, lomas y costa, manglar), parcelas por tema, fauna que llega por etapas y
 * «Lo que sigue». Abre en el módulo actual. Todo va dentro de una función para no chocar nombres con otros archivos. */
(function () {
const TREE = {
  ceibo: `<path d="M-5 0 L-3 -40 L3 -40 L5 0 Z" fill="#8D6E4E"/><path d="M-5 0 L-13 2 L-4 -8Z M5 0 L13 2 L4 -8Z" fill="#7B5E40"/><ellipse cx="0" cy="-50" rx="38" ry="15" fill="#2E7D32"/><ellipse cx="-6" cy="-58" rx="28" ry="12" fill="#3B9142"/><ellipse cx="6" cy="-64" rx="18" ry="8" fill="#4CAF50"/>`,
  aguaje: `<path d="M0 0 C-2 -22 3 -44 0 -66" stroke="#8D6E4E" stroke-width="6" fill="none" stroke-linecap="round"/>${[-160,-125,-90,-55,-20].map((a,i)=>{const r=a*Math.PI/180;return `<path d="M0 -66 q${Math.cos(r)*18} ${Math.sin(r)*18-6} ${Math.cos(r)*34} ${Math.sin(r)*26+10}" stroke="${i%2?'#43A047':'#2E7D32'}" stroke-width="6" fill="none" stroke-linecap="round"/>`}).join('')}<circle cx="-3" cy="-62" r="3" fill="#A1471F"/><circle cx="3" cy="-60" r="3" fill="#A1471F"/><circle cx="0" cy="-57" r="3" fill="#A1471F"/>`,
  tahuari: `<rect x="-3.5" y="-36" width="7" height="36" rx="3" fill="#7B5233"/><circle cx="0" cy="-52" r="22" fill="#F06292"/><circle cx="-14" cy="-42" r="15" fill="#F48FB1"/><circle cx="14" cy="-44" r="16" fill="#EC407A"/><circle cx="2" cy="-66" r="13" fill="#F48FB1"/>${[[-10,-56],[9,-62],[15,-46],[-16,-44]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#fff" opacity=".85"/>`).join('')}`,
  shrub: `<rect x="-3" y="-20" width="6" height="20" fill="#6D4A2D"/><circle cx="0" cy="-30" r="17" fill="#388E3C"/><circle cx="-12" cy="-22" r="11" fill="#43A047"/><circle cx="12" cy="-22" r="11" fill="#2E7D32"/><circle cx="-4" cy="-34" r="2.5" fill="#FFEB3B"/><circle cx="7" cy="-26" r="2.5" fill="#FFEB3B"/>`,
  quenua: `<path d="M0 0 C-6 -12 6 -20 -2 -34 C-6 -42 2 -48 0 -54" stroke="#B5562E" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-1 -30 L-16 -40 M1 -40 L15 -50" stroke="#B5562E" stroke-width="4" stroke-linecap="round"/>${[[-18,-44,11],[16,-54,12],[0,-62,13],[-6,-50,9],[10,-40,9]].map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${i%2?'#557A3A':'#476B30'}"/>`).join('')}`,
  kolle: `<rect x="-3.5" y="-30" width="7" height="30" rx="3" fill="#6D4A2D"/><circle cx="0" cy="-46" r="20" fill="#5C8A3A"/><circle cx="-13" cy="-38" r="13" fill="#6B9A44"/><circle cx="13" cy="-40" r="14" fill="#4E7A31"/>${[[-10,-50],[8,-56],[14,-42],[-15,-36],[0,-40],[3,-60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#FF9800"/>`).join('')}`,
  helecho: `<path d="M0 0 C1 -20 -1 -40 0 -58" stroke="#5D4630" stroke-width="5" fill="none" stroke-linecap="round"/>${[-170,-140,-110,-80,-50,-20,10].map((a,i)=>{const r=a*Math.PI/180;return `<path d="M0 -58 q${Math.cos(r)*20} ${Math.sin(r)*20-8} ${Math.cos(r)*38} ${Math.sin(r)*24+14}" stroke="${i%2?'#66BB6A':'#43A047'}" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="2 1.5"/>`}).join('')}`,
  orquidea: `<rect x="-3.5" y="-34" width="7" height="34" rx="3" fill="#6D4A2D"/><circle cx="0" cy="-50" r="21" fill="#388E3C"/><circle cx="-14" cy="-40" r="14" fill="#43A047"/><circle cx="14" cy="-42" r="15" fill="#2E7D32"/>${[[-12,-52,'#CE93D8'],[10,-58,'#F48FB1'],[15,-42,'#BA68C8'],[-16,-36,'#F8BBD0'],[2,-44,'#E1BEE7']].map(([x,y,c])=>`<g transform="translate(${x},${y})"><circle r="3" cx="-2.5" fill="${c}"/><circle r="3" cx="2.5" fill="${c}"/><circle r="3" cy="-2.5" fill="${c}"/><circle r="1.6" fill="#FFF59D"/></g>`).join('')}`,
  huarango: `<path d="M0 0 C-2 -14 4 -24 0 -36" stroke="#7B5233" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M0 -30 L-14 -40 M1 -34 L14 -42" stroke="#7B5233" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="0" cy="-46" rx="36" ry="9" fill="#6E9B3F"/><ellipse cx="-6" cy="-51" rx="24" ry="7" fill="#7FAE4A"/><ellipse cx="8" cy="-48" rx="16" ry="5" fill="#5E8A35"/>`,
  tara: `<rect x="-3" y="-28" width="6" height="28" rx="2" fill="#6D4A2D"/><circle cx="0" cy="-40" r="16" fill="#5E8E3E"/><circle cx="-11" cy="-34" r="10" fill="#6FA049"/><circle cx="11" cy="-35" r="10" fill="#557F37"/>${[[-8,-42],[6,-46],[12,-34],[-13,-30],[1,-32]].map(([x,y])=>`<path d="M${x} ${y} q3 6 1 10" stroke="#C0392B" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}`,
  mangle: `${[-16,-8,0,8,16].map(x=>`<path d="M${x*0.4} -14 Q${x} -6 ${x*1.3} 4" stroke="#6D4A2D" stroke-width="2.6" fill="none"/>`).join('')}<rect x="-3" y="-34" width="6" height="22" fill="#6D4A2D"/><circle cx="0" cy="-46" r="19" fill="#2E6B3A"/><circle cx="-13" cy="-38" r="12" fill="#3A7D45"/><circle cx="13" cy="-40" r="13" fill="#285F33"/>`,
  totora: `${[-12,-6,0,6,12].map((x,k)=>`<path d="M${x*0.5} 0 Q${x} -26 ${x*1.4} ${-44-(k%2)*10}" stroke="${k%2?'#7FA64A':'#9DBB59'}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('')}${[-8,4,12].map((x,k)=>`<ellipse cx="${x*1.3}" cy="${-46-k*4}" rx="2.6" ry="6" fill="#8D6E4E"/>`).join('')}`,
  cactus: `<rect x="-6" y="-52" width="12" height="52" rx="6" fill="#4E9A51"/><path d="M-6 -24 h-8 a4 4 0 0 1 -4 -4 v-14 a4 4 0 0 1 8 0 v10 h4" fill="#4E9A51"/><path d="M6 -32 h8 a4 4 0 0 0 4 -4 v-10 a4 4 0 0 0 -8 0 v6 h-4" fill="#4E9A51"/><path d="M-2 -48 v44 M2 -44 v40" stroke="#3B7D3F" stroke-width="1.2"/><circle cx="0" cy="-54" r="4" fill="#F06292"/>`,
  palosanto: `<path d="M-6 0 C-9 -16 -4 -26 -3 -34 L3 -34 C4 -26 9 -16 6 0Z" fill="#9E9D7A"/><path d="M-2 -32 L-14 -44 M2 -32 L14 -46 M0 -34 L1 -50" stroke="#8C8B69" stroke-width="3" stroke-linecap="round"/><ellipse cx="-14" cy="-48" rx="11" ry="6" fill="#A5C25A"/><ellipse cx="14" cy="-50" rx="12" ry="6" fill="#93B54E"/><ellipse cx="1" cy="-55" rx="10" ry="5.5" fill="#B2CC66"/>`,
  cedro: `<rect x="-4" y="-26" width="8" height="26" fill="#6D4A2D"/><ellipse cx="0" cy="-48" rx="20" ry="28" fill="#2F6B3A"/><ellipse cx="-5" cy="-52" rx="12" ry="18" fill="#3C7D46"/>`,
};
const sproutSVG = `<path d="M0 0 C0 -8 0 -12 0 -18" stroke="#3E9B53" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0 -12 C-9 -12 -13 -18 -12 -23 C-5 -23 0 -19 0 -12Z" fill="#5CC272"/><path d="M0 -15 C9 -15 13 -21 12 -26 C5 -26 0 -22 0 -15Z" fill="#46B260"/>`;
const dropSVG = `<g class="drop"><path d="M0 -50 C-7 -40 -9 -36 -9 -32 a9 9 0 0 0 18 0 C9 -36 7 -40 0 -50Z" fill="#4FA3E0" stroke="#fff" stroke-width="2"/></g>`;

/* ── fauna ── */
const butterfly = (col, path, dur, k) => `<g><g transform="scale(.9)"><ellipse class="wing" cx="-4" cy="0" rx="5" ry="7" fill="${col}"/><ellipse class="wing r" cx="4" cy="0" rx="5" ry="7" fill="${col}"/><rect x="-1" y="-5" width="2" height="10" rx="1" fill="#263238"/></g><animateMotion dur="${dur}s" begin="-${k*3}s" repeatCount="indefinite" path="${path}"/></g>`;
const macaw = (k) => `<g><g transform="scale(${1-k*.15})"><path d="M-22 4 L-6 0 L-6 4Z" fill="#FDD835"/><ellipse cx="0" cy="0" rx="11" ry="5" fill="#E53935"/><circle cx="10" cy="-2" r="4.5" fill="#E53935"/><path d="M14 -2 l4 2 l-4 1Z" fill="#37474F"/><ellipse class="wing" cx="-2" cy="-4" rx="8" ry="4" fill="#1E88E5"/></g><animateMotion dur="${13+k*3}s" begin="-${k*5}s" repeatCount="indefinite" path="M-40 ${80+k*26} C 160 ${40+k*14}, 380 ${120-k*10}, 700 ${70+k*20}"/></g>`;
const condor = `<g><path d="M-34 0 Q-17 -9 0 0 Q17 -9 34 0 L26 2 Q12 -3 0 4 Q-12 -3 -26 2Z" fill="#212121"/><path d="M-5 1 a5 3 0 0 0 10 0" fill="#fff"/><circle cx="0" cy="-2" r="3" fill="#E57373"/><animateMotion dur="26s" repeatCount="indefinite" path="M120 120 a200 50 0 1 0 400 0 a200 50 0 1 0 -400 0"/></g>`;
const hummingbird = (x, y, k) => `<g transform="translate(${x},${y})"><g><ellipse cx="0" cy="0" rx="5" ry="3" fill="#2E7D32"/><path d="M5 -1 l7 -1" stroke="#37474F" stroke-width="1.4"/><ellipse class="wing fast" cx="-1" cy="-4" rx="2" ry="6" fill="#A5D6A7" opacity=".8"/><animateMotion dur="${4+k}s" repeatCount="indefinite" path="M0 0 c 10 -8 20 6 30 -4 s 10 10 -10 12 s -20 -4 -20 -8z"/></g></g>`;
const vicuna = (x, y, flip) => `<g transform="translate(${x},${y}) scale(${flip?-1:1},1)"><g class="graze"><path d="M-10 -14 h18 v6 h-18z" fill="#C8A27A" rx="4"/><ellipse cx="-1" cy="-12" rx="11" ry="6" fill="#C8A27A"/><ellipse cx="-1" cy="-9" rx="8" ry="3" fill="#F3E7D7"/><path d="M8 -14 l5 -14" stroke="#C8A27A" stroke-width="5" stroke-linecap="round"/><ellipse cx="14" cy="-29" rx="4.5" ry="3" fill="#C8A27A"/><path d="M12 -32 l-1 -4 M15 -32 l1 -4" stroke="#A9825A" stroke-width="1.6"/></g><path d="M-8 -7 v8 M-3 -7 v8 M3 -7 v8 M7 -7 v8" stroke="#A9825A" stroke-width="2"/></g>`;
const monkey = (x, y) => `<g transform="translate(${x},${y})"><g class="swing"><path d="M0 0 q-14 10 -6 22 q6 6 10 -2" stroke="#6D4C41" stroke-width="3" fill="none"/><ellipse cx="0" cy="-4" rx="7" ry="9" fill="#795548"/><circle cx="0" cy="-16" r="7" fill="#795548"/><ellipse cx="0" cy="-15" rx="4.6" ry="4" fill="#D7B899"/><circle cx="-2" cy="-16" r="1" fill="#263238"/><circle cx="2" cy="-16" r="1" fill="#263238"/><circle cx="-7" cy="-17" r="2.5" fill="#D7B899"/><circle cx="7" cy="-17" r="2.5" fill="#D7B899"/></g></g>`;
const gallito = (x, y) => `<g transform="translate(${x},${y})"><g class="hop"><ellipse cx="0" cy="0" rx="9" ry="8" fill="#FF6F00"/><path d="M-6 -6 q6 -16 12 0Z" fill="#FF8F00"/><ellipse cx="-3" cy="3" rx="7" ry="4" fill="#212121"/><path d="M8 -1 l4 1 l-4 2Z" fill="#FFD54F"/><circle cx="4" cy="-3" r="1.3" fill="#263238"/></g></g>`;
const bear = (x, y) => `<g transform="translate(${x},${y})"><g class="breathe"><ellipse cx="0" cy="-10" rx="15" ry="11" fill="#212121"/><circle cx="12" cy="-20" r="8" fill="#212121"/><circle cx="8" cy="-27" r="3" fill="#212121"/><circle cx="16" cy="-27" r="3" fill="#212121"/><ellipse cx="10" cy="-20" rx="3.5" ry="3" fill="#F5DEB3"/><ellipse cx="15" cy="-20" rx="3.5" ry="3" fill="#F5DEB3"/><circle cx="10" cy="-20" r="1.1" fill="#212121"/><circle cx="15" cy="-20" r="1.1" fill="#212121"/><ellipse cx="13" cy="-15" rx="3" ry="2" fill="#F5DEB3"/><path d="M-10 -2 v6 M-4 -1 v6 M5 -1 v6 M10 -2 v6" stroke="#212121" stroke-width="4" stroke-linecap="round"/></g></g>`;
const orchidPatch = (x, y) => `<g transform="translate(${x},${y})">${[[-8,0,'#CE93D8'],[6,4,'#F48FB1'],[0,-6,'#BA68C8']].map(([a,b,c])=>`<g transform="translate(${a},${b})"><path d="M0 0 v6" stroke="#4CAF50" stroke-width="1.5"/><circle r="2.6" cx="-2" fill="${c}"/><circle r="2.6" cx="2" fill="${c}"/><circle r="2.6" cy="-2" fill="${c}"/><circle r="1.3" fill="#FFF59D"/></g>`).join('')}</g>`;
const fox = (x, y) => `<g transform="translate(${x},${y})"><g class="graze"><path d="M-14 -6 q-10 -2 -14 -10 q8 2 14 4z" fill="#C98B4E"/><ellipse cx="-2" cy="-8" rx="11" ry="6" fill="#C98B4E"/><path d="M7 -10 l8 -6 l2 6 z" fill="#C98B4E"/><path d="M9 -16 l1 -6 l3 5z M13 -15 l3 -5 l1 6z" fill="#A86E37"/><circle cx="14" cy="-12" r="1" fill="#263238"/></g><path d="M-8 -3 v6 M-2 -3 v6 M4 -3 v6" stroke="#8D5E30" stroke-width="2"/></g>`;
const sealion = (x, y) => `<g transform="translate(${x},${y})"><g class="breathe"><path d="M-14 0 q2 -12 12 -14 q6 -6 10 -2 q2 4 -4 6 q-2 6 -4 10z" fill="#6D5A4A"/><circle cx="6" cy="-16" r="1.2" fill="#111"/><path d="M-14 0 l-6 2 l6 2z" fill="#5A4A3C"/></g></g>`;
const flowerPatch = (x, y, c) => `<g transform="translate(${x},${y})">${[[-8,0],[6,4],[0,-6],[10,-4]].map(([a,b])=>`<g transform="translate(${a},${b})"><path d="M0 0 v6" stroke="#5DAA43" stroke-width="1.4"/><circle r="3" fill="${c}"/><circle r="1.2" fill="#E65100"/></g>`).join('')}</g>`;
const crab = (x, y) => `<g transform="translate(${x},${y})"><g class="hop"><ellipse cx="0" cy="0" rx="7" ry="4.5" fill="#E53935"/><path d="M-7 -1 q-6 -6 -3 -9 M7 -1 q6 -6 3 -9" stroke="#E53935" stroke-width="2.5" fill="none"/><circle cx="-10" cy="-10" r="2.6" fill="#E53935"/><circle cx="10" cy="-10" r="2.6" fill="#E53935"/><path d="M-5 3 l-4 4 M-2 4 l-2 4 M2 4 l2 4 M5 3 l4 4" stroke="#C62828" stroke-width="1.4"/><circle cx="-2" cy="-4" r="1" fill="#111"/><circle cx="2" cy="-4" r="1" fill="#111"/></g></g>`;
const heron = (x, y) => `<g transform="translate(${x},${y})"><g class="graze"><ellipse cx="0" cy="-18" rx="9" ry="5" fill="#fff" stroke="#CFD8DC"/><path d="M7 -20 q4 -10 0 -16" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="1" cy="-37" r="3.5" fill="#fff" stroke="#CFD8DC"/><path d="M4 -37 l8 1" stroke="#FBC02D" stroke-width="2"/></g><path d="M-2 -13 v13 M2 -13 v13" stroke="#37474F" stroke-width="1.4"/></g>`;
const flamingo = (x, y, flip) => `<g transform="translate(${x},${y}) scale(${flip?-1:1},1)"><g class="graze"><ellipse cx="0" cy="-20" rx="9" ry="5.5" fill="#F48FB1"/><path d="M6 -22 q6 -12 -2 -18 q-4 -2 -2 2" stroke="#F48FB1" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="2" cy="-40" r="3.4" fill="#F8BBD0"/><path d="M4 -40 q5 1 4 5" stroke="#263238" stroke-width="2" fill="none"/></g><path d="M-1 -15 v15 M2 -15 l2 8 l-2 7" stroke="#EC407A" stroke-width="1.4" fill="none"/></g>`;
const croc = (x, y) => `<g transform="translate(${x},${y})"><g class="breathe"><path d="M-24 0 q10 -8 30 -6 l12 2 q4 2 0 4 l-12 2 q-20 2 -30 -2z" fill="#5D7A3A"/>${[-16,-10,-4,2].map(a=>`<path d="M${a} -6 l2 -3 l2 3" fill="#4A6330"/>`).join('')}<circle cx="10" cy="-5" r="1.4" fill="#FFEB3B"/></g></g>`;
const rainbow = `<g class="fadein" opacity="0">${['#F06292','#FFB74D','#FFF176','#81C784','#64B5F6','#9575CD'].map((c,k)=>`<path d="M60 300 A260 230 0 0 1 580 300" stroke="${c}" stroke-width="7" fill="none" opacity=".5" transform="translate(0,${k*7})"/>`).join('')}</g>`;
const waterfall = (x, y) => `<g class="fadein" opacity="0"><path d="M${x} ${y} q6 60 -2 130" stroke="#64B5F6" stroke-width="11" fill="none" opacity=".85" stroke-linecap="round"/><path d="M${x} ${y+8} q6 60 -2 118" stroke="#E3F2FD" stroke-width="3" fill="none" stroke-dasharray="6 10"><animate attributeName="stroke-dashoffset" from="0" to="-32" dur=".8s" repeatCount="indefinite"/></path></g>`;
function islandBase(L){
  const tr = pos(COLS-1,0,L), br = pos(COLS-1,L.rows-1,L), bl = pos(0,L.rows-1,L);
  const lx = bl.x - W/2, ly = bl.y + D, bx = br.x, by = br.y + H/2 + D, rx = tr.x + W/2, ry = tr.y + D, cx = (lx + rx)/2;
  return `<ellipse cx="${cx}" cy="${by+96}" rx="160" ry="14" fill="#000" opacity=".08"/>
    <path d="M${lx} ${ly} L${bx} ${by} L${rx} ${ry} L${rx-30} ${ry+40} L${cx+60} ${by+66} L${cx+10} ${by+100} L${cx-40} ${by+74} L${lx+40} ${ly+44} Z" fill="#8A6A47"/>
    <path d="M${bx} ${by} L${rx} ${ry} L${rx-30} ${ry+40} L${cx+60} ${by+66} L${cx+10} ${by+100} Z" fill="#6F5235"/>
    <path d="M${cx-18} ${by+20} q-8 30 6 58 M${cx+30} ${by+14} q10 22 -2 42" stroke="#5E452C" stroke-width="3" fill="none" opacity=".6"/>`;
}

function lockedScene(eco){
  return `<g opacity=".55"><ellipse cx="320" cy="250" rx="220" ry="90" fill="#CFCAC0"/><ellipse cx="320" cy="235" rx="200" ry="70" fill="#E2DED5"/></g>
    <text x="320" y="225" text-anchor="middle" font-size="46">${eco.e}</text>
    <text x="320" y="268" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="22" fill="#6B6458">🔒 ${eco.n}</text>
    <text x="320" y="294" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="14" fill="#8A8270">Se abre cuando llegues a este módulo</text>`;
}
function fmtShort(s){ s = Math.max(0, Math.round(s)); const d = Math.floor(s/86400), h = Math.floor(s%86400/3600), mi = Math.floor(s%3600/60); return d ? `${d} d ${h} h` : h ? `${h} h ${mi} min` : `${mi} min`; }
const ARBOLITO = `<rect x="-2.5" y="-26" width="5" height="26" rx="2" fill="#7B5233"/><circle cx="0" cy="-34" r="12" fill="#7CC46B"/><circle cx="-8" cy="-27" r="8" fill="#6DBB5C"/><circle cx="8" cy="-28" r="8" fill="#5FAE4F"/>`;
const SEED = `<ellipse cx="0" cy="-2" rx="7" ry="4.5" fill="#8D5A2B"/><ellipse cx="-2" cy="-3.5" rx="3" ry="1.6" fill="#B07A44"/><path d="M1 -6 q1 -5 5 -6" stroke="#5CC272" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const PLANTON = `<path d="M0 0 C0 -10 0 -20 0 -30" stroke="#3E9B53" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M0 -12 C-11 -12 -16 -19 -15 -25 C-7 -25 0 -20 0 -12Z" fill="#5CC272"/><path d="M0 -17 C11 -17 16 -24 15 -30 C7 -30 0 -25 0 -17Z" fill="#46B260"/><path d="M0 -24 C-9 -25 -12 -31 -10 -36 C-4 -35 0 -31 0 -24Z" fill="#66CC7A"/><path d="M0 -28 C7 -30 9 -36 7 -40 C2 -38 0 -34 0 -28Z" fill="#4CB865"/>`;
const dry = svg => svg.replace(/#5CC272|#46B260|#66CC7A|#4CB865/g, '#C9A94E').replace(/#3E9B53/g, '#A08850');
const shade = (hex, f) => { const n = parseInt(hex.slice(1),16); return `rgb(${Math.round(((n>>16)&255)*f)},${Math.round(((n>>8)&255)*f)},${Math.round((n&255)*f)})`; };




/* ── frases al florecer: motivadoras, nivel del alumno, con la gramática del tema (clave = carpeta del Transform) ── */
const MB_F = (why, en, es) => ({ why, en, es });
const MB_FRASES = {
  'PRE-A1/m1/t1-pronouns': MB_F('Para hablar de ti y de los demás.', '*You* are strong, and *we* are a team!', 'Tú eres fuerte, ¡y somos un equipo!'),
  'PRE-A1/m1/t2-to-be': MB_F('Para decir quién eres y cómo estás.', '*I am* a student, and *I am* ready to learn.', 'Soy estudiante y estoy listo para aprender.'),
  'PRE-A1/m1/t3-to-be-questions': MB_F('Para preguntar y responder sobre personas.', '*Are you* ready? *Yes, you are!*', '¿Estás listo? ¡Sí, lo estás!'),
  'PRE-A1/m1/possessive-adjectives': MB_F('Para decir de quién es algo.', '*Your* effort is *your* power.', 'Tu esfuerzo es tu poder.'),
  'PRE-A1/m2/a-an-plurals': MB_F('Para hablar de una cosa o de varias.', '*A* seed is small, but *trees* are big.', 'Una semilla es pequeña, pero los árboles son grandes.'),
  'PRE-A1/m2/this-that': MB_F('Para señalar cosas cerca y lejos.', '*This* is your forest, and *those* are your trees!', 'Este es tu bosque, ¡y esos son tus árboles!'),
  'PRE-A1/m2/possessive-s': MB_F('Para decir de quién es algo.', '*Today\'s* effort is *tomorrow\'s* success.', 'El esfuerzo de hoy es el éxito de mañana.'),
  'PRE-A1/m3/there-is-are': MB_F('Para decir lo que hay en un lugar.', '*There are* new trees in your forest today!', '¡Hay árboles nuevos en tu bosque hoy!'),
  'PRE-A1/m3/the': MB_F('Para hablar de algo específico.', '*The* sun is up, and *the* forest is green.', 'El sol salió y el bosque está verde.'),
  'PRE-A1/m3/prepositions-place': MB_F('Para decir dónde está algo.', 'The answer is *in* your head, and the strength is *in* your heart.', 'La respuesta está en tu cabeza y la fuerza en tu corazón.'),
  'PRE-A1/m4/present-simple-affirmative': MB_F('Para hablar de rutinas.', 'A good student *practices* every day.', 'Un buen estudiante practica todos los días.'),
  'PRE-A1/m4/present-simple-negative': MB_F('Para decir lo que no haces.', 'A tree *doesn\'t grow* in one day. *Don\'t* stop!', 'Un árbol no crece en un día. ¡No te detengas!'),
  'PRE-A1/m4/prepositions-time': MB_F('Para decir cuándo pasan las cosas.', '*In* the morning or *at* night, every minute counts.', 'En la mañana o en la noche, cada minuto cuenta.'),
  'PRE-A1/m5/present-simple-yes-no': MB_F('Para hacer preguntas de sí o no.', '*Do* you *like* your forest? *Yes, you do!*', '¿Te gusta tu bosque? ¡Sí!'),
  'PRE-A1/m5/present-simple-wh': MB_F('Para preguntar qué, dónde y cuándo.', '*What do* you *want* to learn today?', '¿Qué quieres aprender hoy?'),
  'PRE-A1/m6/present-continuous-affirmative': MB_F('Para hablar de lo que pasa ahora.', 'You *are learning*, and your forest *is growing*.', 'Estás aprendiendo y tu bosque está creciendo.'),
  'PRE-A1/m6/present-continuous-negative': MB_F('Para negar y preguntar lo que pasa ahora.', 'You *aren\'t giving up*. You *are growing*!', 'No te estás rindiendo. ¡Estás creciendo!'),
  'PRE-A1/m6/can': MB_F('Para hablar de lo que puedes hacer.', 'You *can* do it. Yes, you *can*!', 'Puedes hacerlo. ¡Sí, puedes!'),
  'PRE-A1/m7/was-were': MB_F('Para hablar del pasado.', 'Yesterday it *was* hard. Today it *is* easier.', 'Ayer fue difícil. Hoy es más fácil.'),
  'PRE-A1/m7/past-verbs': MB_F('Para contar lo que hiciste.', 'You *planted* a seed and you *watered* it. Great job!', 'Plantaste una semilla y la regaste. ¡Buen trabajo!'),
  'A1/m1/t1-imperatives': MB_F('Para dar y entender instrucciones.', '*Believe* in yourself and *try* again!', '¡Cree en ti y vuelve a intentarlo!'),
  'A1/m1/t2-articles': MB_F('Para hablar de cosas en general o de una en particular.', '*A* small step every day is *the* key to *a* big change.', 'Un pequeño paso cada día es la clave de un gran cambio.'),
  'A1/m1/t3-there-is-are-to-be': MB_F('Para describir lo que hay y cómo es.', '*There is* a lot of strength in you. You *are* ready!', 'Hay mucha fuerza en ti. ¡Estás listo!'),
  'A1/m1/t4-wh-questions-past': MB_F('Para preguntar sobre lo que pasó.', '*What did* you *learn* today? Every answer is a win.', '¿Qué aprendiste hoy? Cada respuesta es un triunfo.'),
  'A1/m1/t5-past-continuous-simple': MB_F('Para contar lo que pasaba y lo que pasó.', 'I *was practicing* when I *understood*: I can do it!', 'Estaba practicando cuando entendí: ¡puedo hacerlo!'),
  'A1/m1/t6-modals-will-might': MB_F('Para hablar de lo que pasará o podría pasar.', 'It *might* be hard, but you *will* do it.', 'Puede ser difícil, pero lo lograrás.'),
  'A1/m2/t1-adverbs-frequency': MB_F('Para decir con qué frecuencia haces algo.', 'I *always* try, and I *never* give up.', 'Siempre lo intento y nunca me rindo.'),
  'A1/m2/t2-prepositions-at-in-on': MB_F('Para decir cuándo pasan las cosas.', '*In* the morning, *on* Monday, *at* any time: you can learn.', 'En la mañana, el lunes, a cualquier hora: puedes aprender.'),
  'A1/m2/t3-present-continuous': MB_F('Para hablar de lo que pasa ahora.', 'You *are growing* every day.', 'Estás creciendo cada día.'),
  'A1/m2/t4-present-perfect-ever': MB_F('Para hablar de tus experiencias.', '*Have* you *ever felt* proud of yourself? Today you can!', '¿Alguna vez te has sentido orgulloso de ti? ¡Hoy puedes!'),
  'A1/m2/t5-present-perfect-just': MB_F('Para hablar de lo que acabas de hacer.', 'You *have just finished* a new step. Great job!', 'Acabas de terminar un paso nuevo. ¡Buen trabajo!'),
  'A1/m2/t6-present-simple-negative': MB_F('Para decir lo que no pasa.', 'A tree *doesn\'t grow* in one day, and English *doesn\'t* either.', 'Un árbol no crece en un día, y el inglés tampoco.'),
  'A1/m2/t7-present-simple-questions': MB_F('Para hacer preguntas del día a día.', '*Do* you *believe* in yourself? You should!', '¿Crees en ti? ¡Deberías!'),
  'A1/m2/t8-word-order': MB_F('Para ordenar bien tus oraciones.', 'I practice English *every day* with a smile.', 'Practico inglés cada día con una sonrisa.'),
  'A1/m3/t1-countable-how-much': MB_F('Para preguntar y hablar de cantidades.', '*How much* can you learn? More than you think!', '¿Cuánto puedes aprender? ¡Más de lo que crees!'),
  'A1/m3/t2-some-any': MB_F('Para hablar de cantidades sin número exacto.', '*Some* days are hard, but *any* day is good to start.', 'Algunos días son difíciles, pero cualquier día es bueno para empezar.'),
  'A1/m3/t3-going-to-will': MB_F('Para hablar de planes y del futuro.', 'I *am going to* keep learning, and I *will* speak English.', 'Voy a seguir aprendiendo, y hablaré inglés.'),
  'A1/m3/t4-have-to-should': MB_F('Para hablar de obligaciones y consejos.', 'You don\'t *have to* be perfect; you *should* just keep going.', 'No tienes que ser perfecto; solo deberías seguir adelante.'),
  'A1/m3/t5-since-for-been-gone': MB_F('Para decir desde cuándo o por cuánto tiempo.', 'You have practiced *for* many days. Your forest has grown *since* then!', 'Has practicado por muchos días. ¡Tu bosque ha crecido desde entonces!'),
  'A1/m3/t6-conditionals': MB_F('Para hablar de causas y resultados.', '*If* you water your plant, it grows. *If* you practice, you grow too.', 'Si riegas tu planta, crece. Si practicas, tú también creces.'),
  'A2/m1/t1-countable': MB_F('Para preguntar precios y cantidades.', 'It doesn\'t matter *how many* times you fall; it matters *how many* times you get up.', 'No importa cuántas veces caes; importa cuántas veces te levantas.'),
  'A2/m1/t2-a-few-too-many': MB_F('Para decir si algo alcanza o sobra.', '*A little* practice every day is better than *too much* practice once a week.', 'Un poco de práctica cada día es mejor que demasiada práctica una vez a la semana.'),
  'A2/m1/t3-modals-deduction-obligation': MB_F('Para suponer y entender reglas.', 'You don\'t *have to* be perfect; you *must* just keep going.', 'No tienes que ser perfecto; solo debes seguir adelante.'),
  'A2/m1/t4-present-perfect-past-simple': MB_F('Para contar lo que ya hiciste y cuándo.', 'You *have* already *learned* a lot. Last year you *knew* less than today.', 'Ya aprendiste mucho. El año pasado sabías menos que hoy.'),
  'A2/m1/t5-indirect-questions': MB_F('Para preguntar con cortesía.', 'Ask yourself *what you really want*, and you will know where to go.', 'Pregúntate qué quieres de verdad, y sabrás a dónde ir.'),
  'A2/m1/t6-punctuation': MB_F('Para que tus mensajes se entiendan.', 'Breathe, smile, and try again: you can do it!', 'Respira, sonríe y vuelve a intentarlo: ¡tú puedes!'),
  'A2/m1/t7-tag-questions': MB_F('Para confirmar algo de forma natural.', 'Learning is a beautiful adventure, *isn\'t it*?', 'Aprender es una aventura hermosa, ¿verdad?'),
  'A2/m1/t8-used-to': MB_F('Para hablar de tu vida de antes.', 'I *used to* be afraid of English; now I enjoy it.', 'Antes le tenía miedo al inglés; ahora lo disfruto.'),
  'A2/m1/t9-quantifiers': MB_F('Para hablar de cantidades con precisión.', '*Most of* your fears live only in your mind.', 'La mayoría de tus miedos viven solo en tu mente.'),
  'A2/m2/t1-a-few-a-little': MB_F('Para hablar de pequeñas cantidades.', '*A few* kind words can change someone\'s day.', 'Unas pocas palabras amables pueden cambiar el día de alguien.'),
  'A2/m2/t7-partitives': MB_F('Para pedir cosas que no se cuentan.', '*A cup of* patience and *a piece of* courage: that is the recipe.', 'Una taza de paciencia y un pedazo de valor: esa es la receta.'),
  'A2/m2/t3-comparatives': MB_F('Para comparar y elegir.', 'You are *stronger than* you think.', 'Eres más fuerte de lo que crees.'),
  'A2/m2/t2-adverbs-manner': MB_F('Para decir cómo se hace algo.', 'Learn *slowly*, but learn *deeply*.', 'Aprende despacio, pero aprende profundo.'),
  'A2/m2/t4-enough-too': MB_F('Para decir si algo alcanza o se pasa.', 'It is never *too* late to learn, and you are strong *enough* to start.', 'Nunca es demasiado tarde para aprender, y eres lo bastante fuerte para empezar.'),
  'A2/m2/t5-intensifiers': MB_F('Para dar tu opinión con matices.', 'Your effort is *really* important, even when progress is *a bit* slow.', 'Tu esfuerzo es muy importante, aunque el avance sea un poco lento.'),
  'A2/m2/t13-zero-article': MB_F('Para hablar de cosas en general.', '*Patience* is the key to *success*.', 'La paciencia es la clave del éxito.'),
  'A2/m2/t6-linkers': MB_F('Para unir ideas con causa y consecuencia.', 'It was difficult, *but* I didn\'t stop, *so* now I can do it.', 'Fue difícil, pero no me detuve, así que ahora puedo hacerlo.'),
  'A2/m2/t9-past-simple': MB_F('Para contar lo que pasó.', 'Every expert *was* once a beginner.', 'Todo experto fue alguna vez un principiante.'),
  'A2/m2/t8-past-continuous': MB_F('Para describir lo que estaba pasando.', 'While you *were sleeping*, your brain *was learning*.', 'Mientras dormías, tu cerebro estaba aprendiendo.'),
  'A2/m2/t10-past-simple-vs-continuous': MB_F('Para contar historias con interrupciones.', 'I *was thinking* of giving up when I *understood* my first English song.', 'Estaba pensando en rendirme cuando entendí mi primera canción en inglés.'),
  'A2/m2/t12-time-linkers': MB_F('Para unir dos acciones en el tiempo.', '*When* you help others, you are also helping yourself.', 'Cuando ayudas a otros, también te ayudas a ti mismo.'),
  'A2/m2/t11-relative-clauses': MB_F('Para dar detalles sin cortar la idea.', 'The person *who* never makes mistakes never learns anything new.', 'La persona que nunca se equivoca nunca aprende nada nuevo.'),
  'A2/m3/t1-adverbs-manner': MB_F('Para decir cómo se hace algo.', 'Walk *slowly*, but never stop walking.', 'Camina despacio, pero nunca dejes de caminar.'),
  'A2/m3/t2-present-simple-continuous': MB_F('Para separar lo de siempre de lo de ahora.', 'Every day you *learn* something, and right now you *are growing*.', 'Cada día aprendes algo, y ahora mismo estás creciendo.'),
  'A2/m3/t3-verb-patterns-like-want': MB_F('Para decir lo que te gusta y lo que quieres.', 'If you *want to grow*, keep *learning* every day.', 'Si quieres crecer, sigue aprendiendo cada día.'),
  'A2/m3/t4-adverbs-degree': MB_F('Para dar intensidad a lo que dices.', 'Learning is *very* hard sometimes, but it is *always* worth it.', 'Aprender a veces es muy difícil, pero siempre vale la pena.'),
  'A2/m3/t5-comparatives-not-as-as': MB_F('Para comparar opciones.', 'The road is *not as hard as* it looks.', 'El camino no es tan difícil como parece.'),
  'A2/m3/t6-intensifiers-comparatives': MB_F('Para decir cuánta diferencia hay.', 'Every day your English gets *a little better* and your fear gets *much smaller*.', 'Cada día tu inglés mejora un poco y tu miedo se hace mucho más pequeño.'),
  'A2/m3/t7-relative-clauses': MB_F('Para describir personas y cosas en una sola oración.', 'A friend *who* listens to you is a real treasure.', 'Un amigo que te escucha es un verdadero tesoro.'),
  'A2/m3/t8-sequencers-linkers': MB_F('Para ordenar pasos e ideas.', '*First* you plant, *then* you wait, and *finally* you see your forest.', 'Primero siembras, luego esperas y finalmente ves tu bosque.'),
  'A2/m3/t9-superlatives-in-of': MB_F('Para decir cuál es el mejor de un grupo.', '*The best* time to plant a tree was yesterday; *the second best* time is now.', 'El mejor momento para plantar un árbol fue ayer; el segundo mejor es ahora.'),
  'A2/m3/t10-phrasal-verbs': MB_F('Para entender cómo hablan los nativos.', 'Don\'t *give up*: great things take time to *grow up*.', 'No te rindas: las grandes cosas toman tiempo en crecer.'),
  'A2/m3/t11-infinitive-vs-ing': MB_F('Para usar cada verbo con su forma correcta.', 'Keep *trying*, and remember *to enjoy* the journey.', 'Sigue intentándolo, y recuerda disfrutar el camino.'),
};
const MB_GENERICAS = [
  MB_F('Cada tema que dominas te acerca a hablar inglés con confianza.', 'Small steps every day make a big forest.', 'Pequeños pasos cada día hacen un gran bosque.'),
  MB_F('Cada tema que dominas te acerca a hablar inglés con confianza.', 'You are learning more than you think.', 'Estás aprendiendo más de lo que crees.'),
  MB_F('Cada tema que dominas te acerca a hablar inglés con confianza.', 'Keep going: your effort is growing roots.', 'Sigue adelante: tu esfuerzo está echando raíces.'),
];
function mbFrase(t) {
  const m = String((t && t.tr && t.tr.url) || '').match(/\/(Pre-a1|A[12])\/(m\d+)\/practicas\/([^/]+)\//i);
  const k = m ? m[1].toUpperCase() + '/' + m[2].toLowerCase() + '/' + m[3] : '';
  return MB_FRASES[k] || MB_GENERICAS[((t && t.num) || 0) % MB_GENERICAS.length];
}
const mbEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mbHl = s => mbEsc(s).replace(/\*(.+?)\*/g, '<b>$1</b>');
const MB_STEP = { summary: { ico: '📘', grow: 'Siembras la semilla' }, P1: { ico: '✏️', grow: 'Nace un brote' }, P2: { ico: '🔍', grow: 'Crece un plantón' }, P3: { ico: '🔁', grow: 'Se vuelve arbolito' } };
function mbPaso(a, j, n) {
  if (a.type === 'summary') return Object.assign({ k: 'Resumen' }, MB_STEP.summary);
  const nm = String(a.name || '').replace(/^.*·\s*/, '');
  if (j === n - 1) return Object.assign({ k: nm || 'Transform' }, MB_STEP.P3);
  if (/identif/i.test(nm)) return Object.assign({ k: nm }, MB_STEP.P2);
  return Object.assign({ k: nm || 'Práctica' }, MB_STEP.P1);
}

/* ── geometría isométrica ── */
const W = 112, H = 56, D = 24, COLS = 4;
function layout(n) { const rows = Math.max(2, Math.ceil((n + 1) / COLS)); return { rows, off: -((COLS - 1) - (rows - 1)) * W / 4, y0: 160 - (rows - 3) * 16 }; }
function pos(c, r, L) { return { x: 320 + (c - r) * W / 2 + L.off, y: L.y0 + (c + r) * H / 2 }; }
const cellOf = (i, L) => pos(i % COLS, Math.floor(i / COLS), L);
const ECO_ART = {
  selva: { sky: [[214, 205, 190], [132, 204, 236]], grass: '#57B847', trees: ['ceibo', 'aguaje', 'tahuari', 'ceibo', 'shrub'] },
  sierra: { sky: [[214, 205, 190], [150, 198, 246]], grass: '#9CBF4E', trees: ['quenua', 'kolle', 'quenua', 'kolle', 'quenua'] },
  neblina: { sky: [[210, 206, 198], [168, 214, 228]], grass: '#4FAE5B', trees: ['helecho', 'orquidea', 'cedro', 'helecho', 'orquidea'] },
  lomas: { sky: [[214, 205, 190], [160, 210, 238]], grass: '#8BC56A', trees: ['huarango', 'tara', 'huarango', 'tara', 'huarango'] },
  manglar: { sky: [[214, 205, 190], [247, 196, 150]], grass: '#5FAF6A', trees: ['mangle', 'mangle', 'mangle', 'mangle', 'mangle'] },
  titicaca: { sky: [[214, 205, 190], [140, 190, 250]], grass: '#A3C25B', trees: ['totora', 'quenua', 'totora', 'kolle', 'totora'] },
  seco: { sky: [[220, 205, 180], [170, 208, 236]], grass: '#B9C46A', trees: ['palosanto', 'cactus', 'huarango', 'cactus', 'palosanto'] },
};
function mix(a, b, p) { return a.map((v, i) => Math.round(v + (b[i] - v) * p)); }
function skyOf(art, p, lock) { if (lock || !art) return 'linear-gradient(180deg,#D9D6CF,#ECEAE4)'; const c = mix(art.sky[0], art.sky[1], p); const c2 = mix([236, 229, 214], [228, 244, 248], p); return `linear-gradient(180deg,rgb(${c}) 0%,rgb(${c2}) 78%)`; }

function tileSVG(i, x, y, p, art, decor, sel) {
  const green = art.grass;
  const top = decor || (p && p.flor) ? green : !p || p.etapa === 0 ? '#CDB892' : p.seca ? '#D6C08F' : p.etapa === 1 ? '#9C7750' : '#8E6B47';
  let g = `<g class="${decor ? '' : 'tile'}${i === sel ? ' sel' : ''}" ${decor ? '' : `data-i="${i}" role="button" tabindex="0" aria-label="T${p.tema.num} ${mbEsc(p.tema.nombre)}"`}>`;
  g += `<polygon points="${x - W / 2},${y} ${x},${y + H / 2} ${x},${y + H / 2 + D} ${x - W / 2},${y + D}" fill="#8A6A47"/>`;
  g += `<polygon points="${x},${y + H / 2} ${x + W / 2},${y} ${x + W / 2},${y + D} ${x},${y + H / 2 + D}" fill="#765A3B"/>`;
  g += `<polygon points="${x - W / 2},${y} ${x},${y + H / 2} ${x},${y + H / 2 + 7} ${x - W / 2},${y + 7}" fill="${shade(top, .82)}"/>`;
  g += `<polygon points="${x},${y + H / 2} ${x + W / 2},${y} ${x + W / 2},${y + 7} ${x},${y + H / 2 + 7}" fill="${shade(top, .7)}"/>`;
  g += `<polygon class="top" points="${x},${y - H / 2} ${x + W / 2},${y} ${x},${y + H / 2} ${x - W / 2},${y}" fill="${top}"/>`;
  if (!decor && (p.etapa === 0 || p.seca)) g += `<path d="M${x - 20} ${y - 4} l10 4 l-4 7 M${x + 8} ${y - 10} l9 6 l8 -2 M${x + 2} ${y + 10} l-8 5 M${x - 30} ${y + 6} l8 -2" stroke="${p.seca ? '#B89A62' : '#A8916A'}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (!decor && p.etapa >= 1 && !p.flor && !p.seca) g += [-14, -2, 10].map(d => `<path d="M${x - 26 + d} ${y - 8 + d * .5} l40 20" stroke="#7A5A3A" stroke-width="3" stroke-linecap="round" opacity=".7"/>`).join('');
  if (decor || p.flor) g += [[-26, -4], [22, 6], [-6, 14], [30, -8], [-34, 6]].map(([a, b]) => `<path d="M${x + a} ${y + b} l2 -6 l2 6 l2 -5 l1 5" stroke="${shade(green, .75)}" stroke-width="1.6" fill="none"/>`).join('');
  if (!decor) g += `<text x="${x}" y="${y + H / 2 - 5}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="10" fill="${p.flor ? '#24561B' : '#5A4428'}" opacity=".85">T${p.tema.num}</text>`;
  return g;
}

function sceneSVG(isla, sel, anim, agua, esActual) {
  const art = ECO_ART[isla.eco.k];
  if (isla.bloqueada) return lockedScene({ e: isla.eco.e, n: isla.eco.n });
  const P = isla.parcelas, n = P.length, L = layout(n);
  const nFlor = P.filter(x => x.flor).length, p = n ? nFlor / n : 0, reach = j => n > 0 && p >= [.25, .5, .75, 1][j] - 1e-9;
  const k = isla.eco.k;
  let out = '';
  out += `<circle cx="560" cy="62" r="${26 + p * 8}" fill="#FFE082" opacity="${.55 + p * .45}"/><circle cx="560" cy="62" r="${40 + p * 14}" fill="#FFE082" opacity="${.12 + p * .15}"/>`;
  if (k === 'lomas') out += `<rect x="-500" y="330" width="1640" height="140" fill="#64B5F6" opacity=".55"/>`;
  if (k === 'titicaca') out += `<g opacity="${.5 + p * .3}"><polygon points="-500,290 -20,290 120,170 220,250 330,150 470,260 560,180 680,290 1140,290" fill="#A9B9CC"/><polygon points="330,150 352,180 306,180" fill="#fff"/></g><rect x="-500" y="290" width="1640" height="180" fill="#3F86C9" opacity=".6"/>`;
  if (k === 'seco') out += `<g opacity="${.45 + p * .3}"><ellipse cx="120" cy="300" rx="200" ry="40" fill="#D9C18F"/><ellipse cx="520" cy="310" rx="220" ry="46" fill="#D1B884"/></g>`;
  if (k === 'manglar') out += `<rect x="-500" y="300" width="1640" height="170" fill="#4DB6AC" opacity=".5"/>${p === 1 ? '<circle cx="120" cy="290" r="40" fill="#FF8A65" opacity=".55"/>' : ''}`;
  if (k === 'sierra') out += `<g opacity="${.55 + p * .35}"><polygon points="-20,300 90,120 170,230 250,90 360,260 450,130 560,240 660,150 680,300" fill="#9FB3C8"/><polygon points="90,120 110,150 70,150" fill="#fff"/><polygon points="250,90 275,128 228,128" fill="#fff"/><polygon points="450,130 470,160 430,160" fill="#fff"/></g>`;
  out += [[30, 40, 1, 48], [0, 95, .8, 62], [-120, 30, 1.2, 80]].map(([dx, y, s, dur], j) => `<g class="mb-cloud" style="animation-duration:${dur}s;animation-delay:-${j * 17}s"><g transform="translate(${dx},${y}) scale(${s})" opacity="${.65 + p * .3}"><ellipse cx="40" cy="20" rx="34" ry="14" fill="#fff"/><ellipse cx="62" cy="12" rx="22" ry="14" fill="#fff"/><ellipse cx="22" cy="14" rx="16" ry="11" fill="#fff"/></g></g>`).join('');
  if (reach(3)) out += rainbow;
  if (k === 'selva' && reach(1)) out += `<g class="fadein" opacity="0">${[0, 1].map(macaw).join('')}</g>`;
  if (k === 'sierra' && reach(2)) out += `<g class="fadein" opacity="0">${condor}</g>`;
  out += `<g class="mb-float">` + islandBase(L);
  const br = pos(COLS - 1, L.rows - 1, L);
  if (reach(3) && k !== 'sierra') out += waterfall(br.x + 8, br.y + H / 2 + D - 2);
  const cells = [];
  for (let r = 0; r < L.rows; r++) for (let c = 0; c < COLS; c++) cells.push({ c, r, i: r * COLS + c });
  cells.sort((a, b) => (a.c + a.r) - (b.c + b.r) || a.c - b.c);
  for (const { c, r, i } of cells) {
    const { x, y } = pos(c, r, L);
    if (i >= n) {
      out += tileSVG(i, x, y, null, art, true, sel);
      if (i === n && k === 'sierra' && reach(3)) out += `<g class="fadein" opacity="0"><ellipse cx="${x}" cy="${y}" rx="40" ry="18" fill="#4FA3E0"/><ellipse cx="${x - 6}" cy="${y - 3}" rx="22" ry="7" fill="#90CAF9" opacity=".7"/></g>`;
      else if (i === n) out += `<g transform="translate(${x},${y})"><ellipse cx="0" cy="0" rx="16" ry="8" fill="#9E9E9E"/><rect x="-16" y="-14" width="32" height="14" fill="#B0B0B0"/><ellipse cx="0" cy="-14" rx="16" ry="8" fill="#BDBDBD"/><ellipse cx="0" cy="-14" rx="11" ry="5" fill="${agua ? '#4FA3E0' : '#C9B48F'}"/><path d="M-14 -14 L-14 -34 L14 -34 L14 -14" stroke="#7B5233" stroke-width="3" fill="none"/><path d="M-18 -34 L0 -44 L18 -34Z" fill="#B23A77"/></g>`;
      else out += `<g transform="translate(${x - 8},${y + 2})"><circle r="10" cx="0" cy="-8" fill="#4CB85A"/><circle r="8" cx="12" cy="-6" fill="#3FA34D"/></g>`;
      out += '</g>';
      continue;
    }
    const q = P[i];
    out += tileSVG(i, x, y, q, art, false, sel);
    const g0 = `<g transform="translate(${x},${y + 4})">`;
    const grow = anim === i ? 'grow' : '';
    if (q.flor) out += `${g0}<g class="${grow}"><g class="sway" style="animation-delay:-${(i * 0.7) % 4}s">${TREE[art.trees[i % art.trees.length]]}</g></g></g>`;
    else if (q.etapa === 4) out += `${g0}<g class="sway ${grow}">${ARBOLITO}</g></g>`;
    else if (q.etapa === 3) out += `${g0}<g class="sway ${grow}">${q.seca ? dry(PLANTON) : PLANTON}</g></g>`;
    else if (q.etapa === 2) out += `${g0}<g class="sway ${grow}">${q.seca ? dry(sproutSVG) : sproutSVG}</g></g>`;
    else if (q.etapa === 1) out += `${g0}<g class="${grow}">${q.seca ? SEED.replace('#5CC272', '#C9A94E') : SEED}</g></g>`;
    if (q.seca) out += `<g transform="translate(${x},${y - 46})"><rect x="-64" y="-12" width="128" height="20" rx="10" fill="#FFF3E0" stroke="#E0A458" stroke-width="1.5"/><text x="0" y="3" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="11" fill="#9A5A12">💧 Necesita ser regada</text></g>`;
    if (q.arbolito && !q.listo) out += `<g transform="translate(${x},${y - 58})"><rect x="-34" y="-12" width="68" height="20" rx="10" fill="#fff" stroke="#EED67A" stroke-width="1.5"/><text x="0" y="3" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="11" fill="#7A5200">⏳ ${fmtShort(q.faltaMs / 1000)}</text></g>`;
    if (q.arbolito && q.listo) out += `<g transform="translate(${x},${y - 22})">${dropSVG}</g>`;
    if (anim === i) out += `<ellipse class="ring" cx="${x}" cy="${y}" rx="40" ry="20" fill="none" stroke="#C5F0A4" stroke-width="5"/>`;
    out += '</g>';
  }
  const treeAt = P.map((q, i) => q.flor ? i : -1).filter(i => i >= 0);
  const spot = j => cellOf(treeAt[j % Math.max(1, treeAt.length)], L);
  if (treeAt.length) {
    if (k === 'selva') {
      if (reach(0)) { const a = cellOf(Math.min(5, n - 1), L); out += `<g class="fadein" opacity="0">${[0, 1, 2].map(j => butterfly(j === 1 ? '#42A5F5' : '#1E88E5', `M${a.x - 120 + j * 40} ${a.y - 40} c 40 -50, 90 30, 140 -10 s 60 -40, 20 -70 s -110 10, -160 80 z`, 9 + j * 2, j)).join('')}</g>`; }
      if (reach(2)) { const a = spot(0), b = spot(3); out += `<g class="fadein" opacity="0">${monkey(a.x + 14, a.y - 44)}${monkey(b.x - 12, b.y - 46)}</g>`; }
    }
    if (k === 'sierra') {
      if (reach(0)) { const a = spot(1); out += `<g class="fadein" opacity="0">${hummingbird(a.x - 20, a.y - 60, 0)}${hummingbird(a.x + 40, a.y - 30, 1)}</g>`; }
      if (reach(1)) { const a = spot(2), b = spot(5); out += `<g class="fadein" opacity="0">${vicuna(a.x + 24, a.y + 12, 0)}${vicuna(b.x - 22, b.y + 14, 1)}</g>`; }
    }
    if (k === 'neblina') {
      if (reach(0)) out += treeAt.filter((_, j) => j % 3 === 1).map(i => { const a = cellOf(i, L); return `<g class="fadein" opacity="0">${orchidPatch(a.x + 26, a.y + 6)}</g>`; }).join('');
      if (reach(1)) { const a = spot(1), b = spot(4); out += `<g class="fadein" opacity="0">${gallito(a.x + 12, a.y - 56)}${gallito(b.x - 10, b.y - 50)}</g>`; }
      if (reach(2)) { const a = spot(2); out += `<g class="fadein" opacity="0">${bear(a.x + 16, a.y + 16)}</g>`; }
    }
    if (k === 'lomas') {
      if (reach(0)) out += treeAt.filter((_, j) => j % 2 === 0).map(i => { const a = cellOf(i, L); return `<g class="fadein" opacity="0">${flowerPatch(a.x + 24, a.y + 6, '#FFD600')}</g>`; }).join('');
      if (reach(1)) { const a = spot(1); out += `<g class="fadein" opacity="0">${fox(a.x + 22, a.y + 14)}</g>`; }
      if (reach(2)) { const b = pos(COLS - 1, L.rows - 1, L); out += `<g class="fadein" opacity="0">${sealion(b.x + 40, b.y + 40)}${sealion(b.x + 70, b.y + 20)}</g>`; }
    }
    if (k === 'titicaca') {
      if (reach(0)) out += treeAt.filter((_, j) => j % 2 === 1).map(i => { const a = cellOf(i, L); return `<g class="fadein" opacity="0">${flowerPatch(a.x + 24, a.y + 6, '#AB47BC')}</g>`; }).join('');
      if (reach(1)) { const b = pos(COLS - 1, L.rows - 1, L); out += `<g class="fadein" opacity="0">${flamingo(b.x + 46, b.y + 46, 0)}${flamingo(b.x + 74, b.y + 30, 1)}${flamingo(b.x + 22, b.y + 62, 0)}</g>`; }
      if (reach(2)) { const a = spot(1); out += `<g class="fadein" opacity="0">${vicuna(a.x + 24, a.y + 12, 0)}</g>`; }
    }
    if (k === 'seco') {
      if (reach(0)) { const a = spot(0); out += `<g class="fadein" opacity="0">${hummingbird(a.x - 18, a.y - 58, 0)}${hummingbird(a.x + 36, a.y - 36, 1)}</g>`; }
      if (reach(1)) { const a = spot(2); out += `<g class="fadein" opacity="0">${fox(a.x + 22, a.y + 14)}</g>`; }
      if (reach(2)) { const a = cellOf(Math.min(5, n - 1), L); out += `<g class="fadein" opacity="0">${[0, 1].map(j => butterfly('#FBC02D', `M${a.x - 100 + j * 40} ${a.y - 40} c 40 -50, 90 30, 140 -10 s 60 -40, 20 -70 s -110 10, -160 80 z`, 10 + j * 2, j)).join('')}</g>`; }
    }
    if (k === 'manglar') {
      if (reach(0)) out += treeAt.filter((_, j) => j % 2 === 1).map(i => { const a = cellOf(i, L); return `<g class="fadein" opacity="0">${crab(a.x + 22, a.y + 10)}</g>`; }).join('');
      if (reach(1)) { const a = spot(0), b = spot(3); out += `<g class="fadein" opacity="0">${heron(a.x - 24, a.y + 16)}${heron(b.x + 24, b.y + 14)}</g>`; }
      if (reach(2)) { const b = pos(0, L.rows - 1, L); out += `<g class="fadein" opacity="0">${croc(b.x - 40, b.y + 60)}</g>`; }
    }
  }
  out += `</g>`;
  if (k === 'neblina') out += `<g opacity="${.5 - p * .25}">${[0, 1].map(j => `<g class="mb-cloud" style="animation-duration:${70 + j * 30}s;animation-delay:-${j * 30}s"><ellipse cx="200" cy="${300 + j * 60}" rx="240" ry="20" fill="#fff"/></g>`).join('')}</g>`;
  return out;
}

const MB_CSS = `
.mb{display:grid;gap:12px;padding:14px 18px 24px;max-width:1100px;margin:0 auto}
.mb-h{display:flex;align-items:center;justify-content:space-between;gap:10px}
.mb-h h2{margin:0;font-family:Fredoka,sans-serif;font-weight:600;font-size:24px;color:#155E2B}
.mb-w{border:1.5px solid #8EC2EE;background:#EAF4FF;color:#1E4E74;border-radius:20px;padding:6px 12px;font-weight:900;font-size:14px;min-height:38px;cursor:pointer;font-family:inherit}
.mb-w.empty{background:#fff;color:#8A8270;border-color:#D9D3C4}
.mb-eco{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mb-mods{display:flex;gap:6px;flex-wrap:wrap}
.mb-mods button{position:relative;width:42px;height:42px;border-radius:50%;border:1.5px solid #D9E6DB;background:#fff;font-size:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.mb-mods button.on{background:#155E2B;border-color:#155E2B;box-shadow:0 0 0 3px #CDEBD5}
.mb-mods button.lk{opacity:.45;filter:grayscale(1)}
.mb-mods i{position:absolute;bottom:-8px;left:50%;transform:translateX(-50%);font-style:normal;font-size:9px;font-weight:900;background:#B23A77;color:#fff;border-radius:8px;padding:1px 5px;white-space:nowrap}
.mb-econ{font-family:Fredoka,sans-serif;font-weight:600;font-size:16px;color:#155E2B}
.mb-econ small{font-family:Nunito,sans-serif;font-weight:800;font-size:12px;color:#6B7A6F}
.mb-scene{position:relative;border-radius:18px;overflow:hidden;transition:background 1.5s}
.mb-scene svg{display:block;width:100%;height:auto;max-height:min(64vh,560px)}
.mb-scene svg *{pointer-events:none}.mb-scene svg .tile,.mb-scene svg .tile *{pointer-events:auto}
.mb-scene .tile{cursor:pointer}.mb-scene .tile:hover .top{filter:brightness(1.07)}.mb-scene .sel .top{stroke:#fff;stroke-width:3}
.mb-cloud{animation:mbdrift linear infinite}@keyframes mbdrift{from{transform:translateX(-200px)}to{transform:translateX(860px)}}
.mb-float{animation:mbbob 6s ease-in-out infinite}@keyframes mbbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.mb-scene .sway{transform-box:fill-box;transform-origin:50% 100%;animation:mbsway 4.5s ease-in-out infinite}@keyframes mbsway{0%,100%{transform:rotate(-1.8deg)}50%{transform:rotate(1.8deg)}}
.mb-scene .grow{transform-box:fill-box;transform-origin:50% 100%;animation:mbgrow 1.1s cubic-bezier(.3,1.6,.5,1) both}@keyframes mbgrow{from{transform:scale(.1)}to{transform:scale(1)}}
.mb-scene .drop{animation:mbdb 1.4s ease-in-out infinite}@keyframes mbdb{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.mb-scene .ring{transform-box:fill-box;transform-origin:center;animation:mbring 1.2s ease-out forwards}@keyframes mbring{from{transform:scale(.2);opacity:.9}to{transform:scale(2.2);opacity:0}}
.mb-scene .wing{transform-box:fill-box;transform-origin:100% 50%;animation:mbflap .25s ease-in-out infinite alternate}.mb-scene .wing.r{transform-origin:0 50%}@keyframes mbflap{to{transform:scaleX(.25)}}
.mb-scene .fadein{animation:mbfin 1.6s ease forwards}@keyframes mbfin{from{opacity:0}to{opacity:1}}
.mb-scene .graze{transform-box:fill-box;transform-origin:80% 100%;animation:mbgraze 5s ease-in-out infinite}@keyframes mbgraze{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(22deg)}}
.mb-scene .swing{transform-box:fill-box;transform-origin:50% 0;animation:mbsw 2.6s ease-in-out infinite}@keyframes mbsw{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
.mb-scene .hop{animation:mbhop 2.4s ease-in-out infinite}@keyframes mbhop{0%,70%,100%{transform:translateY(0)}80%{transform:translateY(-6px)}}
.mb-scene .breathe{transform-box:fill-box;transform-origin:50% 100%;animation:mbbr 3.5s ease-in-out infinite}@keyframes mbbr{50%{transform:scale(1.03,1.05)}}
@media (prefers-reduced-motion:reduce){.mb *{animation:none!important;transition:none!important}.mb-scene .fadein{opacity:1!important}}
.mb-next{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid #CFE3D3;border-radius:16px;padding:10px 10px 10px 12px}
.mb-next .ic{font-size:24px;flex:none}.mb-next .tx{flex:1;min-width:0}
.mb-next .tx small{display:block;font-size:10.5px;font-weight:900;color:#8A8270;text-transform:uppercase;letter-spacing:.05em}
.mb-next .tx b{display:block;font-size:14px;line-height:1.25;color:#26312A}
.mb-next .more{border:0;background:none;color:#155E2B;font-weight:800;font-size:12px;text-decoration:underline;padding:2px 0 0;display:block;cursor:pointer;font-family:inherit}
.mb-go{border:0;background:#2E7D32;color:#fff;border-radius:12px;padding:10px 14px;font-weight:900;font-size:13.5px;min-height:42px;flex:none;cursor:pointer;font-family:inherit}
.mb-go.w{background:#2F7FBF}.mb-go.d{background:#C27A1E}
.mb-sheet{position:absolute;left:10px;right:10px;bottom:10px;max-height:86%;overflow-y:auto;background:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.2);display:grid;gap:8px;align-content:start;animation:mbup .25s ease;color:#26312A}
@media(min-width:900px){.mb-sheet{left:auto;width:380px;top:10px;bottom:auto;max-height:calc(100% - 20px)}}
@media(max-width:899px){.mb-sheet{position:fixed;left:8px;right:8px;bottom:8px;max-height:80vh;z-index:9000;box-shadow:0 -6px 40px rgba(0,0,0,.35)}.mb{padding:12px 12px 24px}.mb-h h2{font-size:22px}}
@keyframes mbup{from{transform:translateY(20px);opacity:0}}
.mb-sheet h3{margin:0;font-family:Fredoka,sans-serif;font-weight:600;font-size:17px;color:#155E2B;padding-right:30px}
.mb-sheet p{margin:0;font-weight:700;font-size:13px;color:#4E5A52;line-height:1.4}
.mb-x{position:absolute;right:10px;top:8px;border:0;background:#F1EEE6;border-radius:50%;width:30px;height:30px;font-weight:900;cursor:pointer}
.mb-btn{border:0;border-radius:12px;padding:11px;font-weight:900;font-size:14px;color:#fff;background:#2F7FBF;min-height:44px;cursor:pointer;font-family:inherit}
.mb-btn.g{background:#2E7D32}.mb-btn.o{background:#fff;color:#1E4E74;border:1.5px solid #8EC2EE}
.mb-newt{background:#155E2B;color:#fff;border-radius:10px;padding:6px 10px;font-weight:900;font-size:13px}
.mb-quote{background:#FFFBEA;border:1px solid #EED67A;border-radius:12px;padding:10px 12px}
.mb-quote>b{font-size:12.5px;color:#7A5200}
.mb-en{font-family:Fredoka,sans-serif;font-weight:500;font-size:16.5px!important;color:#1E2A22!important;line-height:1.35!important;margin-top:4px!important}
.mb-en b{color:#B23A77;font-weight:600}
.mb-say{border:0;background:#2F7FBF;color:#fff;border-radius:50%;width:30px;height:30px;font-size:14px;vertical-align:middle;margin-left:4px;cursor:pointer}
.mb-sheet details summary{cursor:pointer;font-weight:800;font-size:12px;color:#7A5200;margin-top:4px}
.mb-warn{background:#FFF3E0;border:1px solid #E0A458;border-radius:11px;padding:8px 10px;font-weight:800;font-size:12.5px;color:#7A4300}
.mb-nowater{background:#EAF4FF;border:1.5px solid #8EC2EE;border-radius:11px;padding:9px 10px;font-weight:700;font-size:12.5px;color:#1E4E74;display:grid;gap:7px}
.mb-path{list-style:none;margin:0;padding:0;display:grid;gap:5px}
.mb-path li{display:flex;align-items:center;gap:9px;border:1px solid #E6ECE4;border-radius:11px;padding:7px 9px;opacity:.6}
.mb-path li.ok{opacity:1;background:#F1F9F2;border-color:#BFE3C5}.mb-path li.now{opacity:1;background:#FFFBEA;border-color:#EED67A}
.mb-path .n{width:28px;height:28px;border-radius:50%;background:#F1EEE6;display:flex;align-items:center;justify-content:center;flex:none;font-weight:900}
.mb-path li.ok .n{background:#4CAF50;color:#fff}
.mb-path li>span:nth-child(2){flex:1;min-width:0}
.mb-path b{display:block;font-size:13px}.mb-path small{display:block;font-size:11.5px;font-weight:700;color:#6B7A6F}
.mb-path button{border:0;background:#2E7D32;color:#fff;border-radius:9px;padding:6px 11px;font-weight:900;font-size:12px;min-height:34px;cursor:pointer;font-family:inherit}
.mb-path em{font-style:normal;font-weight:900;font-size:12px;color:#7A5200}
.mb-riego{display:grid;gap:6px}
.mb-src{display:flex;align-items:center;gap:9px;border:1px solid #DCE8F3;border-radius:11px;padding:7px 9px;font-weight:800;font-size:13px}
.mb-src .ic{font-size:20px}.mb-src>span:nth-child(2){flex:1;min-width:0}
.mb-src button{border:0;background:#2F7FBF;color:#fff;border-radius:9px;padding:6px 10px;font-weight:900;font-size:12px;min-height:34px;cursor:pointer;font-family:inherit}
.mb-src.ok{background:#EAF4FF}.mb-src em{font-style:normal;font-weight:900;color:#1E4E74;font-size:12px}
.mb-td{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border:1px solid #E6ECE4;border-radius:12px;padding:8px 10px;background:#FAFCF9}
.mb-td .ic{font-size:22px;flex:none}.mb-td>span:nth-child(2){flex:1 1 180px}
.mb-td b{display:block;font-size:13.5px}.mb-td small{display:block;font-size:12px;font-weight:700;color:#5E6B62}
.mb-td button{border:0;background:#2E7D32;color:#fff;border-radius:10px;padding:7px 12px;font-weight:900;font-size:12.5px;min-height:36px;cursor:pointer;font-family:inherit}
.mb-toast{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:#155E2B;color:#fff;font-weight:900;font-size:14px;border-radius:14px;padding:9px 16px;box-shadow:0 8px 20px rgba(0,0,0,.25);max-width:94%;text-align:center;animation:mbup .3s ease;z-index:3}
.mb-home{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:linear-gradient(135deg,#EAF7EE,#EAF4FF);border:1.5px solid #9CCAF0;border-radius:16px;padding:12px 14px;margin:0 0 14px}
.mb-home .ic{font-size:28px}.mb-home .tx{flex:1 1 200px;min-width:0}
.mb-home b{display:block;font-size:14.5px;color:#155E2B}.mb-home small{display:block;font-size:12.5px;font-weight:700;color:#4E5A52}
`;
function mbCss() { if (document.getElementById('mb-css')) return; const el = document.createElement('style'); el.id = 'mb-css'; el.textContent = MB_CSS; document.head.appendChild(el); }

/* ── enlaces ── */
function mbParams(student, mod, actId) {
  let free = '';
  try { const gs = window.JUCUM_DATA.getGroupSettings(student.group); if (gs && gs.unlockMode === 'free') free = '&jucum_free=1'; } catch (e) {}
  try { if (window.JUCUM_AUD && window.JUCUM_AUD.es(student)) { const u = window.JUCUM_AUD.estado(student.id).ult; if (u) free += '&jucum_salto=' + u; } } catch (e) {}   // AUDITOR-DIAS-V1
  return `jucum_uid=${encodeURIComponent(student.id)}&jucum_mod=${encodeURIComponent(mod.id)}&jucum_act=${encodeURIComponent(actId)}&jucum_kind=grammar${free}`;
}
function mbRiegoHref(student, mod, p, modo) {
  if (modo === 'reto' && p.retoUrl) return p.retoUrl + '&' + mbParams(student, mod, 'riego-' + p.tema.tr.id);
  const u = p.tema.tr.url; if (!u) return null;
  return u + (u.indexOf('?') >= 0 ? '&' : '?') + mbParams(student, mod, 'riegoc-' + p.tema.tr.id);
}
function mbGoAct(student, mod, a) {
  if (!a) return;
  if (a.type === 'quizlet' || !a.url) { try { window.dispatchEvent(new CustomEvent('jucum-go', { detail: { view: 'practica' } })); } catch (e) {} return; }
  try { const h = linkFor(a, mod, student.id); if (h) openMat(h); } catch (e) {}
}
function mbOpen(href) { if (!href) return; try { openMat(href); } catch (e) { window.location.href = href; } }

/* ── recuerdo de lo que ya vio florecer (para celebrar una sola vez) ── */
function mbVisto(sid) { try { return (JSON.parse(localStorage.getItem('jucum_bosque_visto_v1') || '{}') || {})[sid] || {}; } catch (e) { return {}; } }
function mbMarcar(sid, keys) { try { const all = JSON.parse(localStorage.getItem('jucum_bosque_visto_v1') || '{}') || {}; const me = all[sid] = all[sid] || {}; keys.forEach(k => { me[k] = 1; }); localStorage.setItem('jucum_bosque_visto_v1', JSON.stringify(all)); } catch (e) {} }

function MiBosque({ student, onBack }) {
  mbCss();
  const B = window.JUCUM_BOSQUE;
  const [tick, setTick] = React.useState(0);
  const [cur, setCur] = React.useState(null);
  const [sel, setSel] = React.useState(-1);
  const [sheet, setSheet] = React.useState(null);   // 'p' | 'agua' | 'todo' | null
  const [anim, setAnim] = React.useState(-1);
  const [fresh, setFresh] = React.useState(false);
  const [toast, setToast] = React.useState('');
  React.useEffect(() => {
    const t = setInterval(() => setTick(x => x + 1), 30000);
    const f = () => setTick(x => x + 1);
    window.addEventListener('focus', f); document.addEventListener('visibilitychange', f);
    return () => { clearInterval(t); window.removeEventListener('focus', f); document.removeEventListener('visibilitychange', f); };
  }, []);
  const mo = B ? B.modelo(student) : null;
  React.useEffect(() => { try { B && B.avisar(student); } catch (e) {} }, [tick]);
  const okMo = !!(mo && mo.islas.length);
  const iActual = okMo ? Math.max(0, mo.islas.findIndex(x => x.actual)) : 0;
  const ci = cur == null ? iActual : cur;
  const isla = okMo ? (mo.islas[ci] || mo.islas[0]) : null;
  const esActual = ci === iActual;
  /* ¿floreció algo desde la última visita? → animación + su frase */
  React.useEffect(() => {
    if (!isla || isla.bloqueada) return;
    const visto = mbVisto(student.id);
    const nuevas = isla.parcelas.map((p, i) => ({ p, i })).filter(o => o.p.flor && !o.p.heredado && !visto[isla.mod.id + ':' + o.p.tema.tr.id]);
    const todas = isla.parcelas.filter(p => p.flor).map(p => isla.mod.id + ':' + p.tema.tr.id);
    if (nuevas.length) {
      const o = nuevas[nuevas.length - 1];
      setAnim(o.i); setToast('🌳 ¡Floreció un árbol nuevo!');
      setTimeout(() => { setSel(o.i); setFresh(true); setSheet('p'); setAnim(-1); }, 1400);
      setTimeout(() => setToast(''), 3200);
    }
    mbMarcar(student.id, todas);
  }, [ci, tick, okMo]);
  if (!okMo) return <main><div className="empty-state"><div className="icon">🌳</div>Tu bosque aparece cuando tu grupo tenga módulos abiertos.</div></main>;
  const sig = esActual ? B.siguientes(mo) : [];
  const ttl = o => { const t = o.p.tema, sp = o.p.siguiente ? mbPaso(o.p.siguiente, o.p.hechos, o.p.pasos) : null;
    return o.tipo === 'regar' ? { ico: '💧', b: `Riega T${t.num} · ${t.nombre}`, s: 'Reto del tema · usa 1 💧', bt: 'Regar', cls: 'w' }
      : o.tipo === 'agua' ? { ico: '💧', b: `Consigue agua para regar T${t.num}`, s: 'Lee, escucha o repasa vocabulario: cada actividad te da 1 💧 (hasta 3 al día)', bt: 'Conseguir', cls: 'w' }
      : o.tipo === 'seca' ? { ico: '💧', b: `T${t.num} necesita ser regada`, s: `Llevas ${o.p.diasSin} días sin practicarlo. Haz ${sp ? sp.k : 'el siguiente paso'} para que vuelva a crecer.`, bt: 'Ir', cls: 'd' }
      : o.tipo === 'seguir' ? { ico: sp ? sp.ico : '🌱', b: `T${t.num}: haz ${sp ? sp.k : 'el siguiente paso'}`, s: sp ? sp.grow + '.' : '', bt: 'Ir', cls: '' }
      : o.tipo === 'espera' ? { ico: '⏳', b: `T${t.num} descansa: riégalo en ${fmtShort(o.p.faltaMs / 1000)}`, s: 'Mientras tanto, sigue con otro tema.', bt: null }
      : { ico: '🌰', b: `Empieza T${t.num}: siembra su semilla`, s: 'Lee el Resumen para sembrar su semilla.', bt: 'Ir', cls: '' }; };
  const act = o => {
    if (o.tipo === 'agua') { setSheet('agua'); return; }
    if (o.tipo === 'regar') { setSel(isla.parcelas.indexOf(o.p)); setFresh(false); setSheet('p'); return; }
    mbGoAct(student, isla.mod, o.p.siguiente);
  };
  const svg = sceneSVG(isla, sel, anim, mo.agua, esActual);
  const p = sel >= 0 ? isla.parcelas[sel] : null;
  const fr = p ? mbFrase(p.tema) : null;
  const lockedSheet = isla.bloqueada;

  let sheetEl = null;
  if (sheet === 'agua') {
    const src = (mo.islas[iActual] || isla).input || [];
    const modA = (mo.islas[iActual] || isla).mod;
    sheetEl = <>
      <h3>💧 Consigue agua para tu bosque</h3>
      <p>El agua sale de <b>leer, escuchar y repasar vocabulario</b>. Cada actividad que practiques te da 1 💧 (hasta {B.AGUA_DIA} por día). Con 1 💧 riegas un tema.</p>
      <p>Hoy llevas <b>{mo.aguaHoy} de {B.AGUA_DIA}</b> 💧.</p>
      <div className="mb-riego">{src.map(a => { const hecho = !!mo.hechasHoy[modA.id + ':' + a.id]; return (
        <div key={a.id} className={'mb-src' + (hecho ? ' ok' : '')}><span className="ic">{{ story: '📗', reading: '📖', listening: '🎧', quizlet: '🔤' }[a.type] || '💧'}</span><span>{String(a.name || '').replace(/\s*·.*$/, '')}</span>{hecho ? <em>✓ hoy</em> : <button type="button" onClick={() => mbGoAct(student, modA, a)}>Ir · +1 💧</button>}</div>); })}</div>
    </>;
  } else if (sheet === 'todo') {
    sheetEl = <><h3>🧭 Lo que sigue en tu bosque</h3>{sig.map((o, j) => { const t = ttl(o); return <div key={j} className="mb-td"><span className="ic">{t.ico}</span><span><b>{t.b}</b><small>{t.s}</small></span>{t.bt && <button type="button" onClick={() => { setSheet(null); act(o); }}>{t.bt}</button>}</div>; })}</>;
  } else if (sheet === 'p' && p && !lockedSheet) {
    if (p.flor) {
      sheetEl = <>
        {fresh && <div className="mb-newt">🌳 ¡Floreció tu árbol!</div>}
        <h3>T{p.tema.num} · {p.tema.nombre}</h3>
        <div className="mb-quote"><b>📖 Ahora ya puedes leer esta frase</b>
          <p className="mb-en"><span dangerouslySetInnerHTML={{ __html: mbHl(fr.en) }} /> <button type="button" className="mb-say" aria-label="Escuchar" onClick={() => { try { const u = new SpeechSynthesisUtterance(fr.en.replace(/\*/g, '')); u.lang = 'en-US'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }}>🔊</button></p>
          <details><summary>Ver en español</summary><p style={{ fontStyle: 'italic' }}>{fr.es}</p></details></div>
        <p>🔑 {fr.why}</p>
      </>;
    } else {
      const pasos = p.tema.pasos;
      sheetEl = <>
        <h3>T{p.tema.num} · {p.tema.nombre}</h3>
        <p>🔑 {fr.why}</p>
        {p.seca && <div className="mb-warn">💧 Tu planta necesita ser regada: llevas {p.diasSin} días sin practicar este tema. Haz el siguiente paso para que vuelva a crecer. No pierdes lo que ya hiciste.</div>}
        <ol className="mb-path">
          {pasos.map((a, j) => { const ps = mbPaso(a, j, pasos.length); const ok = j < p.hechos; const now = !ok && j === p.hechos;
            return <li key={a.id} className={ok ? 'ok' : now ? 'now' : ''}><span className="n">{ok ? '✓' : ps.ico}</span><span><b>{ps.k}</b><small>{ps.grow}</small></span>{now && <button type="button" onClick={() => mbGoAct(student, isla.mod, a)}>Hacer</button>}</li>; })}
          <li className={p.arbolito ? 'now' : ''}><span className="n">💧</span><span><b>Riego · reto del tema</b><small>Florece tu árbol</small></span>{p.arbolito && !p.listo && <em>⏳ {fmtShort(p.faltaMs / 1000)}</em>}</li>
        </ol>
        {p.arbolito && p.listo && (mo.agua > 0
          ? <div className="mb-riego">
              <p>Pasaron dos noches: ¡ya puedes regarlo! Usa 1 💧 (tienes {mo.agua}).</p>
              {p.retoUrl && <button type="button" className="mb-btn" onClick={() => mbOpen(mbRiegoHref(student, isla.mod, p, 'reto'))}>🎯 Reto del tema · 5 preguntas tipo examen</button>}
              <button type="button" className={'mb-btn ' + (p.retoUrl ? 'o' : '')} onClick={() => mbOpen(mbRiegoHref(student, isla.mod, p, 'completa'))}>🌊 Repasar la práctica completa{p.retoUrl ? '' : ' · ' + mbPaso(p.tema.tr, pasos.length - 1, pasos.length).k}</button>
            </div>
          : <div className="mb-nowater"><span>💧 <b>No tienes agua para regar.</b> Consigue agua practicando una lectura, una escucha o tu Quizlet: cada una te da 1 💧.</span><button type="button" className="mb-btn" onClick={() => setSheet('agua')}>Ver cómo conseguir agua</button></div>)}
      </>;
    }
  }
  const first = sig[0], ft = first ? ttl(first) : null;
  const done = !isla.bloqueada && isla.parcelas.length && isla.parcelas.every(x => x.flor);
  return (
    <main className="mb" data-tut="bosque">
      <div className="mb-h"><h2>🌳 Mi bosque</h2><button type="button" className={'mb-w' + (mo.agua ? '' : ' empty')} title="Tu agua" onClick={() => { setCur(iActual); setSheet('agua'); }}>💧 {mo.agua}</button></div>
      <div className="mb-eco">
        <div className="mb-mods">{mo.islas.map((x, i) => <button key={i} type="button" className={(i === ci ? 'on ' : '') + (x.bloqueada ? 'lk' : '')} title={x.eco.n} aria-label={x.eco.n} onClick={() => { setCur(i); setSel(-1); setSheet(null); }}>{x.eco.e}{x.actual && <i>Ahora</i>}</button>)}</div>
        <span className="mb-econ">{isla.eco.n} <small>{isla.proximamente ? 'próximamente' : (isla.mod.emoji ? isla.mod.emoji + ' ' : '') + isla.mod.name}{esActual ? ' · tu módulo actual' : ''}{isla.bloqueada && !isla.proximamente ? ' · 🔒' : ''}</small></span>
      </div>
      <div className="mb-scene" style={{ background: skyOf(ECO_ART[isla.eco.k], isla.parcelas.length ? isla.parcelas.filter(x => x.flor).length / isla.parcelas.length : 0, isla.bloqueada) }}
        onClick={e => { const t = e.target.closest && e.target.closest('[data-i]'); if (t) { setSel(+t.getAttribute('data-i')); setFresh(false); setSheet('p'); } }}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { const t = e.target.closest && e.target.closest('[data-i]'); if (t) { e.preventDefault(); setSel(+t.getAttribute('data-i')); setFresh(false); setSheet('p'); } } }}>
        <svg viewBox={(typeof window !== 'undefined' && window.innerWidth < 600) ? '70 45 500 390' : '0 0 640 470'} role="img" aria-label={'Isla del ' + isla.eco.n} dangerouslySetInnerHTML={{ __html: svg }} />
        {toast && <div className="mb-toast">{toast}</div>}
        {sheetEl && <div className="mb-sheet"><button type="button" className="mb-x" aria-label="Cerrar" onClick={() => { setSheet(null); setSel(-1); setFresh(false); }}>✕</button>{sheetEl}</div>}
      </div>
      <div className="mb-next">
        {isla.bloqueada ? <><span className="ic">🔒</span><span className="tx"><b>{isla.proximamente ? 'Este ecosistema llegará con un módulo nuevo.' : 'Se abre cuando llegues a este módulo.'}</b></span></>
          : !esActual ? <><span className="ic">{done ? '🌈' : '🌱'}</span><span className="tx"><b>{done ? 'Lleno de vida. Toca un árbol para leer su frase.' : 'Toca una parcela para ver sus pasos.'}</b></span></>
          : ft ? <><span className="ic">{ft.ico}</span><span className="tx"><small>Lo que sigue</small><b>{ft.b}</b>{sig.length > 1 && <button type="button" className="more" onClick={() => setSheet('todo')}>Ver todo lo que sigue ({sig.length})</button>}</span>{ft.bt && <button type="button" className={'mb-go ' + ft.cls} onClick={() => act(first)}>{ft.bt}</button>}</>
          : <><span className="ic">🌈</span><span className="tx"><b>¡Tu bosque está lleno de vida! Todos sus temas están listos para el examen.</b></span></>}
      </div>
      {onBack && <button type="button" className="back-btn back-panel" onClick={onBack} style={{ justifySelf: 'start' }}>← Volver al inicio</button>}
    </main>
  );
}

/* 🏠 Tarjeta de Inicio: solo si hay algo que hacer en el bosque */
function BosqueHomeCard({ student, onGo }) {
  const B = window.JUCUM_BOSQUE;
  React.useEffect(() => { try { if (B && B.aplica(student)) B.avisar(student); } catch (e) {} }, []);
  if (!B || !B.aplica(student)) return null;
  mbCss();
  let o = null;
  try { o = B.siguientes(B.modelo(student)).filter(x => x.tipo === 'regar' || x.tipo === 'agua' || x.tipo === 'seca')[0] || null; } catch (e) {}
  if (!o) return null;
  const t = o.p.tema;
  const txt = o.tipo === 'regar' ? ['💧', `¡Tu planta ya se puede regar! · T${t.num} ${t.nombre}`, 'Riégala con el reto del tema y haz que florezca 🌸']
    : o.tipo === 'agua' ? ['💧', `T${t.num} ${t.nombre} está lista para regar`, 'Consigue agua: lee, escucha o repasa vocabulario (1 💧 por actividad)']
    : ['💧', `T${t.num} ${t.nombre} necesita ser regada`, `Llevas ${o.p.diasSin} días sin practicarlo: haz el siguiente paso para que vuelva a crecer`];
  return <div className="mb-home"><span className="ic">{txt[0]}</span><span className="tx"><b>{txt[1]}</b><small>{txt[2]}</small></span><button type="button" className="mb-go w" onClick={onGo}>Ir a Mi bosque</button></div>;
}
window.MiBosque = MiBosque;
window.BosqueHomeCard = BosqueHomeCard;

})();
