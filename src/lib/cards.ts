export type Rarity = "common" | "rare" | "epic" | "legendary" | "mythic";

export type Art =
  | "cube"
  | "ship"
  | "ball"
  | "ufo"
  | "wave"
  | "robot"
  | "spider"
  | "swing"
  | "spike"
  | "saw"
  | "gear"
  | "block"
  | "slab"
  | "orb"
  | "pad"
  | "portal"
  | "coin"
  | "star"
  | "moon"
  | "diamond"
  | "key"
  | "chest"
  | "demon"
  | "crown"
  | "lock"
  | "note"
  | "trigger"
  | "bolt"
  | "flame"
  | "planet"
  | "skull"
  | "face"
  | "clock"
  | "vault"
  | "keeper"
  | "cat"
  | "burst"
  | "trail"
  | "progress"
  | "pause";

export type Category =
  | "Nivel"
  | "Demon"
  | "Modo"
  | "Objeto"
  | "Icono"
  | "Música"
  | "Secreto"
  | "Efecto"
  | "Tesoro"
  | "Dificultad";

export type Card = {
  id: number;
  name: string;
  rarity: Rarity;
  category: Category;
  art: Art;
  desc: string;
  variant: number;
  hue: number;
};

export const RARITIES: Record<
  Rarity,
  { label: string; color: string; order: number; stars: number; weight: number; lastWeight: number }
> = {
  common: { label: "Común", color: "#9ca3af", order: 0, stars: 1, weight: 60, lastWeight: 0 },
  rare: { label: "Rara", color: "#38bdf8", order: 1, stars: 2, weight: 27, lastWeight: 65 },
  epic: { label: "Épica", color: "#a855f7", order: 2, stars: 3, weight: 9.5, lastWeight: 24 },
  legendary: { label: "Legendaria", color: "#fb923c", order: 3, stars: 4, weight: 3, lastWeight: 9 },
  mythic: { label: "Mítica", color: "#f472b6", order: 4, stars: 5, weight: 0.5, lastWeight: 2 },
};

export const RARITY_ORDER: Rarity[] = ["common", "rare", "epic", "legendary", "mythic"];

type Raw = [name: string, category: Category, art: Art, desc: string, variant?: number];

