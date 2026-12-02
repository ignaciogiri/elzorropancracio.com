/**
 * The kid's echo of each clue: it repeats the place (or thing) and asks where
 * it is, and the animal answers with the region. Run once to fill
 * `clues.ask`; new clues get theirs in the admin (Pistas).
 *
 *   bun scripts/clue-asks.ts
 */
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

import { PrismaClient } from '../generated/prisma/client'

export const CLUE_ASKS: Record<string, string> = {
  // Ciudad de Buenos Aires
  'Me dijo que quería conocer la Casa Rosada.': '¿La Casa Rosada? ¿Y eso dónde queda?',
  'Me preguntó cómo llegar a Caminito, en La Boca.': '¿Caminito? ¿Y eso dónde queda?',
  'Quería ver el Cabildo, donde empezó la Revolución de Mayo.': '¿El Cabildo? ¿Y eso dónde queda?',
  'Quería viajar en el subte más antiguo de Latinoamérica.': '¿El subte más antiguo? ¿Y eso dónde queda?',
  'Quería ver el Teatro Colón por dentro.': '¿El Teatro Colón? ¿Y eso dónde queda?',
  'Quería sacarse una foto con el Obelisco.': '¿El Obelisco? ¿Y eso dónde queda?',
  // Buenos Aires
  'Buscaba una gorra. Dijo que en Mar del Plata hay mucho sol.': '¿Mar del Plata? ¿Y eso dónde queda?',
  'Quería pasear por La Plata, la ciudad de las diagonales.': '¿La ciudad de las diagonales? ¿Y eso dónde queda?',
  'Me dijo que iba a Luján a conocer la Basílica.': '¿La Basílica de Luján? ¿Y eso dónde queda?',
  'Quería subir al cerro que tiene una ventana en la cima.': '¿Un cerro con una ventana? ¿Y eso dónde queda?',
  'Quería conocer San Antonio de Areco, la tierra de los gauchos.': '¿San Antonio de Areco? ¿Y eso dónde queda?',
  'Quería pasear en lancha por el Delta del Tigre.': '¿El Delta del Tigre? ¿Y eso dónde queda?',
  // Santa Fe
  'Me estuvo haciendo preguntas sobre las ruinas de Cayastá.': '¿Las ruinas de Cayastá? ¿Y eso dónde queda?',
  'Quería cruzar el Puente Colgante Gobernador Oroño.': '¿El Puente Colgante? ¿Y eso dónde queda?',
  'Quería visitar la ciudad donde nació Lionel Messi.': '¿La ciudad donde nació Messi? ¿Y eso dónde queda?',
  'Quería conocer Esperanza, la primera colonia agrícola del país.': '¿Esperanza? ¿Y eso dónde queda?',
  'Quería conocer el Monumento a la Bandera.': '¿El Monumento a la Bandera? ¿Y eso dónde queda?',
  'Quería pasear por la costanera de la laguna Setúbal.': '¿La laguna Setúbal? ¿Y eso dónde queda?',
  // Entre Ríos
  'Quería conocer la residencia de Justo José de Urquiza.': '¿La casa de Urquiza? ¿Y eso dónde queda?',
  'Quería ir a las playas de Colón, sobre el río Uruguay.': '¿Las playas de Colón? ¿Y eso dónde queda?',
  'Me dijo que iba al Carnaval del País, en Gualeguaychú.': '¿El Carnaval del País? ¿Y eso dónde queda?',
  'Quería ver las palmeras yatay del Parque Nacional El Palmar.': '¿El Parque Nacional El Palmar? ¿Y eso dónde queda?',
  'Quería bañarse en las termas de Federación.': '¿Las termas de Federación? ¿Y eso dónde queda?',
  'Quería conocer la represa de Salto Grande.': '¿La represa de Salto Grande? ¿Y eso dónde queda?',
  // Corrientes
  'Me dijo que quería conocer la ciudad en donde nació San Martín.':
    '¿La ciudad donde nació San Martín? ¿Y eso dónde queda?',
  'Quería ir a Paso de los Libres, frente a Brasil.': '¿Paso de los Libres? ¿Y eso dónde queda?',
  'Quería ver yacarés y carpinchos en los Esteros del Iberá.': '¿Los Esteros del Iberá? ¿Y eso dónde queda?',
  'Quería bailar en la Fiesta Nacional del Chamamé.': '¿La Fiesta del Chamamé? ¿Y eso dónde queda?',
  'Me dijo que quería visitar la Basílica de Itatí.': '¿La Basílica de Itatí? ¿Y eso dónde queda?',
  'Quería conocer el santuario del Gauchito Gil, en Mercedes.': '¿El santuario del Gauchito Gil? ¿Y eso dónde queda?',
  // Misiones
  'Quería conocer las cataratas del Iguazú.': '¿Las cataratas del Iguazú? ¿Y eso dónde queda?',
  'Quería ver los Saltos del Moconá, que caen a lo largo del río.': '¿Los Saltos del Moconá? ¿Y eso dónde queda?',
  'Quería probar yerba mate recién cosechada.': '¿Yerba mate recién cosechada? ¿Y eso dónde hay?',
  'Quería caminar por la tierra colorada de la selva.': '¿La tierra colorada? ¿Y eso dónde queda?',
  'Quería ver el Hito de las Tres Fronteras.': '¿El Hito de las Tres Fronteras? ¿Y eso dónde queda?',
  'Quería recorrer las ruinas jesuíticas de San Ignacio Miní.': '¿San Ignacio Miní? ¿Y eso dónde queda?',
  // Formosa
  'Quería viajar a la ciudad de Clorinda.': '¿Clorinda? ¿Y eso dónde queda?',
  'Me dijo que iba a la Fiesta Nacional del Pomelo, en Laguna Blanca.': '¿La Fiesta del Pomelo? ¿Y eso dónde queda?',
  'Quería visitar la Reserva Natural Laguna Oca.': '¿La Laguna Oca? ¿Y eso dónde queda?',
  'Quería conocer el Parque Nacional Río Pilcomayo.': '¿El Parque Nacional Río Pilcomayo? ¿Y eso dónde queda?',
  'Quería ver las aves del Bañado La Estrella.': '¿El Bañado La Estrella? ¿Y eso dónde queda?',
  'Quería pasear por la laguna Herradura.': '¿La laguna Herradura? ¿Y eso dónde queda?',
  // Chaco
  'Quería viajar a la ciudad de Resistencia.': '¿Resistencia? ¿Y eso dónde queda?',
  'Quería ver a los escultores de la Bienal tallando en la calle.': '¿La Bienal de escultura? ¿Y eso dónde queda?',
  'Quería explorar el monte de El Impenetrable.': '¿El Impenetrable? ¿Y eso dónde queda?',
  'Me dijo que iba a la Fiesta Nacional del Algodón.': '¿La Fiesta del Algodón? ¿Y eso dónde queda?',
  'Quería ir a la Isla del Cerrito, donde se juntan los ríos Paraná y Paraguay.':
    '¿La Isla del Cerrito? ¿Y eso dónde queda?',
  'Quería conocer Campo del Cielo, donde cayeron meteoritos.': '¿Campo del Cielo? ¿Y eso dónde queda?',
  // Jujuy
  'Quería conocer la Quebrada de Humahuaca.': '¿La Quebrada de Humahuaca? ¿Y eso dónde queda?',
  'Quería ver los flamencos de la laguna de Pozuelos.': '¿La laguna de Pozuelos? ¿Y eso dónde queda?',
  'Quería visitar el Pucará de Tilcara.': '¿El Pucará de Tilcara? ¿Y eso dónde queda?',
  'Quería caminar sobre la sal de las Salinas Grandes.': '¿Las Salinas Grandes? ¿Y eso dónde queda?',
  'Quería ver el Cerro de los Siete Colores, en Purmamarca.': '¿El Cerro de los Siete Colores? ¿Y eso dónde queda?',
  'Quería ver la Serranía de Hornocal, el cerro de catorce colores.':
    '¿Un cerro de catorce colores? ¿Y eso dónde queda?',
  // Salta
  'Estaba interesado en los vinos de Cafayate.': '¿Cafayate? ¿Y eso dónde queda?',
  'Quería conocer el pueblito de Cachi.': '¿Cachi? ¿Y eso dónde queda?',
  'Quería subirse al Tren a las Nubes.': '¿El Tren a las Nubes? ¿Y eso dónde queda?',
  'Quería subir al cerro San Bernardo en teleférico.': '¿El cerro San Bernardo? ¿Y eso dónde queda?',
  'Quería ver las formas raras de la Quebrada de las Conchas.': '¿La Quebrada de las Conchas? ¿Y eso dónde queda?',
  'Quería conocer la tierra del General Martín Miguel de Güemes.': '¿La tierra de Güemes? ¿Y eso dónde queda?',
  // Tucumán
  'Estaba interesado en libros acerca de nuestra Independencia.': '¿La Independencia? ¿Y dónde se firmó?',
  'Me dijo que iba al Jardín de la República.': '¿El Jardín de la República? ¿Y eso dónde queda?',
  'Quería ver los menhires de Tafí del Valle.': '¿Los menhires de Tafí del Valle? ¿Y eso dónde queda?',
  'Quería recorrer las ruinas de Quilmes.': '¿Las ruinas de Quilmes? ¿Y eso dónde queda?',
  'Quería ver cómo se hace el azúcar en un ingenio.': '¿Un ingenio de azúcar? ¿Y eso dónde hay?',
  'Quería subir al cerro San Javier para ver el Cristo Bendicente.': '¿El cerro San Javier? ¿Y eso dónde queda?',
  // Catamarca
  'Quería conocer la Cuesta del Portezuelo.': '¿La Cuesta del Portezuelo? ¿Y eso dónde queda?',
  'Me dijo que iba a la Fiesta Nacional del Poncho.': '¿La Fiesta del Poncho? ¿Y eso dónde queda?',
  'Quería ver a la Virgen del Valle.': '¿La Virgen del Valle? ¿Y eso dónde queda?',
  'Quería ver el Campo de Piedra Pómez.': '¿El Campo de Piedra Pómez? ¿Y eso dónde queda?',
  'Quería ver el volcán Ojos del Salado.': '¿El volcán Ojos del Salado? ¿Y eso dónde queda?',
  'Quería subir a las dunas de Fiambalá.': '¿Las dunas de Fiambalá? ¿Y eso dónde queda?',
  // La Rioja
  'Leía un libro con la historia del caudillo Facundo Quiroga.': '¿Facundo Quiroga? ¿Y de dónde era?',
  'Quería ver los paredones rojos del Parque Nacional Talampaya.': '¿Talampaya? ¿Y eso dónde queda?',
  'Quería conocer el cablecarril de Chilecito.': '¿El cablecarril de Chilecito? ¿Y eso dónde queda?',
  'Quería ver los flamencos de la Laguna Brava.': '¿La Laguna Brava? ¿Y eso dónde queda?',
  'Quería probar aceitunas de Aimogasta.': '¿Aimogasta? ¿Y eso dónde queda?',
  'Quería ir a la Chaya, la fiesta con harina y albahaca.': '¿La Chaya? ¿Y eso dónde es?',
  // Santiago del Estero
  'Tenía un bombo legüero para tocar chacareras.': '¿Un bombo legüero? ¿Y de dónde es?',
  'Quería conocer la Madre de Ciudades, la más antigua del país.': '¿La Madre de Ciudades? ¿Y eso dónde queda?',
  'Quería pasear por el Parque Aguirre.': '¿El Parque Aguirre? ¿Y eso dónde queda?',
  'Quería aprender palabras en quichua.': '¿Quichua? ¿Y dónde se habla?',
  'Quería bañarse en las Termas de Río Hondo.': '¿Las Termas de Río Hondo? ¿Y eso dónde queda?',
  'Me dijo que iba a la Marcha de los Bombos.': '¿La Marcha de los Bombos? ¿Y eso dónde es?',
  // Córdoba
  'Quería conocer la Universidad más antigua de Argentina.': '¿La universidad más antigua? ¿Y eso dónde queda?',
  'Quería ver el reloj cucú gigante de Villa Carlos Paz.': '¿Un reloj cucú gigante? ¿Y eso dónde queda?',
  'Quería aprender a bailar cuarteto.': '¿Cuarteto? ¿Y de dónde es eso?',
  'Quería pasear por La Cumbrecita, un pueblo sin autos.': '¿Un pueblo sin autos? ¿Y eso dónde queda?',
  'Quería ver los cóndores de la Quebrada del Condorito.': '¿La Quebrada del Condorito? ¿Y eso dónde queda?',
  'Quería subir al cerro Champaquí.': '¿El cerro Champaquí? ¿Y eso dónde queda?',
  // San Luis
  'Me dijo que iba a visitar a un amigo puntano.': '¿Un amigo puntano? ¿Y de dónde son los puntanos?',
  'Quería ver la réplica del Cabildo que hay en La Punta.': '¿Otro Cabildo? ¿Y eso dónde queda?',
  'Quería conocer el Parque Nacional Sierra de las Quijadas.': '¿La Sierra de las Quijadas? ¿Y eso dónde queda?',
  'Quería navegar en el dique Potrero de los Funes.': '¿Potrero de los Funes? ¿Y eso dónde queda?',
  'Me dijo que iba a Merlo, la villa del microclima.': '¿Merlo? ¿Y eso dónde queda?',
  'Quería conocer las Salinas del Bebedero.': '¿Las Salinas del Bebedero? ¿Y eso dónde queda?',
  // San Juan
  'Me solicitó información acerca de Ischigualasto.': '¿Ischigualasto? ¿Y eso dónde queda?',
  'Quería mirar las estrellas desde el observatorio El Leoncito.': '¿El observatorio El Leoncito? ¿Y eso dónde queda?',
  'Quería probar uvas y pasas del valle de Tulum.': '¿El valle de Tulum? ¿Y eso dónde queda?',
  'Quería hacer windsurf en el dique Cuesta del Viento.': '¿El dique Cuesta del Viento? ¿Y eso dónde queda?',
  'Quería visitar la casa natal de Sarmiento.': '¿La casa de Sarmiento? ¿Y eso dónde queda?',
  'Me dijo que iba a ver el santuario de la Difunta Correa, en Vallecito.': '¿La Difunta Correa? ¿Y eso dónde queda?',
  // Mendoza
  'Me dijo que quería escalar el Aconcagua.': '¿El Aconcagua? ¿Y eso dónde queda?',
  'Quería conocer el Cañón del Atuel.': '¿El Cañón del Atuel? ¿Y eso dónde queda?',
  'Quería ver el Puente del Inca.': '¿El Puente del Inca? ¿Y eso dónde queda?',
  'Me dijo que iba a la Fiesta Nacional de la Vendimia.': '¿La Fiesta de la Vendimia? ¿Y eso dónde es?',
  'Quería subir al Cerro de la Gloria, con el monumento al Ejército de los Andes.':
    '¿El Cerro de la Gloria? ¿Y eso dónde queda?',
  'Quería esquiar en Las Leñas.': '¿Las Leñas? ¿Y eso dónde queda?',
  // La Pampa
  'Quería viajar a General Pico.': '¿General Pico? ¿Y eso dónde queda?',
  'Quería pasear por la laguna Don Tomás.': '¿La laguna Don Tomás? ¿Y eso dónde queda?',
  'Quería caminar por los bosques de caldén.': '¿Los bosques de caldén? ¿Y eso dónde queda?',
  'Quería conocer el Parque Nacional Lihué Calel.': '¿Lihué Calel? ¿Y eso dónde queda?',
  'Quería conocer Leuvucó, la tierra del pueblo ranquel.': '¿Leuvucó? ¿Y eso dónde queda?',
  'Quería ver los ciervos colorados del Parque Luro.': '¿El Parque Luro? ¿Y eso dónde queda?',
  // Neuquén
  'Me dijo que pensaba escalar el volcán Lanín.': '¿El volcán Lanín? ¿Y eso dónde queda?',
  'Quería ver los bosques de araucarias.': '¿Los bosques de araucarias? ¿Y eso dónde queda?',
  'Quería conocer el bosque de arrayanes de Villa La Angostura.': '¿El bosque de arrayanes? ¿Y eso dónde queda?',
  'Quería bañarse en las termas de Copahue.': '¿Las termas de Copahue? ¿Y eso dónde queda?',
  'Quería ver huellas de dinosaurios en Villa El Chocón.': '¿Huellas de dinosaurios? ¿Y eso dónde hay?',
  'Quería pasear por San Martín de los Andes.': '¿San Martín de los Andes? ¿Y eso dónde queda?',
  // Río Negro
  'Quería viajar a Bariloche.': '¿Bariloche? ¿Y eso dónde queda?',
  'Quería esquiar en el cerro Catedral.': '¿El cerro Catedral? ¿Y eso dónde queda?',
  'Quería ir a la feria artesanal de El Bolsón.': '¿El Bolsón? ¿Y eso dónde queda?',
  'Me dijo que iba a las playas de Las Grutas.': '¿Las Grutas? ¿Y eso dónde queda?',
  'Quería comer manzanas del Alto Valle.': '¿El Alto Valle? ¿Y eso dónde queda?',
  'Quería ver los lobos marinos de Punta Bermeja.': '¿Punta Bermeja? ¿Y eso dónde queda?',
  // Chubut
  'Me pidió información acerca del Parque Nacional Los Alerces.': '¿Los Alerces? ¿Y eso dónde queda?',
  'Quería ver ballenas en la Península Valdés.': '¿La Península Valdés? ¿Y eso dónde queda?',
  'Quería tomar el té galés en Gaiman.': '¿Gaiman? ¿Y eso dónde queda?',
  'Quería ver los pingüinos de Punta Tombo.': '¿Punta Tombo? ¿Y eso dónde queda?',
  'Quería ver los dinosaurios del Museo Egidio Feruglio, en Trelew.': '¿Un museo de dinosaurios? ¿Y eso dónde queda?',
  'Quería subir a La Trochita, el tren de Esquel.': '¿La Trochita? ¿Y eso dónde queda?',
  // Santa Cruz
  'Quería conocer el Glaciar Perito Moreno.': '¿El Glaciar Perito Moreno? ¿Y eso dónde queda?',
  'Quería caminar hasta el cerro Fitz Roy, en El Chaltén.': '¿El cerro Fitz Roy? ¿Y eso dónde queda?',
  'Quería ver las pinturas de la Cueva de las Manos.': '¿La Cueva de las Manos? ¿Y eso dónde queda?',
  'Quería conocer el Bosque Petrificado de Jaramillo.': '¿Un bosque petrificado? ¿Y eso dónde queda?',
  'Quería probar el calafate, la frutita que dicen que te hace volver.': '¿El calafate? ¿Y eso dónde crece?',
  'Quería ver los pingüinos de Puerto Deseado.': '¿Puerto Deseado? ¿Y eso dónde queda?',
  // Tierra del Fuego
  'Quería conocer la ciudad más austral del mundo.': '¿La ciudad más austral del mundo? ¿Y eso dónde queda?',
  'Quería ver el lago Fagnano.': '¿El lago Fagnano? ¿Y eso dónde queda?',
  'Quería subirse al Tren del Fin del Mundo.': '¿El Tren del Fin del Mundo? ¿Y eso dónde queda?',
  'Quería navegar el canal Beagle hasta el faro Les Eclaireurs.': '¿El canal Beagle? ¿Y eso dónde queda?',
  'Quería conocer Río Grande, la capital nacional de la trucha.': '¿Río Grande? ¿Y eso dónde queda?',
  'Quería ver la pingüinera de la isla Martillo.': '¿La isla Martillo? ¿Y eso dónde queda?',
}

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const db = new PrismaClient({ adapter: new PrismaPg(pool) })
  let filled = 0
  for (const [text, ask] of Object.entries(CLUE_ASKS)) {
    const { count } = await db.clue.updateMany({ where: { text, ask: null }, data: { ask } })
    filled += count
  }
  const missing = await db.clue.findMany({ where: { ask: null }, select: { text: true } })
  console.log(`filled ${filled}; still without an echo: ${missing.length}`)
  for (const m of missing) console.log(`  ${m.text}`)
  await db.$disconnect()
  await pool.end()
}

if (import.meta.main) void main()
