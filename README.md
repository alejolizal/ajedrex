# Ajedrex · La academia del bosque

Abre **Ajedrex.html** en un navegador moderno para jugar de inmediato. El archivo incorpora los dibujos, el motor de ajedrez y el catálogo en español. Para enseñar desde un teléfono o una tableta también puedes servir la carpeta `dist` como una web estática.

## Jugar y aprender

En **Jugar**, toca una pieza y una de las casillas marcadas. «vs. Milo» permite cambiar a dos jugadores en el mismo dispositivo. En **Lecciones**, cada reto muestra una consigna, una posición y una pista. Una solución correcta gana una estrella. Las once lecturas incluyen enlaces al original y a su licencia.

En **Jugar**, toca el botón **Milo** sobre el tablero para elegir Fácil, Intermedio, Difícil, Experto o Adaptativa. El cambio de nivel se aplica desde la próxima jugada de Milo en la misma partida. El modo adaptativo empieza en Intermedio y ajusta un nivel al comenzar otra partida después de una victoria o una derrota por mate. Las tablas y las partidas abandonadas conservan el nivel. Ajedrex guarda la elección y el nivel adaptativo en el navegador.

En **Taller → Piezas del tablero → South Park** puedes ver quién representa cada pieza y elegir **Jugar con South Park**. Cada casilla ocupada muestra la pieza de ajedrez en la esquina superior izquierda. **Colorear por bando** tiñe las figuras del tablero de blanco o negro. El retrato lateral conserva los colores originales, responde al pasar el puntero, tocar o enfocar la pieza y respeta la preferencia del dispositivo de reducir el movimiento. Desde el tablero, **Personalizar piezas** abre el selector de imágenes. Puedes soltar una imagen directamente sobre la pieza en el tablero o en el Taller. Si usas el teléfono, toca la pieza y luego **Cambiar imagen** en el retrato. La asignación se aplica a todas las piezas de ese tipo y bando. Para jugar también puedes arrastrar una pieza a una casilla legal. Las piezas sin imagen usan el estilo de partida que elegiste. Puedes reemplazar o quitar cada imagen. Se admiten archivos de hasta 12 MB en formatos que pueda leer tu navegador, como PNG, JPEG, GIF o WebP. Las imágenes se reducen y se guardan en este dispositivo. Abrir la academia en otro navegador comienza una colección nueva de imágenes y estrellas.

Debajo del tablero, **Piezas capturadas** reúne las bajas de cada bando por tipo, con su imagen y cantidad. La salpicadura roja aparece sobre la ficha al caer y queda en su miniatura. Deshacer una jugada también actualiza la bandeja.

Para personalizar el audio, toca **Sonidos** en el retrato o en una pieza del Taller. Cada pieza y bando tiene una lista de **Triunfo** y otra de **Derrota**. Puedes añadir varios archivos juntos, escucharlos y quitarlos. En una captura, se sortea un clip de triunfo de la pieza que captura y después uno de derrota de la capturada. En jaque mate se usan la pieza que da mate y el rey derrotado. Si desmarcas todos los sonidos de una lista vacía, esa pieza guarda silencio. Los clips personales se conservan en IndexedDB en el navegador del dispositivo.