const COMMON: Raw[] = [
  // Niveles (12)
  ["Stereo Madness", "Nivel", "cube", "El primer salto de toda leyenda."],
  ["Back On Track", "Nivel", "cube", "Vuelve al ritmo y no sueltes el clic."],
  ["Polargeist", "Nivel", "ball", "Un fantasma helado sobre el compás."],
  ["Dry Out", "Nivel", "ship", "Vuela sin rozar el techo."],
  ["Base After Base", "Nivel", "wave", "Un golpe de bajo tras otro."],
  ["Can't Let Go", "Nivel", "ufo", "No puedes soltarlo. Ni el clic."],
  ["Jumper", "Nivel", "cube", "Salta, salta y vuelve a saltar."],
  ["Time Machine", "Nivel", "clock", "Tic, tac... ¡salta ya!"],
  ["Cycles", "Nivel", "ball", "Gira, cambia y repite."],
  ["xStep", "Nivel", "spike", "Pasos afilados al ritmo del beat."],
  ["Clutterfunk", "Nivel", "robot", "Funk caótico y mucho desorden."],
  ["Theory of Everything", "Nivel", "ship", "La teoría que lo explica todo."],
  // Objetos (30)
  ["Pincho", "Objeto", "spike", "Pequeño, puntiagudo y rencoroso."],
  ["Pincho Doble", "Objeto", "spike", "Dos veces más malo que uno."],
  ["Hilera de Pinchos", "Objeto", "spike", "Un camino de pesadillas."],
  ["Pincho de Techo", "Objeto", "spike", "Cuidado con mirar arriba."],
  ["Bloque Sólido", "Objeto", "block", "No se mueve. No perdona."],
  ["Losa Mediana", "Objeto", "slab", "Perfecta para aterrizar."],
  ["Plataforma Flotante", "Objeto", "slab", "Desafía a la gravedad."],
  ["Sierra Pequeña", "Objeto", "saw", "Gira, gira y corta."],
  ["Sierra Grande", "Objeto", "saw", "La hermana mayor de la sierra."],
  ["Pad Amarillo", "Objeto", "pad", "Un empujón hacia las estrellas."],
  ["Pad Rosa", "Objeto", "pad", "Un saltito de cortesía."],
  ["Pad Azul", "Objeto", "pad", "Voltea la gravedad al pisarlo."],
  ["Orbe Amarillo", "Objeto", "orb", "Pulsa en el momento justo."],
  ["Orbe Rosa", "Objeto", "orb", "Un pequeño impulso extra."],
  ["Orbe Azul", "Objeto", "orb", "Cambia el rumbo de tu gravedad."],
  ["Orbe Verde", "Objeto", "orb", "Salta y voltea a la vez."],
  ["Portal de Cubo", "Objeto", "portal", "Vuelves a ser un simple cubo."],
  ["Portal de Nave", "Objeto", "portal", "¡Despega, piloto!"],
  ["Portal de Bola", "Objeto", "portal", "Rueda por suelo y techo."],
  ["Portal de UFO", "Objeto", "portal", "Saltos infinitos en el aire."],
  ["Portal de Wave", "Objeto", "portal", "Zigzag a toda velocidad."],
  ["Portal de Robot", "Objeto", "portal", "Salta más alto manteniendo."],
  ["Portal de Araña", "Objeto", "portal", "Teletransportes instantáneos."],
  ["Portal de Gravedad", "Objeto", "portal", "Arriba es abajo."],
  ["Portal de Velocidad", "Objeto", "bolt", "Todo va mucho más rápido."],
  ["Portal de Tamaño", "Objeto", "portal", "Mini o gigante, tú eliges."],
  ["Trigger de Color", "Objeto", "trigger", "Pinta el nivel a tu gusto."],
  ["Trigger de Movimiento", "Objeto", "trigger", "Hace bailar todo el escenario."],
  ["Barra de Progreso", "Objeto", "progress", "99%... y otra vez al inicio."],
  ["Botón de Pausa", "Objeto", "pause", "Un respiro antes del salto."],
  // Iconos (14)
  ["Cubo Verde Clásico", "Icono", "cube", "El icono con el que empezó todo."],
  ["Cubo Rosa Neón", "Icono", "cube", "Brilla en la oscuridad."],
  ["Cubo Cara Feliz", "Icono", "cube", "Sonríe aunque falle el salto."],
  ["Cubo Cara Triste", "Icono", "cube", "Otra vez al 98%."],
  ["Cubo Cuadriculado", "Icono", "cube", "Siempre en su sitio."],
  ["Nave Cohete", "Icono", "ship", "Destino: el fin del nivel."],
  ["Nave Aprendiz", "Icono", "ship", "Su primer vuelo."],
  ["Bola Rodante", "Icono", "ball", "No se detiene nunca."],
  ["UFO Platillo", "Icono", "ufo", "Visitante de otro nivel."],
  ["Wave Flecha", "Icono", "wave", "Directa y afilada."],
  ["Robot Chispa", "Icono", "robot", "Con las pilas puestas."],
  ["Araña Trepadora", "Icono", "spider", "Ocho patas, cero miedo."],
  ["Cubo Gato", "Icono", "cat", "Aterriza siempre de pie."],
  ["Cubo Fantasma", "Icono", "cube", "Atraviesa los malos recuerdos."],
  // Tesoros (12)
  ["Moneda de Bronce", "Tesoro", "coin", "Pequeña pero valiosa."],
  ["Moneda de Usuario", "Tesoro", "coin", "Escondida en lo más difícil."],
  ["Estrella", "Tesoro", "star", "Cada nivel superado suma una."],
  ["Luna", "Tesoro", "moon", "Brilla en los niveles nocturnos."],
  ["Orbe de Maná", "Tesoro", "orb", "Energía para tus iconos."],
  ["Diamante", "Tesoro", "diamond", "Se consigue con mucho esfuerzo."],
  ["Llave de Bronce", "Tesoro", "key", "Abre algo... pero ¿qué?"],
  ["Cofre de Madera", "Tesoro", "chest", "Algo se mueve ahí dentro."],
  ["Moneda de Plata", "Tesoro", "coin", "Un brillo más serio."],
  ["Gema Verde", "Tesoro", "diamond", "Fresca como un nivel nuevo."],
  ["Gema Azul", "Tesoro", "diamond", "Profunda como el océano."],
  ["Cronómetro", "Tesoro", "clock", "Cada milisegundo cuenta."],
  // Música (6)
  ["ForeverBound", "Música", "note", "Banda sonora de los primeros saltos."],
  ["DJVI", "Música", "note", "Beats para no soltar el clic."],
  ["Waterflame", "Música", "note", "Sintetizadores que enganchan."],
  ["DJ-Nate", "Música", "note", "Ritmo electrónico sin freno."],
  ["Dex Arson", "Música", "note", "Fuego en cada nota."],
  ["F-777", "Música", "note", "Energía pura en los altavoces."],
  // Dificultades (6)
  ["Dificultad Auto", "Dificultad", "face", "Se juega solo. Casi.", 0],
  ["Dificultad Fácil", "Dificultad", "face", "Un paseo por el parque.", 1],
  ["Dificultad Normal", "Dificultad", "face", "Ni fu ni fa.", 2],
  ["Dificultad Difícil", "Dificultad", "face", "Aquí empiezan los nervios.", 3],
  ["Dificultad Más Difícil", "Dificultad", "face", "Las manos ya sudan.", 4],
  ["Dificultad Insana", "Dificultad", "face", "Solo para valientes.", 5],
];

