-- El orden de cada bloque es el orden del curso que muestra la web.
PRAGMA foreign_keys = ON;

CREATE TABLE sources (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    note TEXT NOT NULL
);
CREATE TABLE lessons (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    body TEXT NOT NULL,
    task TEXT NOT NULL,
    fen TEXT NOT NULL,
    hint TEXT NOT NULL,
    source_id TEXT NOT NULL REFERENCES sources(id),
    original_url TEXT,
    license TEXT NOT NULL
);
CREATE TABLE solutions (
    lesson_id TEXT NOT NULL REFERENCES lessons(id),
    move TEXT NOT NULL CHECK (length(move) IN (4, 5)),
    PRIMARY KEY (lesson_id, move)
);
CREATE TABLE readings (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    url TEXT NOT NULL,
    source_id TEXT NOT NULL REFERENCES sources(id),
    author TEXT NOT NULL,
    license TEXT NOT NULL,
    license_url TEXT NOT NULL
);

INSERT INTO sources VALUES
('academia', 'Ajedrex', './', 'Los primeros doce retos, sus consignas y posiciones se crearon para este curso.'),
('wikilibros', 'Wikilibros · Manual de ajedrez', 'https://es.wikibooks.org/wiki/Ajedrez', 'Once lecturas infantiles condensan los cinco capítulos de Aprendiendo Ajedrez y los seis artículos de Técnica sobre las piezas. Los ejemplos se han abreviado o sustituido por ejercicios de Ajedrex. Cada lectura enlaza la revisión de origen y conserva la licencia CC BY-SA 4.0.'),
('wikilibros-creditos', 'Wikilibros · Créditos del manual', 'https://es.wikibooks.org/wiki/Ajedrez/Cr%C3%A9ditos', 'Texto original de Daniel Mauricio Rodríguez Pineda, producido por Promedios CTA. © 2009 COLDEPORTES, CC BY-SA 2.5 Colombia. Edición wiki iniciada por Carlos Thompson. Adaptaciones infantiles de Ajedrex bajo CC BY-SA 4.0.'),
('lichess-db', 'Lichess · Base abierta de problemas', 'https://database.lichess.org/#puzzles', 'Se incluyen las dos combinaciones de blancas de la muestra oficial de cuatro problemas. Cada jugada del alumno tiene su propio reto. Las posiciones y soluciones de Lichess se distribuyen bajo CC0.'),
('lichess-aprende', 'Lichess · Fundamentos del ajedrez', 'https://lichess.org/es/learn', 'Curso interactivo gratuito para continuar practicando las reglas en Lichess.'),
('lichess-practica', 'Lichess · Practicar', 'https://lichess.org/es/practice', 'Práctica gratuita en Lichess con mates, finales y tácticas como el ataque doble.');

INSERT INTO lessons VALUES
('primer-peon', 'El primer paso del peón', 'Las piezas',
 '¡Te tocan las blancas! Cada casilla tiene una letra y un número. Busca el peón delante de tu rey, en e2. En su primera jugada puede avanzar dos casillas si las dos están libres.',
 'Lleva el peón de e2 hasta e4.', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
 'Toca el peón de la columna e y después la casilla e4, dos pasos hacia el centro.', 'academia', NULL, 'CC BY 4.0'),
('torre', 'La torre en línea recta', 'Las piezas',
 'La torre puede recorrer una fila o una columna entera. Si encuentra una pieza rival, puede ocupar su casilla y retirarla del tablero.',
 'Captura el peón de a6 con tu torre.', '7k/7p/p7/8/8/8/8/R3K3 w - - 0 1',
 'Busca la torre en a1. Sigue la columna a hasta encontrar el peón negro.', 'academia', NULL, 'CC BY 4.0'),
('alfil', 'La diagonal del alfil', 'Las piezas',
 'El alfil camina en diagonal y siempre pisa casillas de su color. Mira desde c1 hacia arriba y a la derecha. ¿Qué pieza encuentras?',
 'Captura el peón de g5 con el alfil.', '4k3/7p/8/6p1/8/8/8/2B1K3 w - - 0 1',
 'Sigue la ruta de c1 por d2, e3 y f4 hasta g5.', 'academia', NULL, 'CC BY 4.0'),
