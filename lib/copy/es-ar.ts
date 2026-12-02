/**
 * Every player- and admin-facing string, in Argentine Spanish (voseo). Code
 * elsewhere stays in English and reads its text from here, so a second locale
 * is one more file with the same shape.
 */
export const copy = {
  meta: {
    title: '¿Dónde está Pancracio el zorro?',
    titleTemplate: '%s · ¿Dónde está Pancracio?',
    description:
      'Juego educativo sobre las provincias argentinas: seguí las pistas de los animales y encontrá a Pancracio, el zorro.',
    appName: 'El Zorro Pancracio',
  },

  speakers: {
    ranger: 'Guardaparque',
    fox: 'Pancracio',
    animalFallback: 'Animal',
  },

  dialogue: {
    /** The ranger's briefing, word for word from the 2011 `inicio.php`. */
    rangerBriefing: (name: string, place: string) =>
      `¡Hola, ${name}! Estamos muy preocupados porque hemos perdido a Pancracio, el zorro. Nos dijeron que lo vieron en ${place}. ¡Sólo vos podés ayudarnos a encontrarlo!`,
    /** What the kid asks every animal on arrival: the game's own question. */
    kidQuestions: ['¡Hola! ¿Viste a Pancracio, el zorro? ¿Sabés dónde está?'],
    animalOpeners: [
      '¡Sí, lo vi pasar!',
      '¡Claro que sí! Estuvo por acá.',
      'Mmm… sí, pasó corriendo hace un ratito.',
      '¡Sí! Iba muy apurado.',
    ],
    /** Wrong province: no forced trip back any more (the 2011 game sent you back). */
    notSeenHere: 'Por aquí no lo hemos visto. ¡Probá en otra provincia!',
    /** At a wrong stop the kid reads the clue back from the notebook. */
    kidRecallsClue: (clue: string) => `Mi pista dice: «${clue}»`,
    kidAsksMore: '¿Y algo más?',
    kidAsksWhere: '¿Y para qué lado queda eso?',
    /** Two questions about the province you are in, answered by its animal. */
    localTalk: {
      1: [
        { ask: '¿Qué es ese edificio rosado?', answer: 'Es la Casa Rosada, donde trabaja el Presidente. Está frente a la Plaza de Mayo.' },
        { ask: '¿Qué es el tango?', answer: 'Es una música y un baile que nació a orillas del Río de la Plata. ¡Se baila de a dos!' },
      ],
      2: [
        { ask: '¿Qué playa es esa?', answer: '¡Es Mar del Plata, la ciudad de playa más famosa del país!' },
        { ask: '¿Cuál es la capital de la provincia?', answer: 'Es La Plata, una ciudad con calles en diagonal.' },
      ],
      3: [
        { ask: '¿Qué es ese monumento?', answer: 'Es el Monumento a la Bandera, en Rosario. Ahí, a orillas del Paraná, Manuel Belgrano izó la bandera argentina por primera vez.' },
        { ask: '¿Qué río pasa por acá?', answer: 'El río Paraná, uno de los más largos de Sudamérica.' },
      ],
      4: [
        { ask: '¿Qué es ese palacio?', answer: 'Es el Palacio San José, donde vivía Justo José de Urquiza.' },
        { ask: '¿Por qué se llama Entre Ríos?', answer: '¡Porque está entre dos ríos: el Paraná y el Uruguay!' },
      ],
      5: [
        { ask: '¿Qué son los Esteros del Iberá?', answer: 'Son lagunas y pantanos enormes, llenos de yacarés, carpinchos y ciervos de los pantanos.' },
        { ask: '¿Qué música se baila acá?', answer: '¡El chamamé! Se toca con acordeón y es Patrimonio de la Humanidad.' },
      ],
      6: [
        { ask: '¿Qué es ese ruido de agua?', answer: '¡Son las cataratas del Iguazú, una de las siete maravillas naturales del mundo!' },
        { ask: '¿Por qué la tierra es tan colorada?', answer: 'Porque tiene mucho hierro. ¡Por eso le dicen la tierra colorada!' },
      ],
      7: [
        { ask: '¿Qué es un bañado?', answer: 'Es un lugar donde el agua cubre la tierra y crecen muchísimas plantas. ¡El Bañado La Estrella es uno de los más grandes del país!' },
        { ask: '¿Con qué país limita?', answer: 'Con Paraguay, ¡del otro lado del río Pilcomayo!' },
      ],
      8: [
        { ask: '¿Qué es esta plaza?', answer: 'Es la plaza de Resistencia, la capital, una ciudad con cientos de esculturas en las calles.' },
        { ask: '¿Qué es el Impenetrable?', answer: 'Es un bosque enorme y espeso, ¡tan cerrado que parece imposible de atravesar!' },
      ],
      9: [
        { ask: '¿Por qué el cerro tiene tantos colores?', answer: 'Es el Cerro de los Siete Colores, en Purmamarca. Cada color es una capa de roca distinta.' },
        { ask: '¿Qué es la Puna?', answer: 'Es una meseta altísima, a más de tres mil metros, donde hace frío y hay salares.' },
      ],
      10: [
        { ask: '¿Qué son esas rocas rojas?', answer: 'Es la Quebrada de las Conchas, camino a Cafayate: el viento y el agua tallaron las rocas durante millones de años.' },
        { ask: '¿Qué es el Tren a las Nubes?', answer: 'Es un tren que sube por las montañas hasta más de cuatro mil metros. ¡Pasa por arriba de las nubes!' },
      ],
      11: [
        { ask: '¿Qué es esa casa?', answer: 'Es la Casa Histórica, donde el 9 de julio de 1816 se declaró la Independencia.' },
        { ask: '¿Por qué le dicen el Jardín de la República?', answer: 'Porque es la provincia más chiquita del país y es muy verde: tiene selvas de montaña y mucha caña de azúcar.' },
      ],
      12: [
        { ask: '¿Qué es este camino de curvas?', answer: 'Es la Cuesta del Portezuelo, que sube por la montaña con una vista increíble del valle.' },
        { ask: '¿Qué volcán hay acá?', answer: 'El Ojos del Salado, ¡el volcán más alto del mundo!' },
      ],
      13: [
        { ask: '¿Qué es Talampaya?', answer: 'Es un parque con paredes de roca roja altísimas, donde se encontraron fósiles de dinosaurios. ¡Es Patrimonio de la Humanidad!' },
        { ask: '¿Quién fue Facundo Quiroga?', answer: 'Un caudillo riojano muy famoso, al que le decían el Tigre de los Llanos.' },
      ],
      14: [
        { ask: '¿Qué ciudad es esta?', answer: 'Es Santiago del Estero, ¡la ciudad más antigua de la Argentina! La fundaron en 1553.' },
        { ask: '¿Qué es una chacarera?', answer: 'Es una música y un baile folklórico que acá se toca con guitarra, violín y bombo legüero.' },
      ],
      15: [
        { ask: '¿Qué es este lugar tan antiguo?', answer: 'Es la Manzana Jesuítica, donde los jesuitas fundaron la universidad más antigua del país. ¡Es Patrimonio de la Humanidad!' },
        { ask: '¿Qué son las sierras?', answer: 'Son montañas bajitas y redondeadas, con ríos y arroyos. ¡Mucha gente viene a veranear!' },
      ],
      16: [
        { ask: '¿Qué ciudad es esta?', answer: 'Es San Luis, la capital. A la gente de acá se le dice puntana.' },
        { ask: '¿Qué es Sierra de las Quijadas?', answer: 'Es un parque nacional con paredes de roca roja, donde se encontraron fósiles de reptiles voladores.' },
      ],
      17: [
        { ask: '¿Qué es el Valle de la Luna?', answer: 'Es Ischigualasto: un valle con rocas de formas rarísimas, como El Hongo, donde se encontraron dinosaurios muy antiguos.' },
        { ask: '¿Qué es el Zonda?', answer: 'Es un viento muy caliente y seco que baja de la cordillera.' },
      ],
      18: [
        { ask: '¿Qué es esa montaña tan alta?', answer: '¡Es el Aconcagua, la montaña más alta de América! Mide casi siete mil metros.' },
        { ask: '¿Qué es la Vendimia?', answer: 'Es la gran fiesta de la cosecha de la uva, que se hace todos los años.' },
      ],
      19: [
        { ask: '¿Qué árbol es ese?', answer: 'Es un caldén, el árbol típico de La Pampa. Vive muchísimos años y da una sombra enorme.' },
        { ask: '¿Qué es la llanura pampeana?', answer: 'Es una planicie enorme, casi sin montañas, ideal para sembrar y criar animales.' },
      ],
      20: [
        { ask: '¿Qué volcán es ese?', answer: 'Es el volcán Lanín, con la punta siempre nevada. Está en la frontera con Chile.' },
        { ask: '¿Qué son las araucarias?', answer: 'Son árboles muy antiguos con forma de paraguas. ¡Sus semillas se llaman piñones y se pueden comer!' },
      ],
      21: [
        { ask: '¿Qué lago es ese?', answer: 'Es el lago Nahuel Huapi, junto a Bariloche. ¡Dicen que ahí vive un monstruo llamado Nahuelito!' },
        { ask: '¿Qué se cultiva acá?', answer: '¡Manzanas y peras! En el Alto Valle del río Negro hay muchísimas chacras de frutas.' },
      ],
      22: [
        { ask: '¿Qué bosque es este?', answer: 'Es el Parque Nacional Los Alerces. ¡Hay alerces de más de dos mil años!' },
        { ask: '¿Quiénes llegaron en barco?', answer: 'Inmigrantes de Gales, en 1865. Todavía hoy se toma el té galés con tortas.' },
      ],
      23: [
        { ask: '¿Qué es esa pared de hielo?', answer: '¡Es el Glaciar Perito Moreno! A veces se desprenden pedazos enormes que caen al lago.' },
        { ask: '¿Qué es el Fitz Roy?', answer: 'Es una montaña puntiaguda muy famosa, cerca de El Chaltén, que escaladores de todo el mundo quieren subir.' },
      ],
      24: [
        { ask: '¿Qué es ese faro?', answer: 'Es el faro Les Eclaireurs, en el canal Beagle. Mucha gente le dice el faro del fin del mundo.' },
        { ask: '¿Por qué se llama Tierra del Fuego?', answer: 'Porque los primeros navegantes europeos vieron desde el mar muchas fogatas de los pueblos originarios.' },
      ],
    } satisfies Record<number, readonly { ask: string; answer: string }[]>,
    /**
     * Follow-ups to each original 2011 clue (keyed by the province the clue
     * points to): the kid asks about what the clue mentions, and the animal
     * explains it without naming the province.
     */
    clueTopics: {
      1: { ask: '¿Qué es la Casa Rosada?', about: 'Es la casa de gobierno del país, donde trabaja el Presidente. ¡Es rosada de verdad y está frente a la Plaza de Mayo!' },
      2: { ask: '¿Qué es Mar del Plata?', about: 'Es una ciudad con playas enormes, adonde van muchísimas familias en el verano. ¡Y en el puerto hay lobos marinos!' },
      3: { ask: '¿Qué son las ruinas de Cayastá?', about: 'Son los restos de una ciudad muy antigua, fundada por los españoles en 1573 a orillas de un río. Después la gente la mudó a otro lugar.' },
      4: { ask: '¿Quién fue Justo José de Urquiza?', about: 'Fue el primer presidente constitucional de la Argentina. Vivía en un palacio enorme que se llama Palacio San José.' },
      5: { ask: '¿Dónde nació San Martín?', about: 'José de San Martín, el Libertador, nació en Yapeyú, un pueblito a orillas del río Uruguay.' },
      6: { ask: '¿Qué son las cataratas del Iguazú?', about: 'Son cientos de saltos de agua gigantes en medio de la selva. ¡El más famoso se llama Garganta del Diablo!' },
      7: { ask: '¿Qué es Clorinda?', about: 'Es una ciudad del norte, pegadita al río Pilcomayo y a la frontera con Paraguay.' },
      8: { ask: '¿Qué es Resistencia?', about: 'Es una ciudad con cientos de esculturas en las calles. ¡Le dicen la ciudad de las esculturas!' },
      9: { ask: '¿Qué es la Quebrada de Humahuaca?', about: 'Es un valle larguísimo entre montañas de muchos colores. ¡Es Patrimonio de la Humanidad!' },
      10: { ask: '¿Qué es Cafayate?', about: 'Es un pueblo en los Valles Calchaquíes, rodeado de montañas y de viñedos donde se hace vino.' },
      11: { ask: '¿Qué pasó con la Independencia?', about: 'El 9 de julio de 1816 se declaró la Independencia de la Argentina, en una casa que hoy se llama la Casa Histórica.' },
      12: { ask: '¿Qué es la Cuesta del Portezuelo?', about: 'Es un camino de montaña lleno de curvas que sube y sube, con una vista increíble del valle.' },
      13: { ask: '¿Quién fue Facundo Quiroga?', about: 'Fue un caudillo muy famoso de hace casi doscientos años. ¡Le decían el Tigre de los Llanos!' },
      14: { ask: '¿Qué es un bombo legüero?', about: 'Es un tambor de madera y cuero que suena tan fuerte que dicen que se escucha a una legua. ¡Con él se tocan chacareras!' },
      15: { ask: '¿Cuál es la universidad más antigua?', about: 'La fundaron los jesuitas en 1613, hace más de cuatrocientos años. ¡Es una de las más antiguas de América!' },
      16: { ask: '¿Qué es un puntano?', about: 'Así se le dice a la gente de una provincia de Cuyo con sierras y salinas, ¡que tiene el mismo nombre que su capital!' },
      17: { ask: '¿Qué es Ischigualasto?', about: 'Es un parque lleno de rocas con formas raras. ¡Ahí se encontraron fósiles de algunos de los dinosaurios más antiguos del mundo!' },
      18: { ask: '¿Qué es el Aconcagua?', about: 'Es la montaña más alta de América: mide casi siete mil metros. ¡Tiene nieve todo el año!' },
      19: { ask: '¿Qué es General Pico?', about: 'Es una ciudad en medio de la llanura, rodeada de campos de trigo y de vacas.' },
      20: { ask: '¿Qué es el volcán Lanín?', about: 'Es un volcán enorme con la punta siempre nevada, en la frontera con Chile. ¡Por suerte está dormido!' },
      21: { ask: '¿Qué es Bariloche?', about: 'Es una ciudad junto a un lago gigante y montañas, famosa por la nieve y el chocolate.' },
      22: { ask: '¿Qué es el Parque Nacional Los Alerces?', about: 'Es un bosque con alerces, unos árboles que pueden vivir ¡más de dos mil años!' },
      23: { ask: '¿Qué es el Glaciar Perito Moreno?', about: 'Es una montaña de hielo gigante que avanza muy despacito. ¡De vez en cuando se le caen pedazos enormes al lago!' },
      24: { ask: '¿Cuál es la ciudad más austral del mundo?', about: 'Es la ciudad que está más al sur de todo el planeta, en el fin del mundo. ¡Desde ahí salen barcos hacia la Antártida!' },
    } satisfies Record<number, { ask: string; about: string }>,
    kidAsksWho: '¿Y vos quién sos?',
    /** What each province's animal tells about itself (by province code). */
    animalFacts: {
      1: 'Soy una paloma picazuro. Vivo en ciudades y en el campo, y como semillas y frutos. ¡Mirá las plumas blancas y negras que tengo en la nuca!',
      2: 'Soy un caballo criollo, la raza argentina de caballos. Somos muy resistentes: dos criollos, Gato y Mancha, viajaron a caballo desde Buenos Aires hasta Nueva York.',
      3: 'Soy una vaca. Como pasto todo el día y mi estómago tiene cuatro partes. ¡Con mi leche se hace el dulce de leche!',
      4: 'Soy un surubí, un pez grande de los ríos Paraná y Uruguay. Tengo bigotes largos que me ayudan a encontrar comida en el agua turbia.',
      5: 'Soy un yacaré. Vivo en esteros y lagunas, y puedo quedarme quieto en el agua con solo los ojos y la nariz afuera.',
      6: 'Soy el yaguareté, el felino más grande de América. Estoy en peligro de extinción, por eso en Misiones nos cuidan mucho. ¡Y me encanta nadar!',
      7: 'Soy un tucán. Mi pico es enorme pero muy liviano, porque por dentro es como una esponja. Lo uso para comer frutas.',
      8: 'Soy un carpincho, ¡el roedor más grande del mundo! Me encanta el agua y tengo membranas entre los dedos para nadar.',
      9: 'Soy una vicuña. Vivo en lo alto de la Puna, donde hace mucho frío, y mi lana es una de las más finas del mundo.',
      10: 'Soy una llama. Los pueblos de los Andes nos crían hace miles de años para llevar cargas y usar nuestra lana. Si me enojo, ¡puedo escupir!',
      11: 'Soy un hornero, el ave nacional de la Argentina. Hago mi nido con barro y paja, ¡y tiene forma de horno!',
      12: 'Soy un suri, también llamado ñandú petiso. Vivo en la Puna. No puedo volar, pero corro muy rápido. ¡Y el papá es el que cuida los huevos!',
      13: 'Soy una cabra. Trepo por las rocas y las montañas con mucha facilidad, y con mi leche se hacen quesos riquísimos.',
      14: 'Soy un quirquincho. Tengo un caparazón duro que me protege y uñas fuertes para cavar mi cueva.',
      15: 'Soy un burrito. Soy fuerte y muy paciente, y ayudo a llevar cargas por los caminos de las sierras.',
      16: 'Soy un venado de las pampas. Vivo en los pastizales y estoy en peligro, por eso hay que cuidarnos. A los machos se nos caen las astas y nos vuelven a crecer cada año.',
      17: 'Soy el cóndor andino, una de las aves voladoras más grandes del mundo. Con las alas abiertas mido ¡hasta tres metros! y planeo casi sin aletear.',
      18: 'Soy una mula: mi mamá es una yegua y mi papá, un burro. San Martín cruzó la cordillera de los Andes con miles de mulas como yo.',
      19: 'Soy un ñandú, el ave más grande de América. No vuelo, pero corro rapidísimo. ¡Y el papá ñandú es el que empolla los huevos!',
      20: 'Soy un guanaco, pariente silvestre de la llama. Vivo en la Patagonia y en la montaña, y aguanto muy bien el viento y el frío.',
      21: 'Soy un pudú, uno de los ciervos más chiquitos del mundo: mido como un perro chico. Vivo escondido en los bosques húmedos de la cordillera.',
      22: 'Soy una ballena franca austral. Todos los años vengo a la Península Valdés a tener a mis bebés. ¡Puedo medir unos quince metros!',
      23: 'Soy un huemul, un ciervo de la cordillera patagónica. Estoy en peligro de extinción y soy Monumento Natural de la Argentina.',
      24: 'Soy un pingüino de Magallanes. No vuelo, pero nado rapidísimo. Vivo en las costas de la Patagonia y viajo miles de kilómetros por el mar.',
    } satisfies Record<number, string>,
    /** The hint ladder, vague to specific, after the clue. */
    hintRegion: (region: string) => `Mmm… me parece que iba para ${region}.`,
    hintAnimal: (animal: string) => `Dijo que quería sacarse una foto con ${animal}.`,
    hintCapital: (capital: string) => `¡Ah! Y me preguntó cómo llegar a ${capital}.`,
    noMoreHints: 'Eso es todo lo que sé. ¡Suerte!',
    regionPhrases: {
      noa: 'el Noroeste',
      nea: 'el Noreste',
      centro: 'el centro del país',
      cuyo: 'Cuyo',
      patagonia: 'la Patagonia',
    },
    kidFoundFox: '¡Pancracio! ¡Por fin te encontré!',
    /** 2011 `juego.php`, the win. */
    foxFound: '¡Me encontraste! ¡Ganaste!',
    /** Article used before a province's full name. */
    article: 'la',
    /** Kid's question for the province fact (dialogue choice). */
    kidAsksFact: '¿Qué hay de lindo acá?',
    /** The animal's answer: built from province data only. */
    provinceFact: (province: string, capital: string, landmark: string) =>
      `¡Estás en ${province}! La capital es ${capital}. Y esto que ves es ${landmark}.`,
  },

  hero: {
    kicker: 'Un juego sobre las provincias argentinas',
    title: '¿Dónde está Pancracio el zorro?',
    lede: 'Pancracio se escapó y anda recorriendo el país. Hablá con los animales de cada provincia, seguí sus pistas y encontralo antes de que se vuelva a escapar.',
    scrollHint: 'Cómo se juega',
    /** Pancracio, peeking in from the edge of the landing page. */
    foxTaunt: '¡A que no me encontrás!',
    foxLabel: 'Pancracio, el zorro',
    best: (errors: number, time: string) =>
      `Tu mejor marca: ${errors} ${errors === 1 ? 'error' : 'errores'} en ${time}`,
  },

  start: {
    title: '¡Bienvenidos al juego!',
    nameLabel: 'Tu nombre',
    namePlaceholder: 'Escribí tu nombre',
    characterLabel: 'Elegí tu personaje',
    boy: 'Nene',
    girl: 'Nena',
    submit: '¡A jugar!',
  },

  hud: {
    trail: 'Rastro',
    trailLabel: (found: number, total: number) => `Rastro: ${found} de ${total}`,
    errors: (n: number) => `${n} ${n === 1 ? 'error' : 'errores'}`,
    notebook: 'Libreta de pistas',
    quit: 'Salir',
  },

  notebook: {
    title: 'Libreta de pistas',
    description: 'Lo que te contaron los animales en el camino.',
    empty: 'Todavía no anotaste ninguna pista.',
    entry: (n: number, animal: string, province: string) =>
      `${n}. ${animal} en ${province}`,
  },

  common: {
    skip: 'Saltar',
    replay: 'Escuchar de nuevo',
    close: 'Cerrar',
  },

  /** The province fact sheet ("ficha"), an atlas page for each province. */
  sheet: {
    open: 'Ficha de la provincia',
    openLabel: (province: string) => `Ver la ficha de ${province}`,
    close: 'Volver',
    capital: 'Capital',
    population: 'Población',
    area: 'Superficie',
    region: 'Región',
    animal: 'Animal',
    people: (n: string) => `${n} hab.`,
    km2: (n: string) => `${n} km²`,
    sizeRank: (rank: number) =>
      rank === 1
        ? 'Es la más grande de las 24 jurisdicciones del país.'
        : `Por su tamaño, ocupa el puesto ${rank} entre las 24 jurisdicciones del país.`,
    censusSource: 'Población: Censo 2022 (INDEC).',
    photoCredit: 'Foto: Wikimedia Commons.',
  },
  scene: {
    clickToContinue: 'Hacé clic para seguir',
    backToMap: 'Ver el mapa',
    continueKey: 'Espacio',
    landmark: 'Lo que ves',
    choicesLabel: '¿Qué le decís?',
    askAgain: '¿Viste a Pancracio? ¿Sabés dónde está?',
    thanksTravel: '¡Gracias! Me voy de viaje.',
    tryElsewhere: '¡Gracias! Voy a buscar en otro lado.',
    notebook: 'Libreta',
    notebookEmpty: 'Todavía no anotaste pistas.',
    noteFrom: (animal: string, province: string) => `${animal} · ${province}`,
    endCard: 'Fin de la aventura',
  },

  /** The difficulty picker: how long Pancracio's trail is. */
  howTo: {
    difficulty: 'Dificultad',
    levels: {
      easy: 'Fácil',
      normal: 'Normal',
      hard: 'Difícil',
    },
    stops: (n: number) => `${n} paradas`,
  },

  scoreboard: {
    title: 'Tabla de posiciones',
    lede: 'Los que encontraron a Pancracio con menos errores, y más rápido.',
    open: 'Ver la tabla',
    rank: '#',
    name: 'Nombre',
    time: 'Tiempo',
    errors: 'Errores',
    path: 'Camino',
    date: 'Fecha',
    you: 'Vos',
    empty: 'Todavía nadie encontró a Pancracio en esta dificultad. ¡Podés ser el primero!',
    saving: 'Guardando tu resultado…',
    place: (n: number, level: string) => `¡Quedaste en el puesto ${n} en ${level}!`,
    failed: 'No pudimos guardar tu resultado en la tabla.',
    landing: {
      right: 'Acierto',
      wrong: 'Error',
      back: 'Vuelta',
    },
    pathLabel: (stops: string) => `Camino: ${stops}`,
    misses: (n: number) => `${n} ${n === 1 ? 'error' : 'errores'} antes de llegar`,
    detour: (names: string) => `Te desviaste por ${names}.`,
  },

  briefing: {
    travelTo: (province: string) => `Viajar a ${province}`,
    letsGo: (province: string) => `¡Vamos a ${province}!`,
  },

  stop: {
    photo: 'Foto',
    capital: (capital: string) => `Capital: ${capital}`,
    travel: 'Viajar',
    goBackTo: (province: string) => `Volver a ${province}`,
  },

  flight: {
    flyingTo: (province: string) => `Volando a ${province}…`,
  },

  picker: {
    title: '¿A dónde vamos?',
    clue: 'La pista',
    travelTo: (province: string) => `Viajar a ${province}`,
    choose: 'Elegí una provincia',
    hint: 'Tocá una provincia en el mapa.',
    chosen: 'Elegiste',
    back: 'Volver',
  },

  win: {
    title: '¡Me encontraste!',
    subtitle: '¡Ganaste!',
    errors: 'Errores',
    time: 'Tiempo',
    best: 'Mejor marca',
    newBest: '¡Nueva mejor marca!',
    route: 'El camino de Pancracio',
    playAgain: 'Jugar otra vez',
    home: 'Inicio',
    stars: (n: number) => `${n} de 3 estrellas`,
  },

  landing: {
    howTitle: 'Cómo se juega',
    steps: [
      {
        title: 'Escuchá al guardaparque',
        body: 'Te cuenta en qué provincia vieron a Pancracio por última vez.',
      },
      {
        title: 'Hablá con los animales',
        body: 'En cada provincia un animal te da una pista sobre el próximo destino.',
      },
      {
        title: 'Volá a la provincia correcta',
        body: 'Si te equivocás, probá en otra provincia. ¡Seguí el rastro hasta encontrarlo!',
      },
    ],
    animalsTitle: 'Los vecinos de Pancracio',
    animalsBody: 'Un animal por provincia, del yaguareté de Misiones al pingüino de Tierra del Fuego.',
    creditsTitle: 'Créditos',
    creditsBody:
      'Creado en 2011 por Ignacio Giri y Juan Marquez como juego educativo para aprender las provincias argentinas. Reconstruido en 3D en 2026.',
    playCta: '¡A jugar!',
    photoCredits: 'Créditos de las fotos',
    photoCreditsLede:
      'Fotos de Wikimedia Commons con licencias libres. Tocá una para ver la original.',
    photoKinds: { province: 'Paisaje', animal: 'Animal' },
    photoCredit: (title: string, author: string, license: string) =>
      `Foto: ${title} — ${author}, ${license}`,
  },

  sound: {
    music: 'Música',
    sfx: 'Efectos',
    voices: 'Voces',
  },

  admin: {
    metaTitle: 'Admin · Pistas',
    brand: '🦊 Pancracio · Admin',
    backToGame: 'Volver al juego',
    title: 'Pistas de los animales',
    lede: 'Cada pista se dice cuando Pancracio va hacia esa provincia.',
    logout: 'Salir',
    newClue: 'Nueva pista',
    loginTitle: 'Entrar al admin',
    password: 'Contraseña',
    login: 'Entrar',
    loggingIn: 'Entrando…',
    wrongPassword: 'Contraseña incorrecta.',
    notConfigured:
      'Falta configurar ADMIN_PASSWORD y ADMIN_SESSION_SECRET (32+ caracteres).',
    clueCount: (n: number) => `${n} ${n === 1 ? 'pista' : 'pistas'}`,
    deleteClue: 'Borrar pista',
    lastClue: 'Cada provincia necesita al menos una pista',
  },

  clueForm: {
    province: 'Provincia a la que lleva la pista',
    clue: 'Pista',
    placeholder: 'Me dijo que quería probar alfajores santafesinos.',
    help: 'La dice un animal cuando Pancracio va hacia esta provincia. Si hay varias, el juego elige una al azar.',
    submit: 'Agregar pista',
    saving: 'Guardando…',
    tooShort: 'La pista es muy corta (mínimo 8 caracteres).',
    tooLong: 'La pista es muy larga (máximo 200 caracteres).',
    invalid: 'Datos inválidos.',
    added: (province: string) => `Pista agregada a ${province}.`,
    gone: 'Esa pista ya no existe.',
    lastOne: 'Cada provincia necesita al menos una pista.',
  },
} as const