const RARE: Raw[] = [
  // Niveles (10)
  ["Electroman Adventures", "Nivel", "robot", "Un héroe eléctrico en acción."],
  ["Electrodynamix", "Nivel", "ship", "Alto voltaje a ritmo de nave."],
  ["Hexagon Force", "Nivel", "ball", "Seis lados, cero descanso."],
  ["Blast Processing", "Nivel", "ufo", "Procesa a toda velocidad."],
  ["Theory of Everything 2", "Nivel", "wave", "La secuela que complica la teoría."],
  ["Geometrical Dominator", "Nivel", "cube", "Domina la geometría."],
  ["Deadlocked", "Nivel", "ship", "Sin salida a la vista."],
  ["Fingerdash", "Nivel", "wave", "Tus dedos no olvidarán este nivel."],
  ["Dash", "Nivel", "cube", "Corre, corre y no mires atrás."],
  ["Power Trip", "Nivel", "bolt", "Carga total de energía."],
  // Modos (8)
  ["Modo Cubo", "Modo", "cube", "Salta, aterriza, repite."],
  ["Modo Nave", "Modo", "ship", "Mantén para subir, suelta para bajar."],
  ["Modo Bola", "Modo", "ball", "Cambia de gravedad con un toque."],
  ["Modo UFO", "Modo", "ufo", "Cada toque es un pequeño salto."],
  ["Modo Wave", "Modo", "wave", "Diagonales de pura precisión."],
  ["Modo Robot", "Modo", "robot", "Cuanto más mantienes, más sube."],
  ["Modo Araña", "Modo", "spider", "Teletransporte entre suelo y techo."],
  ["Modo Swing", "Modo", "swing", "Revolotea en vertical."],
  // Objetos (12)
  ["Orbe Negro", "Objeto", "orb", "Te lanza hacia abajo."],
  ["Orbe Rojo", "Objeto", "orb", "Un salto potente y peligroso."],
  ["Orbe de Dash Verde", "Objeto", "orb", "Embiste en línea recta."],
  ["Orbe de Dash Rosa", "Objeto", "orb", "Embiste en diagonal."],
  ["Orbe de Araña", "Objeto", "orb", "Teletransporte con estilo."],
  ["Portal Dual", "Objeto", "portal", "Ahora juegas con dos iconos."],
  ["Portal de Teletransporte", "Objeto", "portal", "Entras aquí, sales allá."],
  ["Portal Espejo", "Objeto", "portal", "Todo al revés, todo confuso."],
  ["Portal de Swing", "Objeto", "portal", "Aleteo asegurado."],
  ["Pad de Gravedad", "Objeto", "pad", "Un rebote que lo cambia todo."],
  ["Moneda Secreta", "Tesoro", "coin", "Solo los atrevidos la encuentran."],
  ["Sierra con Cara", "Objeto", "saw", "Te mira mientras corta."],
  // Iconos (10)
  ["Cubo Llama", "Icono", "cube", "Arde en cada salto."],
  ["Cubo Hielo", "Icono", "cube", "Frío y calculador."],
  ["Cubo Cósmico", "Icono", "cube", "Viaja entre galaxias."],
  ["Cubo Neón", "Icono", "cube", "Luz de discoteca."],
  ["Nave Fénix", "Icono", "ship", "Resurge de sus cenizas."],
  ["Nave Cristal", "Icono", "ship", "Frágil pero brillante."],
  ["Bola Plasma", "Icono", "ball", "Cargada de energía."],
  ["UFO Alienígena", "Icono", "ufo", "No viene en son de paz."],
  ["Wave Rayo", "Icono", "wave", "Rápida como un relámpago."],
  ["Robot Titán", "Icono", "robot", "Fuerza de acero."],
  // Efectos (6)
  ["Estela de Fuego", "Efecto", "trail", "Deja un rastro ardiente."],
  ["Estela Arcoíris", "Efecto", "trail", "Todos los colores a la vez."],
  ["Explosión Estelar", "Efecto", "burst", "Hasta fallar es espectacular."],
  ["Explosión Pixelada", "Efecto", "burst", "Retro y destructiva."],
  ["Resplandor Magenta", "Efecto", "flame", "Un brillo imposible de ignorar."],
  ["Aura Dorada", "Efecto", "flame", "Solo para los elegidos."],
  // Música (4)
  ["MDK", "Música", "note", "Bajos que hacen temblar el suelo."],
  ["Creo", "Música", "note", "Melodías épicas para jugar."],
  ["Step", "Música", "note", "Ritmo constante, nervios de acero."],
  ["Disco de Oro", "Música", "note", "Un éxito en cada partida."],
  // Secretos (5)
  ["El Tendero", "Secreto", "keeper", "Siempre tiene algo para ti."],
  ["El Guardián de la Bóveda", "Secreto", "keeper", "Pide un código secreto."],
  ["El Mecánico", "Secreto", "keeper", "Arregla lo que otros rompen."],
  ["Potbor", "Secreto", "keeper", "Un habitante muy misterioso."],
  ["Tienda Comunitaria", "Secreto", "vault", "Todo tipo de rarezas a la venta."],
];

