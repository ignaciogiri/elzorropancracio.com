/**
 * Five more clues per province (kid-level, never naming the province),
 * added to the clues table. Safe to re-run: a clue already there is skipped.
 *
 *   bun scripts/add-clues.ts          # show what would be added
 *   bun scripts/add-clues.ts --yes    # add them
 *
 * Record their voices afterwards with `bun voices sync`.
 */
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

import { PrismaClient } from '../generated/prisma/client'

const CLUES: Record<number, string[]> = {
  // Ciudad de Buenos Aires
  1: [
    'Quería sacarse una foto con el Obelisco.',
    'Me preguntó cómo llegar a Caminito, en La Boca.',
    'Quería ver el Teatro Colón por dentro.',
    'Quería viajar en el subte más antiguo de Latinoamérica.',
    'Quería ver el Cabildo, donde empezó la Revolución de Mayo.',
  ],
  // Buenos Aires
  2: [
    'Quería pasear por La Plata, la ciudad de las diagonales.',
    'Me dijo que iba a Luján a conocer la Basílica.',
    'Quería pasear en lancha por el Delta del Tigre.',
    'Quería conocer San Antonio de Areco, la tierra de los gauchos.',
    'Quería subir al cerro que tiene una ventana en la cima.',
  ],
  // Santa Fe
  3: [
    'Quería conocer el Monumento a la Bandera.',
    'Quería visitar la ciudad donde nació Lionel Messi.',
    'Quería cruzar el Puente Colgante Gobernador Oroño.',
    'Quería conocer Esperanza, la primera colonia agrícola del país.',
    'Quería pasear por la costanera de la laguna Setúbal.',
  ],
  // Entre Ríos
  4: [
    'Quería bañarse en las termas de Federación.',
    'Quería ver las palmeras yatay del Parque Nacional El Palmar.',
    'Me dijo que iba al Carnaval del País, en Gualeguaychú.',
    'Quería conocer la represa de Salto Grande.',
    'Quería ir a las playas de Colón, sobre el río Uruguay.',
  ],
  // Corrientes
  5: [
    'Quería ver yacarés y carpinchos en los Esteros del Iberá.',
    'Quería bailar en la Fiesta Nacional del Chamamé.',
    'Me dijo que quería visitar la Basílica de Itatí.',
    'Quería conocer el santuario del Gauchito Gil, en Mercedes.',
    'Quería ir a Paso de los Libres, frente a Brasil.',
  ],
  // Misiones
  6: [
    'Quería recorrer las ruinas jesuíticas de San Ignacio Miní.',
    'Quería ver los Saltos del Moconá, que caen a lo largo del río.',
    'Quería probar yerba mate recién cosechada.',
    'Quería caminar por la tierra colorada de la selva.',
    'Quería ver el Hito de las Tres Fronteras.',
  ],
  // Formosa
  7: [
    'Quería ver las aves del Bañado La Estrella.',
    'Quería conocer el Parque Nacional Río Pilcomayo.',
    'Me dijo que iba a la Fiesta Nacional del Pomelo, en Laguna Blanca.',
    'Quería visitar la Reserva Natural Laguna Oca.',
    'Quería pasear por la laguna Herradura.',
  ],
  // Chaco
  8: [
    'Quería ver a los escultores de la Bienal tallando en la calle.',
    'Quería conocer Campo del Cielo, donde cayeron meteoritos.',
    'Quería explorar el monte de El Impenetrable.',
    'Me dijo que iba a la Fiesta Nacional del Algodón.',
    'Quería ir a la Isla del Cerrito, donde se juntan los ríos Paraná y Paraguay.',
  ],
  // Jujuy
  9: [
    'Quería ver el Cerro de los Siete Colores, en Purmamarca.',
    'Quería caminar sobre la sal de las Salinas Grandes.',
    'Quería ver la Serranía de Hornocal, el cerro de catorce colores.',
    'Quería visitar el Pucará de Tilcara.',
    'Quería ver los flamencos de la laguna de Pozuelos.',
  ],
  // Salta
  10: [
    'Quería subirse al Tren a las Nubes.',
    'Quería subir al cerro San Bernardo en teleférico.',
    'Quería ver las formas raras de la Quebrada de las Conchas.',
    'Quería conocer el pueblito de Cachi.',
    'Quería conocer la tierra del General Martín Miguel de Güemes.',
  ],
  // Tucumán
  11: [
    'Quería ver los menhires de Tafí del Valle.',
    'Quería recorrer las ruinas de Quilmes.',
    'Quería ver cómo se hace el azúcar en un ingenio.',
    'Quería subir al cerro San Javier para ver el Cristo Bendicente.',
    'Me dijo que iba al Jardín de la República.',
  ],
  // Catamarca
  12: [
    'Quería ver a la Virgen del Valle.',
    'Quería ver el volcán Ojos del Salado.',
    'Quería subir a las dunas de Fiambalá.',
    'Me dijo que iba a la Fiesta Nacional del Poncho.',
    'Quería ver el Campo de Piedra Pómez.',
  ],
  // La Rioja
  13: [
    'Quería ver los paredones rojos del Parque Nacional Talampaya.',
    'Quería ir a la Chaya, la fiesta con harina y albahaca.',
    'Quería probar aceitunas de Aimogasta.',
    'Quería ver los flamencos de la Laguna Brava.',
    'Quería conocer el cablecarril de Chilecito.',
  ],
  // Santiago del Estero
  14: [
    'Quería bañarse en las Termas de Río Hondo.',
    'Me dijo que iba a la Marcha de los Bombos.',
    'Quería conocer la Madre de Ciudades, la más antigua del país.',
    'Quería aprender palabras en quichua.',
    'Quería pasear por el Parque Aguirre.',
  ],
  // Córdoba
  15: [
    'Quería ver el reloj cucú gigante de Villa Carlos Paz.',
    'Quería pasear por La Cumbrecita, un pueblo sin autos.',
    'Quería subir al cerro Champaquí.',
    'Quería ver los cóndores de la Quebrada del Condorito.',
    'Quería aprender a bailar cuarteto.',
  ],
  // San Luis
  16: [
    'Quería conocer el Parque Nacional Sierra de las Quijadas.',
    'Quería navegar en el dique Potrero de los Funes.',
    'Me dijo que iba a Merlo, la villa del microclima.',
    'Quería ver la réplica del Cabildo que hay en La Punta.',
    'Quería conocer las Salinas del Bebedero.',
  ],
  // San Juan
  17: [
    'Quería visitar la casa natal de Sarmiento.',
    'Me dijo que iba a ver el santuario de la Difunta Correa, en Vallecito.',
    'Quería hacer windsurf en el dique Cuesta del Viento.',
    'Quería mirar las estrellas desde el observatorio El Leoncito.',
    'Quería probar uvas y pasas del valle de Tulum.',
  ],
  // Mendoza
  18: [
    'Quería ver el Puente del Inca.',
    'Me dijo que iba a la Fiesta Nacional de la Vendimia.',
    'Quería subir al Cerro de la Gloria, con el monumento al Ejército de los Andes.',
    'Quería esquiar en Las Leñas.',
    'Quería conocer el Cañón del Atuel.',
  ],
  // La Pampa
  19: [
    'Quería conocer el Parque Nacional Lihué Calel.',
    'Quería caminar por los bosques de caldén.',
    'Quería pasear por la laguna Don Tomás.',
    'Quería ver los ciervos colorados del Parque Luro.',
    'Quería conocer Leuvucó, la tierra del pueblo ranquel.',
  ],
  // Neuquén
  20: [
    'Quería ver huellas de dinosaurios en Villa El Chocón.',
    'Quería pasear por San Martín de los Andes.',
    'Quería ver los bosques de araucarias.',
    'Quería conocer el bosque de arrayanes de Villa La Angostura.',
    'Quería bañarse en las termas de Copahue.',
  ],
  // Río Negro
  21: [
    'Quería comer manzanas del Alto Valle.',
    'Quería ver los lobos marinos de Punta Bermeja.',
    'Quería esquiar en el cerro Catedral.',
    'Me dijo que iba a las playas de Las Grutas.',
    'Quería ir a la feria artesanal de El Bolsón.',
  ],
  // Chubut
  22: [
    'Quería ver ballenas en la Península Valdés.',
    'Quería tomar el té galés en Gaiman.',
    'Quería ver los pingüinos de Punta Tombo.',
    'Quería ver los dinosaurios del Museo Egidio Feruglio, en Trelew.',
    'Quería subir a La Trochita, el tren de Esquel.',
  ],
  // Santa Cruz
  23: [
    'Quería caminar hasta el cerro Fitz Roy, en El Chaltén.',
    'Quería ver las pinturas de la Cueva de las Manos.',
    'Quería conocer el Bosque Petrificado de Jaramillo.',
    'Quería probar el calafate, la frutita que dicen que te hace volver.',
    'Quería ver los pingüinos de Puerto Deseado.',
  ],
  // Tierra del Fuego
  24: [
    'Quería subirse al Tren del Fin del Mundo.',
    'Quería navegar el canal Beagle hasta el faro Les Eclaireurs.',
    'Quería ver el lago Fagnano.',
    'Quería ver la pingüinera de la isla Martillo.',
    'Quería conocer Río Grande, la capital nacional de la trucha.',
  ],
}

const apply = process.argv.includes('--yes')
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

const existing = new Set((await db.clue.findMany({ select: { text: true } })).map((c) => c.text))
const toAdd = Object.entries(CLUES).flatMap(([code, texts]) =>
  texts.filter((text) => !existing.has(text)).map((text) => ({ provinceCode: Number(code), text }))
)
console.log(`${toAdd.length} new clues (${existing.size} already in the table).`)
if (apply && toAdd.length > 0) {
  await db.clue.createMany({ data: toAdd })
  console.log('Added.')
} else if (!apply) {
  console.log('Dry run: add them with --yes.')
}
await db.$disconnect()
await pool.end()