('caballo', 'El salto del caballo', 'Las piezas',
 'El caballo salta incluso si tiene amigos delante. Su salto dibuja una L. Cuenta dos casillas en una dirección y una hacia un lado.',
 'Salta con el caballo de b1 hasta c3.', '7k/7p/8/8/8/8/PPP5/1N2K3 w - - 0 1',
 'Desde b1, cuenta dos filas hacia arriba y una columna hacia la derecha.', 'academia', NULL, 'CC BY 4.0'),
('dama', 'Los caminos de la dama', 'Las piezas',
 'La dama combina los caminos de la torre y del alfil. Puede moverse recto o en diagonal mientras tenga el paso libre.',
 'Usa la dama para capturar el peón de d5.', '7k/7p/8/3p4/8/8/8/3QK3 w - - 0 1',
 'La dama y el peón están en la misma columna. Sube desde d1 hasta d5.', 'academia', NULL, 'CC BY 4.0'),
('rey', 'Un paso seguro', 'Las piezas',
 'El rey puede dar un paso en cualquier dirección. Antes de moverlo, mira si la casilla está vigilada por una pieza rival.',
 'Captura con tu rey el peón indefenso de f3.', '7k/7p/8/8/8/5p2/4K3/8 w - - 0 1',
 'Tu rey está en e2. El peón de f3 da jaque, pero su casilla está a salvo para ti.', 'academia', NULL, 'CC BY 4.0'),
('captura-peon', 'El peón captura en diagonal', 'Primeras tácticas',
 'Para avanzar, el peón va recto. Para capturar, da un paso en diagonal hacia adelante. En este tablero un rival está justo al alcance de tu peón.',
 'Captura el peón negro de d5.', '7k/7p/8/3p4/4P3/8/8/4K3 w - - 0 1',
 'Selecciona el peón de e4 y mira la diagonal que va hacia d5.', 'academia', NULL, 'CC BY 4.0'),
('defender-jaque', 'Una barrera para el rey', 'Primeras tácticas',
 '¡Jaque! La torre negra apunta a tu rey por la columna e. Una forma de salvarlo es poner una pieza en el camino del ataque.',
 'Bloquea el jaque con tu alfil.', '4r2k/7p/8/8/8/8/8/2B1K3 w - - 0 1',
 'El alfil de c1 llega a e3. Desde allí tapa la línea entre la torre y tu rey.', 'academia', NULL, 'CC BY 4.0'),
('enroque', 'El rey y la torre hacen equipo', 'Jugadas especiales',
 'En el enroque corto el rey avanza dos casillas hacia la torre y ella pasa al otro lado. Ninguno de los dos debe haberse movido. El camino debe estar libre y el rey debe empezar, pasar y terminar en casillas seguras.',
 'Haz el enroque corto con las blancas.', '4k3/7p/8/8/8/8/7P/4K2R w K - 0 1',
 'Mueve el rey desde e1 hasta g1. La torre se colocará en f1.', 'academia', NULL, 'CC BY 4.0'),
('al-paso', 'La captura al paso', 'Jugadas especiales',
 'El peón negro acaba de avanzar de d7 a d5 de un salto y ha quedado al lado del tuyo. Solo en esta jugada puedes capturarlo como si se hubiera detenido en d6.',
 'Captura al paso con el peón de e5.', '7k/7p/8/3pP3/8/8/8/4K3 w - d6 0 2',
 'Mueve el peón blanco a la casilla vacía d6. El peón de d5 saldrá del tablero.', 'academia', NULL, 'CC BY 4.0'),
('coronacion', 'Un peón se convierte en dama', 'Jugadas especiales',
 'Cuando un peón llega a la última fila se transforma. Puedes elegir una dama, una torre, un alfil o un caballo.',
 'Corona el peón de a7 y elige una dama.', '7k/P6p/8/8/8/8/8/4K3 w - - 0 1',
 'Avanza una casilla hasta a8 y escoge la dama.', 'academia', NULL, 'CC BY 4.0'),