const EPIC: Raw[] = [
  // Demons (17)
  ["Bloodbath", "Demon", "demon", "Un baño de sangre rítmico."],
  ["Sonic Wave", "Demon", "wave", "Más rápido que el sonido."],
  ["Clubstep", "Demon", "demon", "Solo los más duros llegan al final."],
  ["Cataclysm", "Demon", "skull", "Un cataclismo en tus dedos."],
  ["Zodiac", "Demon", "star", "Las constelaciones te observan."],
  ["Nine Circles", "Demon", "demon", "Nueve círculos de pura dificultad."],
  ["Thinking Space", "Demon", "planet", "Piensa antes de saltar."],
  ["Yatagarasu", "Demon", "flame", "El cuervo de tres patas."],
  ["Sakupen Circles", "Demon", "saw", "Círculos de locura."],
  ["Crimson Planet", "Demon", "planet", "Un planeta teñido de rojo."],
  ["Ouroboros", "Demon", "demon", "La serpiente que se muerde la cola."],
  ["Retention", "Demon", "clock", "Memoriza cada segundo."],
  ["Poltergeist", "Demon", "skull", "Un espíritu muy travieso."],
  ["Limbo", "Demon", "demon", "Ni arriba ni abajo."],
  ["Windy Landscape", "Demon", "wave", "Paisaje lleno de viento."],
  ["Demon Difícil", "Dificultad", "demon", "Los cuernos ya asoman.", 3],
  ["Demon Insano", "Dificultad", "demon", "Cuernos afilados y mirada fija.", 5],
  // Resto (18)
  ["Cubo de Cristal", "Icono", "cube", "Transparente y letal."],
  ["Cubo Samurái", "Icono", "cube", "Honor en cada salto."],
  ["Nave Dragón", "Icono", "ship", "Escupe fuego al despegar."],
  ["Nave Galáctica", "Icono", "ship", "Viaja por el espacio profundo."],
  ["Bola Solar", "Icono", "ball", "Quema todo a su paso."],
  ["UFO Cometa", "Icono", "ufo", "Cruza el cielo sin avisar."],
  ["Wave Plasma", "Icono", "wave", "Cortante como un láser."],
  ["Robot Mecha", "Icono", "robot", "Pilotado por los mejores."],
  ["Araña Venenosa", "Icono", "spider", "Un picotazo y se acabó."],
  ["Swing Fénix", "Icono", "swing", "Alas de fuego renacido."],
  ["Portal del Caos", "Objeto", "portal", "Nadie sabe adónde lleva."],
  ["Moneda Dorada", "Tesoro", "coin", "Brilla más que el sol."],
  ["Llave de Plata", "Tesoro", "key", "Abre cofres de verdad."],
  ["Cofre de Oro", "Tesoro", "chest", "Lleno de sorpresas."],
  ["Diamante Rojo", "Tesoro", "diamond", "Escaso y ardiente."],
  ["Corona de Bronce", "Tesoro", "crown", "Para los aspirantes al trono."],
  ["Scratch", "Secreto", "cat", "El felino más misterioso del sótano."],
  ["El Sótano", "Secreto", "vault", "Secretos tras la puerta."],
];

