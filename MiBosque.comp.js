/* 🌳 MiBosque.comp.js · BOSQUE-V2 (31-dic-2026 · espejo «Interfaz del área de alumnos», Mi bosque aprobado por Ari el 23-dic)
 * Pantalla «Mi bosque» del alumno. Las reglas (semillas, riegos, sol, animales) están en bosque.js; aquí solo se dibuja.
 *  · Un bioma del Perú por módulo, siempre empezando por Tingo María. Cada tema es una planta con 8 etapas (assets/j2/p-*.webp).
 *  · Cuaderno de campo: ficha con dato verificado de cada planta, animal y lugar (fuentes en claude/plantas-florecen.md).
 *  · Las plantas y paisajes de los biomas 2 a 7 son provisionales; en A1 y A2 los animales son los mismos hasta tener las imágenes D01 a D04. */
(function () {
/* frase al florecer, con la gramática del tema. Clave = última práctica del tema */
const MB_FRASES = {
  't1-tr': ['*You* are strong, and *we* are a team!', 'Tú eres fuerte, ¡y somos un equipo!'],
  't2-tr': ['*I am* a student, and *I am* ready to learn.', 'Soy estudiante y estoy listo para aprender.'],
  't2b-tr': ['*Are you* ready? *Yes, you are!*', '¿Estás listo? ¡Sí, lo estás!'],
  'pre-possessive-adj-tr': ['*Your* effort is *your* power.', 'Tu esfuerzo es tu poder.'],
  'pre-a-an-plurals-tr': ['*A* seed is small, but *trees* are big.', 'Una semilla es pequeña, pero los árboles son grandes.'],
  'pre-this-that-tr': ['*This* is your forest, and *those* are your trees!', 'Este es tu bosque, ¡y esos son tus árboles!'],
  'pre-possessive-s-tr': ['*Today\'s* effort is *tomorrow\'s* success.', 'El esfuerzo de hoy es el éxito de mañana.'],
  'pre-there-is-are-tr': ['*There are* new trees in your forest today!', '¡Hay árboles nuevos en tu bosque hoy!'],
  'pre-the-tr': ['*The* sun is up, and *the* forest is green.', 'El sol salió y el bosque está verde.'],
  'pre-prep-place-tr': ['The answer is *in* your head, and the strength is *in* your heart.', 'La respuesta está en tu cabeza y la fuerza en tu corazón.'],
  'pre-ps-affirmative-tr': ['A good student *practices* every day.', 'Un buen estudiante practica todos los días.'],
  'pre-ps-negative-tr': ['A tree *doesn\'t grow* in one day. *Don\'t* stop!', 'Un árbol no crece en un día. ¡No te detengas!'],
  'pre-prep-time-tr': ['*In* the morning or *at* night, every minute counts.', 'En la mañana o en la noche, cada minuto cuenta.'],
  'pre-ps-yes-no-tr': ['*Do* you *like* your forest? *Yes, you do!*', '¿Te gusta tu bosque? ¡Sí!'],
  'pre-ps-wh-tr': ['*What do* you *want* to learn today?', '¿Qué quieres aprender hoy?'],
  'pre-pc-affirmative-tr': ['You *are learning*, and your forest *is growing*.', 'Estás aprendiendo y tu bosque está creciendo.'],
  'pre-pc-negative-tr': ['You *aren\'t giving up*. You *are growing*!', 'No te estás rindiendo. ¡Estás creciendo!'],
  'pre-can-tr': ['You *can* do it. Yes, you *can*!', 'Puedes hacerlo. ¡Sí, puedes!'],
  'pre-was-were-tr': ['Yesterday it *was* hard. Today it *is* easier.', 'Ayer fue difícil. Hoy es más fácil.'],
  'pre-past-verbs-tr': ['You *planted* a seed and you *watered* it. Great job!', 'Plantaste una semilla y la regaste. ¡Buen trabajo!'],
  'a1-adverbs-of-frequency-tr': ["I *always* try, and I *never* give up.", "Siempre lo intento y nunca me rindo."],
  'a1-negatives-and-questions-tr': ["*Do* you *believe* in yourself? Good trees *don't grow* in one day.", "¿Crees en ti? Los buenos árboles no crecen en un día."],
  'a1-routine-or-now-tr': ["I *practice* every day, and right now I *am growing*.", "Practico todos los días y ahora mismo estoy creciendo."],
  'a1-have-to-tr': ["You *don't have to* be perfect. You *have to* start.", "No tienes que ser perfecto. Tienes que empezar."],
  'a1-should-tr': ["You *should* be proud of your work.", "Deberías estar orgulloso de tu trabajo."],
  'a1-some-any-tr': ["*Some* days are hard, but *any* day is good to start.", "Algunos días son difíciles, pero cualquier día es bueno para empezar."],
  'a1-how-much-how-many-tr': ["*How many* words do you know today? More than yesterday!", "¿Cuántas palabras sabes hoy? ¡Más que ayer!"],
  'a1-requests-offers-tr': ["*Would you like* some help? You *can* always ask.", "¿Quieres ayuda? Siempre puedes pedirla."],
  'a1-possessives-tr': ["This forest is *yours*. You planted it!", "Este bosque es tuyo. ¡Tú lo sembraste!"],
  'a1-there-is-are-places-tr': ["*There is* a place for you in every conversation.", "Hay un lugar para ti en cada conversación."],
  'a1-instructions-directions-tr': ["*Take* one small step, then *turn* the page and *go* on.", "Da un paso pequeño, luego pasa la página y sigue."],
  'a1-comparatives-tr': ["You are *stronger than* you think.", "Eres más fuerte de lo que crees."],
  'a1-superlatives-tr': ["*The best* time to learn is now.", "El mejor momento para aprender es ahora."],
  'a1-was-were-ago-tr': ["A month *ago* this *was* only a seed.", "Hace un mes esto era solo una semilla."],
  'a1-past-regular-tr': ["You *planted* it, you *watered* it, and it *worked*.", "La sembraste, la regaste y funcionó."],
  'a1-past-irregular-tr': ["You *came*, you *took* your time, and you *did* it.", "Viniste, te tomaste tu tiempo y lo lograste."],
  'a1-did-didnt-tr': ["It was hard, but you *didn't stop*.", "Fue difícil, pero no te detuviste."],
  'a1-wh-questions-past-tr': ["*What did* you *learn* this week? *Who did* you *help*?", "¿Qué aprendiste esta semana? ¿A quién ayudaste?"],
  'a1-going-to-tr': ["I *am going to* speak English with confidence.", "Voy a hablar inglés con confianza."],
  'a1-will-tr': ["Don't worry, I*'ll* help you.", "No te preocupes, yo te ayudo."],
  'a1-want-need-would-like-to-tr': ["You don't *need to* run. You only *need to* continue.", "No necesitas correr. Solo necesitas continuar."],
  'a1-present-continuous-future-tr': ["I*'m meeting* my friends tomorrow, and we*'re speaking* English!", "Mañana me encuentro con mis amigos, ¡y hablaremos en inglés!"],
  'a2-past-continuous-tr': ["While others *were waiting*, you *were practicing*.", "Mientras otros esperaban, tú estabas practicando."],
  'a2-past-simple-vs-continuous-tr': ["I *was thinking* of stopping when I *understood* my first song.", "Estaba pensando en parar cuando entendí mi primera canción."],
  'a2-linking-a-story-tr': ["*First* it was only a seed. *Then* it rained. *In the end*, it was a forest.", "Primero era solo una semilla. Luego llovió. Al final, era un bosque."],
  'a2-quantifiers-tr': ["*A few* minutes every day make *a lot of* difference.", "Unos minutos cada día hacen una gran diferencia."],
  'a2-could-may-tr': ["*Could* you say that again? Good learners always ask.", "¿Podrías repetirlo? Los buenos estudiantes siempre preguntan."],
  'a2-must-have-to-tr': ["You *mustn't* give up, but you *don't have to* hurry.", "No debes rendirte, pero no tienes que apurarte."],
  'a2-future-forms-tr': ["I'm tired, but I*'ll* try once more. I*'m going to* finish this!", "Estoy cansado, pero lo intentaré una vez más. ¡Voy a terminar esto!"],
  'a2-will-might-tr': ["It *might* be difficult today, but it *will* be easier tomorrow.", "Tal vez hoy sea difícil, pero mañana será más fácil."],
  'a2-zero-first-conditional-tr': ["*If* you water a plant, it *grows*. *If* you practice, you *will grow* too.", "Si riegas una planta, crece. Si practicas, tú también crecerás."],
  'a2-time-clauses-tr': ["*When* you *look* back, you *will see* a whole forest.", "Cuando mires atrás, verás un bosque entero."],
  'a2-present-perfect-ever-never-tr': ["*Have* you *ever felt* proud of yourself? Today is a good day for that.", "¿Alguna vez te has sentido orgulloso de ti? Hoy es un buen día para eso."],
  'a2-present-perfect-just-already-yet-tr': ["You *have already learned* a lot, and you *haven't finished yet*!", "Ya has aprendido mucho, ¡y todavía no has terminado!"],
  'a2-present-perfect-for-since-tr': ["This tree *has lived* here *since* the day you started.", "Este árbol vive aquí desde el día en que empezaste."],
  'a2-present-perfect-vs-past-simple-tr': ["You *started* with one word. Now you *have written* your own sentences.", "Empezaste con una palabra. Ahora has escrito tus propias oraciones."],
  'a2-present-simple-vs-continuous-tr': ["Every day you *learn* something, and right now you *are growing*.", "Cada día aprendes algo, y ahora mismo estás creciendo."],
  'a2-comparing-tr': ["The road is *not as hard as* it looks.", "El camino no es tan difícil como parece."],
  'a2-too-enough-tr': ["It is never *too* late to learn, and you are strong *enough* to start.", "Nunca es demasiado tarde para aprender, y eres lo bastante fuerte para empezar."],
  'a2-relative-clauses-tr': ["A friend *who* listens to you is a real treasure.", "Un amigo que te escucha es un verdadero tesoro."],
};
const MB_GENERICAS = [['Small steps every day make a big forest.', 'Pequeños pasos cada día hacen un gran bosque.'], ['You are learning more than you think.', 'Estás aprendiendo más de lo que crees.']];
const mbEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mbHl = s => mbEsc(s).replace(/\*(.+?)\*/g, '<b>$1</b>');
/* ── biomas y cuaderno de campo: [inglés, español, científico, [[dato en inglés, en español]], clase de movimiento] ── */
const ESPP=['orq','hel','cac','tah'];
/* cuaderno de campo: datos verificados (fuentes en claude/plantas-florecen.md). [nombre en inglés, en español, nombre científico, datos [inglés, español]] */
const CPL=[['Orchid','Orquídea','Orchidaceae',[['Tingo María National Park has 242 kinds of orchids.','El Parque Nacional Tingo María tiene 242 especies de orquídeas.'],['Vanilla comes from an orchid.','La vainilla viene de una orquídea.'],['June to December is a good time to see orchids in the park.','De junio a diciembre es buena época para ver orquídeas en el parque.']]],
['Heliconia','Heliconia','Heliconia',[['The red parts are not flowers. They are special leaves! The real flowers are small and live inside.','Las partes rojas no son flores: ¡son hojas especiales! Las flores verdaderas son pequeñas y están adentro.'],['Hummingbirds drink its nectar and help it make new seeds.','Los colibríes beben su néctar y la ayudan a producir semillas.']]],
['Cacao tree','Cacao','Theobroma cacao',[['Chocolate starts here: cacao comes from the Amazon.','El chocolate empieza aquí: el cacao es originario de la Amazonía.'],['People in the Amazon used cacao about 5,000 years ago.','En la Amazonía ya usaban el cacao hace unos 5000 años.'],['Farmers grow cacao in Tingo María.','En Tingo María se cultiva cacao.']]],
['Yellow tahuarí','Tahuarí amarillo','Handroanthus serratifolius',[['From June to September, you can see its yellow flowers from a plane.','De junio a septiembre, sus flores amarillas se ven desde un avión.'],['Its wood is very heavy. It sinks in water!','Su madera es muy pesada. ¡Se hunde en el agua!']]]];
const CAM=[['Blue morpho','Mariposa morpho','Morpho',[['Its wings are not really blue. Light makes the color!','Sus alas no son azules de verdad: ¡la luz crea ese color!']]],
['Frog','Rana','Anura',[['Tingo María National Park has 33 kinds of amphibians.','El Parque Nacional Tingo María tiene 33 especies de anfibios.']]],
['Hummingbird','Colibrí','Trochilidae',[['It is the only bird that can fly backwards.','Es la única ave que puede volar hacia atrás.']]],
['Sloth','Perezoso','Folivora',[['It comes down from its tree about once a week.','Baja de su árbol más o menos una vez por semana.']]],
['Monkey','Mono','Primates',[['The yellow-tailed woolly monkey lives only in Peru. Some live in Huánuco!','El mono choro de cola amarilla vive solo en el Perú. ¡Algunos viven en Huánuco!']]],
['Andean cock-of-the-rock','Gallito de las rocas','Rupicola peruvianus',[['It is the national bird of Peru, and it lives in Tingo María.','Es el ave nacional del Perú y vive en Tingo María.']]]];
const CLU=[['Sleeping Beauty','La Bella Durmiente','Tingo María, Perú',[['This mountain looks like a sleeping woman.','Este cerro parece una mujer dormida.']]],
['The Cave of the Owls','Cueva de las Lechuzas','Tingo María, Perú',[['There are no owls here! The birds are oilbirds.','¡Aquí no hay lechuzas! Las aves son guácharos.']]]];
/* un bioma del Perú por módulo. a: [inglés, español, científico, datos, clase de movimiento]. Todos los niveles empiezan en Tingo María. Animales de Ari; k es la clave de sus archivos; paisajes y plantas de los otros seis, provisionales */
CAM.forEach((q,i)=>q[4]=i);
const D1=(a,b,c,e,f,m)=>[a,b,c,[[e,f]],m];
const BIO=[
{e:'⛰️',n:'Selva alta',l:'Tingo María, Huánuco',g:'#8ad03a',k:'',f:ESPP,p:CPL,a:CAM,s:CLU},
{k:0,e:'🌴',n:'Selva baja',l:'Pacaya Samiria, Loreto',g:'#8ad03a',f:['0a','0b'],
p:[D1('Giant water lily','Victoria amazónica','Victoria amazonica','Its leaves can be 3 meters wide!','¡Sus hojas pueden medir 3 metros de ancho!'),D1('Aguaje palm','Aguaje','Mauritia flexuosa','People and animals of the jungle eat its red fruit.','La gente y los animales de la selva comen su fruto rojo.')],
a:[D1('Pink dolphin','Delfín rosado','Inia geoffrensis','It is the biggest river dolphin in the world.','Es el delfín de río más grande del mundo.',3),D1('Macaw','Guacamayo','Ara','Macaws eat clay at the river, sometimes hundreds together!','Los guacamayos comen arcilla junto al río, ¡a veces cientos juntos!',2),D1('Jaguar','Otorongo','Panthera onca','It is the biggest cat in the Americas.','Es el felino más grande de América.',1)],
s:[['The jungle of mirrors','La selva de los espejos','Pacaya Samiria, Loreto',[['The water is like a mirror: you can see the sky in it.','El agua es como un espejo: puedes ver el cielo en ella.']]]]},
{k:1,e:'🏔️',n:'Andes',l:'Huascarán, Áncash',g:'#cdbf5c',f:['1a','1b'],
p:[D1('Queen of the Andes','Puya de Raimondi','Puya raimondii','It waits many years and flowers only once in its life.','Espera muchos años y florece una sola vez en su vida.'),D1('Cantuta','Cantuta','Cantua buxifolia','Many people call it the national flower of Peru.','Muchos la llaman la flor nacional del Perú.')],
a:[D1('Andean condor','Cóndor andino','Vultur gryphus','Its open wings can be 3 meters wide.','Sus alas abiertas pueden medir 3 metros.',2),D1('Vicuña','Vicuña','Vicugna vicugna','You can see it on the coat of arms of Peru.','Está en el escudo nacional del Perú.',3),D1('Spectacled bear','Oso de anteojos','Tremarctos ornatus','It is the only bear in South America.','Es el único oso de Sudamérica.',1)],
s:[['Huascarán','Nevado Huascarán','Áncash, Perú',[['It is the highest mountain in Peru.','Es la montaña más alta del Perú.']]]]},
{k:3,e:'🌊',n:'Costa y mar',l:'Paracas, Ica',g:'#f0d48a',f:['3a','3b'],
p:[D1('Amancaes flower','Flor de amancaes','Ismene amancaes','It grows only in Peru. It appears in June with the winter fog.','Crece solo en el Perú. Aparece en junio, con la neblina del invierno.'),D1('Native cotton','Algodón nativo','Gossypium barbadense','It is not always white: it can be brown, green or lilac!','No siempre es blanco: ¡puede ser marrón, verde o lila!')],
a:[D1('Humboldt penguin','Pingüino de Humboldt','Spheniscus humboldti','Penguins live in Peru! Look for them in Paracas.','¡En el Perú viven pingüinos! Búscalos en Paracas.',1),D1('Sea lion','Lobo marino','Otaria byronia','More than 2,000 sea lions live in Paracas.','En Paracas viven más de 2000 lobos marinos.',3),D1('Sea turtle','Tortuga marina','Chelonioidea','Five kinds of sea turtles visit Paracas.','Cinco especies de tortugas marinas llegan a Paracas.',4)],
s:[['Paracas','Reserva de Paracas','Ica, Perú',[['The desert meets the sea here. You can see 216 kinds of birds.','Aquí el desierto se junta con el mar. Hay 216 especies de aves.']]]]},
{k:4,e:'🦀',n:'Manglar',l:'Tumbes',g:'#7db56a',f:['4a','4b'],
p:[D1('Red mangrove','Mangle rojo','Rhizophora mangle','Its long roots look like legs in the water.','Sus raíces largas parecen piernas en el agua.'),D1('Black mangrove','Mangle salado','Avicennia germinans','It can live in salt water. Its leaves push the salt out!','Puede vivir en agua salada. ¡Sus hojas botan la sal!')],
a:[D1('American crocodile','Cocodrilo de Tumbes','Crocodylus acutus','It is in danger. Peru works to protect it.','Está en peligro. El Perú trabaja para protegerlo.',1),D1('Mangrove crab','Cangrejo del manglar','Ucides occidentalis','This red crab lives in the mud between the roots.','Este cangrejo rojo vive en el barro, entre las raíces.',4),D1('Crab-eating raccoon','Perrito conchero','Procyon cancrivorus','Its name is true: it loves crabs!','Su nombre en inglés es cierto: ¡le encantan los cangrejos!',3)],
s:[['The mangroves of Tumbes','Manglares de Tumbes','Tumbes, Perú',[['It is the biggest mangrove forest in Peru.','Es el bosque de manglar más grande del Perú.']]]]},
{k:5,e:'🦩',n:'Lago Titicaca',l:'Puno',g:'#7fc36a',f:['5a','5b'],
p:[D1('Totora reed','Totora','Schoenoplectus tatora','The Uros people build islands with this plant!','¡Los uros construyen islas con esta planta!'),D1('Quinoa','Quinua','Chenopodium quinoa','It is a food from the Andes. Today the world eats it.','Es un alimento de los Andes. Hoy lo come todo el mundo.')],
a:[D1('Titicaca water frog','Rana gigante del Titicaca','Telmatobius culeus','This giant frog lives only in and near this lake.','Esta rana gigante vive solo en este lago y sus alrededores.',1),D1('Titicaca grebe','Zambullidor del Titicaca','Rollandia microptera','It is a bird, but it cannot fly. It swims very well!','Es un ave, pero no puede volar. ¡Nada muy bien!',3),D1('Flamingo','Parihuana','Phoenicopterus chilensis','It is pink because of its food.','Es rosada por lo que come.',4)],
s:[['Lake Titicaca','Lago Titicaca','Puno, Perú',[['This big lake is about 3,800 meters above the sea.','Este gran lago está a unos 3800 metros sobre el mar.']]]]},
{k:6,e:'🌵',n:'Bosque seco',l:'Pómac, Lambayeque',g:'#d9b45a',f:['6a','6b'],
p:[D1('Algarrobo tree','Algarrobo','Neltuma pallida','People make a sweet syrup with its fruit: algarrobina.','Con su fruto se hace un jarabe dulce: la algarrobina.'),D1('Ceibo tree','Ceibo','Ceiba trichistandra','Its big green trunk keeps water for the dry months.','Su gran tronco verde guarda agua para los meses secos.')],
a:[D1('Sechuran fox','Zorro costeño','Lycalopex sechurae','This small fox also eats fruit and seeds.','Este zorro pequeño también come frutos y semillas.',3),D1('White-winged guan','Pava aliblanca','Penelope albipennis','People thought it was gone for 100 years. In 1977, they found it again!','Por 100 años creyeron que ya no existía. ¡En 1977 la encontraron otra vez!',1),D1('Peruvian plantcutter','Cortarrama peruana','Phytotoma raimondii','This little bird is in danger. The Pómac forest protects it.','Esta avecita está en peligro. El bosque de Pómac la protege.',2)],
s:[['Pómac Forest','Bosque de Pómac','Lambayeque, Perú',[['It has the biggest group of algarrobo trees in Peru.','Tiene el grupo más grande de algarrobos del Perú.']]]]}];
const IMG = 'assets/j2/';
const mbCC = b => ({ p: BIO[b].p, a: BIO[b].a, l: BIO[b].s }), mbBio = i => i % BIO.length, mbFondo = b => `url(${IMG}b-${BIO[b].k === '' ? 'cerro' : BIO[b].k}.webp)`, mbAni = (b, k) => `${IMG}an-${BIO[b].k}${k}.webp`;
const mbDi = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/\*/g, '')); u.lang = 'en-US'; u.rate = .85; speechSynthesis.speak(u); } catch (e) {} };
const mbLee = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }, mbPon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const MB_CSS = `.mbq .ec{display:flex;gap:8px;flex:none}
.mbq .ec button{width:52px;height:52px;border-radius:50%;font-size:25px;background:#e3e9f0}
.mbq .ec .on{background:var(--lv);outline:3px solid var(--deep);outline-offset:-3px}
.mbq .acb{display:flex;align-items:flex-end;gap:8px;background:var(--lv);color:var(--li);border-radius:20px;padding:0 14px 0 6px;flex:none;min-height:112px}
.mbq .acb>div{flex:1;align-self:center;padding:10px 0;display:grid;gap:8px}
.mbq .acb b{font:600 18px/1.2 Fredoka,sans-serif}
.mbq .acb .go{margin:0!important;background:#fff;color:#14213d;min-height:44px}
.mbq .acb .ani{margin:6px 0 0!important}
.mbq .esc{position:relative;border-radius:22px;overflow:hidden;flex:none;background:var(--gr)}
.mbq .esf{position:absolute;left:0;right:0;top:0;height:calc(var(--t) + 2px);background:var(--bg) center bottom/cover;transition:filter .8s}
.mbq .esc:not(.so){background:color-mix(in srgb,var(--gr) 72%,#8b9a8b)}
.mbq .esc:not(.so) .esf{filter:saturate(.45) brightness(.93)}
.mbq .esc .sol{position:absolute;right:8px;top:6px;width:74px;height:74px;display:grid;place-items:center;z-index:2}
.mbq .sol img{width:70px;display:block;animation:mbk-nubv2 7s ease-in-out infinite alternate}
.mbq .so .sol img{animation:mbk-late 2.8s ease-in-out infinite}
@keyframes mbk-nubv2{to{transform:translateX(-16px)}}
@keyframes mbk-late{50%{transform:scale(1.1) rotate(14deg)}}
.mbq .plx{position:relative;display:block;width:var(--w);height:calc(var(--w)*1.25)}
.mbq .plx i{position:absolute;inset:0;background-size:800% 100%;background-position:calc(var(--i)*100%/7) 0;transition:filter .8s}
.mbq .plx .a{clip-path:inset(0 0 12% 0);transform-origin:50% 88%;animation:mbk-mec 3.4s ease-in-out var(--d,0s) infinite alternate}
.mbq .plx .z{clip-path:inset(87.8% 0 0 0)}
.mbq .esc:not(.so) .plx .a{filter:saturate(.42) brightness(1.04);animation-name:mbk-mecd}
@keyframes mbk-mecd{from{transform:rotate(-1deg) scaleY(.93)}to{transform:rotate(3deg) scaleY(.9)}}
.mbq .esc.rd .ok .plx::after{content:"✨";position:absolute;right:0;top:2px;font-size:22px;animation:mbk-late 1.9s var(--d,0s) infinite}
.mbq .go2{background:#ffffff40!important;color:inherit!important}
.mbq .ec .cerr{opacity:.45;font-size:18px}
.mbq .avx{background:#fff0ee;border:3px solid #d3303a;border-radius:20px;padding:13px 15px;display:grid;gap:7px;flex:none;color:#5d1016}
.mbq .avx b{font:600 18px/1.2 Fredoka,sans-serif}
.mbq .avx p{margin:0;font-weight:700}
.mbq .avx .go{margin:2px 0 0!important;background:#c3202b;color:#fff}
.mbq .rojo{color:#b0141f;font-weight:800;background:#fff0ee;border-radius:14px;padding:10px 13px;margin:0}
.mbq .ojo2{background:#fff0b8;border-radius:14px;padding:10px 13px;text-align:left}
.mbq .sml{position:absolute;left:12px;top:12px;display:grid;gap:5px;justify-items:start;max-width:62%}
.mbq .sml b{font:600 17px/1.15 Fredoka,sans-serif;color:#0b2a55;background:#ffffffc4;border-radius:12px;padding:3px 9px}
.mbq .sml span{white-space:nowrap;background:#fff;color:#14213d;border-radius:12px;padding:3px 10px;font-weight:800;font-size:14px}
.mbq .plg2{position:absolute;left:4px;right:4px;top:calc(var(--t) - 14px);display:grid;z-index:1}
.mbq .ptl2{display:grid;justify-items:center;align-content:start;gap:1px;padding:0 3px;color:#0c2a16;text-align:center;font-size:13px;line-height:1.15;position:relative}
.mbq .ptl2 .plx{margin-bottom:-2px}
.mbq .ptl2 b{font-weight:800;font-size:13px;line-height:1.12;overflow-wrap:anywhere}
.mbq .ptl2 small{font-size:12.5px;font-weight:800;background:#ffffffd9;border-radius:9px;padding:1px 7px}
.mbq .ptl2.ag small{background:#0b5cb0;color:#fff}
.mbq .ptl2.ok small{background:#fff}
@keyframes mbk-mec{from{transform:rotate(-2.6deg)}to{transform:rotate(2.6deg)}}
.mbq .pop>.plx{animation:mbk-popp .8s cubic-bezier(.3,1.7,.5,1)}
@keyframes mbk-popp{0%{transform:scale(.72)}55%{transform:scale(1.2)}100%{transform:none}}
.mbq .ptl2.pop.ok::after{content:"🌸 🌸 🌸";position:absolute;top:-6px;font-size:20px;animation:mbk-flyx 1.5s both}
@keyframes mbk-flyx{0%{opacity:0;transform:translateY(26px) scale(.5)}30%{opacity:1}100%{opacity:0;transform:translateY(-34px) scale(1.2)}}
.mbq .can{position:absolute;left:-6px;top:-30px;z-index:3;animation:mbk-canr 1.25s ease-in-out both;pointer-events:none}
@keyframes mbk-canr{0%{opacity:0;transform:translate(-22px,-14px)}20%{opacity:1;transform:none}40%,85%{opacity:1;transform:rotate(20deg)}100%{opacity:0;transform:rotate(0)}}
.mbq .can i{position:absolute;left:72px;top:26px;width:8px;height:12px;border-radius:50% 50% 50% 50%/65% 65% 40% 40%;background:#2fa8ff;opacity:0;animation:mbk-gta .55s linear .45s 2}
.mbq .can i:nth-of-type(2){left:80px;animation-delay:.58s}
.mbq .can i:nth-of-type(3){left:64px;animation-delay:.68s}
.mbq .can i:nth-of-type(4){left:76px;animation-delay:.78s}
@keyframes mbk-gta{0%{opacity:1;transform:none}100%{opacity:0;transform:translateY(52px)}}
.mbq .esc .an img{width:44px;display:block}
.mbq .esc .an{position:absolute;min-width:40px;min-height:40px;z-index:2}
.mbq .an0{left:8%;top:96px;animation:mbk-mari 9s ease-in-out infinite alternate}
@keyframes mbk-mari{25%{transform:translate(60px,-26px)}50%{transform:translate(130px,30px)}75%{transform:translate(200px,-10px)}100%{transform:translate(40px,120px)}}
.mbq .an1{right:4%;bottom:6px;animation:mbk-salt 2.8s infinite}
@keyframes mbk-salt{0%,70%,100%{transform:none}84%{transform:translate(-12px,-22px)}}
.mbq .an2{left:56%;top:52px;animation:mbk-mari 13s ease-in-out infinite alternate-reverse}
.mbq .an3{left:3%;bottom:8px;animation:mbk-mec 5s infinite alternate}
.mbq .an4{left:42%;bottom:8px;animation:mbk-salt 4s infinite}
.mbq .an5{left:38%;top:110px;animation:mbk-salt 3.4s 1s infinite}
@media(prefers-reduced-motion:reduce){.mbq .esc *,.mbq .can{animation:none!important}
}
.mbq .esb{height:12px;border-radius:9px;background:#e6ebf3;overflow:hidden}
.mbq .esb i{display:block;height:100%;min-width:12px;border-radius:9px;background:var(--lv)}
.mbq .esf2{margin:0;text-align:center}
.mbq .ecu{display:flex;align-items:center;justify-content:center;gap:12px;background:#fff3c4;border-radius:16px;padding:11px;font:600 18px Fredoka,sans-serif}
.mbq .ecu i{font-style:normal}
.mbq .chf{display:flex;flex-wrap:wrap;gap:6px}
.mbq .chf span{background:var(--l2);border-radius:10px;padding:4px 10px;font-weight:800;font-size:14.5px}
.mbq .dat{background:#fff3c4;border-radius:18px;padding:13px 15px;display:grid;gap:5px}
.mbq .dat small{font-weight:800;color:#7a4a00;font-size:14px}
.mbq .dat b{font:600 19px/1.28 Fredoka,sans-serif}
.mbq .dat p{margin:0;font-weight:700;color:#6a1fc9}
.mbq .dat>div{display:flex;flex-wrap:wrap;gap:4px 16px}
.mbq .datx{background:#eef6e6;border-radius:16px;padding:11px 14px;font-weight:700}
.mbq .pfr{margin:0}
.mbq .cmpo{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mbq .cm2{grid-template-columns:1fr 1fr}
.mbq .ficl{flex-direction:column;text-align:center}
.mbq .ficl .lug{width:100%!important;height:auto!important;aspect-ratio:2.1;background-size:cover;background-position:center;font-size:60px}
.mbq .cm2 .lug{width:100%!important}
.mbq .cm3{grid-template-columns:repeat(3,1fr)}
.mbq .cbi{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;flex:none}
.mbq .cbi button{flex:none;min-width:84px;display:grid;justify-items:center;gap:1px;padding:7px 9px;border-radius:16px;background:#eef3fa;color:#14213d;font-size:13.5px;font-weight:800}
.mbq .cbi i{font-style:normal;font-size:27px;line-height:1.15}
.mbq .cbi .on{background:var(--l2);outline:3px solid var(--deep);outline-offset:-3px}
.mbq .cbh{height:130px;border-radius:18px;background-size:cover;background-position:center 70%;display:flex;align-items:flex-end;padding:9px;flex:none}
.mbq .cbh span{background:#fff;color:#14213d;border-radius:12px;padding:5px 11px;font-weight:700;font-size:15px}
.mbq .cbh b{display:block;font:600 19px/1.1 Fredoka,sans-serif}
.mbq .lgb{position:absolute;left:10px;top:calc(var(--t) - 44px);z-index:2;background:#fff;color:#14213d;border-radius:10px;padding:2px 9px;font-size:13px;font-weight:800;max-width:calc(100% - 82px)}
.mbq .cmpo button{background:#f1f6fc;border-radius:16px;padding:9px 5px;display:grid;justify-items:center;align-content:end;gap:4px;min-height:112px;font-size:14px;line-height:1.15;color:#14213d}
.mbq .cmpo .nov>:first-child{filter:brightness(0) opacity(.2)}
.mbq .cmpo img{max-width:80px;object-fit:contain}
.mbq .lug{display:grid;place-items:center;border-radius:14px;background:center 80%/cover;font-size:34px;max-width:100%}
.mbq .esc .cerb{position:absolute;left:12%;right:24%;top:calc(var(--t)*.42);height:calc(var(--t)*.34);z-index:1}
.mbq .esc .cuab{position:absolute;right:12px;top:calc(var(--t) - 62px);width:46px;height:46px;border-radius:14px;background:#fff;font-size:24px;z-index:3;box-shadow:0 3px 9px #0003}
.mbq .dst{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mbq .dst>div{border-radius:18px;padding:13px 10px;text-align:center;display:grid;justify-items:center;align-content:start;gap:4px;position:relative}
.mbq .dst .no{background:#fff0e2}
.mbq .dst .si{background:#dcf7e2}
.mbq .dst>div>span:first-child{font-size:38px;line-height:1.1}
.mbq .dst>div>span:first-child em{font-style:normal}
.mbq .dst b{font:600 17px/1.15 Fredoka,sans-serif}
.mbq .dst p{margin:0;line-height:1.3}
.mbq .pal .plx{filter:saturate(.45) brightness(1.08)}
.mbq .fic{display:flex;align-items:center;justify-content:center;gap:16px;background:linear-gradient(#d9f3ff,#dff3c8);border-radius:20px;padding:12px;min-height:150px}
.mbq .fic>div{display:grid;gap:1px;min-width:0}
.mbq .fic>div b{font:600 22px/1.1 Fredoka,sans-serif}
.mbq .fic i{font-size:15px;color:#3f4d66}
.mbq .fic .plx i{color:inherit}
.mbq .fic small{font-weight:700;color:#3f4d66}
.mbq{display:grid;gap:14px}.mbq button{color:inherit}.mbq .x2b{display:grid;gap:14px}
.mbq .ec{overflow-x:auto;padding:3px}.mbq .ec button{flex:none;position:relative}
.mbq .esc{padding-bottom:70px}.mbq .plg2{position:relative;left:auto;right:auto;top:auto;padding-top:calc(var(--t) - 14px);margin:0 4px;row-gap:12px}
.mbq .ptl2{background:none;min-width:0}.mbq .ptl2 b{background:#ffffffa8;border-radius:9px;padding:1px 6px}.mbq .plx{flex:none}
.mbq .fic .plx{flex:none}.mbq .lil{flex:none;align-self:flex-end}.mbq .ptl2 small{white-space:nowrap;color:#14213d;opacity:1;margin-top:3px}.mbq .ptl2.ag small{color:#fff}.mbq .can img{display:block}.mbq .hz{background:#eef6e6;border-radius:16px;padding:12px 15px;font-weight:700;margin:0}
.mbq .lst{display:grid;gap:8px}.mbq .lst>div{display:flex;align-items:center;gap:12px;background:#f1f6fc;border-radius:16px;padding:9px 13px}.mbq .lst i{font-style:normal;font-size:25px;filter:grayscale(1);opacity:.45}.mbq .lst .ok i{filter:none;opacity:1}.mbq .lst .ok{background:#dcf7e2}.mbq .lst span{font-weight:800;line-height:1.2}.mbq .lst small{display:block;font-weight:700;font-size:14px;color:#3f4d66}
.mbq .frz{background:#f0e9ff;border-radius:18px;padding:13px 15px;display:grid;gap:5px}.mbq .frz small{font-weight:800;font-size:14px;color:#4b2ea8}.mbq .frz b.q{font:600 19px/1.28 Fredoka,sans-serif}.mbq .frz b.q b{color:#6a1fc9}.mbq .frz p{margin:0;font-weight:700;color:#6a1fc9}
.mbq h4{font:600 19px/1.2 Fredoka,sans-serif;margin:0}.mbq p{margin:0}.mbq .cmpo button{min-width:0}.mbq .cmpo .lug{background-size:cover}
.pc .mbq .acb{min-height:124px}@media(max-width:380px){.mbq .ptl2 b{font-size:12.5px}}
`;
function mbCss() { if (document.getElementById('mb-css')) return; const el = document.createElement('style'); el.id = 'mb-css'; el.textContent = MB_CSS; document.head.appendChild(el); }