La academia incluye cuatro efectos de **Music Jingles**, de Kenney, bajo CC0 1.0. Subida de nivel y Golpe de suerte corresponden a `jingles_NES09` y `jingles_HIT08`. Tropiezo y Fin de ronda corresponden a `jingles_HIT10` y `jingles_HIT15`. Se convirtieron a WAV mono a 22.050 Hz y se ajustó su volumen. Al subir tus propios sonidos para una pieza, puedes marcar los incluidos que quieras mezclar en esa categoría. [Colección original](https://kenney.nl/assets/music-jingles) · [Licencia](https://creativecommons.org/publicdomain/zero/1.0/) · [Procedencia de los archivos](https://github.com/jarlah/dungeon-haskell/blob/master/assets/CREDITS.md)

En el tema South Park, Kenny es el rey de ambos bandos y Cartman es el peón. Al dar mate a Kenny, aparece la escena **¡MATARON A KENNY!** con salpicaduras de cómic. El clip incluido de Myinstants funciona en ambos bandos, incluso sin conexión. En **Taller → South Park → Sonido del mate de Kenny**, puedes escucharlo y cargar otros clips para reemplazarlo. Si falla el audio, Ajedrex intenta usar la voz en español del navegador. Puedes silenciarla desde **Sonidos**. Si usas una imagen propia para el rey, escribe su frase en **Taller → Rey → Sonidos** para ese bando.

Después de una captura de Milo, **¿Por qué fue un error?** muestra qué pieza cayó y si hay una recaptura legal. Puedes volver a la posición anterior a tu última jugada para intentar otra defensa. Para jugar entre dos personas, abre el selector de modo sobre el tablero y elige una partida sin reloj o de 3, 5 o 10 minutos por bando. El tiempo corre también mientras cambias de pestaña.

En **Lecciones → Mapa de aprendizaje** puedes consultar tus estrellas por tema y abrir el siguiente reto pendiente. Al elegir las piezas de South Park aparecen dos misiones en el Taller: salvar a Kenny y preparar el doble ataque de Cartman.

Desde **Lecciones → Crear un desafío**, coloca las piezas, elige el turno, escribe la consigna y selecciona una jugada legal como solución. Puedes añadir una pista. El enlace contiene el ejercicio y permite resolverlo desde otro dispositivo con acceso a la web de Ajedrex.

## Jugadas legendarias

En **Lecciones → Jugadas legendarias** puedes practicar el gambito de dama aceptado y el rehusado, las aperturas española e italiana, la siciliana abierta, la Caro-Kann del avance, el gambito Evans, el mate de Légal y el final de la partida de la Ópera. Cada línea se abre como una demostración animada. El objetivo aparece en letras 3D sobre el tablero y el panel describe la ventaja o posición que se espera al finalizar. La flecha conecta las casillas y el panel explica qué logra cada movimiento. Puedes pausar, retroceder o avanzar. Con **Practicar yo**, juegas con blancas, el tablero reproduce las respuestas de las negras y **Dame una pista** te ayuda con la jugada actual. El botón centrado encima del tablero abre una **Nueva partida** o permite **Repetir práctica** si estás practicando una línea.

## Reto del día y repaso de partidas

En **Lecciones → Reto del día**, abre la combinación de Chess.com. El tablero indicará quién juega y reproducirá las respuestas del rival. Ajedrex conserva la última combinación descargada y el progreso en el navegador para que puedas retomarla sin conexión. El tablero incluye un enlace al reto original.

En **Lecciones → Mis partidas**, busca por usuario público y mes o abre un archivo PGN de una sola partida. Avanza y retrocede para revisar las jugadas. **Practicar desde aquí** abre una copia de la posición. **Guardar como ejercicio** permite agregar un nombre, una pista y la jugada que quieres practicar. Encuentra luego el ejercicio en **Lecciones → Mis ejercicios**. Los ejercicios se guardan en este navegador.

Ajedrex es independiente de Chess.com. [Documentación de la API](https://www.chess.com/news/view/published-data-api)

## Catálogo y mantenimiento

La fuente editable es `data/catalog.sql`. Contiene las tablas de retos, lecturas, soluciones y fuentes. Las secuencias guiadas se guardan en `lesson_steps` con una entrada y una explicación por turno, más una pista en cada jugada del alumno. Las posiciones usan FEN y las soluciones usan UCI, por ejemplo `e2e4`. Conserva los identificadores de las lecciones al cambiar su contenido para que el progreso guardado siga asociado al mismo reto.

Desde la carpeta `academia`, ejecuta estos comandos después de editar el catálogo.

```sh
python3 scripts/build_catalog.py
node --test tests/*.test.mjs
python3 scripts/build_portable.py
```

El primer comando valida la integridad de SQLite y genera `dist/data/catalog.sqlite3` y `dist/data/catalog.json`. La web usa el JSON exportado para cargar el catálogo en el teléfono. SQLite contiene también cada texto y solución y puede descargarse desde Lecciones. El último comando actualiza la edición de un solo archivo. Node 24 y Python 3 son suficientes para estas operaciones.

El catálogo inicial incluye doce retos originales, cuatro posiciones de dos combinaciones de la base CC0 de Lichess y once lecturas adaptadas de Wikilibros. Las lecturas cubren los cinco capítulos de «Aprendiendo Ajedrez» y los seis artículos de Técnica sobre las piezas. El catálogo incluye los créditos, revisiones, licencias y una descripción de los cambios. [Wikilibros](https://es.wikibooks.org/wiki/Ajedrez) · [Lichess Open Database](https://database.lichess.org/#puzzles)

## Alojamiento gratuito en GitHub Pages

El flujo de publicación está en `.github/workflows/pages.yml`. Para activarlo, coloca **el contenido de la carpeta academia en la raíz** de un repositorio público de GitHub en la rama `main`. Selecciona **Settings → Pages → Source → GitHub Actions**. Ejecuta **Actions → Publicar academia → Run workflow**. El despliegue indica la URL al terminar. Después de la activación, editar el SQL en GitHub y guardar el cambio en `main` reconstruye el catálogo, comprueba las soluciones y publica la web. GitHub Pages admite repositorios públicos en GitHub Free. [Documentación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

Para probar la versión web en tu equipo desde la carpeta `academia`, ejecuta `python3 -m http.server 8000 --directory dist` y abre `http://localhost:8000`.

## Partidas privadas por internet

En **Jugar → Jugar en línea**, elige **Crear partida privada**. Comparte el enlace con tu rival para que pulse **Unirme a la partida**. Quien crea la sala juega con blancas. El enlace concede la plaza de negras a la primera persona que la acepte. Cada navegador guarda su propia credencial para volver al tablero con **Retomar mi partida**, incluso tras recargar la página. Si borras los datos del navegador pierdes esa credencial.

Para probarlo en desarrollo, con Node 24 ejecuta `node scripts/serve_online.mjs` desde la raíz y abre `http://localhost:3000` en dos perfiles de navegador distintos. Este servidor escucha en loopback y guarda las salas en SQLite, en el directorio temporal del sistema. Puedes elegir puerto con `PORT` y ruta de la base con `AJEDREX_ROOMS_DB`. El servidor estático utilizado para el juego local sigue siendo suficiente para jugar contra Milo.

### Activar el servicio en GitHub Pages

La web consulta una función de Supabase por HTTPS. La función valida cada jugada con el mismo motor que el tablero. La base acepta cambios solo desde el servidor y comprueba la revisión al reclamar una plaza o cambiar de turno.

1. Crea un proyecto en Supabase. Desde su **SQL Editor** ejecuta el archivo `supabase/migrations/20261208000000_ajedrex_rooms.sql` una vez.
2. En **Edge Functions**, despliega la función `partidas`. Desde la raíz del repositorio, con la CLI de Supabase autenticada, puedes ejecutar `supabase functions deploy partidas --project-ref TU_REFERENCIA --use-api --no-verify-jwt`. La función autentica a cada jugador con una credencial propia y usa las variables que Supabase proporciona al servidor.
3. Si prefieres el editor web de Edge Functions, genera el archivo único con `npx --yes esbuild@0.25.12 supabase/functions/partidas/index.ts --bundle --platform=neutral --format=esm --outfile=/tmp/ajedrex-partidas.ts`. Usa ese contenido como `index.ts`, nombra la función **partidas** y desactiva **Verify JWT** para esa función.
4. En `dist/data/online.json`, establece `endpoint` a la URL pública completa de la función, por ejemplo `https://TU_REFERENCIA.supabase.co/functions/v1/partidas`. Regenera la edición portable con `python3 scripts/build_portable.py` y publica la web como de costumbre. La edición portable necesita una URL web accesible para compartir invitaciones entre dispositivos.