const LEGENDARY: Raw[] = [
  ["Acheron", "Demon", "demon", "El río del sufrimiento."],
  ["Kenos", "Demon", "skull", "Un vacío que devora intentos."],
  ["Slaughterhouse", "Demon", "saw", "El matadero de los valientes."],
  ["Avernus", "Demon", "flame", "La puerta del inframundo."],
  ["Arcturus", "Demon", "star", "Una estrella demasiado lejana."],
  ["Trueffet", "Demon", "wave", "Un reto que roza lo imposible."],
  ["Tartarus", "Demon", "skull", "El abismo más profundo."],
  ["Abyss of Darkness", "Demon", "planet", "La oscuridad te mira de vuelta."],
  ["Erebus", "Demon", "moon", "Sombra eterna."],
  ["Sakupen Hell", "Demon", "saw", "Un infierno de sierras."],
  ["Artifice", "Demon", "gear", "Una obra maestra de mecanismos."],
  ["Bloodlust", "Demon", "demon", "Sed de victoria."],
  ["Ultimate Destruction", "Demon", "burst", "Destrucción total."],
  ["Cosmic Cyclone", "Demon", "planet", "Un ciclón entre estrellas."],
  ["Demon Extremo", "Dificultad", "demon", "La cara que da escalofríos.", 6],
  ["Cubo Arcoíris", "Icono", "cube", "Cambia de color a cada salto."],
  ["Corona de Oro", "Tesoro", "crown", "Solo un rey la lleva."],
  ["Moneda Cósmica", "Tesoro", "coin", "Acuñada en una supernova."],
  ["Llave Maestra", "Tesoro", "key", "Abre todas las puertas."],
  ["Estrella Fugaz", "Tesoro", "star", "Pide un deseo... y salta."],
];

