# Pasaporte a Viña (Salcobrand)

App web estática (HTML, CSS y JS, sin compilar) para GitHub Pages. La cámara reconoce la página del pasaporte impreso por su diseño (sin QR) con MindAR y proyecta encima los sellos y stickers digitales.

## Reglas actuales
- Sello de marca = jugar el juego virtual de la marca (2 intentos, cuenta la mejor partida). Ya no hay historias en redes.
- Puntos por marca: juego hasta 600, segunda tanda hasta 600 más y compra 1.000 (máximo 8.800 con la segunda tanda). La compra es opcional: da el mayor puntaje, vuelve dorado el sello y se registra con el folio de la boleta ("por validar" hasta que TI la confirme en la hoja Puntos).
- Premio: 4 sellos = principales concursantes por 2 entradas al Festival de Viña 2027, ordenados por puntaje. Se valida solo a los ganadores. Con los 4 sellos también se puede canjear un premio de las marcas en el stand de Salcobrand en Viña (la hoja Finalistas sirve para verificar).
- Los stickers físicos son solo coleccionables (no dan puntos).

## Sticker virtual en el pasaporte
Al jugar por primera vez una marca se gana su sticker virtual. Al escanear el pasaporte, el sticker hace una animación de pegado (llega desde la cámara, se estampa con golpe, sombra y onda) y queda fijo para siempre: se guarda en `pegados` del estado local (`PV_STORE.pegar`) y no vuelve a animarse, aunque se juegue de nuevo. La fecha del sticker es la del primer juego. El estado `pegados` vive en el teléfono: si la persona entra desde otro dispositivo, verá la animación una vez más. `PV_MIND._forzar()` es solo un gancho para pruebas.

## Acceso a los juegos y cuenta
- Pestaña **Juegos** (una tarjeta por marca con mejor partida, intentos y botón Jugar) y tarjeta de accesos rápidos en Inicio. También se sigue entrando desde Marcas.
- La cuenta se guarda dos veces en el teléfono (`pv_estado` y respaldo `pv_estado_bk`) y se pide almacenamiento persistente al navegador. Solo se borra al cerrar sesión. Si cambia de teléfono o navegador, entra con correo y teléfono: el servidor devuelve sellos, mejores puntajes e intentos usados (`intentos` en las respuestas `entrar` y `estado`; hay que volver a implementar el Apps Script).
- Los navegadores integrados (Instagram, WhatsApp, TikTok) guardan los datos aparte de Chrome o Safari: la app avisa en el registro que se abra en Chrome o Safari.
- Animaciones de interfaz: entrada escalonada por pestaña, hojas con resorte, avisos, contadores de puntos, sellos y puntos que aparecen. Respetan "reducir movimiento" del teléfono.

## Mi ranking
En la pestaña Juegos, la tarjeta "Mi ranking" muestra el puesto de la persona (Juegos: suma de su mejor partida por marca; General: juegos más compras), su puesto en cada marca y el top 10 con nombres abreviados (nunca correo ni teléfono). Lo entrega `?accion=ranking&id=` del Apps Script (`rankingDe_`, que usa la misma lógica `calcular_` que las hojas de ranking). Siempre muestra el top 10 por puntaje total de los juegos. Se actualiza al abrir la pestaña (máx. cada 20 s) y tras cada partida. Cada consulta lee las hojas completas: con muchos miles de cuentas conviene cachearla.

## Juegos
`js/juegos.js` trae 4 juegos sin internet, de 0 a 600 puntos: OGX Atrapa el Brillo, Cluny Match de Ceramidas, Mossy Simón Rulos y Cocoa Butter Memorice Cacao. Estilo pixel art (`js/pixel.js`, `css/pixel.css`) con la paleta y el logo de cada Key Visual (`img/marcas/`). La música de fondo de cada juego es un MP3 en `audio/` (`ogx.mp3`, `cluny.mp3`, `mossy.mp3`, `cacao.mp3`; para cambiar una pista reemplaza el archivo, o edita `TR` en `js/juegos.js`) y se precarga al abrir el juego; si no carga, suena una melodía sintetizada. Los efectos de sonido se sintetizan con WebAudio. Botón de silencio recordado, cuenta regresiva, mensajes durante la partida, resultado con estrellas, récord y confeti. Nombres y textos de ayuda en `JUEGOS` de `js/config.js`. Cada cuenta tiene 2 intentos por juego (el servidor también lo exige) y cuenta la mejor partida.