/* ── enlaces ── */
function mbParams(student, mod, actId, nombre) {
  let x = '';
  try { const gs = window.JUCUM_DATA.getGroupSettings(student.group); if (gs && gs.unlockMode === 'free') x = '&jucum_free=1'; } catch (e) {}
  try { if (window.JUCUM_AUD && window.JUCUM_AUD.es(student)) { const u = window.JUCUM_AUD.estado(student.id).ult; if (u) x += '&jucum_salto=' + u; } } catch (e) {}   // AUDITOR-DIAS-V1
  return `jucum_uid=${encodeURIComponent(student.id)}&jucum_mod=${encodeURIComponent(mod.id)}&jucum_act=${encodeURIComponent(actId)}&jucum_kind=grammar&jucum_group=${encodeURIComponent(student.group || '')}&jucum_name=${encodeURIComponent(nombre)}${x}`;
}
function mbRiego(student, o, nn) {   // { isla, p }
  const { p, isla } = o, t = p.tema, n = nn || Math.min(3, p.riegos + 1), b = mbBio(isla.idx), i = isla.parcelas.indexOf(p), f = BIO[b].f;
  if (p.banco) return `riego.html?t=${encodeURIComponent(t.tr.id)}&n=${n}&l=${{ 'pre-a1': 'p', a1: 'a1', a2: 'a2' }[student.level]}&im=p-${f[i % f.length]}&e=${p.vis}&` + mbParams(student, isla.mod, mbClave(t, n, p), 'Riego ' + n + ' · ' + t.nombre);
  const a = t.practicas[Math.min(n, t.practicas.length) - 1]; if (!a.url) return null;   // tema sin preguntas propias: se riega repitiendo sus ejercicios
  return a.url + (a.url.includes('?') ? '&' : '?') + mbParams(student, isla.mod, n === 3 ? 'riegoc-' + t.tr.id : mbClave(t, n, p), 'Riego ' + n + ' · ' + t.nombre);
}
const mbClave = (t, n) => window.JUCUM_BOSQUE.claveRiego(t, n);
function mbRegar(student, L) {
  const H = L.map(o => mbRiego(student, o)).filter(Boolean).sort((a, b) => /^riego/.test(b) - /^riego/.test(a)); if (!H.length) return;
  try { sessionStorage.setItem('jucum_riego_q', JSON.stringify(H.filter(h => /^riego/.test(h)))); } catch (e) {}
  location.href = H[0];
}
function mbIr(student, mod, a) { try { const h = a && linkFor(a, mod, student.id); if (h) openMat(h); else jIr('practica'); } catch (e) { jIr('practica'); } }
const mbStory = mod => (mod.activities || []).find(a => (a.type === 'story' || a.type === 'dialog') && a.url && !a.extra);