('mate', 'Tu primer jaque mate', 'Primeras tácticas',
 'Observa al rey negro en h8. Sus propios peones le cierran el paso. Si tu torre controla toda la última fila, el rey quedará en jaque y sin salida.',
 'Da jaque mate con la torre en una jugada.', '7k/6pp/8/8/8/8/8/R3K3 w - - 0 1',
 'La torre puede subir de a1 a a8. Desde allí vigila también la casilla g8.', 'academia', NULL, 'CC BY 4.0'),
('lichess-00sO1-1', 'Libera a la torre', 'Partidas reales',
 'La torre negra está en d1. Tu alfil tapa a tu propia torre de f1. Si el alfil se aparta con jaque, el rey rival tendrá que responder.',
 'Da jaque al rey de c7 con tu alfil de e1.', '3r4/ppk2pp1/2p1p3/4b3/P3n1P1/8/KPP2PN1/3rBR1R w - - 3 32',
 'Sigue la diagonal de e1 a a5. Desde a5 el alfil apunta a c7.', 'lichess-db', 'https://lichess.org/training/00sO1', 'CC0 1.0 (posición y solución)'),
('lichess-00sO1-2', 'Aprovecha la línea libre', 'Partidas reales',
 'El peón de b6 ha bloqueado el jaque de tu alfil. Ahora la fila que separaba las dos torres está libre.',
 'Captura la torre negra de d1 con la torre de f1.', '3r4/p1k2pp1/1pp1p3/B3b3/P3n1P1/8/KPP2PN1/3r1R1R w - - 0 33',
 'La torre de f1 puede pasar por e1 y capturar en d1.', 'lichess-db', 'https://lichess.org/training/00sO1', 'CC0 1.0 (posición y solución)'),
('lichess-00sHx-1', 'Una diagonal con jaque', 'Partidas reales',
 'Hay dos alfiles blancos. El de a2 tiene una diagonal despejada hacia el centro. Busca cómo atacar al rey con ese alfil y dejarlo junto a tu dama.',
 'Lleva el alfil de a2 a e6 para dar jaque.', 'q5nr/1ppknQpp/3p4/1P2p3/4P3/B1PP1b2/B5PP/5K2 w - - 1 18',
 'Desde e6 el alfil apunta a d7, donde está el rey negro.', 'lichess-db', 'https://lichess.org/training/00sHx', 'CC0 1.0 (posición y solución)'),
('lichess-00sHx-2', 'Cierra la última salida', 'Partidas reales',
 'El rey acaba de retroceder a d8. El alfil de e6 le quita d7. Desde la octava fila, tu dama puede dar el jaque definitivo.',
 'Da jaque mate moviendo la dama a f8.', 'q2k2nr/1pp1nQpp/3pB3/1P2p3/4P3/B1PP1b2/6PP/5K2 w - - 3 19',
 'Mueve la dama una casilla, desde f7 hacia f8.', 'lichess-db', 'https://lichess.org/training/00sHx', 'CC0 1.0 (posición y solución)');

INSERT INTO solutions VALUES
('primer-peon','e2e4'), ('torre','a1a6'), ('alfil','c1g5'), ('caballo','b1c3'),
('dama','d1d5'), ('rey','e2f3'), ('captura-peon','e4d5'), ('defender-jaque','c1e3'),
('enroque','e1g1'), ('al-paso','e5d6'), ('coronacion','a7a8q'), ('mate','a1a8'),
('lichess-00sO1-1','e1a5'), ('lichess-00sO1-2','f1d1'), ('lichess-00sHx-1','a2e6'), ('lichess-00sHx-2','f7f8');

