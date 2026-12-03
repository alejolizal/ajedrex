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
CREATE TABLE lesson_steps (
    lesson_id TEXT NOT NULL REFERENCES lessons(id),
    ply INTEGER NOT NULL CHECK (ply > 0),
    move TEXT NOT NULL CHECK (length(move) IN (4, 5)),
    hint TEXT,
    explanation TEXT NOT NULL CHECK (length(explanation) > 0),
    PRIMARY KEY (lesson_id, ply)
);
CREATE TABLE lesson_goals (
    lesson_id TEXT PRIMARY KEY REFERENCES lessons(id),
    title TEXT NOT NULL CHECK (length(trim(title)) > 0),
    detail TEXT NOT NULL CHECK (length(trim(detail)) > 0)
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

INSERT INTO sources VALUES
('aperturas-chesscom', 'Chess.com · Explorador de aperturas', 'https://www.chess.com/openings',
 'Referencia para los nombres y las secuencias de apertura. Las explicaciones de los retos son de Ajedrex.'),
('morphy-opera', 'C&O Family Chess Center · Partida de la Ópera', 'https://www.chesscenter.net/files/NotationANOperaHse.pdf#page=2',
 'Planilla de la partida de Paul Morphy contra el duque de Brunswick y el conde Isouard, París, 1858.');

INSERT INTO lessons VALUES
('gambito-dama-aceptado', 'Gambito de dama aceptado', 'Aperturas',
 'Ofrece un peón para disputar el centro. En esta línea las negras lo capturan y tú lo recuperas con tu alfil.',
 'Juega con las blancas y recupera el peón de c4.',
 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
 '', 'aperturas-chesscom', 'https://www.chess.com/openings/Queens-Gambit-Accepted', 'CC BY 4.0 (explicaciones)'),
('gambito-dama-rehusado', 'Gambito de dama rehusado', 'Aperturas',
 'Las negras sostienen su peón central. Practica cómo sacar dos piezas mientras mantienes la presión en el centro.',
 'Juega con las blancas y desarrolla el caballo y el alfil.',
 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
 '', 'aperturas-chesscom', 'https://www.chess.com/openings/Queens-Gambit-Declined', 'CC BY 4.0 (explicaciones)'),
('apertura-espanola', 'Apertura española', 'Aperturas',
 'Empieza ocupando el centro. Luego saca el caballo y lleva tu alfil a b5 para presionar al caballo que defiende e5.',
 'Juega las tres primeras jugadas de las blancas.',
 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
 '', 'aperturas-chesscom', 'https://www.chess.com/openings/Ruy-Lopez-Opening', 'CC BY 4.0 (explicaciones)'),
('morphy-mate-opera', 'El mate de la Ópera', 'Partidas históricas',
 'París, 1858. Ponte en el lugar de Paul Morphy. Tienes tres jugadas con blancas para rematar la partida. Fíjate en cómo el alfil y la torre dominan las casillas junto al rey.',
 'Reproduce el final de Morphy y da jaque mate.',
 '4kb1r/p2r1ppp/4qn2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 2 15',
 '', 'morphy-opera', 'https://www.chesscenter.net/files/NotationANOperaHse.pdf#page=2', 'CC BY 4.0 (explicaciones)');

INSERT INTO lesson_steps VALUES
('gambito-dama-aceptado', 1, 'd2d4', 'Avanza dos casillas el peón que empieza delante de tu dama.', 'El peón blanco ocupa el centro y controla c5 y e5.'),
('gambito-dama-aceptado', 2, 'd7d5', NULL, 'Las negras ocupan d5. Desde ahí, su peón controla c4 y e4.'),
('gambito-dama-aceptado', 3, 'c2c4', 'Ofrece el peón vecino para atacar el peón negro de d5.', 'El peón de c4 ataca d5 en diagonal. Las blancas lo ofrecen para apartar al peón negro del centro.'),
('gambito-dama-aceptado', 4, 'd5c4', NULL, 'Las negras aceptan el gambito. Ganan un peón por ahora, pero el suyo deja libre d5.'),
('gambito-dama-aceptado', 5, 'e2e3', 'Avanza una casilla el peón de e2 para abrir la diagonal del alfil.', 'El peón de e3 abre la diagonal del alfil de f1. Fíjate en el camino hasta c4.'),
('gambito-dama-aceptado', 6, 'g8f6', NULL, 'El caballo sale a f6 y controla e4 y d5, dos casillas del centro.'),
('gambito-dama-aceptado', 7, 'f1c4', 'Sigue la diagonal del alfil desde f1 hasta el peón negro en c4.', 'El alfil recupera el peón y queda activo. Desde c4 también apunta hacia f7.'),
('gambito-dama-rehusado', 1, 'd2d4', 'Avanza dos casillas el peón que empieza delante de tu dama.', 'El peón blanco gana espacio y controla c5 y e5.'),
('gambito-dama-rehusado', 2, 'd7d5', NULL, 'Las negras disputan el centro con su peón de d5.'),
('gambito-dama-rehusado', 3, 'c2c4', 'Ataca el peón de d5 con el peón de la columna c.', 'El peón de c4 ataca d5 en diagonal. Las negras tienen que decidir cómo responder.'),
('gambito-dama-rehusado', 4, 'e7e6', NULL, 'El peón de e6 protege d5. Las negras mantienen su peón en el centro.'),
('gambito-dama-rehusado', 5, 'b1c3', 'Saca el caballo de b1 hacia el centro. Desde c3 también ataca d5.', 'El caballo sale a c3 y añade un segundo ataque sobre d5.'),
('gambito-dama-rehusado', 6, 'g8f6', NULL, 'El caballo negro sale a f6 y añade otra defensa a d5.'),
('gambito-dama-rehusado', 7, 'c1g5', 'Lleva el alfil de c1 a g5. Si el caballo de f6 se mueve, el alfil apunta a la dama negra.', 'El alfil apunta a la dama negra a través del caballo de f6. Si el caballo se mueve, la dama queda expuesta.'),
('apertura-espanola', 1, 'e2e4', 'Lleva el peón que está delante de tu rey dos casillas hacia el centro.', 'El peón ocupa el centro y deja libre la diagonal del alfil de f1.'),
('apertura-espanola', 2, 'e7e5', NULL, 'Las negras responden ocupando e5 y disputan el centro.'),
('apertura-espanola', 3, 'g1f3', 'Salta con el caballo de g1 a f3 para atacar el peón de e5.', 'El caballo sale a f3 y ataca el peón negro de e5.'),
('apertura-espanola', 4, 'b8c6', NULL, 'El caballo de c6 defiende e5. Ahora es una pieza importante para las negras.'),
('apertura-espanola', 5, 'f1b5', 'Desde f1, desliza tu alfil por la diagonal hasta b5.', 'El alfil de b5 ataca al caballo que defiende e5. Las blancas también dejan libre f1 para enrocar más adelante.'),
('morphy-mate-opera', 1, 'b5d7', 'Tu alfil puede capturar la torre de d7 y dar jaque.', 'El alfil captura la torre y da jaque por la diagonal hacia e8.'),
('morphy-mate-opera', 2, 'f6d7', NULL, 'El caballo toma el alfil y para el jaque. Ahora ese caballo bloquea la columna de la torre blanca.'),
('morphy-mate-opera', 3, 'b3b8', 'Da jaque con la dama desde b8 para atraer al caballo que bloquea la columna d.', 'La dama da jaque desde b8. Morphy la ofrece para atraer al caballo fuera de la columna d.'),
('morphy-mate-opera', 4, 'd7b8', NULL, 'El caballo captura la dama. Mira la columna d: ya no hay nada entre la torre blanca y d8.'),
('morphy-mate-opera', 5, 'd1d8', 'La columna d ya está libre. Sube tu torre hasta la última fila.', 'La torre da jaque desde d8. El alfil blanco protege la torre y controla e7. El rey no tiene escapatoria.');

INSERT INTO sources VALUES
('legal-chesscom', 'Chess.com · Q&A with Coach Heisman', 'https://www.chess.com/article/view/qampa-with-coach-heisman-mar-7-2014', 'Referencia para la secuencia del mate de Légal. Las explicaciones son de Ajedrex.');

INSERT INTO lessons VALUES
('apertura-italiana', 'Apertura italiana', 'Aperturas', 'Saca el caballo y el alfil, protege el centro y pon a salvo a tu rey con el enroque.', 'Desarrolla tus piezas y termina con el enroque corto.', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', '', 'aperturas-chesscom', 'https://www.chess.com/openings/Italian-Game', 'CC BY 4.0 (explicaciones)'),
('siciliana-abierta', 'Siciliana abierta', 'Aperturas', 'Las negras atacan el centro desde un costado. Con blancas, abre la partida cambiando peones y coloca un caballo en d4.', 'Cambia el peón central y desarrolla los dos caballos.', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', '', 'aperturas-chesscom', 'https://www.chess.com/openings/Sicilian-Defense', 'CC BY 4.0 (explicaciones)'),
('caro-kann-avance', 'Caro-Kann del avance', 'Aperturas', 'Juega con blancas contra la Caro-Kann. Aprende a ganar espacio y a preparar el enroque en un centro cerrado.', 'Avanza el peón de e4 y desarrolla tu caballo.', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', '', 'aperturas-chesscom', 'https://www.chess.com/openings/Caro-Kann-Defense-Advance-Variation', 'CC BY 4.0 (explicaciones)'),
('gambito-evans', 'Gambito Evans', 'Aperturas', 'Partimos de una apertura italiana. Ofrece un peón del flanco para mover el alfil rival y ganar tiempo en el centro.', 'Ofrece el peón de b4 y luego construye un centro con c3 y d4.', 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', '', 'aperturas-chesscom', 'https://www.chess.com/openings/Evans-Gambit', 'CC BY 4.0 (explicaciones)'),
('mate-legal', 'Mate de Légal', 'Trampas de apertura', 'Las negras pueden ganar la dama si muerden el anzuelo. Busca cómo el alfil y los dos caballos pueden dar mate juntos.', 'Reproduce el mate si las negras aceptan la dama.', 'r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 2 5', '', 'legal-chesscom', 'https://www.chess.com/article/view/qampa-with-coach-heisman-mar-7-2014', 'CC BY 4.0 (explicaciones)');

INSERT INTO lesson_steps VALUES
('apertura-italiana', 1, 'e2e4', 'Avanza el peón delante del rey hasta e4.', 'El peón ocupa el centro y abre una diagonal para el alfil de f1.'),
('apertura-italiana', 2, 'e7e5', NULL, 'Las negras colocan su peón en el centro y controlan d4 y f4.'),
('apertura-italiana', 3, 'g1f3', 'Desarrolla el caballo de g1 para atacar e5.', 'El caballo sale a f3 y amenaza capturar el peón central.'),
('apertura-italiana', 4, 'b8c6', NULL, 'El caballo de c6 defiende e5. Ahora ese peón tiene un defensor.'),
('apertura-italiana', 5, 'f1c4', 'Lleva el alfil de f1 a c4 y mira la diagonal hacia f7.', 'El alfil apunta a f7, un peón que por el momento solo defiende el rey negro.'),
('apertura-italiana', 6, 'f8c5', NULL, 'Las negras hacen algo parecido: su alfil apunta al peón blanco de f2.'),
('apertura-italiana', 7, 'd2d3', 'Avanza el peón de d2 una casilla para defender e4.', 'El peón de d3 sostiene e4 y abre el camino para el otro alfil.'),
('apertura-italiana', 8, 'g8f6', NULL, 'El caballo negro se desarrolla y presiona e4. El peón de d3 ya lo defiende.'),
('apertura-italiana', 9, 'e1g1', 'Para enrocar, mueve el rey de e1 a g1.', 'El rey se refugia tras sus peones y la torre pasa de h1 a f1 en la misma jugada.'),
('siciliana-abierta', 1, 'e2e4', 'Avanza dos casillas el peón delante de tu rey.', 'Las blancas ocupan e4 y ganan espacio en el centro.'),
('siciliana-abierta', 2, 'c7c5', NULL, 'El peón de c5 controla d4. Así, las negras disputan el centro desde otro ángulo.'),
('siciliana-abierta', 3, 'g1f3', 'Saca el caballo a f3 para apoyar d4.', 'Desde f3, el caballo puede defender el peón que vas a llevar a d4.'),
('siciliana-abierta', 4, 'd7d6', NULL, 'El peón de d6 controla e5 y despeja la diagonal de su alfil de c8.'),
('siciliana-abierta', 5, 'd2d4', 'Lleva el peón de d2 a d4, junto al peón de e4.', 'Las blancas ofrecen el cambio en d4 para abrir el centro y activar sus piezas.'),
('siciliana-abierta', 6, 'c5d4', NULL, 'El peón de c5 captura en d4. Las negras cambian un peón lateral por uno central.'),
('siciliana-abierta', 7, 'f3d4', 'Recupera el peón con el caballo de f3.', 'El caballo recupera el peón y queda en el centro, desde donde domina muchas casillas.'),
('siciliana-abierta', 8, 'g8f6', NULL, 'El caballo de f6 presiona e4. Las blancas necesitan un defensor.'),
('siciliana-abierta', 9, 'b1c3', 'Saca el otro caballo a c3 para proteger e4.', 'El caballo de c3 protege e4. Ya tienes dos piezas activas y espacio para seguir desarrollándote.'),
('caro-kann-avance', 1, 'e2e4', 'Pon el peón del rey en e4.', 'Las blancas ocupan el centro y abren paso a la dama y al alfil.'),
('caro-kann-avance', 2, 'c7c6', NULL, 'El peón de c6 prepara d5. Si las blancas capturan allí, las negras pueden recuperar con un peón.'),
('caro-kann-avance', 3, 'd2d4', 'Pon tu segundo peón central en d4.', 'Los peones de d4 y e4 dan espacio a las piezas blancas.'),
('caro-kann-avance', 4, 'd7d5', NULL, 'El peón de d5 ataca e4. Las blancas tienen que decidir qué hacer con ese peón.'),
('caro-kann-avance', 5, 'e4e5', 'Avanza el peón de e4 a e5.', 'El peón gana espacio y controla f6, una casilla habitual del caballo negro.'),
('caro-kann-avance', 6, 'c8f5', NULL, 'El alfil sale a f5 antes de que un posible peón en e6 le cierre el camino.'),
('caro-kann-avance', 7, 'g1f3', 'Desarrolla el caballo de g1 hacia f3.', 'El caballo ayuda a proteger d4 y e5 al tiempo que deja libre g1 para el enroque.'),
('gambito-evans', 1, 'b2b4', 'Ataca al alfil de c5 avanzando el peón de b2 a b4.', 'El peón de b4 ataca al alfil de c5, aunque ese mismo alfil puede capturarlo.'),
('gambito-evans', 2, 'c5b4', NULL, 'El alfil negro toma el peón. Las blancas pueden obligarlo a moverse otra vez.'),
('gambito-evans', 3, 'c2c3', 'Ataca al alfil con el peón de c2, un paso hacia adelante.', 'El peón de c3 ataca al alfil y prepara d4 al mismo tiempo.'),
('gambito-evans', 4, 'b4a5', NULL, 'El alfil retrocede a a5 y conserva una diagonal activa hacia c3.'),
('gambito-evans', 5, 'd2d4', 'Avanza el peón de dama a d4. El peón de c3 lo apoya.', 'Las blancas forman un centro fuerte. Ese espacio y los turnos ganados son la compensación por el peón.'),
('mate-legal', 1, 'f3e5', 'Captura el peón de e5 con el caballo de f3. Mira qué queda expuesto en d1.', 'El caballo toma e5 y deja a la dama a merced del alfil. La trampa depende de que las negras la capturen.'),
('mate-legal', 2, 'g4d1', NULL, 'El alfil toma la dama, pero pierde un turno lejos de su rey. Las negras tenían otras respuestas.'),
('mate-legal', 3, 'c4f7', 'Da jaque con tu alfil capturando en f7. Tu caballo de e5 protege esa casilla.', 'El alfil da jaque en f7. El rey no puede capturarlo porque el caballo de e5 lo protege.'),
('mate-legal', 4, 'e8e7', NULL, 'El rey va a e7. Sus propias piezas ocupan varias casillas cercanas.'),
('mate-legal', 5, 'c3d5', 'El caballo de c3 puede dar el último jaque saltando a d5.', 'El caballo de d5 da mate. El otro caballo y el alfil cubren las casillas de escape que quedan.');

INSERT INTO lesson_goals VALUES
('gambito-dama-aceptado', 'Recupera tu peón', 'Al terminar, recuperas el peón que ofreciste en c4, tu alfil queda activo y tu peón de d4 sigue ocupando el centro.'),
('gambito-dama-rehusado', 'Presiona el centro', 'El peón negro sigue en d5, pero lo atacas con tu peón y tu caballo. Tu alfil clava al caballo de f6. Si el caballo se mueve, la dama negra queda expuesta.'),
('apertura-espanola', 'Presiona al defensor', 'Tu alfil ataca al caballo que defiende e5. Ya sacaste el caballo y el alfil del lado del rey y dejaste el camino libre para enrocar.'),
('morphy-mate-opera', 'Abre paso a la torre', 'En la partida de Morphy, la dama atrae al caballo negro. La columna d queda libre y la torre da mate, protegida por el alfil.'),
('apertura-italiana', 'Pon a salvo al rey', 'Tu rey queda enrocado detrás de sus peones, la torre entra en juego y el alfil apunta a f7.'),
('siciliana-abierta', 'Activa tus caballos', 'Tras el intercambio de peones, un caballo ocupa d4 y el otro protege e4. Tus piezas tienen espacio para moverse.'),
('caro-kann-avance', 'Gana espacio', 'El peón de e5 limita al caballo negro. Tu caballo de f3 sostiene el centro y deja libre una casilla para preparar el enroque.'),
('gambito-evans', 'Gana tiempo y espacio', 'Entregas un peón, pero obligas al alfil negro a moverse dos veces. Eso te da tiempo para ocupar el centro con tus peones de d4 y e4.'),
('mate-legal', 'Da mate sin dama', 'Si las negras aceptan la dama, tus dos caballos y tu alfil cubren las escapatorias del rey y dan jaque mate.');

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

INSERT INTO lessons VALUES
('clavada', 'Clava el caballo', 'Clavadas',
 'Una pieza clavada al rey pierde libertad de movimiento.', 'Alinea tu alfil con el caballo de c6 y el rey de e8.',
 '4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1', 'Desde f1, busca la diagonal que llega a b5.', 'academia', NULL, 'CC BY 4.0'),
('final-oposicion', 'La oposición', 'Finales',
 'Con los reyes frente a frente y una casilla entre ellos, le toca ceder terreno a quien mueve.',
 'Avanza tu rey para tomar la oposición frente al rey de e6.', '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1',
 'Ocupa e4 y deja e5 entre los dos reyes.', 'academia', NULL, 'CC BY 4.0'),
('mision-kenny', 'Salva a Kenny del mate', 'Misiones de South Park',
 'La torre negra da jaque en la primera fila. Kenny está encerrado detrás de sus peones.',
 'Encuentra la pieza que puede capturar la torre y salvar a Kenny.', '5k2/8/5B2/8/8/8/6PP/r6K w - - 0 1',
 'Sigue la diagonal desde f6 hasta la torre.', 'academia', NULL, 'CC BY 4.0'),
('mision-cartman', 'El doble ataque de Cartman', 'Misiones de South Park',
 'Un peón puede amenazar dos piezas a la vez desde una misma casilla.',
 'Mueve a Cartman para atacar al caballo y a la torre.', '7k/8/2n1r3/8/3P4/8/8/K7 w - - 0 1',
 'Al avanzar desde d4, el peón vigilará c6 y e6.', 'academia', NULL, 'CC BY 4.0');
INSERT INTO solutions VALUES ('clavada','f1b5'), ('final-oposicion','e3e4'), ('mision-kenny','f6a1'), ('mision-cartman','d4d5');