/* ── piezas ── */
const MbPlanta = ({ e, sp, w, b, d }) => <span className="plx" style={{ '--w': w + 'px', '--i': e, '--d': (d || 0) + 's' }} aria-hidden="true">{['a', 'z'].map(k => <i key={k} className={k} style={{ backgroundImage: `url(${IMG}p-${BIO[b].f[sp % BIO[b].f.length]}.webp)` }}></i>)}</span>;
const MbImg = ({ g, k, w, b, v }) => g === 'p' ? <MbPlanta e={v ? 7 : 1} sp={k} w={w} b={b} /> : g === 'a' ? <img src={mbAni(b, k)} alt="" style={{ height: w }} /> : <span className="lug" style={{ width: w * 1.5, height: w, backgroundImage: mbFondo(b) }}>{k ? '🦇' : ''}</span>;
function MbDato({ d, pre }) {
  const [es, setEs] = React.useState(pre);
  return <div className="dat"><small>🌎 Did you know?</small><b lang="en">{d[0]}</b>{es && <p>{d[1]}</p>}<div><button type="button" className="lk" onClick={() => mbDi(d[0])}>🔊 Escuchar</button>{!pre && <button type="button" className="lk" onClick={() => setEs(!es)}>{es ? 'Ocultar español' : 'Ver en español'}</button>}</div></div>;
}
function MbFrase({ t, pre }) {
  const f = MB_FRASES[t.tr.id] || MB_GENERICAS[t.num % MB_GENERICAS.length], [es, setEs] = React.useState(pre);
  return <div className="frz"><small>📖 Con este tema ya puedes leer</small><b className="q" lang="en" dangerouslySetInnerHTML={{ __html: mbHl(f[0]) }} />{es && <p>{f[1]}</p>}<div><button type="button" className="lk" onClick={() => mbDi(f[0])}>🔊 Escuchar</button>{!pre && <button type="button" className="lk" onClick={() => setEs(!es)}>{es ? 'Ocultar español' : 'Ver en español'}</button>}</div></div>;
}
/* ¿cuántos datos descubrió? plantas: una por cada florecida de esa especie · animales: por día con Extras · 2.º lugar: al completar el bosque */
function mbHay(isla, b, g, k) {
  if (!isla || isla.bloqueada) return 0; const q = mbCC(b)[g][k];
  if (g === 'p') return Math.min(q[3].length, isla.parcelas.filter((p, i) => i % BIO[b].p.length === k && p.flor).length);
  if (g === 'a') return k < isla.animales ? q[3].length : 0;
  return k === 0 || isla.llena ? q[3].length : 0;
}