## Publicar
1. Sube el CONTENIDO de la carpeta `pasaporte/` a la raíz del repositorio (no la carpeta misma).
2. Espera a que GitHub Pages publique y abre el sitio para comprobar que cargó (refresca la página si ves la versión anterior).
3. En `js/config.js` pega la URL de tu Apps Script (`API_URL`) y cambia `CLAVE_PRUEBA` antes del lanzamiento.
4. Hoja **Cuentas** (contacto, nombre y juego/compra hechos o pendientes por cuenta): al pegar `Code.gs`, ejecuta `preparar` una vez desde el editor. Se actualiza sola.
5. Hojas **Ranking juegos** y **Finalistas** (se crean con `preparar`): el ranking usa el mejor puntaje de cada persona en el juego de cada marca; Finalistas lista a quienes tienen al menos N sellos de marca (N en la celda B1, por defecto 4), ordenados por puntaje total. Cada juego permite 2 intentos por cuenta (`MAX_INTENTOS` en `Code.gs`) y cuenta la mejor partida. Los juegos aún no están integrados: cuando existan, llamar `PV_API.puntaje('ogx', puntos)` al terminar una partida.
6. Publica `apps-script/Code.gs` como aplicación web (acceso: cualquiera) y vuelve a implementarla cada vez que lo edites.

## Modo prueba
Abre el sitio con `?prueba=TU_CLAVE` para marcar actividades a mano. Solo en ese modo funcionan los enlaces `?a=marca-actividad` y `?p=ID`. Sin modo prueba están desactivados (si no, compartir un enlace regalaría actividades).

## Pasaporte impreso y stickers
Cada pasaporte se imprime en media hoja A4 (A5 horizontal, 21 x 14,8 cm), por un solo lado, y se dobla por la mitad: cerrado mide 10,5 x 14,8 cm. La cámara reconoce la hoja interior (`targets/pasaporte.mind`), que debe imprimirse al 100 %. Los sellos y stickers van en la página izquierda y el boarding pass en la derecha. Los stickers digitales están en `img/stickers/{marca}-{juego|compra}.png`.

## Cámara y realidad aumentada
- La cámara se pide en alta resolución (hasta 1080 x 1920); el seguimiento trabaja sobre una copia reducida para no perder velocidad. La vista de cámara ocupa toda la pantalla, como la cámara del teléfono, y pide a la cámara la misma proporción de la pantalla para no recortar de más.
- Parámetros de seguimiento en `js/ar-mindar.js` (`filterMinCF`, `filterBeta`, `warmupTolerance`, `missTolerance`): menos `filterMinCF` = menos temblor; más `filterBeta` = sigue mejor los movimientos rápidos.
- Se proyectan, por marca: un sticker de Juego y uno de Compra en sus huecos (animación de pegado la primera vez, luego un brillo tipo holograma que los cruza de vez en cuando) y el sello grande, dibujado como tinta con grano y desgaste (`PV_STAMP.ink` en `js/stamps.js`), que se estampa con un golpe y salpicadura de tinta la primera vez. Al volver a ver la página, cada sello y sticker da un pequeño latido. El movimiento se interpola a la velocidad de la pantalla para seguir la hoja sin saltos (`SUAV` en `js/ar-mindar.js`). Posiciones en `PAGINA.sellos` y `PAGINA.stickers` (js/config.js).
- El estado "pegado" se guarda en el dispositivo (`pegados`): para ver la animación otra vez, usa otro navegador o una ventana de incógnito con la misma cuenta.

## Limitaciones conocidas
- El servidor impide repetir una actividad por pasaporte.
- El Apps Script no autentica a quien envía: quien conozca un ID podría enviar sellos. Para más control, valida en caja o agrega un código por sticker.
- No funciona dentro de navegadores integrados (Instagram, WhatsApp, TikTok): abrir en Chrome o Safari.
- Probado con navegador automatizado y cámara simulada; falta probar en teléfonos reales.

## Sincronización con la hoja
Si una cuenta no aparece en la hoja o el ranking no carga, abre en el navegador la URL del Apps Script con `?accion=ranking&id=TU_ID`: debe responder con "juegos" y "general". Si no, en Apps Script usa Implementar > Administrar implementaciones > Editar > Nueva versión.

## Menú y tarjeta de inicio
El menú inferior tiene 5 botones (Inicio, Escanear, Juegos, Ranking y Cuenta). La tarjeta de pasaporte de Inicio se da vuelta al tocarla y muestra el reverso (`img/pasaporte-reverso.jpg`).

## Si la cámara no abre
La app muestra el motivo y una solución corta: cámara deshabilitada (activar el permiso de cámara del sitio en Chrome o Safari), sin cámara, cámara ocupada por otra app, navegador dentro de Instagram o WhatsApp (abrir en Chrome o Safari), página sin https o escáner que tarda en cargar. El código del error aparece entre paréntesis para poder reportarlo.

