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
    /** What the ranger's voice says: the same, without the player's name, so one recording serves everyone. */
    rangerBriefingSpoken: (place: string) =>
      `¡Hola! Estamos muy preocupados porque hemos perdido a Pancracio, el zorro. Nos dijeron que lo vieron en ${place}. ¡Sólo vos podés ayudarnos a encontrarlo!`,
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
    /** Landing on a province further along Pancracio's route: not wrong, just early. */
    notYetHere: '¡Pancracio todavía no pasó por acá! Pero me parece que va a venir… Seguí sus pistas.',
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
      1: { ask: '¿Qué es la Casa Rosada?', about: 'Es la casa de gobierno del país, donde trabaja el Presidente. ¡Es rosada de verdad y está frente a la Plaza de Mayo!', more: [{ ask: '¿Por qué es rosada?', about: 'Hay varias historias. Una cuenta que mezclaron la cal blanca con sangre de vaca para que la pintura aguantara la lluvia. ¡Y quedó rosada!' }, { ask: '¿Qué pasó en la Plaza de Mayo?', about: 'Ahí se juntó la gente el 25 de mayo de 1810, el día que se formó el primer gobierno patrio. ¡Por eso se llama así!' }, { ask: '¿Se puede entrar?', about: 'Sí, los fines de semana abren las puertas para recorrer sus salones. Está en el centro de una ciudad enorme, a orillas del Río de la Plata.' }] },
      2: { ask: '¿Qué es Mar del Plata?', about: 'Es una ciudad con playas enormes, adonde van muchísimas familias en el verano. ¡Y en el puerto hay lobos marinos!', more: [{ ask: '¿Qué hay en el puerto?', about: 'Lanchitas de pescadores pintadas de amarillo y una colonia de lobos marinos que duermen al sol.' }, { ask: '¿Queda lejos?', about: 'A unos cuatrocientos kilómetros de la capital del país, sobre la costa del mar, en la provincia con más habitantes de la Argentina.' }] },
      3: { ask: '¿Qué son las ruinas de Cayastá?', about: 'Son los restos de una ciudad muy antigua, fundada por los españoles en 1573 a orillas de un río. Después la gente la mudó a otro lugar.', more: [{ ask: '¿Quién la fundó?', about: 'Juan de Garay, el mismo que unos años después fundó Buenos Aires.' }, { ask: '¿Por qué la mudaron?', about: 'Porque el río se iba comiendo la orilla y había muchas inundaciones. La llevaron más al sur, donde hoy está la capital de esa provincia.' }, { ask: '¿Qué se puede ver hoy?', about: 'Los cimientos de las casas y de las iglesias, ¡y hasta las tumbas de los primeros vecinos!' }] },
      4: { ask: '¿Quién fue Justo José de Urquiza?', about: 'Fue el primer presidente constitucional de la Argentina. Vivía en un palacio enorme que se llama Palacio San José.', more: [{ ask: '¿Cómo es el Palacio San José?', about: 'Tiene treinta y ocho habitaciones, patios, jardines y hasta un lago artificial. ¡Hoy es un museo!' }, { ask: '¿Dónde queda?', about: 'Cerca de Concepción del Uruguay, en una provincia rodeada por dos ríos enormes: el Paraná y el Uruguay. ¡Por eso se llama así!' }] },
      5: { ask: '¿Dónde nació San Martín?', about: 'José de San Martín, el Libertador, nació en Yapeyú, un pueblito a orillas del río Uruguay.', more: [{ ask: '¿Qué hizo San Martín?', about: 'Cruzó la cordillera de los Andes con su ejército para liberar a Chile y a Perú. ¡Por eso le dicen el Libertador!' }, { ask: '¿Qué hay en Yapeyú hoy?', about: 'Un templete que protege los restos de la casa donde nació. Lo visita gente de todo el país.' }, { ask: '¿Qué música se escucha por ahí?', about: '¡El chamamé! Se toca con acordeón y guitarra, y se baila abrazados.' }] },
      6: { ask: '¿Qué son las cataratas del Iguazú?', about: 'Son cientos de saltos de agua gigantes en medio de la selva. ¡El más famoso se llama Garganta del Diablo!', more: [{ ask: '¿Qué tan grandes son?', about: 'Son unos doscientos setenta y cinco saltos, ¡y algunos caen desde más de ochenta metros! El ruido del agua se escucha de lejos.' }, { ask: '¿Qué animales viven ahí?', about: 'Coatíes, tucanes, monos y mariposas de todos los colores. ¡Es pura selva!' }, { ask: '¿De quién son las cataratas?', about: 'Las comparten la Argentina y Brasil: el río Iguazú marca la frontera.' }] },
      7: { ask: '¿Qué es Clorinda?', about: 'Es una ciudad del norte, pegadita al río Pilcomayo y a la frontera con Paraguay.', more: [{ ask: '¿Qué hay cerca de Clorinda?', about: 'Del otro lado del río está Asunción, la capital de Paraguay. ¡Se cruza por un puente!' }, { ask: '¿Cómo es el clima?', about: 'Hace calor casi todo el año, y en esa provincia hay bañados enormes llenos de aves, como el Bañado La Estrella.' }] },
      8: { ask: '¿Qué es Resistencia?', about: 'Es una ciudad con cientos de esculturas en las calles. ¡Le dicen la ciudad de las esculturas!', more: [{ ask: '¿Cuántas esculturas hay?', about: '¡Más de seiscientas, en plazas y veredas! Cada dos años vienen escultores de todo el mundo a tallar en la calle.' }, { ask: '¿Queda cerca de algún río?', about: 'Sí, muy cerca del río Paraná. Un puente largo la une con la ciudad de Corrientes, del otro lado.' }] },
      9: { ask: '¿Qué es la Quebrada de Humahuaca?', about: 'Es un valle larguísimo entre montañas de muchos colores. ¡Es Patrimonio de la Humanidad!', more: [{ ask: '¿Quién vive ahí?', about: 'Familias que crían llamas y cultivan papa y maíz en las laderas, como se hace desde hace cientos de años.' }, { ask: '¿Hace frío?', about: 'De día el sol pega fuerte, pero de noche hace mucho frío, porque está muy alto, en el norte, cerca de Bolivia.' }] },
      10: { ask: '¿Qué es Cafayate?', about: 'Es un pueblo en los Valles Calchaquíes, rodeado de montañas y de viñedos donde se hace vino.', more: [{ ask: '¿Qué uva se cultiva?', about: 'Sobre todo el torrontés, una uva blanca que crece muy bien en esos valles altos y soleados.' }, { ask: '¿Qué más hay cerca?', about: 'La Quebrada de las Conchas, con rocas rojas que forman un anfiteatro natural. ¡Si cantás adentro, retumba!' }, { ask: '¿Cómo es la capital de esa provincia?', about: 'Es una ciudad colonial tan bonita que le dicen "la Linda".' }] },
      11: { ask: '¿Qué pasó con la Independencia?', about: 'El 9 de julio de 1816 se declaró la Independencia de la Argentina, en una casa que hoy se llama la Casa Histórica.', more: [{ ask: '¿Quiénes la declararon?', about: 'Diputados de muchas provincias que se reunieron en un congreso. ¡Algunos viajaron semanas en carreta para llegar!' }, { ask: '¿Dónde está la Casa Histórica?', about: 'En San Miguel, la capital de la provincia más chiquita del país.' }] },
      12: { ask: '¿Qué es la Cuesta del Portezuelo?', about: 'Es un camino de montaña lleno de curvas que sube y sube, con una vista increíble del valle.', more: [{ ask: '¿Adónde lleva ese camino?', about: 'Sube desde el valle donde está la capital hasta las sierras. ¡Desde arriba se ve toda la ciudad!' }, { ask: '¿Qué más hay en esa provincia?', about: 'Volcanes altísimos, como el Ojos del Salado, el volcán más alto del mundo.' }] },
      13: { ask: '¿Quién fue Facundo Quiroga?', about: 'Fue un caudillo muy famoso de hace casi doscientos años. ¡Le decían el Tigre de los Llanos!', more: [{ ask: '¿Por qué le decían el Tigre de los Llanos?', about: 'Cuentan que de joven se enfrentó a un yaguareté, al que antes le decían tigre, ¡y lo venció!' }, { ask: '¿Alguien escribió sobre él?', about: 'Sí, Domingo Faustino Sarmiento escribió un libro muy famoso sobre su vida, que se llama Facundo.' }, { ask: '¿De dónde era?', about: 'De una provincia del noroeste con un parque de paredes de roca roja altísimas, que se llama Talampaya.' }] },
      14: { ask: '¿Qué es un bombo legüero?', about: 'Es un tambor de madera y cuero que suena tan fuerte que dicen que se escucha a una legua. ¡Con él se tocan chacareras!', more: [{ ask: '¿Cómo se hace un bombo?', about: 'Con un tronco ahuecado y cuero de oveja o de cabra. ¡Se toca con dos palillos!' }, { ask: '¿Dónde se toca más?', about: 'En una provincia del norte muy calurosa, donde está la ciudad más antigua del país que todavía sigue en pie.' }] },
      15: { ask: '¿Cuál es la universidad más antigua?', about: 'La fundaron los jesuitas en 1613, hace más de cuatrocientos años. ¡Es una de las más antiguas de América!', more: [{ ask: '¿Dónde está?', about: 'En la Manzana Jesuítica, en el centro de una ciudad a la que le dicen "la Docta" por todos sus estudiantes.' }, { ask: '¿Qué más hay en esa provincia?', about: 'Sierras con ríos y arroyos adonde van muchas familias de vacaciones. ¡Y el cuarteto, una música para bailar!' }] },
      16: { ask: '¿Qué es un puntano?', about: 'Así se le dice a la gente de una provincia de Cuyo con sierras y salinas, ¡que tiene el mismo nombre que su capital!', more: [{ ask: '¿Qué son las salinas?', about: 'Las Salinas del Bebedero son un lago seco cubierto de sal blanca. ¡Parece un campo nevado!' }, { ask: '¿Qué más hay?', about: 'El Parque Nacional Sierra de las Quijadas, con cañones de roca roja donde se encontraron fósiles de reptiles voladores.' }] },
      17: { ask: '¿Qué es Ischigualasto?', about: 'Es un parque lleno de rocas con formas raras. ¡Ahí se encontraron fósiles de algunos de los dinosaurios más antiguos del mundo!', more: [{ ask: '¿Qué dinosaurios encontraron?', about: 'El Eoraptor y el Herrerasaurus, que vivieron hace unos doscientos treinta millones de años.' }, { ask: '¿Qué formas tienen las rocas?', about: '¡Hay una que parece un submarino saliendo del agua, y un lugar lleno de piedras redondas que le dicen la Cancha de Bochas!' }] },
      18: { ask: '¿Qué es el Aconcagua?', about: 'Es la montaña más alta de América: mide casi siete mil metros. ¡Tiene nieve todo el año!', more: [{ ask: '¿Cuánto tarda subirlo?', about: 'Dos o tres semanas, despacito, para que el cuerpo se acostumbre a la altura.' }, { ask: '¿Qué hay cerca?', about: 'Viñedos enormes: es la provincia que hace más vino de todo el país.' }] },
      19: { ask: '¿Qué es General Pico?', about: 'Es una ciudad en medio de la llanura, rodeada de campos de trigo y de vacas.', more: [{ ask: '¿Qué se cultiva por ahí?', about: 'Trigo, maíz y girasol. ¡En verano los girasoles pintan de amarillo el campo hasta el horizonte!' }, { ask: '¿Qué animales viven en esa llanura?', about: 'Ñandúes, liebres y vizcachas, que hacen sus cuevas bajo tierra.' }, { ask: '¿Es una ciudad grande?', about: 'Es la segunda ciudad de su provincia, después de la capital, Santa Rosa.' }] },
      20: { ask: '¿Qué es el volcán Lanín?', about: 'Es un volcán enorme con la punta siempre nevada, en la frontera con Chile. ¡Por suerte está dormido!', more: [{ ask: '¿Se puede subir?', about: 'Sí, pero solo con guías y equipo especial: mide unos tres mil setecientos metros.' }, { ask: '¿Qué árbol crece a su alrededor?', about: 'La araucaria, un árbol antiquísimo con ramas como paraguas. ¡Sus semillas se llaman piñones y se comen!' }] },
      21: { ask: '¿Qué es Bariloche?', about: 'Es una ciudad junto a un lago gigante y montañas, famosa por la nieve y el chocolate.', more: [{ ask: '¿Cómo se llama el lago?', about: 'Nahuel Huapi. Dicen que en el fondo vive un monstruo llamado Nahuelito... ¡aunque nadie lo pudo ver bien!' }, { ask: '¿Qué se hace en invierno?', about: 'Se esquía en el cerro Catedral, uno de los centros de esquí más grandes de Sudamérica.' }] },
      22: { ask: '¿Qué es el Parque Nacional Los Alerces?', about: 'Es un bosque con alerces, unos árboles que pueden vivir ¡más de dos mil años!', more: [{ ask: '¿Cuál es el alerce más viejo?', about: 'Hay uno al que le dicen el Abuelo: ¡tiene más de dos mil seiscientos años!' }, { ask: '¿Qué más hay en esa provincia?', about: 'La Península Valdés, adonde llegan las ballenas francas a tener a sus ballenatos.' }] },
      23: { ask: '¿Qué es el Glaciar Perito Moreno?', about: 'Es una montaña de hielo gigante que avanza muy despacito. ¡De vez en cuando se le caen pedazos enormes al lago!', more: [{ ask: '¿Por qué se le caen pedazos?', about: 'Porque el hielo empuja hacia el lago y las paredes se quiebran. ¡Hacen un ruido como un trueno!' }, { ask: '¿Quién fue el Perito Moreno?', about: 'Francisco Moreno, un explorador que recorrió la Patagonia y donó tierras para el primer parque nacional.' }] },
      24: { ask: '¿Cuál es la ciudad más austral del mundo?', about: 'Es la ciudad que está más al sur de todo el planeta, en el fin del mundo. ¡Desde ahí salen barcos hacia la Antártida!', more: [{ ask: '¿Cómo se llama esa ciudad?', about: 'Ushuaia. Está entre montañas nevadas y el canal Beagle.' }, { ask: '¿Qué es el Tren del Fin del Mundo?', about: 'Un trencito a vapor que recorre el bosque por donde antes viajaban los presos de una cárcel antigua.' }] },
    } satisfies Record<number, { ask: string; about: string; more: readonly { ask: string; about: string }[] }>,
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
    /**
     * The Ficha's "Datos curiosos": three facts about each province, for
     * kids. The seed for Admin → Provincias → Ficha (table `dialogue`, kind "fact").
     */
    provinceFacts: {
      1: [
        'Es la capital de la Argentina y la ciudad con más habitantes del país.',
        'La avenida 9 de Julio es una de las más anchas del mundo.',
        'El tango nació en los barrios del Río de la Plata a fines del siglo XIX.',
      ],
      2: [
        'Es la provincia con más habitantes: casi 4 de cada 10 argentinos viven acá.',
        'Su capital, La Plata, se planificó desde cero en 1882, con calles en diagonal.',
        'Tiene más de 1.000 kilómetros de costa sobre el mar, con playas como Mar del Plata.',
      ],
      3: [
        'En Rosario se izó por primera vez la bandera argentina, en 1812.',
        'Es una de las provincias que más leche y soja produce.',
        'La ciudad de Santa Fe fue fundada en 1573 por Juan de Garay.',
      ],
      4: [
        'Está casi rodeada por los ríos Paraná y Uruguay: por eso se llama así.',
        'El Carnaval del País, en Gualeguaychú, es uno de los más grandes de la Argentina.',
        'Tiene muchas termas: aguas calientes que salen de muy adentro de la tierra.',
      ],
      5: [
        'Los Esteros del Iberá son uno de los humedales más grandes de Sudamérica.',
        'El chamamé, su música, es Patrimonio Cultural Inmaterial de la Humanidad desde 2020.',
        'En Yapeyú nació el General José de San Martín, en 1778.',
      ],
      6: [
        'Las Cataratas del Iguazú son una de las Siete Maravillas Naturales del mundo.',
        'Es la provincia que más yerba mate produce.',
        'Las ruinas jesuíticas de San Ignacio Miní son Patrimonio de la Humanidad.',
      ],
      7: [
        'El Bañado La Estrella es uno de los humedales más grandes del país.',
        'Limita con Paraguay a lo largo de los ríos Pilcomayo y Paraguay.',
        'Allí viven pueblos originarios como los qom, los wichí y los pilagá.',
      ],
      8: [
        'En Campo del Cielo cayeron meteoritos hace unos 4.000 años; uno pesa unas 28 toneladas.',
        'A Resistencia la llaman la Ciudad de las Esculturas: tiene cientos en sus calles.',
        'Es la provincia que más algodón produce.',
      ],
      9: [
        'La Quebrada de Humahuaca es Patrimonio de la Humanidad desde 2003.',
        'En la Puna hay salinas, volcanes y lagunas con flamencos, a más de 3.500 metros de altura.',
        'En el carnaval se desentierra al Pujllay, el diablito de la alegría.',
      ],
      10: [
        'El Tren a las Nubes llega a 4.220 metros de altura, sobre el viaducto La Polvorilla.',
        'Le dicen «Salta la Linda» por su ciudad de casas coloniales.',
        'En los Valles Calchaquíes hay algunos de los viñedos más altos del mundo.',
      ],
      11: [
        'Es la provincia más chica del país.',
        'El 9 de julio de 1816 se declaró acá la Independencia argentina.',
        'Produce muchísimos limones: es de los lugares que más limones dan en el mundo.',
      ],
      12: [
        'El volcán Ojos del Salado, de 6.893 metros, es el volcán más alto del mundo.',
        'En Antofagasta de la Sierra está el Campo de Piedra Pómez, un mar de rocas blancas.',
        'Cada julio se hace la Fiesta Nacional del Poncho.',
      ],
      13: [
        'En Talampaya hay paredones rojos de más de 100 metros y fósiles de los primeros dinosaurios.',
        'Facundo Quiroga, el «Tigre de los Llanos», nació en La Rioja.',
        'Es una de las provincias que más aceitunas produce.',
      ],
      14: [
        'Es la Madre de Ciudades: su capital, fundada en 1553, es la ciudad más antigua del país.',
        'Mucha gente habla quichua santiagueño además del castellano.',
        'Es la cuna de la chacarera.',
      ],
      15: [
        'La Universidad Nacional de Córdoba, de 1613, es la más antigua del país.',
        'La Manzana Jesuítica de la capital es Patrimonio de la Humanidad.',
        'El cuarteto, su música más bailada, nació en Córdoba en los años 40.',
      ],
      16: [
        'En Sierra de las Quijadas se encontraron fósiles de pterosaurios, reptiles que volaban.',
        'Tiene muchos diques y lagos artificiales, como Potrero de los Funes.',
        'En Merlo dicen que tienen uno de los mejores microclimas del mundo.',
      ],
      17: [
        'Ischigualasto es Patrimonio de la Humanidad por sus fósiles de los primeros dinosaurios.',
        'Domingo Faustino Sarmiento, el «padre del aula», nació en San Juan en 1811.',
        'Casi no llueve y el cielo es muy limpio: por eso tiene observatorios para mirar las estrellas.',
      ],
      18: [
        'El Aconcagua, de 6.961 metros, es la montaña más alta de América.',
        'Es la provincia que más vino produce.',
        'Desde acá salió el Ejército de los Andes de San Martín, en 1817.',
      ],
      19: [
        'Los bosques de caldén solo existen en la Argentina, y los más grandes están en La Pampa.',
        'Su capital, Santa Rosa, fue fundada en 1892.',
        'En Lihué Calel hay pinturas en las rocas hechas por pueblos originarios.',
      ],
      20: [
        'En Neuquén se encontró el Argentinosaurus, uno de los dinosaurios más grandes que existieron.',
        'Sus bosques de araucarias tienen árboles de una familia que ya existía con los dinosaurios.',
        'En Copahue salen aguas y barros calientes del volcán.',
      ],
      21: [
        'Bariloche es famosa por su chocolate y sus centros de esquí.',
        'El río Negro cruza toda la provincia, de la cordillera al mar.',
        'En Las Grutas, el mar es más tibio que en el resto de la costa patagónica.',
      ],
      22: [
        'En 1865 llegaron galeses en el barco Mimosa; sus descendientes todavía sirven el té galés.',
        'Punta Tombo tiene una de las colonias de pingüinos de Magallanes más grandes de Sudamérica.',
        'Acá se encontró el Patagotitan, uno de los dinosaurios más grandes del mundo.',
      ],
      23: [
        'El glaciar Perito Moreno está en el Parque Nacional Los Glaciares, Patrimonio de la Humanidad.',
        'Es la segunda provincia más grande del país.',
        'La Cueva de las Manos tiene pinturas de manos de hace unos 9.000 años.',
      ],
      24: [
        'Es la provincia más austral del país; incluye las Islas Malvinas y la Antártida Argentina.',
        'En verano casi no oscurece: hay días de más de 17 horas de luz.',
        'El Tren del Fin del Mundo es el tren más austral del planeta.',
      ],
    },
    /**
     * The Ficha's animal: why it's typical of the province (not what it
     * says in the game). The seed for Admin → Provincias → Ficha (kind "animal").
     */
    animalNotes: {
      1: 'La paloma picazuro vive en ciudades y parques del Río de la Plata: en Buenos Aires se la ve en plazas, techos y balcones.',
      2: 'El caballo criollo acompañó a los gauchos en la llanura pampeana y sigue trabajando en las estancias del campo bonaerense.',
      3: 'Santa Fe es una de las provincias con más vacas lecheras: de sus tambos sale buena parte de la leche del país.',
      4: 'El surubí es uno de los peces más grandes de los ríos Paraná y Uruguay, los dos ríos que rodean Entre Ríos.',
      5: 'En los Esteros del Iberá viven miles de yacarés: es uno de los mejores lugares del país para verlos.',
      6: 'El yaguareté, el felino más grande de América, es Monumento Natural Nacional; en la selva misionera vive una de sus últimas poblaciones.',
      7: 'El tucán grande vive en los montes y palmares del norte del país, y en Formosa es fácil verlo.',
      8: 'El carpincho, el roedor más grande del mundo, vive en los esteros, lagunas y ríos del Chaco.',
      9: 'La vicuña vive en la Puna jujeña, a más de 3.500 metros de altura; su lana es una de las fibras más finas del mundo.',
      10: 'La llama se cría hace miles de años en los Andes: en los valles y la Puna salteña se usa para cargar cosas y por su lana.',
      11: 'El hornero, que hace su nido de barro con forma de horno, es el Ave Nacional y se ve en todo Tucumán.',
      12: 'El suri, un ñandú más chico, vive en la Puna de Catamarca, a gran altura, entre pajonales y salares.',
      13: 'En los valles secos de La Rioja se crían muchas cabras: con su leche se hacen quesos y dulces caseros.',
      14: 'El quirquincho es un armadillo del monte seco santiagueño; aparece en coplas, cuentos y chacareras.',
      15: 'En las sierras de Córdoba, el burro fue por siglos el compañero de trabajo de los serranos, que cargaban leña y agua.',
      16: 'En los pastizales del sur de San Luis vive una de las pocas poblaciones de venado de las pampas que quedan en el país.',
      17: 'El cóndor andino, una de las aves voladoras más grandes del mundo, planea sobre la cordillera sanjuanina.',
      18: 'Las mulas cruzaron los Andes con el Ejército de San Martín, que salió de Mendoza en 1817.',
      19: 'El ñandú, el ave más grande de América, corre por los campos abiertos y los caldenales de La Pampa.',
      20: 'El guanaco, el camélido salvaje más grande de Sudamérica, vive en las mesetas y la cordillera de Neuquén.',
      21: 'El pudú vive solo en los bosques andino-patagónicos de la Argentina y Chile; en Río Negro se lo protege en el Parque Nacional Nahuel Huapi.',
      22: 'Cada año, la ballena franca austral llega a la Península Valdés para tener sus crías, y se la ve desde la costa.',
      23: 'El huemul, ciervo de los Andes patagónicos, es Monumento Natural Nacional; en Santa Cruz vive en los bosques cerca de los glaciares.',
      24: 'En la isla Martillo, en el canal Beagle, vive una colonia de pingüinos de Magallanes que se visita desde Ushuaia.',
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
    stopOf: (n: number, total: number) => `Parada ${n} de ${total}`,
    help: 'Cómo se juega',
    errors: (n: number) => `${n} ${n === 1 ? 'error' : 'errores'}`,
    notebook: 'Libreta de pistas',
    quit: 'Salir',
  },

  notebook: {
    title: 'Libreta de pistas',
    description: 'Lo que te contaron los animales en el camino.',
    empty: 'Todavía no anotaste ninguna pista.',
    emptyHint: 'Hablá con los animales de cada provincia: lo que te cuenten queda escrito acá.',
    entry: (animal: string, province: string) => `${animal} en ${province}`,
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
    region: 'Región',
    animal: 'Animal',
    factsTitle: 'Datos curiosos',
    kicker: (region: string) => `Provincia · ${region}`,
    animalKicker: 'El animal de la provincia',
    photosKicker: 'Fotos',
    photoCredit: 'Foto: Wikimedia Commons.',
  },
  scene: {
    clickToContinue: 'Hacé clic para seguir',
    backToMap: 'Volver al mapa',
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

  howTo: {
    title: 'Cómo se juega',
    ok: '¡Entendido!',
    description: (n: number) =>
      `Seguí el rastro de Pancracio por ${n} provincias. En cada una, un animal te da la pista del próximo destino.`,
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
    /** The landing's section about who made the game (the credits page is separate). */
    creditsTitle: 'Autores',
    /** Credits: "Creado en 2011 por {authors} como juego educativo…" (each name linked, its social icons right after it). */
    creditsBefore: 'Creado en 2011 por ',
    creditsAnd: ' y ',
    creditsAfter: ' como juego educativo para aprender las provincias argentinas.',
    creditsRebuilt: 'Reconstruido en diciembre de 2026 usando solo lenguaje natural y agentes de IA.',
    /** Each author's website (their name links to it) and social profiles. */
    authors: [
      {
        name: 'Ignacio Giri',
        url: 'https://ignaciogiri.com',
        social: [
          { network: 'instagram', url: 'https://instagram.com/ignacio.giri' },
          { network: 'linkedin', url: 'https://www.linkedin.com/in/ignaciogiri' },
          { network: 'github', url: 'https://github.com/ignaciogiri' },
          { network: 'threads', url: 'https://threads.com/ignacio.giri' },
        ],
      },
      {
        name: 'Juan Marquez',
        url: 'https://juansemarquez.com/',
        social: [
          { network: 'instagram', url: 'https://www.instagram.com/juansemarquezjuanse/' },
          { network: 'linkedin', url: 'https://www.linkedin.com/in/juan-sebasti%C3%A1n-marquez-2003b91b2/' },
          { network: 'github', url: 'https://github.com/juansemarquez' },
          { network: 'x', url: 'https://x.com/profejuanse' },
        ],
      },
    ] as readonly {
      name: string
      url: string | null
      social: readonly { network: 'instagram' | 'linkedin' | 'github' | 'threads' | 'x'; url: string }[]
    }[],
    networks: { instagram: 'Instagram', linkedin: 'LinkedIn', github: 'GitHub', threads: 'Threads', x: 'X' },
    socialLabel: (network: string, name: string) => `${network} de ${name}`,
    playCta: '¡A jugar!',
    /** The credits page (/creditos) and its footer link: photos and music. */
    credits: 'Créditos',
    creditsLink: 'Créditos de fotos y música',
    photosCredits: 'Fotos',
    musicCredits: 'Música',
    musicSource: 'Fuente',
    backHome: 'Volver al inicio',
    creditsLede:
      'De dónde salen las fotos y la música del juego, todas con licencias libres. Tocá una foto para ver la original.',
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
    hints: 'Ayudas',
    hintsHelp: 'Cuando el jugador pregunta para qué lado queda, el animal que dio la pista agrega una de estas ayudas (salen de los datos de la provincia).',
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

  voices: {
    metaTitle: 'Admin · Voces',
    nav: 'Voces',
    navClues: 'Pistas',
    title: 'Voces',
    lede: 'Todo lo que se dice en el juego, quién lo dice y si ya está grabado. Grabar usa créditos de ElevenLabs; el juego solo reproduce lo grabado.',
    recorded: (done: number, total: number) => `${done} de ${total} grabadas`,
    credits: (used: number, limit: number, tier: string) =>
      `ElevenLabs (${tier}): ${used.toLocaleString('es-AR')} de ${limit.toLocaleString('es-AR')} créditos usados`,
    noAccount: 'Sin acceso a ElevenLabs (falta la clave): se puede escuchar, no grabar.',
    missingVoices: (names: string) =>
      `Faltan voces en tu cuenta de ElevenLabs: ${names}. Agregalas desde la Voice Library para poder grabar sus líneas.`,
    recordMissing: (n: number, credits: number) => `Grabar faltantes (${n}, ~${credits.toLocaleString('es-AR')} créditos)`,
    stop: 'Parar',
    progress: (done: number, total: number) => `Grabando ${done} de ${total}…`,
    allVoices: 'Todas las voces',
    onlyMissing: 'Solo faltantes',
    search: 'Buscar en el texto…',
    play: 'Escuchar',
    record: 'Grabar',
    rerecord: 'Regrabar',
    recording: 'Grabando…',
    notRecorded: 'Sin grabar',
    showing: (n: number, total: number) => `${n} de ${total} líneas`,
    noKey: 'Falta ELEVENLABS_API_KEY.',
    unknownLine: 'Esa línea ya no existe.',
    failed: (reason: string) => `No se pudo grabar${reason ? `: ${reason}` : '.'}`,
    speakers: { kid: 'Chico/a', animal: 'Animal', ranger: 'Guardaparque', fox: 'Pancracio' },
    versions: 'Versiones',
    noVersions: 'Todavía no hay versiones anteriores.',
    useVersion: 'Usar esta',
    versionFrom: (date: string) => `Grabada el ${date}`,
    callsTitle: 'Sonidos de los animales',
    callsLede: 'Cada animal saluda con su sonido al llegar a su provincia. Se generan con ElevenLabs Sound Effects (~20 créditos cada uno).',
    voiceNames: {
      carlos: 'Carlos (guardaparque)',
      ignacio: 'Ignacio (Pancracio)',
      agus: 'Agus (nene)',
      rita: 'Rita (nena)',
      tomas: 'Tomás (nene, versión anterior)',
      julieta: 'Julieta (nena, versión anterior)',
      juanchi: 'Juanchi (animales, provincias impares)',
      martina: 'Martina (animales, provincias pares)',
      franco: 'Franco (animal de Córdoba, tonada cordobesa)',
      gabi: 'Gabi (animales de Cuyo, acento mendocino)',
      janet: 'Janet (animales del Noroeste, acento tucumano)',
    },
  },

  dialogues: {
    metaTitle: 'Admin · Diálogos',
    nav: 'Diálogos',
    title: 'Diálogos',
    lede: 'Lo que dicen los animales en cada provincia. Cada cambio aparece en el juego al instante; su voz queda “sin grabar” hasta que la grabes en Voces.',
    province: 'Provincia',
    who: 'El animal se presenta',
    whoHelp: 'Lo que contesta cuando el chico le pregunta «¿Y vos quién sos?».',
    local: 'Preguntas sobre la provincia',
    localHelp: 'Se pueden preguntar al llegar. El chico dice la pregunta y el animal contesta.',
    topics: 'Preguntas sobre la pista que lleva acá',
    topicsHelp: (clue: string) => `Cuando un animal da la pista «${clue}», se puede preguntar sobre ella, una tras otra en este orden.`,
    ask: 'Pregunta',
    answer: 'Respuesta',
    add: 'Agregar pregunta',
    save: 'Guardar',
    saving: 'Guardando…',
    remove: 'Borrar',
    up: 'Subir',
    down: 'Bajar',
    record: 'Grabar voces',
    invalid: 'Datos inválidos.',
    badAsk: 'La pregunta tiene que tener entre 3 y 200 caracteres.',
    badAnswer: 'La respuesta tiene que tener entre 3 y 400 caracteres.',
  },

  music: {
    metaTitle: 'Admin · Música',
    nav: 'Biblioteca musical',
    title: 'Música',
    lede: 'Las canciones del juego. Las “generales” suenan en el inicio, el mapa y los vuelos; las de una provincia suenan al llegar ahí (si tiene varias, se elige una al azar). Sin canción propia, la provincia usa las generales.',
    upload: 'Subir canciones',
    uploading: (name: string) => `Subiendo ${name}…`,
    uploaded: (n: number) => `${n} ${n === 1 ? 'canción subida' : 'canciones subidas'}.`,
    general: 'General (inicio, mapa, vuelos)',
    provinces: 'Provincias',
    noProvinces: 'Ninguna provincia',
    play: 'Escuchar',
    titleLabel: 'Título',
    save: 'Guardar',
    remove: 'Borrar',
    confirmRemove: '¿Borrar? Tocá de nuevo',
    empty: 'Todavía no hay canciones.',
    invalid: 'Archivo inválido.',
    noTitle: 'Falta el título.',
    uploadMissing: 'No se encontró el archivo subido.',
    failed: (reason: string) => `No se pudo subir${reason ? `: ${reason}` : '.'}`,
    dropTitle: 'Arrastrá canciones acá',
    dropHelp: 'O elegilas de tu compu. MP3, WAV, OGG o M4A de hasta 40 MB.',
    selectFiles: 'Elegir archivos',
    colTitle: 'Canción',
    colWhere: 'Dónde suena',
    colGeneral: 'General',
    nowhere: 'En ningún lado todavía',
    provinceCount: (n: number) => `${n} ${n === 1 ? 'provincia' : 'provincias'}`,
    assignHelp: 'Las provincias se eligen desde cada personaje, en la pestaña Música.',
    rename: 'Renombrar',
    renameTitle: 'Renombrar canción',
    done: 'Subida',
    uploadFailed: 'Falló',
    rejected: 'Algún archivo no es audio o pesa más de 40 MB.',
  },

  adminShell: {
    subtitle: 'Admin',
    content: 'Contenido',
    collapse: 'Achicar el menú',
    expand: 'Agrandar el menú',
    search: 'Buscar…',
    searchTitle: 'Buscar',
    searchHint: 'Un animal, una provincia o una sección.',
    searchPlaceholder: 'Mendoza, huemul, música…',
    noResults: 'Nada con ese nombre.',
    allProvinces: 'Todas',
    menu: 'Menú del admin',
  },

  characters: {
    metaTitle: 'Admin · Provincias',
    nav: 'Provincias',
    title: 'Provincias',
    lede: 'Entrá a una provincia para editar lo que dice su animal, sus pistas y su música, y grabar sus voces.',
    colProvince: 'Provincia',
    colAnimal: 'Animal',
    colVoice: 'Voz',
    colClues: 'Pistas',
    voicesStat: 'Voces grabadas',
    creditsStat: 'Créditos de ElevenLabs',
    creditsLeft: (n: number) => `${n.toLocaleString('es-AR')} disponibles`,
    creditsOf: (used: number, limit: number) => `${used.toLocaleString('es-AR')} de ${limit.toLocaleString('es-AR')} usados`,
    noAccount: 'Sin clave de ElevenLabs: se puede escuchar, no grabar.',
    contentStat: 'Pistas y canciones',
    contentValue: (clues: number, songs: number) => `${clues} pistas · ${songs} canciones`,
    linesOf: (done: number, total: number) => `${done} de ${total}`,
    allRecorded: 'Todo grabado',
    clues: (n: number) => `${n} ${n === 1 ? 'pista' : 'pistas'}`,
    songs: (n: number) => `${n} ${n === 1 ? 'canción' : 'canciones'}`,
    noSongs: 'Música general',
    voicesOf: (done: number, total: number) => `${done}/${total} voces`,
    sound: 'Sonido',
    noSound: 'Sin sonido',
    voice: (name: string) => `Voz: ${name}`,
    capital: (name: string) => `Capital: ${name}`,
    // Tabs.
    talk: 'Diálogos',
    cluesTab: 'Pistas',
    musicTab: 'Música',
    // Conversation.
    ranger: 'Guardaparque',
    fox: 'Pancracio',
    arrival: 'Cuando llegás',
    arrivalHelp: 'Así empieza la charla. Estas frases son iguales en todas las provincias; el animal las dice con su voz.',
    ifNotHere: 'Si Pancracio no pasó por acá',
    ifHereTitle: 'Si Pancracio pasó por acá',
    stepN: (n: number) => `Paso ${n}`,
    sameEverywhere: 'Igual en todas',
    sharedLines: 'Frases iguales en todas las provincias',
    ifHere: 'Si pasó, contesta con una pista sobre la provincia adonde fue (cada provincia tiene las suyas, en Pistas).',
    whenNoMore: 'Cuando no sabe nada más',
    whereNote: 'Contesta con una de las ayudas de la provincia adonde fue (en Pistas).',
    askAgainNote: 'Si vuelve a preguntar por Pancracio',
    leaving: 'Al irse',
    finale: 'El final',
    finaleHelp: 'Cuando el jugador encuentra a Pancracio.',
    briefing: 'Si el viaje empieza acá',
    briefingHelp: 'Lo que dice el guardaparque cuando Pancracio se escapa desde esta provincia.',
    who: 'Se presenta',
    whoHelp: 'Lo que contesta cuando el chico o la chica le pregunta quién es.',
    local: (province: string) => `Preguntas sobre ${province}`,
    localHelp: 'Se pueden preguntar al llegar, en este orden. Arrastralas para cambiarlo. Al guardar un cambio, su voz se graba sola.',
    topics: 'Preguntas sobre la pista que lleva acá',
    topicsHelp: (clue: string) =>
      `Cuando un animal da la pista «${clue}», se le puede preguntar sobre ella, una tras otra.`,
    kid: 'Chico/a',
    anyAnimal: 'Cualquier animal',
    ask: 'Pregunta',
    answer: 'Respuesta',
    addQuestion: 'Agregar pregunta',
    edit: 'Editar',
    save: 'Guardar',
    saving: 'Guardando…',
    cancel: 'Cancelar',
    remove: 'Borrar',
    confirmRemove: '¿Borrar?',
    reorder: 'Arrastrar para ordenar',
    reorderFailed: 'No se pudo guardar el orden.',
    noQuestions: 'Todavía no hay preguntas.',
    // Clues.
    cluesTitle: (province: string) => `Pistas que llevan a ${province}`,
    cluesHelp:
      'Cuando Pancracio viene para acá, el animal de la provincia anterior dice una de estas pistas (al azar). No nombres la provincia. Al agregar o editar una, sus voces se graban solas.',
    hints: 'Ayudas',
    hintsHelp: 'Cuando el jugador pregunta para qué lado queda, el animal que dio la pista agrega una de estas ayudas (salen de los datos de la provincia).',
    newClue: 'Nueva pista',
    addClue: 'Agregar pista',
    kidRecalls: 'Lo repite al anotarla',
    clueAsk: 'Después pregunta',
    clueAskPlaceholder: '¿El cablecarril de Chilecito? ¿Y eso dónde queda?',
    clueAskNone: 'Sin pregunta propia: «¿Y para qué lado queda eso?»',
    lastClue: 'Cada provincia necesita al menos una pista.',
    // Music.
    musicTitle: (province: string) => `Música en ${province}`,
    musicHelp:
      'Prendé las canciones que suenan al llegar a esta provincia (si hay varias, se elige una al azar). Sin ninguna, suenan las generales.',
    playsHere: 'Suena acá',
    general: 'General',
    noTracks: 'Todavía no hay canciones.',
    noTracksHelp: 'Subilas en la biblioteca de música y después asignalas acá.',
    toLibrary: 'Ir a la biblioteca',
    // Voices.
    record: 'Grabar',
    rerecord: 'Regrabar',
    recording: 'Grabando…',
    play: 'Escuchar',
    stop: 'Parar',
    recorded: 'Grabada',
    notRecorded: 'Sin grabar',
    versions: 'Versiones',
    noVersions: 'Todavía no hay versiones anteriores.',
    useVersion: 'Usar esta',
    versionFrom: (date: string) => `Grabada el ${date}`,
    cantRecord: 'Esta voz no está en tu cuenta de ElevenLabs.',
    recordMissing: (n: number, credits: number) => `Grabar ${n} faltantes (~${credits.toLocaleString('es-AR')} créditos)`,
    recordingProgress: (done: number, total: number) => `Grabando ${done} de ${total}…`,
    soundTitle: 'Su sonido',
    soundHelp: 'Suena al llegar a la provincia (ElevenLabs Sound Effects, ~20 créditos).',
  },

  scoresAdmin: {
    metaTitle: 'Admin · Puntajes',
    nav: 'Puntajes',
    title: 'Puntajes',
    lede: 'Las últimas partidas del ranking. Si alguien puso un nombre feo, cambialo por “Anónimo” (el puntaje queda) o borrá la partida.',
    search: 'Buscar por nombre…',
    empty: 'No hay partidas.',
    anonymous: 'Anónimo',
    anonymize: 'Anonimizar',
    remove: 'Borrar',
    confirmRemove: '¿Borrar? Tocá de nuevo',
    colName: 'Nombre',
    colLevel: 'Nivel',
    colErrors: 'Errores',
    colTime: 'Tiempo',
    colDate: 'Fecha',
    actions: 'Acciones',
    errors: (n: number) => `${n} ${n === 1 ? 'error' : 'errores'}`,
    levels: { easy: 'Fácil', normal: 'Normal', hard: 'Difícil' },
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