/* ── aviso de examen cercano ── */
function mbExamen(student, isla) {
  try {
    const F = window.JUCUM_EXAMFLOW, J = window.JUCUM_DAY, inf = isla && F && F.infoForModule(student, isla.mod), a = inf && inf.phase === 'announced' && !inf.paused && !inf.parte2 ? inf.ann : null; if (!a || !a.date) return null;
    const hoy = J.today(), d = Math.round((Date.parse(a.date) - Date.parse(hoy)) / 864e5); if (d < 0 || d > 12) return null;
    const falta = isla.parcelas.filter(p => !p.flor); if (!falta.length) return null;
    const nd = x => new Date(x + 'T12:00:00Z').toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', timeZone: 'UTC' }), lim = J.add(a.date, -4);
    return { d, falta, sinTerminar: falta.filter(p => !p.arbolito), dia: nd(a.date), lim: nd(lim), tarde: lim < hoy, n: isla.parcelas.length };
  } catch (e) { return null; }
}

function MiBosque({ student, onBack }) {
  mbCss();
  const B = window.JUCUM_BOSQUE, pre = student.level === 'pre-a1', pc = jPc();
  const [tick, setTick] = React.useState(0), [cur, setCur] = React.useState(null), [ven, setVen] = React.useState(null), [pop, setPop] = React.useState({}), [msg, setMsg] = React.useState('');
  React.useEffect(() => {
    const f = () => setTick(x => x + 1), t = setInterval(f, 30000), E = ['focus', 'jucum-bosque', 'jucum-data', 'pageshow'];
    E.forEach(e => window.addEventListener(e, f)); document.addEventListener('visibilitychange', f);
    return () => { clearInterval(t); E.forEach(e => window.removeEventListener(e, f)); document.removeEventListener('visibilitychange', f); };
  }, []);
  const mo = B ? B.modelo(student) : null, ok = !!(mo && mo.islas.length), ia = ok ? Math.max(0, mo.islas.findIndex(x => x.actual)) : 0;
  const isla = ok ? mo.islas[cur == null ? ia : cur] || mo.islas[ia] : null, b = isla ? mbBio(isla.idx) : 0, Z = BIO[b];
  /* lo que creció desde la última visita se ve crecer una vez; si floreció, se abre su ficha */
  const firma = isla ? isla.parcelas.map(p => p.vis).join('') : '';
  React.useEffect(() => {
    if (!isla || isla.bloqueada || !isla.parcelas.length) return;
    const K = 'jucum_bosque_visto_v2', T = mbLee(K, {}), me = T[student.id] = T[student.id] || {}, N = {}, nuevas = []; let floro = null;
    isla.parcelas.forEach((p, i) => { const k = isla.mod.id + ':' + p.tema.tr.id, a = me[k]; if (a != null && p.vis > a) { nuevas.push(i); N[i] = a; if (p.flor && !p.heredado) floro = p; } me[k] = p.vis; });
    mbPon(K, T); if (!nuevas.length) return;
    setPop(N); const t1 = setTimeout(() => setPop(o => { const q = {}; Object.keys(o).forEach(i => { q[i] = 'ya'; }); return q; }), 700), t2 = setTimeout(() => { setPop({}); if (floro) setVen(v => v || { k: 'p', p: floro.tema.tr.id, nueva: 1 }); }, 2100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isla && isla.mod.id, firma]);
  if (!ok) return <div className={'j2 cu' + (pc ? ' pc' : '')} data-l={student.level}><div className="j2ini"><div className="c"><h4>Tu bosque aparece cuando tu grupo tenga un módulo abierto</h4></div></div></div>;

  const act = isla.actual, P = isla.parcelas, sed = act ? mo.regar : mo.regar.filter(o => o.isla === isla), n = sed.length, espera = P.some(p => p.arbolito && !p.listo), so = isla.sol, ex = act ? mbExamen(student, isla) : null;
  const cr = P.find(p => p.hechos > 0 && !p.flor && !p.arbolito), nueva = P.find(p => !p.hechos && !p.flor), story = mbStory(isla.mod), hizo = mo.regadas > 0 || mo.sembradas > 0;
  const Bt = { story: ['📗 Leer una story', () => mbIr(student, isla.mod, story)], riego: [`💧 Regar ${n > 1 ? n + ' plantas' : 'ahora'}`, () => mbRegar(student, sed)], prac: ['✏️ Practicar otra cosa', () => jIr('practica')] };
  let tx, bs;
  if (!act && isla.llena) { if (!so) { tx = 'Este bosque sigue vivo, pero le falta sol.'; bs = [['📗 Leer una story de este módulo', Bt.story[1]]]; } else if (!isla.radiante) { tx = '¡Salió el sol! Con 1 o 2 ejercicios de este módulo brillará más.'; bs = [['✏️ Repasar un tema', () => mbIr(student, isla.mod, P[0].tema.tr)]]; } else { tx = '¡Míralo! Está radiante porque volviste a cuidarlo.'; bs = [['Volver a mi módulo', () => setCur(null)]]; } }
  else if (!so && story) { tx = hizo ? 'Tus plantas crecen, pero sin sol están débiles.' : 'Primero, el sol. Toda planta lo necesita para crecer fuerte.'; bs = n ? [Bt.story, Bt.riego] : [Bt.story]; }
  else if (n) { tx = n > 1 ? `${n} plantas tienen sed.` : `«${sed[0].p.tema.nombre}» tiene sed.`; bs = [Bt.riego]; }
  else if (cr) { tx = `«${cr.tema.nombre}» crece con cada ejercicio.`; bs = [['✏️ Seguir con este tema', () => mbIr(student, isla.mod, cr.siguiente)]]; }
  else if (nueva && mo.semillas === 0) { tx = 'Hoy ya sembraste 2 temas. Mañana puedes sembrar 2 más.'; bs = [Bt.prac]; }
  else if (nueva) { tx = `Te toca sembrar «${nueva.tema.nombre}».`; bs = [['📘 Leer su resumen', () => mbIr(student, isla.mod, nueva.siguiente)]]; }
  else if (mo.sed.length) { tx = `Ya regaste ${B.MAX_RIEGOS} plantas hoy. Las demás beben mañana.`; bs = [Bt.prac]; }
  else if (espera) { tx = 'Tus plantas ya bebieron. Vuelve mañana.'; bs = [Bt.prac]; }
  else { tx = '¡Tu bosque está completo!'; bs = [['🎓 Ver mi examen', () => jIr('exam')]]; }
  const est = p => p.flor ? '🌸 Florecida' : p.listo ? `💧 Riego ${p.riegos + 1}/3` : p.arbolito ? 'Riego mañana' : p.hechos ? `Paso ${p.hechos} de ${p.pasos}` : act && mo.semillas === 0 ? '🌙 Mañana' : 'Por sembrar';
  const colsN = pc ? 4 : 3, top = pc ? 190 : 168, w = pc ? 98 : 88, ani = Z.a.slice(0, isla.animales), hoyS = mo.semillas == null ? 'Siembra cuando quieras' : mo.semillas === 2 ? 'Hoy puedes sembrar 2 temas' : mo.semillas ? 'Hoy puedes sembrar 1 tema más' : 'Mañana siembras 2 más';
  const abre = v => { setMsg(''); setVen(v); }, cierra = () => setVen(null);
  const Ven = ({ t, children }) => <JVentana student={student} titulo={t} onClose={cierra}><div className="mbq">{children}</div></JVentana>;

  let V = null;
  if (ven && ven.k === 'p') {
    const i = P.findIndex(p => p.tema.tr.id === ven.p), p = P[i], np = Z.p.length, k = i % np, E = Z.p[k];
    if (p && p.flor) { const f = Math.max(0, P.slice(0, i + 1).filter((z, x) => x % np === k && z.flor).length - 1); V = Ven({ t: ven.nueva ? '🌸 ¡Tu planta floreció!' : p.tema.nombre, children: <>
      <div className="fic"><MbPlanta e={7} sp={i} w={130} b={b} /><div><small>{ven.nueva ? p.tema.nombre : 'Tu planta es'}</small><b>{E[1]}</b><i>{E[2]}</i></div></div><MbDato key={'d' + i} d={E[3][f % E[3].length]} pre={pre} /><MbFrase key={'f' + i} t={p.tema} pre={pre} />
      <button type="button" className="go" onClick={() => abre({ k: 'cam', b: isla.idx })}>📓 Mi cuaderno de campo</button>
      {p.real && <><h4>Ver sus riegos</h4><div className="aufila">{[1, 2, 3].map(z => { const h = mbRiego(student, { isla, p: Object.assign({}, p, { vis: 3 + z }) }, z); return h ? <button type="button" key={z} onClick={() => { try { sessionStorage.removeItem('jucum_riego_q'); } catch (x) {} location.href = h; }}>💧 Riego {z}</button> : null; })}</div></>}</> }); }
    else if (p) { const Fi = (y, e, a, z) => <div className={y ? 'ok' : ''}><i>{e}</i><span>{a}<small>{z}</small></span></div>, np2 = p.pasos - 1; V = Ven({ t: p.tema.nombre, children: <>
      <div className="fic"><MbPlanta e={p.vis} sp={i} w={118} b={b} /><div><small>{p.hechos ? 'Está creciendo' : 'Aquí crecerá'}</small><b>{p.hechos > 1 ? E[1] : 'Una planta del Perú'}</b></div></div>
      <div className="lst">{Fi(p.hechos > 0, '🌰', 'La semilla', 'Termina el resumen')}{Fi(p.arbolito, '🌿', 'Crece', `Aprueba sus ${np2} ejercicios`)}{Fi(false, '💧', `Riegos: ${p.riegos} de 3`, 'Un repaso corto por día')}{Fi(so, '☀️', so ? 'Está fuerte: tiene sol' : 'Está débil: le falta sol', 'Una story le da sol por 2 días')}</div>
      {p.listo && sed.some(o => o.p === p) ? <button type="button" className="go" onClick={() => mbRegar(student, sed.filter(o => o.p === p))}>💧 Regar ahora</button>
        : p.listo ? <p className="hz">Hoy ya regaste {B.MAX_RIEGOS} plantas. Esta bebe mañana.</p>
        : p.arbolito ? <p className="hz">{p.porque === 'intentos' ? 'Ya usaste tus 2 intentos de hoy. Mañana puedes volver a intentarlo.' : 'Mañana puedes regarla.'}</p>
        : !p.hechos && act && mo.semillas === 0 ? <p className="hz">🌙 Hoy ya sembraste 2 temas. Este se abre mañana, así lo aprendes con calma.</p>
        : <button type="button" className="go" onClick={() => mbIr(student, isla.mod, p.siguiente)}>{p.hechos ? '✏️ Seguir con este tema' : '📘 Leer su resumen'}</button>}</> }); }
  } else if (ven && ven.k === 'sol') V = Ven({ t: 'Primero, el sol', children: <>
    <div className="dst"><div className="no"><span><em className="pal"><MbPlanta e={6} sp={1} w={74} b={b} /></em></span><b>Solo ejercicios ☁️</b><p>Tu inglés crece, pero débil.</p></div><div className="si"><span><MbPlanta e={7} sp={1} w={74} b={b} /></span><b>Ejercicios y stories ☀️</b><p>Tu inglés crece fuerte.</p></div></div>
    <div className="ecu"><b>📗 1 story</b><i>=</i><b>☀️ 2 días de sol</b></div>{story && <button type="button" className="go" onClick={Bt.story[1]}>📗 Leer una story</button>}</> });
  else if (ven && ven.k === 'fic') { const { g, i: k, b: bi } = ven, q = mbCC(mbBio(bi))[g][k], nn = mbHay(mo.islas[bi], mbBio(bi), g, k), bb = mbBio(bi);
    const comparte = () => { const F = window.JUCUM_FORUM, d = q[3][Math.max(0, nn - 1)]; try { F.createPost(student.group, { authorId: student.id, authorName: student.fullName, authorRole: 'student', title: '🌎 ' + q[0], body: d[0] + '\n\n' + d[1], mediaUrl: null, mediaKind: null }); setMsg('ok'); } catch (e) { setMsg('mal'); } };
    V = Ven({ t: q[1], children: <><div className={'fic fic' + g}><MbImg g={g} k={k} w={g === 'p' ? 126 : 118} b={bb} v={1} /><div><b lang="en">{q[0]}</b><i>{q[2]}</i><small>{BIO[bb].e} {BIO[bb].n}</small></div></div>
      {q[3].slice(0, nn).map((d, i) => <MbDato key={g + bi + k + i} d={d} pre={pre} />)}{nn < q[3].length && <p className="datx">🔒 Haz florecer otra planta de esta especie y descubre algo más.</p>}
      {msg === 'ok' ? <p className="hz" role="status">✓ Se publicó en el Foro de tu grupo.</p> : msg === 'conf' ? <><p className="hz">Tu grupo verá este dato con tu nombre. ¿Lo publicas?</p><button type="button" className="go" onClick={comparte}>Sí, publicar</button><button type="button" className="lk" onClick={() => setMsg('')}>No, volver</button></> : window.JUCUM_FORUM && student.group && !(window.JUCUM_FORUM.isMuted && window.JUCUM_FORUM.isMuted(student.id)) ? <button type="button" className="go" onClick={() => setMsg('conf')}>Compartir en el Foro</button> : null}
      <button type="button" className="lk" onClick={() => abre({ k: 'cam', b: bi })}>Ver mi cuaderno de campo</button></> }); }
  else if (ven && ven.k === 'cam') { const G = [['p', 'Plantas'], ['a', 'Animales'], ['l', 'Lugares']], cu = i => G.reduce((a, [g]) => a + mbCC(mbBio(i))[g].filter((_, k) => mbHay(mo.islas[i], mbBio(i), g, k)).length, 0), L = mo.islas.slice(0, BIO.length), X = L[ven.b] || isla, xi = X.idx, xb = mbBio(xi), T = G.reduce((a, [g]) => a + mbCC(xb)[g].length, 0);
    V = Ven({ t: 'Mi cuaderno de campo', children: <><p>Un viaje por el Perú: cada módulo es un lugar distinto. Ya descubriste <b>{L.reduce((a, x) => a + cu(x.idx), 0)}</b> tesoros.</p>
      <div className="cbi">{L.map(x => <button type="button" key={x.idx} className={x === X ? 'on' : ''} onClick={() => abre({ k: 'cam', b: x.idx })}><i>{x.bloqueada ? '🔒' : BIO[mbBio(x.idx)].e}</i>{BIO[mbBio(x.idx)].n}</button>)}</div>
      <div className="cbh" style={{ backgroundImage: mbFondo(xb) }}><span><b>{BIO[xb].n}</b>{BIO[xb].l}</span></div>
      {X.bloqueada ? <p className="datx">🔒 Llegas a este lugar con el módulo «{X.mod.name}».</p> : <><p>Llevas <b>{cu(xi)} de {T}</b>. Las plantas se descubren al florecer, y los animales, con las actividades Extra.</p>
        {G.map(([g, t]) => <React.Fragment key={g}><h4>{t}</h4><div className={'cmpo ' + (mbCC(xb)[g].length % 3 ? 'cm2' : 'cm3')}>{mbCC(xb)[g].map((q, k) => { const y = mbHay(X, xb, g, k); return <button type="button" key={k} disabled={!y} className={y ? '' : 'nov'} aria-label={y ? q[1] : 'Por descubrir'} onClick={() => abre({ k: 'fic', g, i: k, b: xi })}><MbImg g={g} k={k} w={g === 'p' ? 62 : 58} b={xb} v={1} /><b>{y ? q[1] : '¿?'}</b></button>; })}</div></React.Fragment>)}</>}</> }); }
  else if (ven && ven.k === 'ex' && ex) V = Ven({ t: 'Qué necesitas para dar tu examen', children: <><p><b>Llevas {ex.n - ex.falta.length} de {ex.n} plantas florecidas.</b> Con todas, completas las prácticas de tu módulo.</p>
    <div className="lst"><div className={ex.sinTerminar.length ? '' : 'ok'}><i>✏️</i><span>Ejercicios<small>{ex.tarde ? 'Cuanto antes' : 'Hasta el ' + ex.lim}</small></span></div><div><i>💧</i><span>Riega 3 días<small>Un repaso corto por día</small></span></div><div><i>🎓</i><span>Tu examen<small>{ex.dia}</small></span></div></div>
    {ex.sinTerminar.length > 0 && <><h4>Te falta terminar</h4><div className="chf">{ex.sinTerminar.map(p => <span key={p.tema.tr.id}>{p.tema.nombre}</span>)}</div></>}<p className="rojo">Si no llegas a tu apto antes del examen, esperarías otra fecha.</p>
    <button type="button" className="go" onClick={() => jIr('practica')}>Ir a mi práctica</button><button type="button" className="lk" onClick={() => jIr('mensajes')}>Escribir a mi teacher</button></> });

  return <div className={'j2 cu' + (pc ? ' pc' : '')} data-l={student.level}><div className="j2ini j2pag" style={pc ? { maxWidth: 860 } : undefined}><main className="mbq" data-tut="bosque">
    {ex && <div className="avx"><b>⚠️ Tu examen es el {ex.dia} y {ex.falta.length === 1 ? 'te falta 1 planta por florecer' : `te faltan ${ex.falta.length} plantas por florecer`}.</b><p>{ex.tarde ? 'Termina cuanto antes y cuéntale a tu teacher cómo vas.' : ex.sinTerminar.length ? `Termina sus ejercicios hasta el ${ex.lim}. Si no, puede que no llegues a darlo.` : 'Riégalas todos los días para llegar a tiempo.'}</p><button type="button" className="go" onClick={() => abre({ k: 'ex' })}>¿Qué significa esto?</button></div>}
    <div className="ec">{mo.islas.map((x, i) => <button type="button" key={i} className={x === isla ? 'on' : x.bloqueada ? 'cerr' : ''} aria-label={`${x.mod.name}: ${BIO[mbBio(i)].n}${x.bloqueada ? ', cerrado' : ''}`} aria-pressed={x === isla} onClick={() => x.bloqueada ? abre({ k: 'cam', b: i }) : setCur(i === ia ? null : i)}>{x.bloqueada ? '🔒' : BIO[mbBio(i)].e}</button>)}</div>
    <div className="acb"><JHtml tag="span" className="lil" h={JUI().tira('p03-lillibella-bosque', 112, 'Lillibella')} /><div><b aria-live="polite">{tx}</b>{bs.map(([t, f], i) => <button type="button" key={t} className={'go' + (i ? ' go2' : '')} onClick={f}>{t}</button>)}</div></div>
    <div className={'esc' + (so ? ' so' : '') + (isla.radiante ? ' rd' : '')} style={{ '--t': top + 'px', '--gr': Z.g, '--bg': mbFondo(b) }}>
      <span className="esf" aria-hidden="true"></span><button type="button" className="cerb" aria-label={Z.s[0][1]} onClick={() => abre({ k: 'fic', g: 'l', i: 0, b: isla.idx })}></button>
      <button type="button" className="sol" aria-label={so ? 'Hay sol' : 'Falta el sol'} onClick={() => abre({ k: 'sol' })}><img src={`${IMG}b-${so ? 'sol' : 'nube'}.webp`} alt="" /></button>
      <div className="sml"><b>{isla.mod.emoji} {isla.mod.name}</b><span>{isla.llena ? '🌸 Bosque completo' : act ? hoyS : '🌱 Aún puede crecer'}</span></div><span className="lgb">{Z.e} {Z.n} · {Z.l.split(', ').pop()}</span>
      <button type="button" className="cuab" aria-label="Mi cuaderno de campo" onClick={() => abre({ k: 'cam', b: isla.idx })}>📓</button>
      {ani.map((q, i) => <button type="button" key={i} className={'an an' + q[4]} aria-label={q[1]} onClick={() => { mbDi(q[0]); abre({ k: 'fic', g: 'a', i, b: isla.idx }); }}><img src={mbAni(b, i)} alt="" /></button>)}
      <div className="plg2" style={{ gridTemplateColumns: `repeat(${colsN},1fr)` }}>{P.map((p, i) => <button type="button" key={p.tema.tr.id} className={'ptl2 ' + (p.flor ? 'ok' : p.listo ? 'ag' : '') + (pop[i] === 'ya' ? ' pop' : '')} onClick={() => abre({ k: 'p', p: p.tema.tr.id })}>{typeof pop[i] === 'number' && p.riegos > 0 && <span className="can" aria-hidden="true"><img src={IMG + 'b-regadera.webp'} width="84" alt="" /><i></i><i></i><i></i><i></i></span>}<MbPlanta e={typeof pop[i] === 'number' ? pop[i] : p.vis} sp={i} w={w} b={b} d={+(i * .37 % 1.6).toFixed(2)} /><b>{p.tema.nombre}</b><small>{est(p)}</small></button>)}</div>
    </div>
    {V}
  </main></div></div>;
}
window.MiBosque = MiBosque;
})();