INSERT INTO readings VALUES
('peon','El peón',
 'Coloca un peón blanco en e2. Puede ir a e3, y también a e4 si las dos casillas están vacías. Después avanzará de una en una. Pon ahora una pieza negra en d3. El mismo peón puede capturarla en diagonal. Al alcanzar la octava fila, el pequeño peón se convierte en la pieza que elijas entre dama, torre, alfil y caballo.',
 'https://es.wikibooks.org/w/index.php?oldid=373509', 'wikilibros','Daniel Mauricio Rodríguez Pineda y colaboradores de Wikilibros · adaptación infantil de Ajedrex','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),
('torre','La torre',
 'Imagina una torre en medio de un tablero vacío. Puede mirar al frente, atrás y a ambos lados. Desde e4 alcanza siete casillas de su fila y siete de su columna. Prueba desde una esquina. Sigue alcanzando catorce. Ahora pon un peón propio delante. Mientras esté allí, la torre tendrá que encontrar otro camino. Por eso a las torres les gustan las columnas despejadas.',
 'https://es.wikibooks.org/w/index.php?oldid=432480', 'wikilibros','Daniel Mauricio Rodríguez Pineda y colaboradores de Wikilibros · adaptación infantil de Ajedrex','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),
('alfil','El alfil',
 'Pon un alfil en una casilla clara. Muévelo en diagonal, cerca o lejos. Mira el color de su nueva casilla. ¡Sigue siendo clara! Tus dos alfiles comienzan en colores distintos y juntos pueden recorrer ambas mitades del tablero. Desde el centro, un alfil encuentra más diagonales largas. Un peón en mitad de una de ellas le corta el camino.',
 'https://es.wikibooks.org/w/index.php?oldid=432481', 'wikilibros','Daniel Mauricio Rodríguez Pineda y colaboradores de Wikilibros · adaptación infantil de Ajedrex','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),
('caballo','El caballo',
 'Forma una L con el dedo. Desde b1, cuenta dos pasos hacia arriba y uno a la derecha. Tu caballo aterriza en c3, incluso si en b2 hay un peón. Puedes girar la L para descubrir otros saltos. En el centro de un tablero despejado encontrarás hasta ocho destinos. Desde una esquina, solo dos. Cada salto termina en un color distinto del de salida.',
 'https://es.wikibooks.org/w/index.php?oldid=432484', 'wikilibros','Daniel Mauricio Rodríguez Pineda y colaboradores de Wikilibros · adaptación infantil de Ajedrex','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),
('dama','La dama',
 'Busca la dama y traza con el dedo una cruz y una equis desde su casilla. Esos son sus ocho caminos posibles. Escoge uno por turno y detente al encontrar una pieza. Puedes capturar si es rival. Al empezar una partida, saca también tus caballos y alfiles. Si solo mueves la dama, el rival podrá perseguirla mientras desarrolla todo su equipo.',
 'https://es.wikibooks.org/w/index.php?oldid=432482', 'wikilibros','Daniel Mauricio Rodríguez Pineda y colaboradores de Wikilibros · adaptación infantil de Ajedrex','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),
('rey','El rey',
 'Imagina un anillo de ocho casillas alrededor del rey. Puede dar un paso a cualquiera que esté libre de ataques y de piezas amigas. Un rey rival vigila también sus casillas vecinas, así que ambos deben guardar distancia. Si tu rey recibe jaque, busca una salida, captura al atacante o tapa el ataque. Si ninguna opción es legal, hay jaque mate y la partida termina.',
 'https://es.wikibooks.org/w/index.php?oldid=402946', 'wikilibros','Daniel Mauricio Rodríguez Pineda y colaboradores de Wikilibros · adaptación infantil de Ajedrex','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/');

-- Cinco adaptaciones breves de los cinco capítulos de «Aprendiendo Ajedrez».
-- Conservamos por separado las revisiones originales de cada capítulo.
INSERT INTO readings VALUES
('inicio', 'Prepara tu primera partida',
 'Gira el tablero hasta tener una casilla clara en la esquina derecha más cercana. Desde tu lado, coloca una torre en cada esquina, luego los caballos y después los alfiles. Quedan dos casillas. Pon la dama en la de su color y el rey a su lado. Los ocho peones forman la fila de delante. Desde el otro lado, tu compañero hace lo mismo.

Empiezan las blancas. En cada turno mueve una pieza. Para capturar una rival, ocupa su casilla y retírala. En el enroque mueves rey y torre juntos. Si recibes jaque, tu siguiente jugada tiene que proteger al rey. ¿Puedes encontrar la casilla e4? Busca primero la columna e y luego la fila 4. ¡Es un buen destino para tu primer peón!',
 'https://es.wikibooks.org/w/index.php?oldid=365583', 'wikilibros', 'Colaboradores de Wikilibros · adaptación infantil de Ajedrex', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
('aperturas', 'Descubre la apertura española',
 'La apertura son las primeras jugadas de la partida. Tu equipo necesita espacio. Lleva un peón al centro, saca caballos y alfiles, y deja sitio para enrocar. Puedes ensayar este comienzo con otra persona.

Primero, las blancas llevan el peón de e2 a e4 y las negras responden de e7 a e5. Después, el caballo blanco de g1 salta a f3 y apunta al peón negro. El caballo negro de b8 salta a c6 y lo defiende. Ahora mueve el alfil blanco de f1 a b5. ¡Ya tienes una apertura española! El alfil vigila al caballo y deja libre f1. En una partida escrita, estas jugadas aparecen como 1.e4 e5 2.Cf3 Cc6 3.Ab5.',
 'https://es.wikibooks.org/w/index.php?oldid=361101', 'wikilibros', 'Colaboradores de Wikilibros · adaptación infantil de Ajedrex', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
('estrategia', 'Elige un plan',
 'Imagina que puedes cambiar tu caballo por un peón rival. Antes de saltar, mira quién podría capturarte después. Para comparar, cuenta un punto por peón, tres por caballo o alfil, cinco por torre y nueve por dama. Son pistas para pensar. Dar mate es más importante que sumar puntos.

También cuentan los turnos. Si un peón blanco sale de e2 hasta e4 en un salto, llega allí un turno antes que si hace una parada en e3. Aprovecha ese turno para sacar otra pieza. Antes de mover, pregúntate qué amenaza tu rival y qué podrías amenazar tú. Cuando obligas al otro jugador a atender amenazas una tras otra, tienes la iniciativa.',
 'https://es.wikibooks.org/w/index.php?oldid=330890', 'wikilibros', 'Colaboradores de Wikilibros · adaptación infantil de Ajedrex', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
('mates', 'Construye una red de mate',
 'Una torre puede vigilar una fila entera. Una dama también puede cerrar filas y columnas. Si enfrente queda solo el rey, usa esa pieza para recortarle espacio. Acerca luego tu propio rey para cubrir las casillas de salida.

Prueba esta posición en un tablero. El rey negro está en h8. El rey blanco está en f7, la dama blanca en g6 y juegan las blancas. Mueve la dama a g7. Da jaque desde una casilla que protege tu rey. El rey negro tampoco puede escapar a h7 ni a g8. ¡Mate! Busca ahora la diferencia con un rey ahogado. Si el rival carece de cualquier jugada legal y su rey está a salvo del jaque, la partida termina en tablas.',
 'https://es.wikibooks.org/w/index.php?oldid=171415', 'wikilibros', 'Colaboradores de Wikilibros · adaptación infantil de Ajedrex', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
('repaso', 'Cuatro preguntas para jugar en familia',
 'Poned las piezas en su posición inicial. ¿En qué casilla va la dama blanca? ¿Puede enrocar ya el rey blanco? Ahora jugad 1.e4 e5. ¿Cómo se llama la familia de aperturas que empieza así? Por último, resolved el reto Tu primer jaque mate y escribid la jugada de la torre.

Comprueba tus respuestas. La dama blanca empieza en d1, una casilla clara. Para enrocar habría que despejar el camino y asegurarse de que el rey sigue a salvo. Tras 1.e4 e5 comienza un juego abierto. En el reto, la torre sube hasta a8. La jugada se escribe Ta8#, con el signo de mate.',
 'https://es.wikibooks.org/w/index.php?oldid=169300', 'wikilibros', 'Colaboradores de Wikilibros · adaptación infantil de Ajedrex', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/');