## Cierre del concurso
Los juegos y el registro de compras se cierran al terminar el 18 de febrero (hora de Chile). La fecha está en `FIN` de `js/config.js` y en `FIN` de `apps-script/Code.gs`. Después del cierre la app muestra "Concurso cerrado", y el servidor rechaza sellos, puntajes y compras nuevos. Los sellos y stickers ya ganados se siguen viendo y se pueden escanear.

## Segunda tanda de juegos
- Cada marca tiene un segundo juego, más difícil y con una sola oportunidad: OGX Rompe Frizz, Cluny Golpea la Resequedad, Mossy Serpiente de Rulos y Cocoa Butter Cacao Flap (`js/juegos2.js`).
- Se desbloquean 7 días después de haber jugado los 4 juegos de la primera tanda (se hayan usado o no los 2 intentos). Antes de eso se ven bloqueados con una cuenta regresiva (cambiar `T2_DIAS` en `js/config.js` y `Code.gs`).
- Si alguien logra 600 en un juego de la primera tanda, se elimina su segundo intento y se le avisa.
- Los puntajes de la segunda tanda se guardan en la hoja Puntajes con las marcas `ogx2`, `cluny2`, `mossy2`, `cacao2` y suman al ranking. Hay que pegar de nuevo `Code.gs` y publicar una nueva versión.

## Recordatorios por correo, compartir y compra
- Al registrarse hay una casilla opcional de recordatorios por correo; también se activa o apaga en Inicio (Recordatorios por correo). Se guarda en la hoja Personas (columnas `avisos` y `ultimo_aviso`).
- Solo se envían dos avisos, una vez por persona: cuando se abre su segunda tanda y cuando faltan 3 días o menos para el cierre. Cada envío queda en la hoja Avisos.
- Para activarlos: pegar de nuevo `apps-script/Code.gs`, ejecutar `instalarAvisos` una vez (programa el envío diario a las 11:00), probar con el menú "Probar aviso en mi correo" y publicar una nueva versión. Los correos salen de la cuenta dueña del script; Gmail personal permite unos 100 al día y Google Workspace unos 1.500.
- La segunda tanda también ofrece "Agregar al calendario" (archivo .ics).
- Inicio y Ranking tienen un botón para crear una imagen para historias (1080x1920, con márgenes seguros de 100 px arriba y 200 px abajo). Se arma en el celular de cada persona con su nombre, puntos, sellos por marca y puestos del ranking; no se guarda nada en el servidor.
- En Marcas, la tarjeta "Compra y suma" explica el paso opcional de la compra en 3 pasos (monto en `MONTO_COMPRA` de `js/config.js`).
- En computador (pantalla ancha con mouse) la interfaz usa el ancho completo, con el menú arriba y las tarjetas en columnas. Al abrir, un aviso recomienda revisar el pasaporte y concursar desde el teléfono (con un QR para abrirlo ahí); aparece una vez por sesión (`avisoPC` en `js/app.js`).
- Los correos de aviso usan el mismo estilo que la app. Cargan `img/logo-salcobrand.png` e `img/logo-vina27-azul.png` desde la dirección pública, por eso ese archivo debe estar subido a GitHub.
- Cada tarjeta de marca en Marcas gira al tocarla o deslizarla (solo una queda del lado del video a la vez) y muestra el video de la marca en bucle y sin sonido (`img/marcas/video-{marca}.mp4`, con su cuadro inicial `.jpg`). El video se descarga solo la primera vez que se gira.

## Errores y segunda tanda en la hoja
- La hoja Errores se crea sola y guarda los fallos del servidor y los que reporta la app (errores de JavaScript, operaciones descartadas).
- En Ranking juegos, la segunda tanda aparece en columnas propias (OGX 2, Cluny 2, Mossy 2, Cacao Butter 2). El Puntaje juegos y el Ranking general suman ambas tandas.

## Cierre
- La app deja de funcionar el 19 de febrero de 2027 a las 23:59 (hora de Chile, `APAGADO` en `js/config.js` y en `Code.gs`): solo muestra la pantalla de cierre, el aviso del ganador (Instagram de Salcobrand) y una opinión de 1 a 5 estrellas con comentario opcional, que llega a la hoja Opiniones. No se borra ningún dato. Para probarla antes de la fecha: abrir la app con `?fin=` y la clave de prueba (`&g=otro` simula ver a otra persona como ganadora, `&g=ganaste` simula ser la ganadora, `?fin=off` para salir); las opiniones de prueba se guardan con id PRUEBA.
