# Pasaporte a Viña (Salcobrand)

App web estática (HTML, CSS y JS, sin compilar) para GitHub Pages. La cámara reconoce la página del pasaporte impreso por su diseño (sin QR) con MindAR y proyecta encima los sellos y stickers digitales.

## Reglas actuales
- Sello de marca = jugar el juego virtual de la marca (2 intentos, cuenta la mejor partida). Ya no hay historias en redes.
- Puntos por marca: juego hasta 600 y compra 1.000 (máximo 6.400). La compra es opcional: da el mayor puntaje, vuelve dorado el sello y se registra con el folio de la boleta ("por validar" hasta que TI la confirme en la hoja Puntos).
- Premio: 4 sellos = principales concursantes por 2 entradas al Festival de Viña 2027, ordenados por puntaje. Se valida solo a los ganadores.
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
`js/juegos.js` trae 4 juegos sin internet, de 0 a 600 puntos: OGX Escudo, Cluny Barrera, Mossy Rulos y Cocoa Butter Memo. Estilo pixel art (`js/pixel.js`, `css/pixel.css`) con la paleta y el logo de cada Key Visual (`img/marcas/`). La música de fondo de cada juego es un MP3 en `audio/` (`ogx.mp3`, `cluny.mp3`, `mossy.mp3`, `cacao.mp3`; para cambiar una pista reemplaza el archivo, o edita `TR` en `js/juegos.js`) y se precarga al abrir el juego; si no carga, suena una melodía sintetizada. Los efectos de sonido se sintetizan con WebAudio. Botón de silencio recordado, cuenta regresiva, mensajes durante la partida, resultado con estrellas, récord y confeti. Nombres y textos de ayuda en `JUEGOS` de `js/config.js`. Cada cuenta tiene 2 intentos por juego (el servidor también lo exige) y cuenta la mejor partida.

## Publicar
1. Sube el CONTENIDO de la carpeta `pasaporte/` a la raíz del repositorio (no la carpeta misma).
2. Espera a que GitHub Pages publique y abre el sitio para comprobar que cargó (refresca la página si ves la versión anterior).
3. En `js/config.js` pega la URL de tu Apps Script (`API_URL`) y cambia `CLAVE_PRUEBA` antes del lanzamiento.
4. Hoja **Cuentas** (contacto, nombre y juego/compra hechos o pendientes por cuenta): al pegar `Code.gs`, ejecuta `preparar` una vez desde el editor. Se actualiza sola.
5. Hojas **Ranking juegos** y **Finalistas** (se crean con `preparar`): el ranking usa el mejor puntaje de cada persona en el juego de cada marca; Finalistas lista a quienes tienen al menos N sellos de marca (N en la celda B1, por defecto 4), ordenados por puntaje total. Cada juego permite 2 intentos por cuenta (`MAX_INTENTOS` en `Code.gs`) y cuenta la mejor partida. Los juegos aún no están integrados: cuando existan, llamar `PV_API.puntaje('ogx', puntos)` al terminar una partida.
6. Publica `apps-script/Code.gs` como aplicación web (acceso: cualquiera) y vuelve a implementarla cada vez que lo edites.

## Modo prueba
Abre el sitio con `?prueba=TU_CLAVE` para marcar actividades a mano. Solo en ese modo funcionan los enlaces `?a=marca-actividad` y `?p=ID`. Sin modo prueba están desactivados (si no, compartir un enlace regalaría actividades).

## Pasaporte impreso y reconocimiento de cámara

- Cada pasaporte se imprime en media hoja A4 (A5 horizontal, 21 x 14,8 cm), por un solo lado, y se dobla por la mitad: cerrado mide 10,5 x 14,8 cm, la proporción de un pasaporte real. Caben 2 pasaportes por hoja A4.
- La cámara reconoce la hoja interior (`targets/pasaporte.mind`). Imprímela a tamaño real (100 %), sin recortar ni estirar. Si cambias el diseño del interior, hay que volver a compilar ese archivo con la nueva imagen de la hoja.
- Los sellos y stickers de las 4 marcas están todos en la página izquierda del interior; la derecha trae un boarding pass con el premio, los puntos, las fechas y el QR.
- Los stickers digitales son `img/stickers/{marca}-{juego|compra}.png` (PNG con fondo transparente, diseños de prueba): puedes reemplazarlos por el arte final con el mismo nombre. Los stickers físicos son solo coleccionables.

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

Si el servidor no encuentra la cuenta de un teléfono (por ejemplo, porque se borró su fila en la hoja Personas), la app la vuelve a crear sola al abrirse y reenvía la mejor partida de cada juego. Los errores temporales del servidor no descartan los puntajes: quedan en cola y se reintentan.

Si el ranking de la app no carga ("No pudimos cargar el ranking"), lo más probable es que la implementación del Apps Script sea una versión antigua. Abre en el navegador `URL_DE_LA_APP/exec?accion=ranking&id=TU_ID`: debe responder con `"juegos"` y `"general"`. Si responde solo `{"ok":true,"servicio":"pasaporte-vina"}`, en Apps Script usa Implementar > Administrar implementaciones > lápiz > Versión: Nueva versión > Implementar.

## Menú y tarjeta de inicio

El menú inferior tiene Inicio, Marcas, Juegos, Ranking y Escanear. La tarjeta del pasaporte en Inicio se da vuelta al tocarla o deslizarla; su reverso es la imagen `img/pasaporte-reverso.jpg` (reemplázala para cambiarlo).