const MYTHIC: Raw[] = [
  ["Silent Clubstep", "Demon", "wave", "Sin música. Sin piedad."],
  ["The Golden", "Demon", "cube", "El nivel dorado de la leyenda."],
  ["Tidal Wave", "Demon", "wave", "Una ola imposible de frenar."],
  ["Cubo Supremo", "Icono", "cube", "El icono definitivo."],
  ["Corona del Rey Demon", "Tesoro", "crown", "Quien la lleva manda."],
  ["Cráneo Imposible", "Secreto", "skull", "Nadie lo ha visto dos veces."],
  ["Bóveda Infinita", "Secreto", "vault", "No tiene fondo."],
  ["Orbe Génesis", "Objeto", "orb", "El origen de todos los saltos."],
  ["RobTop, el Creador", "Secreto", "face", "El que lo inventó todo.", 7],
  ["Diamante Eterno", "Tesoro", "diamond", "Nunca se apaga."],
];

function build(): Card[] {
  const groups: [Rarity, Raw[]][] = [
    ["common", COMMON],
    ["rare", RARE],
    ["epic", EPIC],
    ["legendary", LEGENDARY],
    ["mythic", MYTHIC],
  ];
  const list: Card[] = [];
  let id = 1;
  for (const [rarity, raws] of groups) {
    for (const [name, category, art, desc, variant] of raws) {
      list.push({
        id,
        name,
        rarity,
        category,
        art,
        desc,
        variant: variant ?? 0,
        hue: (id * 53 + (rarity === "mythic" ? 20 : 0)) % 360,
      });
      id += 1;
    }
  }
  return list;
}

export const CARDS: Card[] = build();
export const TOTAL_CARDS = CARDS.length;
const CARD_MAP = new Map<number, Card>(CARDS.map((c) => [c.id, c]));

export function getCard(id: number): Card | undefined {
  return CARD_MAP.get(id);
}

export const CATEGORIES: Category[] = Array.from(new Set(CARDS.map((c) => c.category)));

export const CARDS_BY_RARITY: Record<Rarity, Card[]> = {
  common: CARDS.filter((c) => c.rarity === "common"),
  rare: CARDS.filter((c) => c.rarity === "rare"),
  epic: CARDS.filter((c) => c.rarity === "epic"),
  legendary: CARDS.filter((c) => c.rarity === "legendary"),
  mythic: CARDS.filter((c) => c.rarity === "mythic"),
};

export function formatNumber(id: number): string {
  return `#${String(id).padStart(3, "0")}`;
}

/** Genera un sobre de 5 cartas. `rand` debe devolver un float en [0, 1). */
export function rollPack(rand: () => number): Card[] {
  const pack: Card[] = [];
  for (let slot = 0; slot < 5; slot += 1) {
    const last = slot === 4;
    const total = RARITY_ORDER.reduce(
      (sum, r) => sum + (last ? RARITIES[r].lastWeight : RARITIES[r].weight),
      0,
    );
    let roll = rand() * total;
    let chosen: Rarity = "common";
    for (const r of RARITY_ORDER) {
      const w = last ? RARITIES[r].lastWeight : RARITIES[r].weight;
      if (roll < w) {
        chosen = r;
        break;
      }
      roll -= w;
    }
    const pool = CARDS_BY_RARITY[chosen];
    pack.push(pool[Math.floor(rand() * pool.length)]);
  }
  return pack;
}
