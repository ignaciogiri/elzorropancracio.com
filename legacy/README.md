# El Zorro Pancracio: versión original (2011)

Esta carpeta guarda la versión original del juego, hecha en PHP y MySQL. Se conserva como referencia; el juego actual es la app de Next.js en la raíz del repositorio (ver el [README principal](../README.md)).

## Contenido

- `index.php`, `inicio.php`, `juego.php`: las pantallas del juego
- `bd.php`: conexión a la base de datos
- `pancracio.sql`: base de datos con las provincias, los animales, las fotos y las pistas
- `pancracio.css`: estilos
- `animales/`, `provincias/` y las imágenes sueltas (`pancracio.png`, `nene.png`, `nena.png`, `habla.png`, `madera.jpg`)
- `Dockerfile`: imagen con Apache y PHP 5

## Correrla

Necesita PHP 5 con la extensión de MySQL y una base de datos cargada desde `pancracio.sql`, con los datos de conexión configurados en `bd.php`.

El `Dockerfile` usa una imagen vieja (`kstaken/apache2` con PHP 5), que ya no tiene soporte, y copia solamente `index.php`. Para levantar el juego completo hay que copiar el resto de los archivos y proveer un servidor MySQL.
